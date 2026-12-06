import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location = { search: '' };
globalThis.window = { fetch: globalThis.fetch };
const { installMatrixBridge } = await import('../packs/sandbox/src/bridge/MatrixBridge.js');

test('a newer bridge action cancels the deferred URL action, while an untouched URL still starts', async () => {
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  let timerId = 0;
  const timers = new Map();
  globalThis.setTimeout = (fn) => { const id = ++timerId; timers.set(id, fn); return id; };
  globalThis.clearTimeout = (id) => timers.delete(id);
  try {
    const setup = (search) => {
      globalThis.location.search = search;
      const messages = [];
      let listener;
      globalThis.window = { parent: { postMessage: (msg) => messages.push(msg) }, addEventListener: (_, fn) => { listener = fn; } };
      const selections = [];
      const app = { uids: ['old', 'new'], select: async (uid) => { selections.push(uid); return { uid }; }, clearEffects() {} };
      const api = installMatrixBridge(app);
      return { api, app, messages, selections, send: (matrix, uid) => listener({ data: { matrix, uid } }) };
    };
    const runTimers = () => { const pending = [...timers.values()]; timers.clear(); for (const fn of pending) fn(); };
    const initial = setup('?ability=old');
    assert.equal(initial.messages[0].matrix, 'ready');
    runTimers();
    await Promise.resolve();
    assert.deepEqual(initial.selections, ['old']);

    const newer = setup('?ability=old&cast=1');
    await newer.send('select', 'new');
    runTimers();
    await Promise.resolve();
    assert.deepEqual(newer.selections, ['new']);

    const direct = setup('?ability=old');
    await direct.api.select('new');
    runTimers();
    assert.deepEqual(direct.selections, ['new']);

    const stopped = setup('?ability=old&auto=3');
    await stopped.send('stop');
    runTimers();
    assert.deepEqual(stopped.selections, []);

    const failed = setup('?ability=old');
    failed.app.select = async () => { throw new Error('initial selection failed'); };
    runTimers();
    await new Promise((resolve) => setImmediate(resolve));
    assert.ok(failed.messages.some((message) => message.matrix === 'error' && message.message === 'initial selection failed'));
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }
});

test('cast acknowledgements report the actual summon and buff outcome', async () => {
  globalThis.location.search = '';
  const messages = [];
  let listener;
  globalThis.window = {
    parent: { postMessage: (message) => messages.push(message) },
    addEventListener: (_, callback) => { listener = callback; }
  };
  let allowed = false;
  const uid = 'handcast/drone';
  const app = {
    slot: { uid, id: 'drone', runtime: { isSummon: () => true } },
    select: async () => {}, arm: async () => allowed, runAction: async () => allowed
  };
  const bridge = installMatrixBridge(app);
  for (const outcome of [false, true]) {
    allowed = outcome;
    assert.equal(await bridge.cast(uid), outcome);
    assert.equal(messages.at(-1).fired, outcome);
    await listener({ data: { matrix: 'runAction', packId: 'linear-ext', action: 'boost' } });
    assert.deepEqual(messages.at(-1), { matrix: 'cast', uid: 'linear-ext/boost', fired: outcome, pack: 'sandbox' });
  }
});

test('a canceled auto cast cannot fire or schedule itself again after a pending selection', async () => {
  globalThis.location.search = '';
  const messages = [];
  globalThis.window = { parent: { postMessage: (msg) => messages.push(msg) }, addEventListener() {} };
  let finishSelection;
  const uid = 'handcast/drone';
  const app = {
    slot: { uid, id: 'drone', runtime: { isSummon: () => true } },
    select: () => new Promise((resolve) => { finishSelection = resolve; }),
    parse: () => ({ native: true, id: 'drone' }),
    arm: () => { assert.fail('Canceled cast fired'); }
  };
  const bridge = installMatrixBridge(app);
  const oldTimeout = globalThis.setTimeout;
  try {
    globalThis.setTimeout = () => { assert.fail('Canceled auto loop scheduled a timer'); };
    bridge.auto(uid);
    bridge.stopAuto();
    finishSelection();
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(messages.map((msg) => msg.matrix), ['ready']);
  } finally {
    globalThis.setTimeout = oldTimeout;
  }
});

test('invalid light parameters reject a complete preset, and numerical and unrelated changes still apply', async () => {
  globalThis.location.search = '';
  globalThis.window = { addEventListener() {} };
  const original = { range: 9, lightIntensity: 1.8, lightRadius: 5 };
  const values = { ...original };
  const app = {
    parse: () => ({ pack: 'linear', id: 'meteor' }),
    loadRuntime: async () => ({
      settings: { meteor: values },
      applySettings: patch => Object.assign(values, patch.meteor)
    })
  };
  const api = installMatrixBridge(app);
  for (const key of ['lightIntensity', 'lightRadius']) {
    for (const invalid of [null, 'dim', NaN, Infinity, -0.5]) {
      assert.equal(await api.applyPreset('linear/meteor', { settings: { range: 13, [key]: invalid } }), false);
      assert.deepEqual(values, original);
    }
  }
  assert.equal(await api.applyPreset('linear/meteor', { lightIntensity: 0, lightRadius: 4.25 }), true);
  assert.equal(await api.applyPreset('linear/meteor', { settings: { range: 16 } }), true);
  assert.deepEqual(values, { range: 16, lightIntensity: 0, lightRadius: 4.25 });
});
