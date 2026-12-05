import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import {
  WORLD_DOMAINS,
  domainPoint,
  domainSuppressesAnchor
} from '../packs/sandbox/src/combat/ucsm/mechanics/WorldDomains.js';

function field(element) {
  const p = WORLD_DOMAINS.find((p) => p.element === element);
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'players', position: [0, 0, -7], health: 10 });
  const s = new MechanicSystems(m);
  const cast = s.command({ family: 'worldshape', uid: p.uid, position: [0, 0, 0], direction: [0, 0, 1] });
  assert.equal(cast.ok, true);
  for (let i = 0; i < s.t(p.anticipation) + 2; i++) m.advance();
  const r = s.worldshape.regions.get(cast.id);
  assert.ok(r, p.name);
  const actor = (id, x, z, teamId = 'targets') => m.upsertEntity({ id, teamId, position: [x, 0, z], health: 8 });
  const pulse = () => {
    const due = r.nextPulse;
    while (m.tick <= due) m.advance();
    return m.cues.findLast((c) => c.phase === 'terrain-pulse' && c.uid === p.uid);
  };
  return { p, s, m, r, actor, pulse };
}

test('ten distinct terrain plans and rising landmarks share the live cast heading and release resources', () => {
  for (const { element } of WORLD_DOMAINS) {
    const { p, s, r } = field(element),
      scene = new Scene(),
      view = new MechanicPresentation(scene, s);
    const plan = view.build('terrain-aim', r);
    assert.ok(plan.getObjectByName('domain-plan:' + p.style));
    const { g } = view.add('terrain', 'worldshape', r);
    const landmarks = g.children.filter((n) => n.name.startsWith('expedition:'));
    assert.equal(landmarks.length, (p.apparitions ?? p.ridges).length);
    assert.ok(
      landmarks.every(
        (n) =>
          n.geometry.attributes.position.count > 300 &&
          n.geometry.attributes.position.count === n.geometry.attributes.normal.count
      )
    );
    assert.ok(g.getObjectByName('worldshapeHero:' + p.style));
    view.update();
    view.dispose();
    assert.equal(scene.children.length, 0);
    s.cancel(r.ownerId);
    assert.equal(s.worldshape.regions.size, 0);
  }
});

test('inverted gravity moves foes outward, preserves allies and stops at cover', () => {
  const { s, r, actor, pulse } = field('gravity');
  const foe = actor('edge', 0, 1),
    friend = actor('ally', 0, 1, 'players');
  pulse();
  assert.equal(foe.position[2], 2.25);
  assert.equal(friend.position[2], 1);
  foe.position = [r.ridges[0].x + 1.4, 0, r.ridges[0].z];
  const old = [...foe.position];
  pulse();
  assert.deepEqual(foe.position, old);
  assert.ok(s.m.effects.some((e) => e.kind === 'terrain-step'));
});

test('dusk pools transport a crossing, release on exit and attenuate hostile fire across the perimeter', () => {
  const { s, m, r, actor, pulse } = field('shadow');
  const from = domainPoint(r, -1.8, -0.8),
    into = domainPoint(r, -1.8, 0),
    far = domainPoint(r, 1.8, 0);
  assert.deepEqual(s.worldshape.move(from, into), far);
  assert.deepEqual(s.worldshape.move(far, far), far);
  actor('shooter', 0, -6);
  const ally = actor('ally', 0, 0.7, 'players');
  m.submit({
    type: 'hit',
    abilityUid: 'practice/fire',
    element: 'fire',
    ownerId: 'shooter',
    teamId: 'targets',
    targetIds: ['ally'],
    damage: 1
  });
  m.advance();
  assert.equal(ally.health, 7.5);
  m.setPosition(ally.id, ...far);
  pulse();
  assert.ok(ally.statuses.some((st) => st.tag === 'obscured' && st.sourceUid === r.uid));
  s.cancel('caster');
  assert.deepEqual(s.worldshape.move(from, into), into);
});

test('void gap inhibits hostile weave anchors only while live and ruptures an enemy spell imprint', () => {
  const { p, s, m, r, actor, pulse } = field('void');
  const foe = actor('enemy', 1.8, 1);
  const a = { ownerId: foe.id, position: [0, 0, 0] };
  assert.equal(domainSuppressesAnchor(s, a), true);
  assert.equal(domainSuppressesAnchor(s, { ...a, ownerId: 'caster' }), false);
  m.submit({
    eventId: 'construct',
    type: 'spawn',
    element: 'tech',
    abilityUid: 'practice/turret',
    ownerId: 'enemy',
    teamId: 'targets',
    shape: { kind: 'disc', x: 0, z: 0, r: 0.4 }
  });
  m.advance();
  const imprint = [...m.regions.values()].find((r) => r.sourceUid === 'practice/turret');
  assert.ok(imprint);
  const c = pulse();
  assert.equal(c.domainBeat, 'rupture');
  assert.equal(m.regions.has(imprint.id), false);
  assert.ok(foe.health < 8);
  assert.equal(m.regions.get('rg:' + r.id + ':terrain-impact').sourceUid, p.uid);
  s.cancel('caster');
  assert.equal(domainSuppressesAnchor(s, a), false);
});

test('blood-crystal roots draw from a marked enemy to restore only the most injured ally', () => {
  const { actor, pulse } = field('blood');
  const a = actor('ally', 0.2, 0, 'players'),
    b = actor('second', -0.1, 0, 'players');
  a.health = 2;
  b.health = 4;
  actor('foe', 0, 0.1);
  pulse();
  assert.equal(a.health, 2);
  const c = pulse();
  assert.equal(c.domainBeat, 'transfusion');
  assert.equal(a.health, 2.16);
  assert.equal(b.health, 4);
});

test('spell impacts entering a leyline travel to its other arm exactly once per cast', () => {
  const { m, actor, p, pulse } = field('arcane');
  const center = actor('nexus', 0, 0),
    branch = actor('arm', 0, 1.3),
    safe = actor('off', 1.5, 1.4);
  const orig = center.health;
  pulse();
  assert.equal(+(orig - center.health).toFixed(2), p.damage * 2);
  for (let i = 0; i < 2; i++) {
    m.submit({
      eventId: 'tap' + i,
      castId: 'source',
      type: 'terrain-impact',
      abilityUid: 'practice/charge',
      ownerId: 'caster',
      teamId: 'players',
      element: 'crystal',
      position: [-1.8, 0, 0],
      shape: { kind: 'disc', x: -1.8, z: 0, r: 0.2 }
    });
    m.advance();
    m.advance();
  }
  const relay = m.recentEvents.filter((e) => e.tags.includes('conducted-spell'));
  assert.equal(relay.length, 1);
  assert.deepEqual(relay[0].targetIds, [branch.id, center.id]);
  assert.equal(safe.health, 8);
});

test('interleaved standard casts conduct once each across launch and delayed impact', () => {
  const { m, p, actor } = field('arcane');
  actor('foe', 0, 1);
  for (const [type, castId] of [['cast-start', 'first'], ['cast-start', 'second'], ['terrain-impact', 'first']]) {
    m.submit({ type, castId, ownerId: 'caster', teamId: 'players', abilityUid: 'practice/charge',
      element: 'crystal', position: [0, 0, 1], shape: { kind: 'disc', x: 0, z: 1, r: 1 } });
    m.advance();
    m.advance();
  }
  const hits = m.recentEvents.filter(e => e.abilityUid === p.uid && e.tags.includes('conducted-spell'));
  assert.equal(hits.length, 2, 'delayed impact must not conduct the first cast twice');
});

test('phantom gates can be crossed and deception alternates opposite halves', () => {
  const { s, p, actor, pulse } = field('illusion');
  const a = actor('left', -2.4, 0),
    b = actor('right', 2.4, 0);
  assert.equal(s.worldshape.blocked([-4, 0, 0], [4, 0, 0]), false);
  assert.deepEqual(s.worldshape.move([0, 0, 0], [2.4, 0, 0]), [2.4, 0, 0]);
  assert.equal(pulse().domainBeat, 'right');
  assert.equal(a.health, 8);
  assert.equal(b.health, 8 - p.damage);
  assert.equal(pulse().domainBeat, 'left');
  assert.equal(a.health, 8 - p.damage);
});

test('overlap records moving actors and returns the original ground instead of trapping them', () => {
  const { s, r, actor, pulse } = field('time');
  const walker = actor('walker', 0, 0),
    stays = actor('stays', 1.5, 1);
  assert.equal(s.worldshape.heightAt([0, 0, 0]), 0.52);
  pulse();
  walker.position = [-2.5, 0, -1];
  const c = pulse();
  assert.equal(s.worldshape.heightAt([0, 0, 0]), 0);
  assert.equal(r.restored, true);
  assert.equal(c.domainBeat, 'replay');
  assert.equal(walker.health, 8);
  assert.ok(stays.health < 8);
});

test('accelerator supports its moving platform and displaces occupants of the marked runway', () => {
  const { s, m, r, actor, pulse } = field('motion');
  const start = [0, 0, 0];
  assert.equal(s.worldshape.heightAt(start), 0.4);
  m.advance();
  assert.ok(s.worldshape.move(start, start)[2] > 0);
  const runner = actor('runner', 0, 1.1),
    outside = actor('safe', 1.6, 0.2);
  pulse();
  assert.equal(runner.position[2], 2.45);
  assert.equal(outside.health, 8);
  assert.ok(s.worldshape.heightAt([0, 0, 0]) === 0);
  const standing = domainPoint(r, 0, 2.38);
  assert.deepEqual(s.worldshape.move(standing, standing, 0.4, m.tick), [standing[0], 0.4, standing[2]]);
  s.cancel(r.ownerId);
  assert.deepEqual(s.worldshape.move(start, start), start);
});

test('fabricator locks nearest opponent across successive scans on its modular deck', () => {
  const { s, p, actor, pulse } = field('tech');
  const near = actor('near', 0.2, 0),
    far = actor('far', 2, 0.3);
  assert.equal(s.worldshape.heightAt([0, 0, 0]), 0.27);
  assert.equal(pulse().domainBeat, 'acquire');
  const health = near.health;
  assert.equal(pulse().domainBeat, 'locked');
  assert.ok(Math.abs(health - near.health - p.damage * 2.1) < 1e-6);
  assert.equal(far.health, 8);
});

test('force bridge joins two ramps between three retaining walls, with independent front and rear effects', () => {
  const { s, r, actor, pulse } = field('force');
  assert.equal(s.worldshape.blocked([0, 0, -4], [0, 0, 4], 0.4), false);
  assert.equal(r.ridges.length, 3);
  assert.equal(s.worldshape.heightAt([0, 0, 0]), 0.75);
  assert.ok(Math.abs(s.worldshape.heightAt([0, 0, 2.925]) - 0.375) < 1e-9);
  const ally = actor('ally', 0, -1, 'players'),
    foe = actor('foe', 0.1, 1),
    rear = actor('rear', -0.2, -1);
  pulse();
  assert.equal(ally.shields, 0.15);
  assert.ok(foe.health < 8);
  assert.equal(rear.health, 8);
});

test('one-click terrain preserves existing shield and spends it on real incoming hits', async () => {
  const { stageWorldPractice } = await import('../packs/sandbox/src/combat/ucsm/mechanics/WorldDomainPractice.js');
  const { s, m, r, p, actor } = field('force');
  const owner = m.entities.get('caster');
  const enemy = actor('foe', 0, 1);
  owner.shields = 1;
  const app = { combat: { _byId: new Map([[enemy.id, { place() {} }]]) },
    character: { position: { fromArray() {} } } };
  const staged = stageWorldPractice({app,systems:s,_attacker:()=>enemy.id},r,p);
  assert.equal(owner.shields,1,'terrain setup must respect shields from other families');
  m.submit({type:'hit',ownerId:enemy.id,teamId:'targets',targetIds:['caster'],
    element:'fire',damage:0.3,abilityUid:'practice/attack'});
  m.advance();
  staged?.dispose();
  assert.equal(owner.health,owner.maxHealth);
  assert.equal(owner.shields,0.7,'cleanup must not restore shields spent on impact');
});
