// The Ability Framework wired into the live sandbox (framework/SandboxFramework.js):
// composed casts through the combat manager and feed, passives routed through
// the manager, the duel's framework brain, the bridge API and the kit build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { Vector3 } from 'three';

registerHooks({ load(url, context, next) { return url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context); } });

/* A DOM just big enough for CombatFeed. */
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.style = {}; this.dataset = {}; this.innerHTML = ''; this.className = ''; }
  appendChild(child) { this.children.push(child); child.parent = this; return child; }
  append(...children) { for (const c of children) this.appendChild(c); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); }
  setAttribute() {}
  addEventListener() {}
}
globalThis.document = { createElement: (tag) => new Element(tag), body: new Element('body'), head: new Element('head'), getElementById: () => null };

const { CombatStateManager } = await import('../packs/sandbox/src/combat/ucsm/CombatStateManager.js');
const { CombatFeed } = await import('../packs/sandbox/src/combat/ucsm/CombatFeed.js');
const { PackAdapter } = await import('../packs/sandbox/src/combat/ucsm/PackAdapter.js');
const { SandboxFramework, presetForUid, sandboxCatalog } = await import('../packs/sandbox/src/framework/SandboxFramework.js');
const { installFrameworkBridge } = await import('../packs/sandbox/src/bridge/FrameworkBridge.js');
const { FrameworkDuelBrain, duelContext, BRAINS } = await import('../packs/sandbox/src/combat/duel/FrameworkBrain.js');
const { DuelBrain, DIFFICULTIES } = await import('../packs/sandbox/src/combat/duel/DuelAI.js');
const { DuelRound } = await import('../packs/sandbox/src/combat/duel/DuelReferee.js');
const { ELEMENTS } = await import('../packs/sandbox/src/config/settings.js');
const { NATIVE_GROUPS } = await import('../packs/sandbox/src/config/sandbox.js');
const compilerApi = await import('../packs/sandbox/src/framework/compiler.js');
const { PASSIVE_LIBRARY } = await import('../packs/sandbox/src/framework/passives.js');

const WATER = 'codex/brine';      // zone
const STORM = 'collective/chain'; // line
const SOUND = 'codex/vortexbell'; // zone, no reaction with wet

const nativePack = new Map();
for (const group of NATIVE_GROUPS) for (const id of group.ids) nativePack.set(id, group.pack);

/** The App surface SandboxFramework and PackAdapter read, without a scene. */
function fakeApp() {
  return {
    uids: ELEMENTS.map((id) => `${nativePack.get(id)}/${id}`),
    parse(uid) {
      const cut = uid.indexOf('/');
      const id = uid.slice(cut + 1);
      return { uid, pack: uid.slice(0, cut), id, native: nativePack.get(id) === uid.slice(0, cut) };
    },
    runtimes: new Map(),
    character: { position: new Vector3(0, 0, 0) },
    dummies: { slots: [] },
    aim: { rangeScale: 1 },
    camera: null,
    renderer: { gl: { domElement: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1, height: 1 }) } } },
    hud: { showToast() {} }
  };
}

/** A PackAdapter host over a real manager and a real CombatFeed (no scene, no VFX). */
function host() {
  const app = fakeApp();
  const manager = new CombatStateManager();
  const adapter = Object.assign(Object.create(PackAdapter.prototype), {
    app, manager, enabled: true, cues: false, scope: null,
    _meta: new WeakMap(), _wrapped: new WeakSet(), _tracked: new Set(), _ids: new WeakMap(), _byId: new Map(), _nextDummy: 0,
    mechanics: { systems: { worldshape: { blocked: () => false } }, beforeStep() {}, update() {}, cue() {}, clear() {} },
    feed: new CombatFeed(document.body)
  });
  app.combat = adapter;
  const applied = [];
  const apply = adapter._applyEffect.bind(adapter);
  adapter._applyEffect = (effect) => { applied.push(effect); apply(effect); };
  const framework = new SandboxFramework({ app, manager });
  app.framework = framework;
  const frame = (n = 1) => { for (let i = 0; i < n; i++) { adapter.update(1 / 30); framework.update(1 / 30); } };
  return { app, manager, adapter, framework, applied, frame };
}

/** Report one cast the way PackAdapter does: its cast-start, then its landing. */
function reportCast(h, { castId, uid, element, at, shape = 'disc' }) {
  const m = h.manager;
  m.submit({ type: 'cast-start', element, abilityUid: uid, castId, ownerId: 'caster', teamId: 'player', position: [0, 0, 0] });
  h.frame(2);
  const footprint = shape === 'disc' ? { kind: 'disc', x: at[0], z: at[2], r: 2 } : { kind: 'capsule', ax: 0, az: 0, bx: at[0], bz: at[2], r: 1.1 };
  m.submit({ type: 'terrain-impact', element, abilityUid: uid, castId, ownerId: 'caster', teamId: 'player', position: at, shape: footprint });
  h.frame(2);
}

test('two reported casts whose elements fuse compose into a reaction the manager commits, the feed shows and the outbox deals', () => {
  const h = host();
  h.manager.upsertEntity({ id: 'dummy:0', teamId: 'targets', position: [0.5, 0, 6] });
  reportCast(h, { castId: 'cast:a', uid: WATER, element: 'water', at: [0, 0, 6] });
  reportCast(h, { castId: 'cast:b', uid: STORM, element: 'storm', at: [1, 0, 6], shape: 'capsule' });
  h.frame(4);

  assert.equal(h.manager.stats.compositions, 1, 'one composition committed');
  const composed = h.framework.compositions[0];
  assert.equal(composed.reaction, 'Storm Conduction');
  assert.deepEqual(composed.elements, ['water', 'storm'], 'arrival order');
  assert.deepEqual(composed.targets, ['dummy:0']);
  const entry = h.manager.log.find((r) => r.composed);
  assert.equal(entry.kind, 'Storm Conduction');
  const line = h.adapter.feed.lines.find((l) => l.composed);
  assert.ok(line, 'the feed shows the composed reaction');
  assert.equal(line.name, 'Storm Conduction');
  assert.match(line.el.innerHTML, /Water → Lightning · authored · composed/);
  const damage = h.applied.find((e) => e.kind === 'damage' && String(e.abilityUid).startsWith('fusion/'));
  assert.ok(damage, 'damage arrives through the manager outbox');
  assert.equal(damage.targetId, 'dummy:0');
  assert.ok(damage.amount > 0 && damage.amount <= 10);
});

test('composition respects the toggle and the window/distance budget', () => {
  const off = host();
  off.framework.setCompose({ enabled: false });
  reportCast(off, { castId: 'cast:a', uid: WATER, element: 'water', at: [0, 0, 6] });
  reportCast(off, { castId: 'cast:b', uid: STORM, element: 'storm', at: [1, 0, 6] });
  off.frame(4);
  assert.equal(off.manager.stats.compositions, 0);
  assert.equal(off.framework.compositions.length, 0);
  assert.ok(!off.adapter.feed.lines.some((l) => l.composed));

  const far = host();
  far.framework.setCompose({ distance: 2 });
  reportCast(far, { castId: 'cast:a', uid: WATER, element: 'water', at: [0, 0, 6] });
  reportCast(far, { castId: 'cast:b', uid: STORM, element: 'storm', at: [6, 0, 6] });
  far.frame(4);
  assert.equal(far.manager.stats.compositions, 0, 'too far apart');

  const late = host();
  late.framework.setCompose({ window: 0.2 });
  reportCast(late, { castId: 'cast:a', uid: WATER, element: 'water', at: [0, 0, 6] });
  late.frame(15); // half a second later
  reportCast(late, { castId: 'cast:b', uid: STORM, element: 'storm', at: [1, 0, 6] });
  late.frame(4);
  assert.equal(late.manager.stats.compositions, 0, 'outside the window');

  const plain = host();
  reportCast(plain, { castId: 'cast:a', uid: WATER, element: 'water', at: [0, 0, 6] });
  reportCast(plain, { castId: 'cast:b', uid: SOUND, element: 'sound', at: [1, 0, 6] });
  plain.frame(4);
  assert.equal(plain.manager.stats.compositions, 0, 'a pair with no reaction does not compose');
});

test('passives attach and detach, are fed by UCSM events and act only through the manager', () => {
  const h = host();
  h.frame(1);
  h.manager.upsertEntity({ id: 'dummy:0', teamId: 'targets', position: [0, 0, 4] });

  assert.throws(() => h.framework.attachPassive('overclock'), /cannot be held by a humanoid/);
  assert.throws(() => h.framework.attachPassive('nope'), /unknown passive/);
  assert.deepEqual(h.framework.attachPassive('thorns'), { player: ['thorns'], wizard: [] });
  h.framework.attachPassive('arcane-focus');
  h.frame(1);
  assert.equal(h.app.aim.rangeScale, 1.2, 'arcane focus widens the aim reach');

  // The dummy strikes the player; thorns answers through a manager hit.
  h.manager.submit({ type: 'hit', element: 'fire', abilityUid: 'test/strike', castId: 'strike:1', ownerId: 'dummy:0', teamId: 'targets', targetIds: ['caster'], position: [0, 0, 0], damage: 2 });
  h.frame(4);
  const thorns = h.applied.find((e) => e.kind === 'damage' && e.abilityUid === 'passive/thorns');
  assert.ok(thorns, 'thorns damage is an outbox effect');
  assert.equal(thorns.targetId, 'dummy:0');
  assert.ok(Math.abs(thorns.amount - 0.6) < 1e-9, '30% of 20 framework damage, at the manager scale');
  assert.ok(h.framework.passiveLog.some((r) => r.passiveId === 'thorns' && r.applied));

  // Kindling: three fire hits from the player release a burst on the target.
  h.framework.attachPassive('kindling');
  h.manager.upsertEntity({ id: 'dummy:1', teamId: 'targets', position: [2, 0, 4] });
  for (let i = 0; i < 3; i++) {
    h.manager.submit({ type: 'hit', element: 'fire', abilityUid: 'collective/ember', castId: `ember:${i}`, ownerId: 'caster', teamId: 'player', targetIds: ['dummy:1'], position: [2, 0, 4] });
    h.frame(2);
  }
  h.frame(2);
  assert.ok(h.applied.some((e) => e.kind === 'damage' && e.abilityUid === 'passive/kindling' && e.targetId === 'dummy:1'), 'kindling burst');

  h.framework.detachPassive('arcane-focus');
  h.framework.detachPassive('thorns');
  h.framework.detachPassive('kindling');
  h.frame(1);
  assert.equal(h.app.aim.rangeScale, 1);
  assert.equal(h.framework.passives.instances().length, 0);
  const before = h.applied.length;
  h.manager.submit({ type: 'hit', element: 'fire', abilityUid: 'test/strike', castId: 'strike:2', ownerId: 'dummy:0', teamId: 'targets', targetIds: ['caster'], position: [0, 0, 0], damage: 2 });
  h.frame(4);
  assert.ok(!h.applied.slice(before).some((e) => String(e.abilityUid).startsWith('passive/')), 'nothing fires once detached');

  // What can and cannot apply here is reported, per passive.
  const rows = h.framework.listPassives();
  assert.equal(rows.length, Object.keys(PASSIVE_LIBRARY).length);
  assert.equal(rows.find((r) => r.id === 'tidal-memory').live, false);
  assert.equal(rows.find((r) => r.id === 'overclock').holdable, false);
  assert.equal(rows.find((r) => r.id === 'thorns').live, true);
});

test('the cooldown the App writes is scaled by a passive, and the wizard holds passives during a duel', () => {
  const h = host();
  h.frame(1);
  assert.equal(h.framework.cooldownScale(), 1);
  // A passive with cooldown.scale (attached as a custom instance through the engine).
  h.framework.passives.attach('caster', { id: 'haste-test', trigger: 'always', stats: { 'cooldown.scale': 0.5 } });
  h.framework._instances.set('caster|haste-test', [...h.framework.passives.instances('caster')][0]?.id ?? 'x');
  h.framework.selected.player.add('haste-test');
  h.framework.update();
  assert.equal(h.framework.cooldownScale(), 0.5);

  // The wizard: its passives attach while a duel is running.
  h.manager.upsertEntity({ id: 'dummy:7', teamId: 'cpu', position: [0, 0, 9] });
  h.app.duel = { mode: 'duel', ownerId: 'dummy:7', round: new DuelRound(), brain: new DuelBrain({ loadout: [] }) };
  h.framework.attachPassive('last-stand', 'wizard');
  h.framework.update();
  assert.ok(h.framework.passives.instances('dummy:7').length === 1);
  h.app.duel.mode = 'off';
  h.framework.update();
  assert.equal(h.framework.passives.instances('dummy:7').length, 0, 'detached when the wizard leaves');
});

function duelSetup({ statuses = ['wet'] } = {}) {
  const manager = new CombatStateManager();
  const app = fakeApp();
  app.character.position.set(0, 0, 9);
  manager.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 9] });
  manager.upsertEntity({ id: 'dummy:9', teamId: 'cpu', position: [0, 0, 0] });
  for (const tag of statuses) manager.entities.get('caster').statuses.push({ tag, stacks: 1, intensity: 1, expiresTick: 1e9, sourceEventId: 'seed' });
  const framework = new SandboxFramework({ app, manager });
  const duel = { mode: 'duel', ownerId: 'dummy:9', wizard: { position: { x: 0, z: 0 } }, round: new DuelRound() };
  app.duel = duel;
  const entry = (uid, shape, range, extra = {}) => ({ id: uid, uid, kind: 'cast', label: uid, range, minRange: 1, cooldown: 3, shape, radius: shape === 'zone' ? 3 : 0.9, castAnim: 'cast1', ...extra });
  return { manager, app, framework, duel, entry };
}

test('the duel framework brain picks a legal cast from the loadout, combo-aware', () => {
  const { framework, duel, entry } = duelSetup();
  const loadout = [entry(SOUND, 'zone', 16), entry(STORM, 'line', 16), entry('codex/maelstrom', 'zone', 4), entry('codex/riptide', 'line', 16)];
  const brain = framework.duelBrain(duel, { difficulty: DIFFICULTIES.archmage, loadout, random: () => 0.5 });
  duel.brain = brain;
  assert.ok(brain instanceof FrameworkDuelBrain);
  assert.equal(brain.kind, 'framework');
  assert.equal(brain.abilities.size, loadout.length, 'every entry compiled');
  brain.cooldowns.set('codex/riptide', 5);
  const sense = { self: { x: 0, z: 0 }, target: { x: 0, z: 9 }, targetVelocity: { x: 0, z: 0 }, threats: [] };
  let windup = null;
  for (let i = 0; i < 300 && !windup; i++) windup = brain.update(1 / 30, sense).windup ?? null;
  assert.ok(windup, 'it winds up a cast');
  const chosen = windup.entry;
  assert.ok(loadout.includes(chosen), 'from the loadout');
  assert.notEqual(chosen.id, 'codex/riptide', 'not one on cooldown');
  assert.notEqual(chosen.id, 'codex/maelstrom', 'not one out of reach');
  assert.equal(chosen.id, STORM, 'storm onto a wet player is the authored combo');
  const table = framework.explain();
  assert.equal(table.brain, 'framework');
  assert.ok(table.rows.length > 0 && table.rows[0].abilityId === STORM);

  // Movement, telegraph and aim stay the classic brain's.
  assert.equal(brain.state, 'windup');
  let release = null;
  for (let i = 0; i < 60 && !release; i++) release = brain.update(1 / 30, sense).release ?? null;
  assert.ok(release && Number.isFinite(release.aim.x));
  assert.ok(brain.cooldowns.get(STORM) > 0);
});

test('duelContext marks vetoed casts as cooling down and enforces minimum range', () => {
  const { framework, entry } = duelSetup({ statuses: [] });
  const a = entry(STORM, 'line', 16, { minRange: 12 });
  const abilities = new Map([[a.id, framework.compileDuelEntry(a)]]);
  const ctx = duelContext({ entries: [a], abilities, self: { id: 'w', position: [0, 0, 0] }, enemies: [{ id: 'caster', position: [0, 0, 9] }], ready: () => false });
  assert.ok(ctx.self.cooldowns[STORM] > 0);
  assert.equal(ctx.canCast(STORM, { kind: 'unit', position: [0, 0, 9] }).ok, false);
  assert.deepEqual(BRAINS, ['classic', 'framework']);
  // Mechanics compile too (self-centred stance/counter read as self casts).
  const stance = framework.compileDuelEntry({ id: 'mechanics/stance/aegis-exemplar', uid: 'mechanics/stance/aegis-exemplar', kind: 'mechanic', family: 'stance', range: 40, radius: 5, cooldown: 18 });
  assert.equal(stance.targeting, 'self');
  assert.equal(stance.element, 'force');
});

test('bridge: window.matrix.framework shape, postMessage ops and URL flags', async () => {
  const messages = [];
  let listener = null;
  const savedWindow = globalThis.window;
  const savedLocation = globalThis.location;
  globalThis.location = { search: '?compose=0&passives=thorns,overclock' };
  globalThis.window = { parent: { postMessage: (m) => messages.push(m) }, addEventListener: (type, fn) => { if (type === 'message') listener = fn; } };
  try {
    const h = host();
    h.frame(1);
    const casts = [];
    const matrix = { cast: async (uid, options) => { casts.push({ uid, options }); return true; } };
    const api = installFrameworkBridge(h.app, h.framework, { matrix });
    assert.equal(matrix.framework, api);
    for (const key of ['kit', 'compile', 'fuse', 'castFused', 'passives', 'ai', 'simulate', 'graph', 'wire', 'state', 'compose']) assert.ok(key in api, key);
    for (const key of ['list', 'attach', 'detach']) assert.equal(typeof api.passives[key], 'function', key);
    assert.equal(typeof api.ai.explain, 'function');
    assert.equal(typeof api.wire.encode, 'function');
    assert.equal(typeof api.wire.decode, 'function');

    // URL flags: compose off, thorns on (overclock refused, not thrown).
    assert.equal(h.framework.composeEnabled, false);
    assert.deepEqual(api.passives.attached().player, ['thorns']);

    assert.equal(api.compile(WATER).id, WATER);
    assert.equal(api.compile({ id: 'x', element: 'fire', effects: [{ op: 'damage', amount: 3 }] }).id, 'x');
    const fused = api.fuse(WATER, STORM);
    assert.equal(fused.ok, true);
    assert.equal(fused.reaction, 'Storm Conduction');
    assert.match(api.graph(STORM), /^<svg /);
    const ev = { eventId: 'e1', type: 'hit', tick: 3, sequence: 1, ownerId: 'caster', actorId: 'caster', teamId: 'player', abilityUid: STORM, castId: 'c1', element: 'storm', mechanic: 'standard', targetIds: ['dummy:0'], position: [1, 0, 2], tags: [], intensity: 1, damage: 1 };
    const bytes = api.wire.encode(ev);
    assert.ok(bytes instanceof Uint8Array);
    assert.equal(api.wire.decode(bytes).abilityUid, STORM);
    const sim = api.simulate([WATER, STORM], { versus: [SOUND], trials: 2 });
    assert.equal(sim.kind, 'duel');
    assert.equal(api.ai.explain().active, false);
    assert.ok(api.kit.abilities.size >= 3);

    const fired = await api.castFused(WATER, STORM);
    assert.deepEqual(casts.map((c) => c.uid), [WATER, STORM]);
    assert.equal(casts[0].options.distance, casts[1].options.distance, 'both on one spot');
    assert.equal(fired.expect, 'Storm Conduction');

    const send = async (data) => { await listener({ data: { matrix: 'framework', ...data } }); return messages.at(-1); };
    assert.equal((await send({ op: 'fuse', a: WATER, b: STORM })).result.reaction, 'Storm Conduction');
    assert.deepEqual((await send({ op: 'passives.attach', id: 'kindling' })).result.player, ['kindling', 'thorns']);
    assert.deepEqual((await send({ op: 'passives.detach', id: 'thorns' })).result.player, ['kindling']);
    assert.equal((await send({ op: 'passives.list' })).result.length, Object.keys(PASSIVE_LIBRARY).length);
    assert.equal((await send({ op: 'compose', options: { enabled: true, window: 1.5 } })).result.window, 1.5);
    assert.equal(h.framework.composeEnabled, true);
    assert.equal((await send({ op: 'compile', uid: STORM })).result.id, STORM);
    assert.match((await send({ op: 'graph', uid: WATER })).result, /^<svg /);
    assert.ok((await send({ op: 'encode', event: ev })).result instanceof Uint8Array);
    assert.equal((await send({ op: 'explain' })).result.active, false);
    assert.equal((await send({ op: 'state' })).result.compose.enabled, true);
    const bad = await send({ op: 'passives.attach', id: 'overclock' });
    assert.match(bad.error, /humanoid/);
    assert.ok(messages.every((m) => m.matrix === 'framework' && m.pack === 'sandbox'));
  } finally {
    globalThis.window = savedWindow;
    globalThis.location = savedLocation;
  }
});

test('the kit builds from the live catalog with zero compile errors', async () => {
  const app = fakeApp();
  const catalog = sandboxCatalog(app);
  assert.equal(catalog.length, ELEMENTS.length, 'every native castable described');
  for (const p of catalog) assert.equal(p.format, 'collective-ability-preset@1');
  const framework = new SandboxFramework({ app, manager: new CombatStateManager() });
  const kit = await framework.buildKit({ idle: false });
  assert.deepEqual(kit.errors, []);
  assert.equal(kit.abilities.size, ELEMENTS.length);
  assert.equal(framework.kitState.built, true);
  // Elements come from the sandbox's own element map.
  assert.equal(kit.get(WATER).element, 'water');
  assert.equal(kit.get(STORM).element, 'storm');
  assert.equal(kit.get(WATER).delivery, 'zone');
  assert.equal(presetForUid(app, 'nope'), null);

  // Every live castable of every pack (hosted packs included), as the catalog ships them.
  const library = JSON.parse(readFileSync(new URL('../presets/library.json', import.meta.url)));
  const live = Object.values(library.presets);
  const all = new SandboxFramework({ manager: new CombatStateManager(), catalog: () => live });
  const full = all.buildKitNow();
  assert.deepEqual(full.errors, []);
  assert.equal(full.abilities.size, live.length);
});

test('balance data is handed to the compiler only when it has a setter, and never breaks the kit', async () => {
  const framework = new SandboxFramework({ app: fakeApp(), manager: new CombatStateManager() });
  let fetched = 0;
  const fetchFn = async () => { fetched++; return { ok: false, status: 404 }; };
  const result = await framework.loadBalance({ fetch: fetchFn });
  const setter = ['setBalanceData', 'loadBalanceData', 'useBalanceData'].find((n) => typeof compilerApi[n] === 'function');
  if (setter) {
    assert.equal(fetched, 1);
    assert.match(result, /not found/);
  } else {
    assert.equal(fetched, 0, 'nothing is fetched while the compiler has no setter');
    assert.match(result, /no balance setter/);
  }
  const kit = await framework.buildKit({ idle: false });
  assert.deepEqual(kit.errors, []);
});
