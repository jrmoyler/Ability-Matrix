// Live arena integration (packs/sandbox/src/metamorphosis/live.js), headless:
// a real UCSM CombatStateManager, Genesis world and Catalyst bridge behind a
// minimal stand-in for the sandbox App (the PackAdapter's tracked casts and
// attribution scope, a dummy field). No browser: presentation only builds
// three.js objects, nothing is rendered.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Group, Vector3 } from 'three';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { installLiveMetamorphosis } from '../packs/sandbox/src/metamorphosis/live.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { ElementalWorldEngine, CastableWorldBridge } from '../packs/sandbox/src/world/genesis/index.js';
import { CombatWorldBridge } from '../packs/sandbox/src/catalyst/CombatWorldBridge.js';
import { Dummy } from '../packs/sandbox/src/combat/Dummy.js';

const registry = createGenomeRegistry(CASTABLES);
const DT = 1 / 30;

/** A vendored line cast as the packs shape it: AbilityPhase lifecycle, front at `u`. */
function vendoredCast({ origin = [0, 0], direction = [0, 1], length = 13, speed = 24 } = {}) {
  return {
    phase: 'travel', u: 0, length, speed, group: new Group(),
    origin: new Vector3(origin[0], 0, origin[1]), direction: new Vector3(direction[0], 0, direction[1]), position: new Vector3(origin[0], 0, origin[1]),
    get isActive() { return this.phase !== 'idle' && this.phase !== 'done'; },
    pointAt(s, out) { return out.copy(this.origin).addScaledVector(this.direction, s * this.length); },
    update(dt) { if (this.phase !== 'travel') return; this.u = Math.min(1, this.u + (this.speed * dt) / this.length); this.pointAt(this.u, this.position); if (this.u >= 1) this.phase = 'impact'; }
  };
}

function arena() {
  const manager = new CombatStateManager();
  const world = new ElementalWorldEngine({ seed: 7 });
  const genesis = new CastableWorldBridge({ manager, engine: world, emitFeedback: false });
  const catalyst = new CombatWorldBridge({ manager, world, genesisBridge: genesis });
  manager.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0], health: 1 });
  manager.upsertEntity({ id: 'dummy:0', teamId: 'targets', position: [0, 0, 8], health: 1 });
  const combat = { manager, _tracked: new Set(), _meta: new Map(), scope: null };
  const field = { findTargets(x, z, r, out = []) { out.length = 0; out.push('body'); return out; }, findBodies(x, z, r, out = []) { out.length = 0; out.push('body'); return out; } };
  const app = { combat, catalyst, worldState: { engine: world }, dummies: field, scene: new Scene(), aim: { facing: 0 }, paused: false };
  const live = installLiveMetamorphosis(app, { registry });
  let n = 0;
  const cast = (uid, element, ability) => {
    const castId = `cast:${++n}`;
    combat._tracked.add(ability);
    combat._meta.set(ability, { uid, element, castId });
    manager.submit({ type: 'cast-start', element, abilityUid: uid, castId, ownerId: 'caster', teamId: 'player', position: [ability.origin.x, 0, ability.origin.z] });
    return castId;
  };
  /** One sandbox frame: casts step, UCSM steps (cast-start → shadow), Metamorphosis steps. */
  const frame = () => {
    for (const a of [...combat._tracked]) { if (!a.isActive) { combat._tracked.delete(a); continue; } a.update(DT); }
    manager.advance();
    live.update(DT);
  };
  return { manager, world, catalyst, combat, field, app, live, cast, frame };
}

/** A mesh that would put pixels on screen: a body mesh, or an instanced pool with instances queued. */
const drawsSomething = (o) => o.isMesh && o.visible && (o.geometry?.isInstancedBufferGeometry ? o.geometry.instanceCount > 0 : (o.count ?? 1) > 0);

test('metamorphosis live: an unmutated shadow is invisible, silent and retired when its vendored cast lands', () => {
  const a = arena();
  a.live.enable(['storm/leader-fork']); // nothing that a fire cast can carry
  const ability = vendoredCast();
  const castId = a.cast('codex/solarlash', 'fire', ability);
  const submitted = [];
  const inner = a.manager.submit;
  a.manager.submit = (e, r) => { submitted.push(e); return inner(e, r); };
  a.frame();
  assert.equal(a.live.state().shadows, 1, 'the cast is shadowed');
  for (let i = 0; i < 30 && ability.u < 1; i++) {
    a.frame();
    assert.equal(a.live.state().transferred, 0);
    // the renderer is never handed a silent shadow (no double visuals)
    assert.equal(a.app.scene.getObjectByName('Metamorphosis').children.filter(drawsSomething).length, 0);
  }
  assert.equal(ability.u, 1);
  assert.equal(a.live.state().instances, 0, 'the shadow ends with its vendored cast instead of flying on to the genome range');
  assert.equal(a.live.state().shadows, 0);
  assert.ok(ability.group.visible && ability.phase === 'impact', 'the vendored cast is left alone');
  assert.equal(submitted.filter(e => e.tags?.includes('metamorphosis')).length, 0, 'a shadow emits nothing');
  // the vendored cast's own UCSM events still pass
  const id = a.manager.submit({ type: 'terrain-impact', element: 'fire', abilityUid: 'codex/solarlash', castId, ownerId: 'caster', teamId: 'player', position: [0, 0, 13], shape: { kind: 'disc', x: 0, z: 13, r: 1 } });
  assert.ok(id);
  a.live.disable();
});

test('metamorphosis live: transfer retires the vendored cast, drops its events and mutes its pack-local dummy reactions', () => {
  const a = arena();
  a.live.enable(['fire/ignition-front']);
  const ability = vendoredCast();
  const castId = a.cast('codex/solarlash', 'fire', ability);
  for (let i = 0; i < 20 && !a.live.state().transferred; i++) a.frame();
  assert.equal(a.live.state().transferred, 1, 'ignition front takes the cast over after 4 m of dry ground');
  assert.equal(ability.phase, 'done', 'the vendored cast is retired through its own lifecycle (its manager destroys it)');
  assert.equal(ability.group.visible, false);
  const shadow = a.live.engine.live().find(i => i.castId === castId);
  // the phenotype body appears at full size on its first frame, not scaled in from zero (no pop)
  const bodies = a.app.scene.getObjectByName('Metamorphosis').children.filter(o => o.isMesh && !o.geometry?.isInstancedBufferGeometry);
  assert.equal(bodies.length, 1, 'one body replaces the vendored visual');
  assert.ok(Math.min(bodies[0].scale.x, bodies[0].scale.y, bodies[0].scale.z) > 0.2, `body scale ${bodies[0].scale.toArray()}`);
  assert.ok(Math.hypot(shadow.position[0] - ability.position.x, shadow.position[2] - ability.position.z) < 0.6, 'the phenotype continues from the vendored front');
  // the vendored cast's own combat output for this castId is dropped
  assert.equal(a.manager.submit({ type: 'hit', element: 'fire', abilityUid: 'codex/solarlash', castId, ownerId: 'caster', teamId: 'player', targetIds: ['dummy:0'] }), null);
  // pack-local reactions in that cast's attribution scope are refused…
  const body = { alive: true, parts: [], state: 'alive' };
  a.combat.scope = { castId, uid: 'codex/solarlash' };
  assert.equal(Dummy.prototype.kill.call(body, 0, 1, {}), false);
  assert.equal(Dummy.prototype.freeze.call(body), false);
  assert.deepEqual(a.field.findTargets(0, 0, 3, []), []);
  assert.deepEqual(a.field.findBodies(0, 0, 3, []), []);
  // …but not a reaction's, nor another cast's
  a.combat.scope = { castId: 'cast:other', uid: 'codex/solarlash' };
  assert.deepEqual(a.field.findTargets(0, 0, 3, []), ['body']);
  a.combat.scope = null;
  a.combat._tracked.delete(ability);
  // the engine's hits are the cast's only damage, and each is committed once
  const committed = [];
  a.manager.onEvent(e => { if (e.type === 'hit') committed.push(e); });
  for (let i = 0; i < 40; i++) a.frame();
  assert.ok(committed.length >= 1);
  assert.ok(committed.every(e => e.tags.includes('metamorphosis')));
  const total = committed.reduce((s, e) => s + e.damage, 0);
  assert.ok(Math.abs((1 - a.manager.entities.get('dummy:0').health) - total) < 1e-9, 'health lost equals the committed hits, once');
  a.live.disable();
});

test('metamorphosis live: a UCSM interrupt cancels the interrupted caster’s instances, not the interrupter’s', () => {
  const a = arena();
  a.live.enable(['fire/ignition-front']);
  const ability = vendoredCast();
  a.cast('codex/solarlash', 'fire', ability);
  for (let i = 0; i < 8; i++) a.frame();
  assert.equal(a.live.state().instances, 1);
  a.manager.submit({ type: 'interrupt', element: 'force', abilityUid: 'test/interrupt', ownerId: 'dummy:0', teamId: 'targets', targetIds: ['caster'] });
  a.frame();
  assert.equal(a.live.state().instances, 0);
  assert.ok(a.live.engine.cancelled.size >= 1, 'cancelled casts are never respawned');
  a.live.disable();
});

test('metamorphosis live: disable restores submit, the Catalyst step and the dummy hooks exactly', () => {
  const a = arena();
  const submit = a.manager.submit, step = a.catalyst.engine.step, kill = Dummy.prototype.kill, find = a.field.findTargets;
  a.live.enable(['fire/ignition-front']);
  assert.notEqual(a.manager.submit, submit);
  a.live.disable();
  assert.equal(a.manager.submit, submit);
  assert.equal(a.catalyst.engine.step, step);
  assert.equal(Dummy.prototype.kill, kill);
  assert.equal(a.field.findTargets, find);
  // enabling twice never stacks wrappers
  a.live.enable([]); a.live.enable([]); a.live.disable();
  assert.equal(a.manager.submit, submit);
  assert.equal(a.catalyst.engine.step, step);
  assert.equal(Dummy.prototype.kill, kill);
});

test('metamorphosis live: a range-end mutation fires where a short cast was aimed, not only at maximum range', () => {
  const a = arena();
  a.live.enable(['frost/rime-dendrite']);
  const ability = vendoredCast({ length: 10, speed: 11 }); // the avalanche genome flies about 11 m/s; aimed at 10 m, well short of its 22 m range
  const castId = a.cast('codex/avalanche', 'frost', ability);
  let frames = 0;
  for (; frames < 40 && !a.live.state().transferred; frames++) a.frame();
  assert.equal(a.live.state().transferred, 1, 'the lattice forms at the aimed range-end');
  const inst = a.live.engine.live().find(i => i.castId === castId);
  assert.ok(inst, 'the mutated phenotype is live');
  assert.ok(Math.hypot(inst.position[0], inst.position[2]) < 11.5, `formed near 10 m, at ${inst.position}`);
  a.live.disable();
});

test('a line contact is arbitrated before the vendored knockdown, even between ticks', () => {
  const a = arena();
  a.live.enable(['frost/rime-dendrite']);
  try {
    const ability = vendoredCast({ speed: 40 });
    const castId = a.cast('codex/avalanche', 'frost', ability);
    a.frame();
    const dummy = {
      get alive() { return this.state === 'alive'; },
      state: 'alive', position: new Vector3(0, 0, 8), parts: [], _takesBlow: () => true,
      mixer: { stopAllAction() {} }, root: { updateWorldMatrix() {} }, _fall() {}
    };
    a.combat._dummyId = () => 'dummy:0';
    a.combat.scope = a.combat._meta.get(ability);
    assert.equal(Dummy.prototype.kill.call(dummy, 0, 1, {}), false);
    a.combat.scope = null;
    a.live.update(DT / 2);
    assert.equal(a.live.state().transferred, 0);
    a.live.update(DT / 2);
    const inst = a.live.engine.live().find(i => i.castId === castId);
    assert.equal(a.live.state().transferred, 1);
    assert.equal(inst.phenotype.delivery, 'field');
    assert.deepEqual(inst.position, [0, 0, 8]);
    assert.equal(ability.phase, 'done');
    assert.equal(dummy.alive, true);
    for (let i = 0; i < 45; i++) a.frame();
    assert.ok(inst.accounting.hits >= 2);
    assert.equal(inst.state, 'active');
    for (let i = 0; i < 18; i++) a.frame();
    assert.equal(a.live.state().instances, 0);
  } finally { a.live.disable(); }
});

test('a transfer releases its own grip once, respecting reassignment', () => {
  const a = arena();
  a.live.enable(['fire/ignition-front']);
  try {
    const ability = vendoredCast();
    const castId = a.cast('codex/solarlash', 'fire', ability);
    const other = vendoredCast({ length: 30 });
    const nextId = a.cast('codex/avalanche', 'frost', other);
    const body = () => ({ state: 'dead', releases: 0, release() { this.releases++; } });
    const own = body(), shared = body();
    a.combat.scope = { castId };
    Dummy.prototype.hold.call(own);
    Dummy.prototype.hold.call(shared);
    a.combat.scope = { castId: nextId };
    Dummy.prototype.hold.call(shared);
    a.combat.scope = null;
    for (let i = 0; i < 10; i++) a.frame();
    assert.equal(own.releases, 1);
    assert.equal(shared.releases, 0);
    a.live.reset();
    assert.equal(shared.releases, 1);
    assert.equal(own.releases, 1);
  } finally { a.live.disable(); }
});

test('same-tick split and suppressed split leave mutually exclusive terrain and impact ownership', async () => {
  const { ElementVolumetrics } = await import('../packs/sandbox/src/effects/ElementVolumetrics.js');
  for (const suppressed of [false, true]) {
    const a = arena();
    a.live.enable(['crystal/facet-split']);
    a.app.metamorphosis = a.live;
    const fx = new ElementVolumetrics(a.app);
    const bursts = [], events = [];
    fx.burst = (_, kind) => bursts.push(kind);
    a.manager.onEvent(e => { events.push(e); fx.observe(e); });
    try {
      const ability = vendoredCast({ length: 3, speed: 45 });
      const abilityUid = 'codex/facetvolley', element = 'crystal';
      const castId = a.cast(abilityUid, element, ability);
      fx.track(ability, { castId, element, isLine: true });
      a.frame();
      if (suppressed) a.live.engine.suppress('m:' + castId, 5);
      ability.update(DT);
      fx.update(DT);
      const event = { type: 'terrain-impact', castId, element, abilityUid, ownerId: 'caster', teamId: 'player',
        position: [0, 0, 3], shape: { kind: 'disc', x: 0, z: 3, r: 1 } };
      a.manager.submit(event);
      if (suppressed) a.manager.submit(event);
      a.manager.advance();
      assert.equal(a.manager.regions.size, 0);
      a.live.update(DT);
      a.frame();
      const expected = suppressed ? 1 : 0;
      assert.equal(events.filter(e => e.type === 'terrain-impact').length, expected);
      assert.equal(bursts.filter(kind => kind === 'impact').length, expected);
      assert.equal(a.manager.regions.size, expected);
      assert.equal(a.live.engine.stats.mutations, 1 - expected);
    } finally { a.live.disable(); fx.dispose(); }
  }
});

test('metamorphosis live: interrupted travelling fields never spawn on a later landing',()=>{
  const a=arena();
  a.live.enable([]);
  const uid='atlas/echoes';
  a.cast(uid,registry.get(uid).element,vendoredCast());
  a.frame();
  a.manager.submit({type:'interrupt',element:'force',abilityUid:'test/interrupt',ownerId:'dummy:0',teamId:'targets',targetIds:['caster']});
  for(let i=0;i<21;i++)a.frame();
  assert.equal(a.live.state().instances,0);
  a.live.disable();
});

test('a committed pack hit can charge Sanguine Apotheosis without reapplying the original damage',()=>{
  const a = arena(), uid='codex/baptism', castId='blood-field';
  a.live.enable(['blood/sanguine-apotheosis']);
  const engine=a.live.engine;
  const id=engine.spawn({uid,castId,ownerId:'caster',teamId:'player',position:[0,0,8],direction:[0,1]});
  const hit = {type:'hit',element:'blood',castId,ownerId:'caster',teamId:'player',abilityUid:uid,
    targetIds:['dummy:0'],position:[0,0,8],damage:0.45};
  a.manager.submit(hit);
  a.frame();
  const inst=engine.instances.get(id);
  assert.equal(inst.accounting.hits,1);
  assert.ok(inst.accounting.damageDealt>=400000);
  assert.equal(a.manager.entities.get('dummy:0').health,0.55);
  for(let i=0;i<13;i++) a.frame();
  assert.equal(inst.mutations.applied['blood/sanguine-apotheosis'],1);
});

test('live lock visuals can resolve moving UCSM target anchors', async t=>{
  const { MetamorphosisPresentation } = await import('../packs/sandbox/src/metamorphosis/presentation.js');
  const a=arena();
  a.live.enable(['tech/smart-seeker']);
  t.after(()=>a.live.disable());
  const spy=t.mock.method(MetamorphosisPresentation.prototype,'sync');
  a.frame();
  const view=spy.mock.calls.at(-1).this;
  assert.deepEqual(view.positionOf('dummy:0').toArray(),[0,.9,8]);
  a.manager.setPosition('dummy:0',3,0,4);
  a.frame();
  assert.deepEqual(view.positionOf('dummy:0').toArray(),[3,.9,4]);
  assert.equal(view.positionOf('removed'),null);
});
