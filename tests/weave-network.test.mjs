import assert from 'node:assert/strict';
import test from 'node:test';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { WEAVE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveVariants.js';

function arena(behavior) {
  const m = new CombatStateManager(),
    s = new MechanicSystems(m);
  const p = WEAVE_VARIANTS.find((x) => x.behavior === behavior);
  const entity = (id, x, z, teamId = 'foe') => m.upsertEntity({ id, position: [x, 0, z], teamId, health: 10 });
  const owner = entity('caster', -2, -2, 'player');
  const anchor = (id, x, z) =>
    assert.equal(
      s.weave.activate({ id, ownerId: 'caster', family: 'weave', uid: p.uid, position: [x, 0, z] }),
      null
    );
  anchor('a', 0, 0);
  anchor('b', 8, 0);
  const close = () => anchor('c', 4, 6);
  const run = (ticks = 1) => {
    for (let i = 0; i < ticks; i++) m.advance();
  };
  const shot = (tags = ['projectile'], extra = {}) =>
    m.submit({
      type: 'hit',
      ownerId: 'archer',
      teamId: 'foe',
      element: 'fire',
      abilityUid: 'drill',
      targetIds: ['caster'],
      damage: 1,
      tags,
      ...extra
    });
  return { m, s, p, owner, entity, close, run, shot };
}

test('standing waves require two connecting edges at a junction and miss the empty middle', () => {
  const { p, s, entity, close, run } = arena('standing-wave');
  const junction = entity('junction', 0.5, 0.1),
    middle = entity('middle', 4, 0);
  run();
  assert.equal(junction.health, 10);
  close();
  run(s.t(p.pulse));
  assert.equal(junction.health, 10 - p.damage);
  assert.equal(middle.health, 10);
});
test('worldroot lanes heal wounded friends and entangle enemies, bounded at full health', () => {
  const { p, s, entity, run } = arena('root-conduit');
  const ally = entity('ally', 3, 0, 'player'),
    enemy = entity('enemy', 4, 0);
  ally.health = 9.96;
  run();
  assert.equal(ally.health, 10);
  assert.equal(enemy.health, 10 - p.damage);
  assert.ok(enemy.statuses.some((status) => status.tag === 'entangled'));
  run(s.t(p.pulse));
  assert.equal(ally.health, 10);
});
test('the plague front travels along each link, striking each actor once per cycle', () => {
  const { p, s, entity, run } = arena('contamination');
  const near = entity('near', 0.1, 0),
    far = entity('far', 7.8, 0);
  run();
  assert.equal(near.health, 10 - p.damage);
  assert.equal(far.health, 10);
  run(s.t(p.pulse) - 1);
  assert.equal(near.health, 10 - p.damage);
  assert.equal(far.health, 10 - p.damage);
});
test('helios collectors converge on one lane target with a ray per visible anchor', () => {
  const { p, entity, run, close, m } = arena('solar-focus');
  const first = entity('first', 2, 0),
    second = entity('second', 6, 0);
  close();
  run();
  assert.equal(first.health, 10 - 3 * p.damage);
  assert.equal(second.health, 10);
  assert.equal(m.cues.find((c) => c.weaveEffect === p.behavior).rays.length, 3);
});
test('sanctified crossings protect only friendly occupants of a live lane', () => {
  const { p, m, s, owner, entity, run, shot } = arena('sanctuary');
  m.setPosition('caster', 2, 0, 0);
  entity('archer', 2, -4);
  run();
  shot();
  run();
  assert.equal(owner.health, 10 - (1 - p.reduction));
  s.cancel('caster');
  shot();
  run();
  assert.equal(owner.health, 9 - (1 - p.reduction));
});
test('stellar strike uses the actual anchor centroid and requires a closed triangle', () => {
  const { p, s, entity, close, run } = arena('stellar-strike');
  const center = entity('center', 4, 2),
    edge = entity('edge', 4, 0);
  run();
  assert.equal(center.health, 10);
  close();
  run(s.t(p.pulse));
  assert.equal(center.health, 10 - p.damage);
  assert.equal(edge.health, 10);
});
test('a gravity span diverts intersecting hostile projectiles only; a distant trajectory and an uncounterable shot land', () => {
  const { m, owner, entity, run, shot } = arena('equilibrium');
  m.setPosition('caster', 4, 0, 3);
  entity('archer', 4, -4);
  run();
  shot();
  run();
  assert.equal(owner.health, 10);
  shot(['projectile', 'uncounterable']);
  run();
  assert.equal(owner.health, 9);
  m.setPosition('caster', 12, 0, 3);
  m.setPosition('archer', 12, 0, -3);
  shot();
  run();
  assert.equal(owner.health, 8);
});
test('shadow step triggers on entry, follows the lane, and briefly conceals the owner before releasing them', () => {
  const { m, s, owner, entity, run, shot } = arena('shadow-step');
  entity('archer', 3, -3);
  run();
  m.setPosition('caster', 2, 0, 0);
  run();
  assert.deepEqual(owner.position, [8, 0, 0]);
  assert.equal(m.effects.filter((e) => e.kind === 'weave-step').length, 1);
  shot();
  run();
  assert.equal(owner.health, 10);
  run(s.t(0.66));
  shot();
  run();
  assert.equal(owner.health, 9);
  assert.equal(m.effects.filter((e) => e.kind === 'weave-step').length, 1);
});
