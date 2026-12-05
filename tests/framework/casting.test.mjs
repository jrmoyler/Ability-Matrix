// Universal Casting API (packs/sandbox/src/framework/casting.js): every caster kind, every mode.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const load = (p) => import(pathToFileURL(path.join(root, 'packs/sandbox/src', p)).href);
const { CastingSession, createCaster, CAST_ERRORS, rotateY } = await load('framework/casting.js');
const { compile } = await load('framework/compiler.js');
const { stableStringify } = await load('framework/schema.js');
const { CombatStateManager } = await load('combat/ucsm/CombatStateManager.js');
const { resolvePair } = await load('combat/ucsm/reactions.js');
const { AbilityAI } = await load('framework/ai.js');

const E = CAST_ERRORS;
const types = (events) => events.map((e) => e.type);
const hits = (s, targetId) => s.log('hit').filter((e) => !targetId || e.targetId === targetId);
const dummy = (id, position, extra = {}) => ({ id, kind: 'creature', team: 'red', position, health: 200, ...extra });

const bolt = {
  id: 'bolt', element: 'fire', delivery: 'projectile', targeting: 'direction', range: 20, cooldown: 1,
  cost: { resource: 'mana', amount: 10 }, effects: [{ op: 'damage', amount: 12 }]
};

test('humanoid, realtime: projectile spends mana, hits the first body on its line, then cools down', () => {
  const s = new CastingSession({ mode: 'realtime', seed: 3 });
  s.addCaster(createCaster({ id: 'mage', kind: 'humanoid', team: 'blue', resources: { mana: 50 }, abilities: [bolt] }));
  s.addCaster(dummy('orc', [0, 0, 10]));
  s.addCaster(dummy('goblin', [0.5, 0, 5]));
  assert.deepEqual(s.canCast('mage', 'bolt', { unit: 'orc' }), { ok: true, reason: null });
  const r = s.cast('mage', 'bolt', { unit: 'orc' });
  assert.equal(r.ok, true);
  assert.equal(r.castId, 'mage#1');
  assert.deepEqual(types(r.events).slice(0, 4), ['resource', 'cast-start', 'impact', 'hit']);
  // The goblin stands in the way: the projectile stops on it.
  assert.equal(hits(s)[0].targetId, 'goblin');
  assert.equal(s.caster('goblin').health, 188);
  assert.equal(s.caster('orc').health, 200);
  assert.equal(s.caster('mage').resources.mana, 40);
  assert.ok(s.caster('goblin').statuses.some((st) => st.id === 'burning'), 'harmful hits leave their element status');
  assert.equal(s.canCast('mage', 'bolt', { unit: 'orc' }).reason, E.ON_COOLDOWN);
  s.step(0.5);
  assert.equal(s.canCast('mage', 'bolt').reason, E.ON_COOLDOWN);
  s.step(0.5);
  // Bare direction: fire along facing (+z).
  assert.equal(s.cast('mage', 'bolt').ok, true);
  assert.equal(s.caster('goblin').health, 176);
  assert.deepEqual(s.cooldownsOf('mage'), { bolt: 1 });
});

test('card, turn mode: mana, hand, discard, draw, action points and no position requirement', () => {
  const spark = { id: 'spark', element: 'storm', delivery: 'projectile', targeting: 'enemy', range: 1, cooldown: 0, casters: ['card'], cost: { resource: 'mana', amount: 2 }, effects: [{ op: 'damage', amount: 3 }] };
  const mend = { id: 'mend', element: 'holy', delivery: 'self', targeting: 'ally', range: 1, cooldown: 0, casters: ['card'], cost: { resource: 'mana', amount: 5 }, effects: [{ op: 'heal', amount: 4 }] };
  const s = new CastingSession({ mode: 'turn', seed: 1 });
  s.addCaster(createCaster({
    id: 'p1', kind: 'card', team: 'blue', resources: { mana: 3 }, maxResources: { mana: 10 }, regen: { mana: 1 },
    abilities: [spark, mend], hand: ['spark'], deck: ['mend'], actionPoints: 3, health: 20
  }));
  s.addCaster(createCaster({ id: 'p2', kind: 'card', team: 'red', position: [100, 0, 0], abilities: [spark], resources: { mana: 0 }, health: 20 }));
  assert.deepEqual(s.turnOrder, ['p1', 'p2']);
  s.beginTurn();
  assert.equal(s.activeId, 'p1');
  assert.equal(s.caster('p1').resources.mana, 4, 'regen per turn');
  assert.equal(s.canCast('p2', 'spark', { unit: 'p1' }).reason, E.NOT_YOUR_TURN);
  assert.equal(s.canCast('p1', 'mend', 'p1').reason, E.NOT_IN_HAND);
  const r = s.cast('p1', 'spark', { unit: 'p2' }); // 100 m away, range 1: cards ignore position in turn mode
  assert.equal(r.ok, true, r.reason);
  assert.equal(s.caster('p2').health, 17);
  assert.deepEqual(s.caster('p1').hand, []);
  assert.deepEqual(s.caster('p1').discard, ['spark']);
  assert.equal(s.caster('p1').actionPoints, 2);
  assert.equal(s.canCast('p1', 'spark', { unit: 'p2' }).reason, E.NOT_IN_HAND);
  assert.deepEqual(s.draw('p1'), ['mend']);
  assert.equal(s.canCast('p1', 'mend').reason, E.INSUFFICIENT_RESOURCE, '2 mana left, mend costs 5');
  s.endTurn();
  s.beginTurn(); // p2
  assert.equal(s.canCast('p2', 'spark', 'p1').reason, E.INSUFFICIENT_RESOURCE);
  s.beginTurn(); // p1 again: round 2
  assert.equal(s.round, 2);
  assert.equal(s.caster('p1').resources.mana, 3);
  assert.equal(s.caster('p1').actionPoints, 3);
  assert.ok(s.log('turn-start').length === 3);
});

test('vehicle: hardpoint arc relative to facing, heat and overheat lockout', () => {
  const cannon = { id: 'cannon', element: 'tech', delivery: 'projectile', targeting: 'direction', range: 40, cooldown: 0.5, casters: ['vehicle'], cost: { resource: 'heat', amount: 40 }, effects: [{ op: 'damage', amount: 20 }] };
  const smoke = { id: 'smoke', element: 'shadow', delivery: 'self', targeting: 'self', cooldown: 1, casters: ['vehicle'], effects: [{ op: 'status', status: 'obscured', duration: 2 }] };
  const s = new CastingSession({ mode: 'vehicle', seed: 2 });
  const tank = s.addCaster(createCaster({
    id: 'tank', kind: 'vehicle', team: 'blue', facing: 0, abilities: [cannon, smoke], coolRate: 10, overheatLockout: 2,
    hardpoints: [{ id: 'main', abilityIds: ['cannon'], arc: Math.PI / 2, offset: [0, 1, 2] }]
  }));
  assert.equal(tank.resources.heat, 0);
  s.addCaster(dummy('ahead', [0, 0, 20], { health: 500 }));
  s.addCaster(dummy('behind', [0, 0, -20]));
  s.addCaster(dummy('side', [20, 0, 3]));
  assert.equal(s.canCast('tank', 'cannon', 'behind').reason, E.OUT_OF_ARC);
  assert.equal(s.canCast('tank', 'cannon', 'side').reason, E.OUT_OF_ARC);
  assert.equal(s.canCast('tank', 'smoke').reason, E.NO_HARDPOINT, 'vehicle abilities must sit on a hardpoint');
  // Turn the hull 90° right: the side target enters the arc.
  s.move('tank', null, Math.PI / 2);
  assert.equal(s.canCast('tank', 'cannon', 'side').ok, true);
  s.move('tank', null, 0);
  const r = s.cast('tank', 'cannon', 'ahead');
  assert.equal(r.ok, true);
  assert.equal(r.events.find((e) => e.type === 'cast-start').hardpointId, 'main');
  assert.deepEqual(r.events.find((e) => e.type === 'cast-start').position, [0, 1, 2], 'fires from the hardpoint');
  assert.equal(s.caster('tank').resources.heat, 40);
  s.step(0.5); // cools 5
  s.cast('tank', 'cannon', 'ahead');
  s.step(0.5);
  assert.equal(s.caster('tank').resources.heat, 70);
  s.cast('tank', 'cannon', 'ahead');
  assert.equal(s.caster('tank').resources.heat, 100);
  assert.equal(s.caster('tank').overheated, true);
  assert.equal(s.log('overheat').length, 1);
  s.step(0.5);
  assert.equal(s.canCast('tank', 'cannon', 'ahead').reason, E.OVERHEATED);
  s.step(1.5);
  assert.equal(s.caster('tank').overheated, false);
  assert.equal(s.canCast('tank', 'cannon', 'ahead').ok, true);
  assert.equal(s.caster('ahead').health, 440);
  assert.deepEqual(rotateY([0, 0, 2], Math.PI / 2).map((x) => Math.round(x * 1e6) / 1e6), [2, 0, 0]);
});

test('building: turret is immobile and measures range from its footprint', () => {
  const shot = { id: 'turret-shot', element: 'force', delivery: 'projectile', targeting: 'enemy', range: 10, cooldown: 0, casters: ['building'], effects: [{ op: 'damage', amount: 5 }, { op: 'knockback', amount: 3 }] };
  const shove = { id: 'shove', element: 'force', targeting: 'enemy', range: 50, cooldown: 0, effects: [{ op: 'knockback', amount: 4 }] };
  const s = new CastingSession();
  s.addCaster(createCaster({ id: 'tower', kind: 'building', team: 'blue', footprint: 3, abilities: [shot], health: 300 }));
  s.addCaster(dummy('near', [12, 0, 0], { abilities: [shove] }));
  s.addCaster(dummy('far', [14, 0, 0]));
  assert.equal(s.canCast('tower', 'turret-shot', 'near').ok, true, '12 m - 3 m footprint = 9 m');
  assert.equal(s.canCast('tower', 'turret-shot', 'far').reason, E.OUT_OF_RANGE, '14 - 3 = 11 m');
  assert.equal(s.move('tower', [5, 0, 5]).reason, E.IMMOBILE);
  s.cast('tower', 'turret-shot', 'near');
  assert.equal(s.caster('near').health, 195);
  assert.deepEqual(s.caster('near').position, [15, 0, 0], 'knocked back away from the tower');
  s.cast('near', 'shove', 'tower');
  assert.deepEqual(s.caster('tower').position, [0, 0, 0], 'buildings do not move');
  assert.equal(s.canCast('tower', 'turret-shot', 'near').reason, E.OUT_OF_RANGE);
});

test('creature with passives: kindling bursts on the third fire hit', () => {
  const bite = { id: 'bite', element: 'fire', delivery: 'projectile', targeting: 'enemy', range: 3, cooldown: 1, casters: ['creature'], effects: [{ op: 'damage', amount: 10 }] };
  const s = new CastingSession({ seed: 9 });
  s.addCaster(createCaster({ id: 'hound', kind: 'creature', team: 'blue', abilities: [bite], passives: ['kindling'] }));
  s.addCaster(dummy('prey', [0, 0, 2], { kind: 'humanoid' }));
  for (let i = 0; i < 3; i++) { assert.equal(s.cast('hound', 'bite', 'prey').ok, true); s.step(1); }
  const passive = s.log('passive');
  assert.equal(passive.length, 1);
  assert.equal(passive[0].passiveId, 'kindling');
  assert.equal(s.caster('prey').health, 200 - 30 - 30);
  assert.ok(s.log('status').some((e) => e.passive === 'kindling' && e.status === 'burning'));
  assert.throws(() => s.addCaster(createCaster({ id: 'bad', kind: 'building', passives: ['bloodlust'] })), /cannot be held/);
});

test('civilization: influence-paid spell targets the globe or a region, without range', () => {
  const plague = { id: 'plague', element: 'poison', delivery: 'zone', targeting: 'area', range: 1, radius: 0, cooldown: 0, casters: ['civilization'], cost: { resource: 'influence', amount: 5 }, effects: [{ op: 'damage', amount: 7 }] };
  const s = new CastingSession({ regions: { north: { position: [0, 0, 500], radius: 30 } } });
  s.addCaster(createCaster({ id: 'rome', kind: 'civilization', team: 'blue', resources: { influence: 12 }, abilities: [plague] }));
  s.addCaster(dummy('gaul', [0, 0, 510]));
  s.addCaster(dummy('carthage', [900, 0, 0]));
  s.addCaster(createCaster({ id: 'consul', kind: 'humanoid', team: 'blue', position: [5, 0, 0], abilities: [plague] }));
  assert.equal(s.canCast('consul', 'plague', 'global').reason, E.WRONG_KIND);
  const g = s.cast('rome', 'plague', 'global');
  assert.equal(g.ok, true, g.reason);
  assert.deepEqual(g.events.find((e) => e.type === 'impact').targets, ['carthage', 'gaul'], 'every enemy, never an ally');
  assert.equal(s.caster('consul').health, 100);
  s.cast('rome', 'plague', { region: 'north' });
  assert.equal(s.caster('gaul').health, 186);
  assert.equal(s.caster('carthage').health, 193);
  assert.equal(s.caster('rome').resources.influence, 2);
  assert.equal(s.canCast('rome', 'plague', 'global').reason, E.INSUFFICIENT_RESOURCE);
  assert.equal(s.canCast('consul', 'plague', 'global').reason, E.WRONG_KIND);
});

test('environment: hazard fires on its interval (realtime) and each round (turn), for free', () => {
  const eruption = { id: 'eruption', element: 'fire', delivery: 'zone', targeting: 'point', radius: 5, cooldown: 10, casters: ['environment'], cost: { resource: 'mana', amount: 99 }, effects: [{ op: 'damage', amount: 5 }] };
  const s = new CastingSession({ seed: 4 });
  s.addCaster(createCaster({ id: 'volcano', kind: 'environment', team: 'hazard', abilities: [eruption], schedule: [{ abilityId: 'eruption', interval: 2 }] }));
  s.addCaster(dummy('close', [2, 0, 0]));
  s.addCaster(dummy('safe', [20, 0, 0]));
  s.step(5);
  assert.deepEqual(s.log('cast-start').map((e) => [e.time, e.trigger]), [[2, true], [4, true]]);
  assert.equal(s.caster('close').health, 190);
  assert.equal(s.caster('safe').health, 200);
  const t = new CastingSession({ mode: 'turn' });
  t.addCaster(createCaster({ id: 'volcano', kind: 'environment', team: 'hazard', abilities: [eruption], schedule: [{ abilityId: 'eruption', everyTurns: 1 }] }));
  t.addCaster(dummy('close', [2, 0, 0]));
  t.addCaster(dummy('other', [30, 0, 0]));
  assert.deepEqual(t.turnOrder, ['close', 'other'], 'environment casters act on schedules, not turns');
  t.beginTurn(); t.beginTurn(); t.beginTurn();
  assert.equal(t.round, 2);
  assert.equal(t.caster('close').health, 190);
});

test('cast errors: each reason code', () => {
  const nuke = { id: 'nuke', element: 'arcane', targeting: 'enemy', range: 10, cooldown: 5, cost: { resource: 'mana', amount: 30 }, effects: [{ op: 'damage', amount: 1 }] };
  const slow = { id: 'slowcast', element: 'arcane', targeting: 'enemy', range: 10, castTime: 1, cooldown: 0, effects: [{ op: 'damage', amount: 1 }] };
  const tankOnly = { id: 'tank-only', element: 'tech', targeting: 'enemy', casters: ['vehicle'], effects: [{ op: 'damage', amount: 1 }] };
  const s = new CastingSession();
  s.addCaster(createCaster({ id: 'a', team: 'blue', resources: { mana: 40 }, abilities: [nuke, slow, tankOnly] }));
  s.addCaster(createCaster({ id: 'friend', team: 'blue', position: [1, 0, 0] }));
  s.addCaster(dummy('foe', [5, 0, 0]));
  s.addCaster(dummy('distant', [50, 0, 0]));
  assert.equal(s.canCast('nobody', 'nuke', 'foe').reason, E.UNKNOWN_CASTER);
  assert.equal(s.canCast('a', 'nope', 'foe').reason, E.UNKNOWN_ABILITY);
  assert.equal(s.canCast('a', 'tank-only', 'foe').reason, E.WRONG_KIND);
  assert.equal(s.canCast('a', 'nuke').reason, E.NO_TARGET);
  assert.equal(s.canCast('a', 'nuke', 'friend').reason, E.INVALID_TARGET);
  assert.equal(s.canCast('a', 'nuke', 'ghost').reason, E.INVALID_TARGET);
  assert.equal(s.canCast('a', 'nuke', 'distant').reason, E.OUT_OF_RANGE);
  assert.equal(s.cast('a', 'nuke', 'foe').ok, true);
  assert.equal(s.canCast('a', 'nuke', 'foe').reason, E.ON_COOLDOWN);
  s.step(5);
  assert.equal(s.canCast('a', 'nuke', 'foe').reason, E.INSUFFICIENT_RESOURCE);
  s.cast('a', 'slowcast', 'foe');
  assert.equal(s.canCast('a', 'slowcast', 'foe').reason, E.ALREADY_CASTING);
  s.step(1);
  s.caster('a').statuses.push({ id: 'silenced', remaining: 1, source: 'x' });
  assert.equal(s.canCast('a', 'slowcast', 'foe').reason, E.SILENCED);
  s.caster('a').statuses.push({ id: 'stunned', remaining: 1, source: 'x' });
  assert.equal(s.canCast('a', 'slowcast', 'foe').reason, E.STUNNED);
  s.step(1);
  assert.equal(s.canCast('a', 'slowcast', 'foe').ok, true, 'statuses expire');
  s.caster('a').alive = false;
  assert.equal(s.canCast('a', 'slowcast', 'foe').reason, E.DEAD);
  assert.equal(s.cast('a', 'slowcast', 'foe').ok, false);
  assert.equal(s.release('nope').reason, E.UNKNOWN_CAST);
  const turn = new CastingSession({ mode: 'turn' });
  turn.addCaster(createCaster({ id: 'a', team: 'blue', abilities: [slow] }));
  turn.addCaster(dummy('b', [3, 0, 0], { abilities: [slow] }));
  turn.beginTurn('a');
  assert.equal(turn.canCast('b', 'slowcast', 'a').reason, E.NOT_YOUR_TURN);
  turn.cast('a', 'slowcast', 'b');
  turn.caster('a').casting = null;
  assert.equal(turn.canCast('a', 'slowcast', 'b').reason, E.NO_ACTION_POINTS);
  for (const v of Object.values(E)) assert.match(v, /^[a-z-]+$/);
});

test('castTime wind-up, stun interrupt, delayed', () => {
  const big = { id: 'big', element: 'frost', targeting: 'enemy', range: 10, castTime: 1, cooldown: 0, effects: [{ op: 'damage', amount: 10 }] };
  const bash = { id: 'bash', element: 'force', targeting: 'enemy', range: 10, cooldown: 0, effects: [{ op: 'stun', duration: 1 }] };
  const mine = { id: 'mine', element: 'fire', targeting: 'point', delivery: 'zone', radius: 2, cooldown: 0, modifiers: [{ type: 'behavior.set', behavior: 'delayed', delay: 1 }], effects: [{ op: 'damage', amount: 8 }] };
  const s = new CastingSession();
  s.addCaster(createCaster({ id: 'm', team: 'blue', abilities: [big, mine] }));
  s.addCaster(dummy('t', [5, 0, 0], { abilities: [bash] }));
  const r = s.cast('m', 'big', 't');
  assert.equal(r.pending, true);
  assert.ok(types(r.events).includes('cast-windup'));
  s.step(0.5);
  assert.equal(hits(s).length, 0);
  s.step(0.6);
  assert.equal(hits(s).length, 1);
  assert.ok(s.log('cast-complete').length === 1);
  s.cast('m', 'big', 't');
  s.cast('t', 'bash', 'm');
  assert.equal(s.log('interrupt').length, 1, 'a stun interrupts the wind-up');
  assert.equal(s.caster('m').casting, null);
  s.step(2);
  assert.equal(hits(s).length, 1);
  s.cast('m', 'mine', [5, 0, 0]);
  s.step(0.5);
  assert.equal(hits(s).length, 1);
  s.step(0.6);
  assert.equal(hits(s).length, 2);
});

test('behaviours: channel ticks, repeating, charge release, toggle on/off with drain', () => {
  const beam = { id: 'beam', element: 'light', targeting: 'enemy', range: 10, cooldown: 0, modifiers: [{ type: 'behavior.set', behavior: 'channel', ticks: 4, interval: 0.5 }], effects: [{ op: 'damage', amount: 5 }] };
  const burst = { id: 'burst', element: 'storm', targeting: 'enemy', range: 10, cooldown: 0, modifiers: [{ type: 'behavior.set', behavior: 'repeating', count: 3, interval: 0.5 }], effects: [{ op: 'damage', amount: 2 }] };
  const lance = { id: 'lance', element: 'crystal', targeting: 'enemy', range: 10, cooldown: 0, modifiers: [{ type: 'behavior.set', behavior: 'charge', chargeTime: 1, maxBonus: 1 }], effects: [{ op: 'damage', amount: 10 }] };
  const aura = { id: 'aura', element: 'fire', delivery: 'aura', targeting: 'self', radius: 4, cooldown: 0, cost: { resource: 'mana', amount: 5 }, modifiers: [{ type: 'behavior.set', behavior: 'toggle', drain: 2 }], effects: [{ op: 'damage', amount: 1 }] };
  const s = new CastingSession();
  s.addCaster(createCaster({ id: 'm', team: 'blue', resources: { mana: 12 }, abilities: [beam, burst, lance, aura] }));
  s.addCaster(dummy('t', [3, 0, 0], { health: 1000 }));
  const hp = () => s.caster('t').health;

  s.cast('m', 'beam', 't');
  assert.equal(s.canCast('m', 'burst', 't').reason, E.ALREADY_CASTING);
  s.step(2);
  assert.equal(hp(), 980);
  assert.equal(s.log('channel-tick').length, 4);
  assert.equal(s.log('channel-end').length, 1);
  assert.equal(s.caster('m').casting, null);

  const rb = s.cast('m', 'burst', 't');
  assert.equal(rb.pending, true);
  assert.equal(hp(), 978);
  assert.equal(s.canCast('m', 'beam', 't').ok, true, 'repeating does not lock the caster');
  s.step(1);
  assert.equal(hp(), 974);

  const rl = s.cast('m', 'lance', 't');
  s.step(0.5);
  const rel = s.release(rl.castId);
  assert.equal(rel.ok, true);
  assert.equal(rel.events.find((e) => e.type === 'charge-release').multiplier, 1.5);
  assert.equal(hp(), 959);
  s.cast('m', 'lance', 't');
  s.step(1.01); // never released: fires at full charge
  assert.equal(hp(), 939);
  assert.equal(s.release(rl.castId).reason, E.UNKNOWN_CAST);

  const on = s.cast('m', 'aura');
  assert.ok(types(on.events).includes('toggle-on'));
  assert.equal(s.caster('m').resources.mana, 7);
  assert.equal(hp(), 938);
  s.step(1);
  assert.equal(s.caster('m').resources.mana, 5);
  assert.equal(hp(), 937);
  const off = s.cast('m', 'aura');
  assert.ok(types(off.events).includes('toggle-off'));
  s.step(3);
  assert.equal(hp(), 937);
  // Drained: 5 activation leaves 0, the first upkeep cannot be paid.
  s.cast('m', 'aura');
  s.step(1);
  assert.equal(s.log('toggle-off').at(-1).why, 'drained');
});

test('turn mode: cooldownTurns, castTurns and per-turn channel', () => {
  const smite = { id: 'smite', element: 'holy', targeting: 'enemy', range: 5, cooldown: 2, effects: [{ op: 'damage', amount: 4 }] };
  const ritual = { id: 'ritual', element: 'blood', targeting: 'enemy', range: 5, cooldown: 0, castTime: 1, effects: [{ op: 'damage', amount: 9 }] };
  const s = new CastingSession({ mode: 'turn', actionPointsPerTurn: 2 });
  s.addCaster(createCaster({ id: 'a', team: 'blue', abilities: [smite, ritual] }));
  s.addCaster(dummy('b', [3, 0, 0]));
  assert.equal(compile(smite).turn.cooldownTurns, 2);
  s.beginTurn('a');
  assert.equal(s.cast('a', 'smite', 'b').ok, true);
  assert.equal(s.canCast('a', 'smite', 'b').reason, E.ON_COOLDOWN);
  s.beginTurn('b'); s.beginTurn('a');
  assert.equal(s.canCast('a', 'smite', 'b').reason, E.ON_COOLDOWN, 'turn 2: one turn left');
  assert.deepEqual(s.cooldownsOf('a'), { smite: 1 });
  const r = s.cast('a', 'ritual', 'b');
  assert.equal(r.pending, true);
  assert.equal(s.caster('b').health, 196);
  s.beginTurn('b'); s.beginTurn('a');
  assert.equal(s.caster('b').health, 187, 'castTurns 1: lands at the start of the next own turn');
  assert.equal(s.canCast('a', 'smite', 'b').ok, true);
  assert.throws(() => s.step(1), /turn mode/);

  // Channel of 4 ticks every 0.5 s with 1 s turns: 2 ticks now, 2 at the next own turn.
  const beam = { id: 'beam', element: 'light', targeting: 'enemy', range: 5, cooldown: 0, modifiers: [{ type: 'behavior.set', behavior: 'channel', ticks: 4, interval: 0.5 }], effects: [{ op: 'damage', amount: 5 }] };
  const t = new CastingSession({ mode: 'turn' });
  t.addCaster(createCaster({ id: 'a', team: 'blue', abilities: [beam] }));
  t.addCaster(dummy('b', [3, 0, 0]));
  t.beginTurn('a');
  t.cast('a', 'beam', 'b');
  assert.equal(t.caster('b').health, 190);
  assert.equal(t.caster('a').casting, 'a#1');
  t.beginTurn('b'); t.beginTurn('a');
  assert.equal(t.caster('b').health, 180);
  assert.equal(t.caster('a').casting, null);
  assert.equal(t.log('channel-end').length, 1);
});

test('passive stat scaling changes range and cost', () => {
  const zap = { id: 'zap', element: 'arcane', targeting: 'enemy', range: 10, cooldown: 0, cost: { resource: 'mana', amount: 30 }, effects: [{ op: 'damage', amount: 1 }] };
  const frugal = { id: 'frugal', trigger: 'always', stats: { 'cost.scale': 0.5 } };
  const s = new CastingSession();
  s.addCaster(createCaster({ id: 'sage', team: 'blue', resources: { mana: 100 }, maxResources: { mana: 100 }, abilities: [zap], passives: ['arcane-focus', frugal] }));
  s.addCaster(createCaster({ id: 'novice', team: 'blue', resources: { mana: 20 }, abilities: [zap] }));
  s.addCaster(dummy('t', [11, 0, 0]));
  assert.equal(s.effective('sage', s.caster('sage').abilities.get('zap')).range, 12);
  assert.equal(s.canCast('sage', 'zap', 't').ok, true, 'arcane-focus: range ×1.2 above half mana');
  s.cast('sage', 'zap', 't');
  assert.equal(s.caster('sage').resources.mana, 85, 'frugal halves the cost');
  s.caster('sage').resources.mana = 40;
  assert.equal(s.canCast('sage', 'zap', 't').reason, E.OUT_OF_RANGE, 'below half mana the range bonus is gone');
  s.caster('t').position = [10, 0, 0];
  assert.equal(s.canCast('novice', 'zap', 't').reason, E.INSUFFICIENT_RESOURCE);
  s.caster('sage').resources.mana = 20;
  assert.equal(s.canCast('sage', 'zap', 't').ok, true, '20 mana pays the halved 15');
});

test('CombatStateManager integration: water then storm on one target makes the manager react', () => {
  const wave = { id: 'wave', element: 'water', targeting: 'enemy', range: 10, cooldown: 0, effects: [{ op: 'damage', amount: 2 }] };
  const shock = { id: 'shock', element: 'storm', targeting: 'enemy', range: 10, cooldown: 0, effects: [{ op: 'damage', amount: 2 }] };
  const combat = new CombatStateManager();
  const s = new CastingSession({ combat });
  s.addCaster(createCaster({ id: 'tide', team: 'blue', position: [-2, 0, 0], abilities: [wave] }));
  s.addCaster(createCaster({ id: 'zeus', team: 'blue', position: [2, 0, 0], abilities: [shock] }));
  s.addCaster(dummy('dummy', [0, 0, 5]));
  assert.ok(combat.entities.has('tide') && combat.entities.has('dummy'));
  s.cast('tide', 'wave', 'dummy');
  s.step(0.1);
  assert.ok(combat.entities.get('dummy').statuses.some((st) => st.tag === 'wet'));
  s.cast('zeus', 'shock', 'dummy');
  s.step(0.1);
  assert.deepEqual(combat.rejected, []);
  const reactions = s.log('reaction');
  assert.equal(reactions.length, 1);
  assert.equal(reactions[0].name, resolvePair('water', 'storm').name);
  assert.equal(reactions[0].name, 'Storm Conduction');
  assert.ok(s.log('reaction-kill').some((e) => e.targetId === 'dummy' && e.applied === false));
  assert.equal(s.caster('dummy').alive, true, 'reaction kills are reported, applied only with applyCombatKills');

  const lethal = new CastingSession({ combat: new CombatStateManager(), applyCombatKills: true });
  lethal.addCaster(createCaster({ id: 'tide', team: 'blue', abilities: [wave] }));
  lethal.addCaster(createCaster({ id: 'zeus', team: 'blue', abilities: [shock] }));
  lethal.addCaster(dummy('dummy', [0, 0, 5]));
  lethal.cast('tide', 'wave', 'dummy');
  lethal.cast('zeus', 'shock', 'dummy');
  lethal.step(0.1);
  assert.equal(lethal.caster('dummy').alive, false);
});

test('composition integration: two nearby casts compose into a reaction cast from the composition source', () => {
  const flame = { id: 'flame', element: 'fire', delivery: 'zone', targeting: 'point', range: 20, radius: 2, cooldown: 0, effects: [{ op: 'damage', amount: 3 }] };
  const flood = { id: 'flood', element: 'water', delivery: 'zone', targeting: 'point', range: 20, radius: 2, cooldown: 0, effects: [{ op: 'damage', amount: 3 }] };
  const combat = new CombatStateManager();
  const s = new CastingSession({ composition: true, combat });
  s.addCaster(createCaster({ id: 'pyro', team: 'blue', position: [-8, 0, 0], abilities: [flame] }));
  s.addCaster(createCaster({ id: 'hydro', team: 'blue', position: [8, 0, 0], abilities: [flood] }));
  s.addCaster(dummy('target', [0, 0, 0]));
  s.cast('pyro', 'flame', [0, 0, 0]);
  s.step(0.2);
  assert.equal(s.log('composition').length, 0);
  s.cast('hydro', 'flood', [0.5, 0, 0]);
  const comp = s.log('composition');
  assert.equal(comp.length, 1);
  assert.equal(comp[0].reaction, 'Vapor Dominion');
  assert.deepEqual(comp[0].from, ['pyro#1', 'hydro#2']);
  const composedHits = hits(s, 'target').filter((e) => e.sourceId === 'composition');
  assert.ok(composedHits.length >= 1 && composedHits[0].amount > 0);
  assert.equal(composedHits[0].castId, comp[0].compositionId);
  s.step(0.1);
  assert.deepEqual(combat.rejected, []);
  // Too far apart: no composition.
  const far = new CastingSession({ composition: true });
  far.addCaster(createCaster({ id: 'pyro', team: 'blue', abilities: [flame] }));
  far.addCaster(createCaster({ id: 'hydro', team: 'blue', abilities: [flood] }));
  far.cast('pyro', 'flame', [0, 0, 0]);
  far.cast('hydro', 'flood', [10, 0, 0]);
  assert.equal(far.log('composition').length, 0);
});

function scripted(seed) {
  const pick = { id: 'pick', element: 'shadow', targeting: 'random', range: 50, cooldown: 0.5, effects: [{ op: 'damage', amount: 3 }, { op: 'status', status: 'marked', duration: 1 }] };
  const chain = { id: 'chain', element: 'storm', targeting: 'enemy', range: 20, cooldown: 1, modifiers: [{ type: 'targeting.chain', jumps: 3, jumpRange: 6, falloff: 0.25 }], effects: [{ op: 'damage', amount: 10 }] };
  const rain = { id: 'rain', element: 'water', delivery: 'zone', targeting: 'point', radius: 6, cooldown: 1, effects: [{ op: 'damage', amount: 1 }] };
  const s = new CastingSession({ seed, combat: new CombatStateManager(), composition: true });
  s.addCaster(createCaster({ id: 'hero', team: 'blue', abilities: [pick, chain], passives: ['static-buildup', 'thorns'] }));
  s.addCaster(createCaster({ id: 'sky', kind: 'environment', team: 'blue', position: [0, 0, 10], abilities: [rain], passives: ['monsoon'], schedule: [{ abilityId: 'rain', interval: 1.5 }] }));
  for (let i = 0; i < 5; i++) s.addCaster(dummy(`r${i}`, [i * 3 - 6, 0, 10 + (i % 2)], { passives: ['thorns'] }));
  for (let k = 0; k < 12; k++) {
    s.cast('hero', 'pick');
    s.cast('hero', 'chain', `r${k % 5}`);
    s.step(0.5);
  }
  return s;
}

test('determinism: same seed + same commands → identical event log and snapshot', () => {
  const a = scripted(42);
  const b = scripted(42);
  assert.ok(a.events.length > 100);
  assert.equal(stableStringify(a.events), stableStringify(b.events));
  assert.equal(a.eventHash(), b.eventHash());
  assert.deepEqual(a.snapshot(), b.snapshot());
  assert.ok(a.log('reaction').length > 0, 'the scenario exercises the combat manager');
  assert.ok(a.log('passive').length > 0, 'and passives');
  const c = scripted(7);
  assert.notEqual(c.eventHash(), a.eventHash(), 'random targeting follows the seed');
  // chain jumps fall off
  const chainHits = a.log('hit').filter((e) => e.abilityId === 'chain' && e.castId === a.log('cast-start').find((x) => x.abilityId === 'chain').castId);
  assert.deepEqual(chainHits.map((e) => e.amount), [10, 7.5, 5.625, 4.21875].slice(0, chainHits.length));
  assert.ok(chainHits.length >= 2);
});

test('on() subscriptions, interrupt(), removeCaster(), mount, aiContext with AbilityAI', () => {
  const bolt2 = { ...bolt, targeting: 'enemy', cost: { resource: 'none', amount: 0 } };
  const slow = { id: 'slow', element: 'time', targeting: 'enemy', castTime: 2, cooldown: 0, effects: [{ op: 'damage', amount: 1 }] };
  const s = new CastingSession({ seed: 5 });
  const seen = [];
  const off = s.on('hit', (e) => seen.push(e.targetId));
  let all = 0;
  s.on('*', () => all++);
  s.addCaster(createCaster({ id: 'horse', kind: 'creature', team: 'blue', position: [4, 0, 0] }));
  s.addCaster(createCaster({ id: 'rider', team: 'blue', mount: 'horse', abilities: [bolt2, slow] }));
  s.addCaster(dummy('foe', [4, 0, 15]));
  assert.deepEqual(s.posOf(s.caster('rider')), [4, 0, 0]);
  s.cast('rider', 'bolt', 'foe');
  off();
  s.step(1);
  s.cast('rider', 'bolt', 'foe');
  assert.deepEqual(seen, ['foe']);
  assert.equal(all, s.events.length);
  s.cast('rider', 'slow', 'foe');
  assert.deepEqual(s.interrupt('rider'), ['rider#3']);
  assert.equal(s.removeCaster('foe'), true);
  assert.equal(s.caster('foe'), null);
  s.addCaster(dummy('foe2', [4, 0, 12]));
  s.step(2);
  const ctx = s.aiContext('rider');
  assert.equal(ctx.enemies.length, 1);
  const choice = new AbilityAI({ seed: 1 }).choose(ctx);
  assert.ok(choice, 'the AI finds a castable ability');
  assert.equal(s.cast('rider', choice.abilityId, choice.target).ok, true);
});
