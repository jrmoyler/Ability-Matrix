// Composition Layer (packs/sandbox/src/framework/composition.js): two live casts combine into a reaction.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const load = (p) => import(pathToFileURL(path.join(root, 'packs/sandbox/src', p)).href);
const { CompositionLayer, compositionId, toUcsmEvent } = await load('framework/composition.js');
const { validateDef, stableStringify } = await load('framework/schema.js');
const { CombatStateManager } = await load('combat/ucsm/CombatStateManager.js');

const def = (element) => ({ id: `test/${element}`, element, radius: 2, cooldown: 2, effects: [{ op: 'damage', amount: 3 }] });
const cast = (castId, element, time, position = [0, 0, 0], extra = {}) =>
  ({ castId, casterId: `c-${castId}`, team: 'blue', def: def(element), position, time, ...extra });

test('two reacting casts within window and distance compose once', () => {
  const layer = new CompositionLayer();
  layer.observe(cast('a', 'fire', 0, [0, 0, 0]));
  layer.observe(cast('b', 'water', 0.5, [2, 0, 0]));
  const out = layer.step(0.5);
  assert.equal(out.length, 1);
  const c = out[0];
  assert.deepEqual(c.from, ['a', 'b']);
  assert.equal(c.reaction, 'Vapor Dominion');
  assert.equal(c.tier, 1);
  assert.deepEqual(c.position, [1, 0, 0]);
  assert.equal(c.time, 0.5);
  assert.equal(c.id, compositionId('b', 'a'));
  assert.deepEqual(validateDef(c.def), []);
  // Once only: further steps and replays produce nothing.
  assert.deepEqual(layer.step(0.6), []);
  assert.equal(layer.observe(cast('a', 'fire', 0.6)), false);
  layer.observe(cast('c', 'frost', 0.6));
  assert.deepEqual(layer.step(0.7), []);
});

test('outside the time window or distance nothing composes', () => {
  const late = new CompositionLayer({ window: 0.75 });
  late.observe(cast('a', 'fire', 0));
  late.observe(cast('b', 'water', 0.8));
  assert.deepEqual(late.step(0.8), []);
  const far = new CompositionLayer({ distance: 3 });
  far.observe(cast('a', 'fire', 0, [0, 0, 0]));
  far.observe(cast('b', 'water', 0.1, [3.5, 0, 0]));
  assert.deepEqual(far.step(0.2), []);
});

test('non-reacting pairs do not compose unless fuseOptions.allowGeneric', () => {
  const strict = new CompositionLayer();
  strict.observe(cast('a', 'light', 0));
  strict.observe(cast('b', 'shadow', 0.1)); // incompatible
  strict.observe(cast('c', 'fire', 0.2, [50, 0, 0], { casterId: 'x' }));
  strict.observe(cast('d', 'fire', 0.3, [50, 0, 0], { casterId: 'y' })); // generic
  assert.deepEqual(strict.step(0.3), []);
  const loose = new CompositionLayer({ fuseOptions: { allowGeneric: true } });
  loose.observe(cast('c', 'fire', 0.2));
  loose.observe(cast('d', 'fire', 0.3));
  assert.equal(loose.step(0.3).length, 1);
});

test('team rules: cross-team casts compose only with allowCrossTeam', () => {
  const mk = (opts) => {
    const l = new CompositionLayer(opts);
    l.observe(cast('a', 'storm', 0, [0, 0, 0], { team: 'blue' }));
    l.observe(cast('b', 'water', 0.1, [0, 0, 0], { team: 'red' }));
    return l.step(0.2);
  };
  assert.deepEqual(mk(), []);
  const out = mk({ allowCrossTeam: true });
  assert.equal(out.length, 1);
  assert.deepEqual(out[0].team, ['blue', 'red']);
});

test('same-caster rule', () => {
  const l = new CompositionLayer({ allowSameCaster: false });
  l.observe(cast('a', 'fire', 0, [0, 0, 0], { casterId: 'me' }));
  l.observe(cast('b', 'frost', 0.1, [0, 0, 0], { casterId: 'me' }));
  assert.deepEqual(l.step(0.2), []);
});

test('each cast composes at most once; earliest pairs first; maxPerTick caps output', () => {
  const l = new CompositionLayer();
  l.observe(cast('a', 'fire', 0));
  l.observe(cast('b', 'water', 0.1));
  l.observe(cast('c', 'nature', 0.2)); // fire+nature would react, but fire is taken
  const out = l.step(0.3);
  assert.equal(out.length, 1);
  assert.deepEqual(out[0].from, ['a', 'b']);
  const capped = new CompositionLayer({ maxPerTick: 2 });
  const pairs = [['fire', 'water'], ['storm', 'water'], ['frost', 'fire'], ['crystal', 'sound']];
  pairs.forEach(([x, y], i) => {
    capped.observe(cast(`p${i}x`, x, i * 0.01, [i * 10, 0, 0]));
    capped.observe(cast(`p${i}y`, y, i * 0.01, [i * 10, 0, 0]));
  });
  assert.equal(capped.step(0.1).length, 2);
  assert.equal(capped.step(0.1).length, 2);
  assert.equal(capped.step(0.1).length, 0);
});

test('stale casts expire and future casts wait', () => {
  const l = new CompositionLayer({ window: 0.5 });
  l.observe(cast('a', 'fire', 0));
  assert.deepEqual(l.step(1), []);
  assert.equal(l.pending.size, 0);
  assert.equal(l.stats.expired, 1);
  l.observe(cast('b', 'water', 1.0));
  // A cast stamped at 1.2 is not considered before 1.2.
  l.observe(cast('c', 'storm', 1.2));
  assert.deepEqual(l.step(1.1), []);
  const out = l.step(1.2);
  assert.equal(out.length, 1);
  assert.equal(out[0].reaction, 'Storm Conduction');
});

test('deterministic: observation order does not change output', () => {
  const casts = [cast('k1', 'fire', 0.1), cast('k2', 'frost', 0.2), cast('k3', 'water', 0.25, [1, 0, 0]), cast('k4', 'storm', 0.3, [1, 0, 0])];
  const run = (order) => { const l = new CompositionLayer(); order.forEach((c) => l.observe(c)); return l.step(0.4); };
  const x = run(casts);
  const y = run([...casts].reverse());
  assert.equal(stableStringify(x), stableStringify(y));
  assert.equal(x.length, 2);
  assert.deepEqual(x.map((c) => c.reaction), ['Thermal Shock', 'Storm Conduction']);
});

test('toUcsmEvent feeds the combat manager', () => {
  const l = new CompositionLayer();
  l.observe(cast('a', 'storm', 0));
  l.observe(cast('b', 'water', 0.1));
  const [c] = l.step(0.1);
  const start = toUcsmEvent(c);
  assert.equal(start.type, 'cast-start');
  assert.equal(start.abilityUid, c.def.id);
  assert.equal(start.castId, c.id);
  assert.equal(start.element, 'storm');
  assert.deepEqual(start.shape, { kind: 'disc', x: c.position[0], z: c.position[2], r: c.def.radius });
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'dummy', teamId: 'red', position: [0, 0, 0], health: 10 });
  m.upsertEntity({ id: start.ownerId, teamId: 'blue', position: [5, 0, 0] });
  m.submit(start);
  const hit = l.toUcsmEvent(c, { type: 'hit', targetIds: ['dummy'] });
  assert.ok(hit.damage > 0 && hit.damage <= 10);
  m.submit(hit);
  m.step(0.2);
  assert.equal(m.rejected.length, 0, JSON.stringify(m.rejected));
  assert.ok(m.entities.get('dummy').health < 10);
});
