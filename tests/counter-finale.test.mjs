import assert from 'node:assert/strict';
import test from 'node:test';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MECHANIC_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';

function arena(slug) {
  const m = new CombatStateManager(),
    s = new MechanicSystems(m),
    uid = 'mechanics/counter/' + slug;
  const caster = m.upsertEntity({ id: 'caster', teamId: 'blue', health: 10 });
  const foe = m.upsertEntity({ id: 'foe', teamId: 'red', position: [3, 0, 0], health: 10 });
  const preset = MECHANIC_VARIANTS[uid];
  assert.ok(s.command({ family: 'counter', uid }).ok);
  for (let i = 0; i < 10 && !s.counter.windows.has('caster'); i++) m.advance();
  assert.ok(s.counter.windows.has('caster'));
  const hit = (props = {}) => {
    m.submit({
      type: 'hit',
      ownerId: foe.id,
      teamId: foe.teamId,
      targetIds: [caster.id],
      abilityUid: 'practice/test',
      ...preset.practiceHit,
      ...props
    });
    m.advance();
  };
  return { s, m, caster, foe, hit, uid, preset };
}

test('Mass Reversal drops an airborne opponent and shocks only nearby enemies', () => {
  const { m, caster, foe, hit } = arena('mass-reversal');
  m.setPosition('foe', 3, 2, 0);
  const near = m.upsertEntity({ id: 'second', teamId: 'red', position: [4.5, 0, 0], health: 10 });
  const ally = m.upsertEntity({ id: 'ally', teamId: 'blue', position: [4, 0, 0], health: 10 });
  hit();
  m.advance();
  assert.deepEqual(foe.position, [3, 0, 0]);
  assert.equal(foe.statuses.at(-1).tag, 'heavy');
  assert.equal(near.health, 9.58);
  assert.equal(ally.health, 10);
  assert.equal(caster.health, 10);
});

test('Nocturne emerges behind the actual shooter; cover prevents the step', () => {
  for (const blocked of [false, true]) {
    const { s, m, caster, hit, foe } = arena('nocturne-riposte');
    if (blocked)
      s.worldshape.regions.set('wall', {
        id: 'wall',
        ownerId: 'caster',
        family: 'worldshape',
        uid: 'mechanics/worldshape/continental-uprising',
        direction: [0, 0, 1],
        position: [2, 0, 0],
        expiresTick: 300,
        ridges: [{ kind: 'disc', x: 2, z: 0, r: 0.4 }],
        nextPulse: 300
      });
    hit();
    m.advance();
    assert.deepEqual(caster.position, blocked ? [0, 0, 0] : [4, 0, 0]);
    const damage = m.effects.find((e) => e.kind === 'damage' && e.targetId === foe.id);
    assert.deepEqual(damage.from, [caster.position[0], caster.position[2]]);
  }
});

test('Null cancels exactly one touching hostile construct and preserves ally and terrain', () => {
  const { m, hit } = arena('null-verdict');
  const spawn = (id, team, tag, x) =>
    m.submit({
      eventId: id,
      type: 'spawn',
      ownerId: team === 'blue' ? 'caster' : 'foe',
      teamId: team,
      element: 'tech',
      abilityUid: 'test/device',
      tags: [tag],
      shape: { kind: 'disc', x, z: 0, r: 0.5 }
    });
  spawn('ally', 'blue', 'construct', 0);
  spawn('remote', 'red', 'construct', 4);
  spawn('floor', 'red', 'terrain', 0);
  spawn('first', 'red', 'construct', 0);
  spawn('second', 'red', 'construct', 0);
  hit();
  assert.deepEqual([...m.regions.keys()], ['rg:ally', 'rg:remote', 'rg:floor', 'rg:second']);
});

test('Null can sever an actual hostile weave anchor', () => {
  const { s, m, hit } = arena('null-verdict');
  const anchor = {
    id: 'real-anchor',
    uid: 'mechanics/weave/infernal-circuit',
    family: 'weave',
    ownerId: 'foe',
    position: [0.5, 0, 0],
    direction: [0, 0, 1]
  };
  assert.equal(s.weave.activate(anchor), null);
  hit();
  assert.equal(s.weave.anchors.size, 0);
  assert.ok(m.cues.some((c) => c.phase === 'anchor-break' && c.id === anchor.id));
});

test('Heartbeat changes the movement submitted by a foe, alternates, then expires', () => {
  const { s, m, foe, hit } = arena('heartbeat-reversal');
  hit();
  const pulse = s.counter.heartbeats.get('foe');
  function travel() {
    const start = foe.position[0];
    m.setPosition('foe', start + 1, 0, 0);
    m.advance();
    return Math.round((foe.position[0] - start) * 100) / 100;
  }
  assert.equal(travel(), 0.18);
  while (m.tick < pulse.start + Math.ceil(pulse.beat / 2)) m.advance();
  assert.equal(travel(), 0.72);
  while (m.tick < pulse.start + pulse.beat) m.advance();
  assert.equal(travel(), 0.18);
  while (m.tick <= pulse.until) m.advance();
  assert.equal(travel(), 1);
});

test('Sigil returns the intercepted element at reduced, capped damage and rejects melee', () => {
  const { s, m, caster, foe, hit, uid } = arena('sigil-interception');
  hit({ tags: ['melee'], damage: 0.1 });
  assert.ok(s.counter.windows.has('caster'));
  hit({ element: 'water', damage: 5, tags: ['spell'] });
  m.advance();
  const ret = m.recentEvents.find((e) => e.abilityUid === uid && e.type === 'hit');
  assert.equal(ret.element, 'water');
  assert.equal(ret.damage, 1.2);
  assert.equal(caster.health, 9.9);
  assert.ok(foe.statuses.some((s) => s.tag === 'wet'));
});

test('False Opening exchanges actor positions atomically', () => {
  const { caster, foe, hit } = arena('false-opening');
  hit();
  assert.deepEqual(caster.position, [3, 0, 0]);
  assert.deepEqual(foe.position, [0, 0, 0]);
});

test('Causality rewinds the defender through recorded manager history', () => {
  const { m, caster, hit } = arena('causality-riposte');
  m.setPosition('caster', 1.5, 0, 0.6);
  hit();
  assert.deepEqual(caster.position, [0, 0, 0]);
});

test('Trajectory refuses ordinary projectiles and routes a rush perpendicular to its approach', () => {
  const { s, foe, hit } = arena('trajectory-reversal');
  hit({ element: 'fire', tags: ['projectile'] });
  assert.ok(s.counter.windows.has('caster'));
  hit();
  assert.deepEqual(foe.position, [3, 0, 1.65]);
});

test('Adaptive module absorbs one matching hit without consuming it on mismatches', () => {
  const { s, caster, hit } = arena('adaptive-countermeasure');
  hit();
  hit({ element: 'water' });
  assert.equal(caster.health, 9.2);
  assert.ok(s.counter.adaptations.has('caster'));
  hit();
  assert.equal(caster.health, 9);
  assert.equal(s.counter.adaptations.size, 0);
  hit();
  assert.equal(caster.health, 8.2);
});

test('Newtonian Judgment caps damage and displacement separately', () => {
  const { m, foe, hit } = arena('newtonian-judgment');
  hit({ damage: 9 });
  m.advance();
  assert.deepEqual(foe.position, [5.6, 0, 0]);
  assert.equal(foe.health, 8.2);
});

test('refused, partial and uncounterable contacts never apply spatial rewards', () => {
  for (const mode of ['refused', 'partial', 'uncounterable']) {
    const { m, s, foe, caster, hit } = arena('false-opening');
    if (mode === 'refused') s.b = { ...s.b, eventsPerTick: 0 };
    if (mode === 'partial') while (m.tick < s.counter.windows.get('caster').perfectUntil) m.advance();
    hit(mode === 'uncounterable' ? { tags: ['uncounterable'] } : {});
    assert.deepEqual(foe.position, [3, 0, 0]);
    assert.deepEqual(caster.position, [0, 0, 0]);
    assert.ok(caster.health < 10);
  }
});

test('a collocated attacker can still be redirected across the guard aim', () => {
  const { m, foe, hit } = arena('trajectory-reversal');
  m.setPosition('foe', 0, 0, 0);
  hit();
  assert.deepEqual(foe.position, [-1.65, 0, 0]);
});
