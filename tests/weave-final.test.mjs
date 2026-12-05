import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { WEAVE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveVariants.js';
import { circuitAim } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveFinal.js';

function arena(slug, order = [0, 1, 2]) {
  const m = new CombatStateManager(),
    s = new MechanicSystems(m);
  const uid = 'mechanics/weave/' + slug,
    p = WEAVE_VARIANTS.find((v) => v.uid === uid);
  const owner = m.upsertEntity({ id: 'caster', teamId: 'player', health: 10, position: [0, 0, -4] });
  const entity = (id, x, z, teamId = 'enemy') => m.upsertEntity({ id, teamId, position: [x, 0, z], health: 10 });
  const run = (n) => {
    for (let i = 0; i < n; i++) m.advance();
  };
  const positions = [
    [-3, 0, 0],
    [3, 0, 0],
    [0, 0, 4]
  ];
  for (const i of order)
    assert.equal(
      s.weave.activate({ id: 'node' + i, ownerId: 'caster', family: 'weave', uid, position: positions[i] }),
      null
    );
  run(1);
  const release = () => run(s.t(p.windup) + 2);
  const cue = () => m.cues.findLast((c) => c.uid === uid && c.circuitPhase === 'payoff');
  const shoot = (tags = ['projectile'], targetIds = ['caster']) =>
    m.submit({
      type: 'hit',
      abilityUid: 'fixture',
      ownerId: 'shooter',
      teamId: 'enemy',
      targetIds,
      damage: 1,
      element: 'fire',
      tags,
      sourcePosition: [0, 0, 3]
    });
  return { s, m, p, owner, entity, run, release, cue, shoot, positions };
}

test('null seam severs a construct crossing the graph, preserving bypass attacks and other targets', () => {
  const { m, owner, entity, run, release, shoot, cue } = arena('nullspace-topology');
  entity('shooter', 0, 3);
  entity('outside', 1, 20, 'player');
  shoot(['construct', 'uncounterable']);
  run(1);
  assert.equal(owner.health, 9);
  shoot(['melee']);
  run(1);
  assert.equal(owner.health, 8);
  shoot(['construct'], ['caster', 'outside']);
  run(1);
  assert.equal(owner.health, 8);
  assert.equal(m.entities.get('outside').health, 9);
  release();
  assert.equal(cue().prevented, 1);
});
test('conduit converts actual vitality leaving a foe into bounded health then energy', () => {
  const { s, owner, entity, release, cue } = arena('hemodynamic-conduit');
  owner.health = 9.92;
  s.actor('caster').energy = 20;
  const target = entity('target', 0, 0);
  target.shields = 0.16;
  release();
  assert.equal(target.health, 9.6);
  assert.equal(owner.health, 10);
  assert.ok(Math.abs(cue().recovered - 0.08) < 1e-6);
  assert.ok(Math.abs(cue().energy - 1.44) < 1e-6);
});
test('compiler distinguishes all six placement orders at the same three coordinates', () => {
  const outcomes = new Set();
  for (const order of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0]
  ]) {
    const { cue, release, entity, m, p } = arena('runic-compiler', order);
    entity('target', 0, 0);
    release();
    const e = m.recentEvents.find((e) => e.abilityUid === p.uid && e.type === 'hit');
    assert.equal(e.element, cue().element);
    outcomes.add(e.element);
  }
  assert.equal(outcomes.size, 6);
});
test('false corridor returns the far support to aim selection, until the supporting graph opens', () => {
  const { m, s, entity, release, cue } = arena('impossible-geometry');
  entity('shooter', 0, 3);
  const real = { x: 0, z: 0 };
  assert.deepEqual(circuitAim(s, real, 'shooter'), { x: 0, z: 4 });
  release();
  assert.deepEqual(cue().position, [0, 0, 4]);
  s.cancel('caster');
  assert.equal(circuitAim(s, real, 'shooter'), real);
  assert.equal(m.entities.get('caster').health, 10);
});
test('recorded location restores the same moving rider and a broken span cancels its pending rewind', () => {
  for (const broken of [false, true]) {
    const { m, s, entity, run, release, cue } = arena('chronometric-lattice');
    const body = entity('rider', 0, 0);
    run(1);
    m.setPosition(body.id, 0.9, 0, -1.2);
    if (broken) s.cancel('caster');
    release();
    assert.deepEqual(body.position, broken ? [0.9, 0, -1.2] : [0, 0, 0]);
    if (!broken) assert.equal(cue().travel, 1.5);
  }
});
test('riding a vector rail traverses its span once on entry, never oscillating between endpoints', () => {
  const { entity, release, run, cue } = arena('vector-rail');
  const rider = entity('rider', -0.5, 0, 'player');
  release();
  run(3);
  assert.ok(
    rider.position[0] > -0.5 && rider.position[0] < 3,
    'actual positions interpolate across separate combat ticks'
  );
  run(10);
  assert.deepEqual(rider.position, [3, 0, 0]);
  assert.equal(cue().travel, 3.5);
  run(100);
  assert.deepEqual(rider.position, [3, 0, 0]);
});
test('all transmitters share the same acquired target, even when it leaves the spotted lane', () => {
  const { m, entity, run, release, cue } = arena('distributed-combat-network');
  const body = entity('scouted', 0, 0);
  run(1);
  m.setPosition(body.id, 0, 0, 1.3);
  const idle = entity('idle', 1.8, 2);
  release();
  assert.equal(cue().rays.length, 3);
  assert.equal(body.health, 8.65);
  assert.equal(idle.health, 10);
});
test('truss distributes the impact once and returns only absorbed damage to its source', () => {
  const { m, owner, entity, shoot, run, release, cue } = arena('kinetic-truss');
  m.setPosition(owner.id, 0, 0, 0);
  const foe = entity('shooter', 0, 3);
  shoot();
  run(1);
  assert.equal(owner.health, 9.55);
  assert.equal(foe.health, 10);
  release();
  assert.equal(foe.health, 9.45);
  assert.equal(cue().amount, 0.55);
});

test('one-click weaves complete in an empty arena after another recipe retires the practice target', async () => {
  const { MechanicAutoCast } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  const { Vector3 } = await import('three');
  for (const p of WEAVE_VARIANTS.filter((p) => p.windup)) {
    const m = new CombatStateManager(),
      s = new MechanicSystems(m);
    m.upsertEntity({ id: 'caster', teamId: 'player', health: 5 });
    m.upsertEntity({ id: 'practice-attacker', teamId: 'targets', health: 1, alive: false });
    const app = {
      character: { position: new Vector3(), facing: 0 },
      dummies: { ownSlots: [] },
      combat: { manager: m }
    };
    const h = {
      systems: s,
      adapter: { enabled: true },
      app,
      clear: () => s.reset(),
      cast: (family, position, direction, action, uid) => s.command({ family, position, direction, action, uid })
    };
    app.combat.mechanics = h;
    const auto = new MechanicAutoCast(h);
    auto.ahead = (x, z) => [x, 0, z];
    auto._frames = async (n) => {
      for (let i = 0; i < n; i++) m.advance();
    };
    auto._seconds = async (seconds) => auto._frames(s.t(seconds));
    const result = await auto.cast(p.uid);
    assert.equal(result.ok, true, p.name + ' ' + result.reason);
    assert.ok(
      m.cues.some((c) => c.uid === p.uid && c.circuitPhase === 'payoff'),
      p.name
    );
    assert.equal(m.entities.get('practice-attacker').alive, false, p.name);
  }
});

test('two rail riders can each board once, then must leave before boarding again', () => {
  const { m, entity, run } = arena('vector-rail');
  const first = entity('first-rider', -1, 0);
  const second = entity('second-rider', 1, 0);
  run(170);
  assert.deepEqual(first.position, [3, 0, 0]);
  assert.deepEqual(second.position, [-3, 0, 0]);
  const anchors = [...m.anchors.values()];
  const lastPayoff = Math.max(...anchors.map(a => a.lastCircuitPayoff ?? 0));
  run(60);
  assert.equal(Math.max(...anchors.map(a => a.lastCircuitPayoff ?? 0)), lastPayoff);
  m.setPosition('first-rider', 0, 0, -3);
  run(1);
  m.setPosition('first-rider', 1, 0, 0);
  run(40);
  assert.deepEqual(first.position, [-3, 0, 0]);
});
