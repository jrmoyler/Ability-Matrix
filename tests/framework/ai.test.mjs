import test from 'node:test';
import assert from 'node:assert/strict';
import { AbilityAI, PROFILES, DIFFICULTIES, CONSIDERATIONS, candidateTargets, unitsHit, classify } from '../../packs/sandbox/src/framework/ai.js';
import { resolvePair, TIER } from '../../packs/sandbox/src/combat/ucsm/reactions.js';

// CompiledAbility-shaped plain object (compiler.js is built in parallel; not imported).
function ab(o) {
  const effects = o.effects ?? [];
  const sum = (op) => effects.filter((e) => e.op === op).reduce((s, e) => s + (e.amount ?? 0), 0);
  const damage = sum('damage');
  const heal = sum('heal') + sum('shield');
  const control = effects.filter((e) => ['stun', 'slow', 'knockback', 'pull'].includes(e.op)).reduce((s, e) => s + (e.duration ?? 1), 0);
  const a = {
    format: 'collective-ability-compiled@1', name: o.id, hash: '0', element: 'force', delivery: 'projectile', targeting: 'enemy',
    behavior: 'instant', casters: ['humanoid', 'card', 'vehicle', 'building', 'creature', 'civilization', 'environment'],
    range: 20, radius: 0, duration: 0, cooldown: 1, castTime: 0, cost: { resource: 'none', amount: 0 }, tags: [], ...o, effects
  };
  a.elements = o.elements ?? [a.element];
  a.turn = { cooldownTurns: Math.ceil(a.cooldown), durationTurns: Math.ceil(a.duration), castTurns: Math.ceil(a.castTime) };
  a.estimate = { damage, heal, control, dps: damage / Math.max(a.cooldown, a.castTime, 0.1), area: Math.PI * a.radius ** 2, power: damage + heal + control * 10 };
  a.def = {};
  return a;
}
const dmg = (amount) => ({ op: 'damage', amount });
const unit = (id, x, z = 0, extra = {}) => ({ id, kind: 'humanoid', team: 'b', position: [x, 0, z], health: 100, maxHealth: 100, statuses: [], resources: {}, cooldowns: {}, ...extra });
const me = (extra = {}) => unit('me', 0, 0, { team: 'a', resources: { mana: 100 }, ...extra });
const ctxOf = (o) => ({ self: me(), allies: [], enemies: [], abilities: [], mode: 'realtime', time: 0, ...o });
const archmage = (o = {}) => new AbilityAI({ difficulty: 'archmage', ...o });

test('exports: profiles, difficulties, considerations are pure functions', () => {
  for (const p of ['aggressive', 'defensive', 'support', 'controller', 'balanced', 'siege']) assert.ok(PROFILES[p], p);
  for (const d of ['apprentice', 'adept', 'archmage']) assert.ok(DIFFICULTIES[d], d);
  for (const k of ['inRange', 'affordability', 'cooldownReady', 'expectedValue', 'areaValue', 'healNeed', 'selfPreservation', 'controlValue', 'comboValue', 'threat', 'castTimeRisk']) {
    assert.equal(typeof CONSIDERATIONS[k], 'function', k);
  }
  assert.throws(() => new AbilityAI({ profile: 'nope' }));
});

test('picks the finisher on the low-health enemy', () => {
  const ctx = ctxOf({
    enemies: [unit('tank', 8), unit('weak', 9, 2, { health: 12 })],
    abilities: [ab({ id: 'bolt', effects: [dmg(20)] })]
  });
  const c = archmage().choose(ctx);
  assert.equal(c.abilityId, 'bolt');
  assert.equal(c.target.id, 'weak');
  assert.ok(c.reasons.some((r) => r.includes('finishes')), c.reasons.join('; '));
});

test('avoids overkill: the cheap small hit finishes instead of the big nuke', () => {
  const ctx = ctxOf({
    enemies: [unit('weak', 6, 0, { health: 10 })],
    abilities: [ab({ id: 'nuke', effects: [dmg(90)], cost: { resource: 'mana', amount: 40 } }), ab({ id: 'jab', effects: [dmg(15)], cost: { resource: 'mana', amount: 5 } })]
  });
  assert.equal(archmage().choose(ctx).abilityId, 'jab');
});

test('heals the lowest ally when an ally is low', () => {
  const ctx = ctxOf({
    allies: [unit('ally-a', 3, 0, { team: 'a', health: 50 }), unit('ally-b', 4, 0, { team: 'a', health: 18 })],
    enemies: [unit('foe', 10)],
    abilities: [ab({ id: 'mend', element: 'holy', targeting: 'ally', effects: [{ op: 'heal', amount: 40 }] }), ab({ id: 'bolt', effects: [dmg(20)] })]
  });
  const c = archmage().choose(ctx);
  assert.equal(c.abilityId, 'mend');
  assert.equal(c.target.id, 'ally-b');
  // nobody hurt -> heal is never picked
  const healthy = ctxOf({ ...ctx, allies: [unit('ally-a', 3, 0, { team: 'a' })] });
  assert.equal(archmage().choose(healthy).abilityId, 'bolt');
});

test('never casts unaffordable, on-cooldown or out-of-range abilities; null when nothing castable', () => {
  const enemies = [unit('foe', 10)];
  const pricey = ab({ id: 'pricey', effects: [dmg(80)], cost: { resource: 'mana', amount: 500 } });
  const cooling = ab({ id: 'cooling', effects: [dmg(80)] });
  const short = ab({ id: 'short', effects: [dmg(80)], range: 3 });
  const weak = ab({ id: 'weak', effects: [dmg(5)] });
  const ctx = ctxOf({ enemies, abilities: [pricey, cooling, short, weak], self: me({ cooldowns: { cooling: 2.5 } }) });
  for (const seed of [1, 2, 3, 4, 5]) {
    for (const difficulty of ['apprentice', 'adept', 'archmage']) {
      assert.equal(new AbilityAI({ seed, difficulty }).choose(ctx).abilityId, 'weak');
    }
  }
  const rows = archmage().explain(ctx);
  const why = (id) => rows.find((r) => r.abilityId === id).reasons.join('; ');
  assert.match(why('pricey'), /cannot afford/);
  assert.match(why('cooling'), /cooldown/);
  assert.match(why('short'), /out of range/);
  assert.equal(archmage().choose({ ...ctx, abilities: [pricey, cooling, short] }), null);
  assert.equal(archmage().choose({ ...ctx, abilities: [] }), null);
  // host veto
  assert.equal(archmage().choose({ ...ctx, canCast: () => ({ ok: false, reason: 'silenced' }) }), null);
});

test('prefers AoE on a cluster, and avoids friendly fire', () => {
  const cluster = [unit('e1', 10, 0), unit('e2', 11, 0), unit('e3', 10, 1)];
  const fireball = ab({ id: 'fireball', element: 'fire', targeting: 'point', delivery: 'projectile', radius: 3, effects: [dmg(20)] });
  const bolt = ab({ id: 'bolt', effects: [dmg(25)] });
  const ctx = ctxOf({ enemies: cluster, abilities: [fireball, bolt] });
  const c = archmage().choose(ctx);
  assert.equal(c.abilityId, 'fireball');
  assert.equal(c.target.kind, 'point');
  assert.equal(c.hits.enemies.length, 3);

  const withAlly = ctxOf({ ...ctx, allies: [unit('buddy', 10.5, 0.5, { team: 'a' })] });
  const c2 = archmage().choose(withAlly);
  assert.deepEqual(c2.hits.allies, [], `chose ${c2.abilityId} hitting ${c2.hits.allies}`);
});

test('exploits a reaction combo: wet target -> storm preferred; incompatible -> avoided', () => {
  assert.equal(resolvePair('water', 'storm').tier, TIER.AUTHORED);
  assert.equal(resolvePair('storm', 'earth').tier, TIER.INCOMPATIBLE);
  assert.equal(resolvePair('water', 'force').tier, TIER.GENERIC);
  const storm = ab({ id: 'storm-lance', element: 'storm', effects: [dmg(20)] });
  const force = ab({ id: 'force-bolt', element: 'force', effects: [dmg(22)] });
  const dry = ctxOf({ enemies: [unit('foe', 8)], abilities: [storm, force] });
  assert.equal(archmage().choose(dry).abilityId, 'force-bolt');
  const wet = ctxOf({ enemies: [unit('foe', 8, 0, { statuses: ['wet'] })], abilities: [storm, force] });
  const c = archmage().choose(wet);
  assert.equal(c.abilityId, 'storm-lance');
  assert.ok(c.reasons.some((r) => r.includes('Storm Conduction')), c.reasons.join('; '));

  const rock = ab({ id: 'rock', element: 'earth', effects: [dmg(26)] });
  const charged = ctxOf({ enemies: [unit('foe', 8, 0, { statuses: ['charged'] })], abilities: [rock, force] });
  assert.equal(archmage().choose(charged).abilityId, 'force-bolt');
  assert.equal(archmage().choose({ ...charged, enemies: [unit('foe', 8)] }).abilityId, 'rock');
});

test('profiles change the decision', () => {
  const ctx = ctxOf({
    allies: [unit('ally', 3, 0, { team: 'a', health: 55 })],
    enemies: [unit('foe', 8)],
    abilities: [
      ab({ id: 'mend', element: 'holy', targeting: 'ally', effects: [{ op: 'heal', amount: 40 }] }),
      ab({ id: 'bolt', effects: [dmg(30)] }),
      ab({ id: 'hex', element: 'time', effects: [{ op: 'stun', duration: 2 }] })
    ]
  });
  const pick = (profile) => new AbilityAI({ profile, difficulty: 'archmage' }).choose(ctx).abilityId;
  assert.equal(pick('support'), 'mend');
  assert.equal(pick('aggressive'), 'bolt');
  assert.equal(pick('controller'), 'hex');
  // weights override
  assert.equal(new AbilityAI({ profile: 'aggressive', difficulty: 'archmage', weights: { healNeed: 5 } }).choose(ctx).abilityId, 'mend');
});

test('does not re-stun an already stunned target', () => {
  const hex = ab({ id: 'hex', element: 'time', effects: [{ op: 'stun', duration: 2 }] });
  const ctx = ctxOf({ enemies: [unit('a', 6, 0, { statuses: ['stunned'] }), unit('b', 7, 3)], abilities: [hex] });
  assert.equal(new AbilityAI({ profile: 'controller', difficulty: 'archmage' }).choose(ctx).target.id, 'b');
});

test('self-preservation: shields self when low', () => {
  const ctx = ctxOf({
    self: me({ health: 15 }),
    enemies: [unit('foe', 3)],
    abilities: [ab({ id: 'barrier', element: 'force', targeting: 'self', delivery: 'self', effects: [{ op: 'shield', amount: 50 }] }), ab({ id: 'bolt', effects: [dmg(20)] })]
  });
  const c = archmage().choose(ctx);
  assert.equal(c.abilityId, 'barrier');
  assert.ok(c.reasons.some((r) => r.startsWith('selfPreservation')));
});

test('cast-time risk: long wind-up penalised with enemies close', () => {
  const slow = ab({ id: 'slow-nuke', effects: [dmg(30)], castTime: 2.5 });
  const quick = ab({ id: 'quick', effects: [dmg(24)] });
  const near = ctxOf({ enemies: [unit('foe', 1.5)], abilities: [slow, quick] });
  const far = ctxOf({ enemies: [unit('foe', 15)], abilities: [slow, quick] });
  assert.equal(archmage().choose(near).abilityId, 'quick');
  assert.equal(archmage().choose(far).abilityId, 'slow-nuke');
});

test('difficulty difference is measurable over many seeds', () => {
  const ctx = ctxOf({
    enemies: [unit('e1', 8), unit('e2', 9, 3, { health: 15 }), unit('e3', 12, -2, { statuses: ['wet'] })],
    abilities: [ab({ id: 'storm', element: 'storm', effects: [dmg(18)] }), ab({ id: 'force', effects: [dmg(20)] }), ab({ id: 'poke', element: 'wind', effects: [dmg(8)] })]
  });
  const best = archmage().choose(ctx);
  const rate = (difficulty) => {
    let hit = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const c = new AbilityAI({ seed, difficulty }).choose(ctx);
      if (c.abilityId === best.abilityId && c.target.id === best.target.id) hit++;
    }
    return hit / 200;
  };
  const a = rate('apprentice'), d = rate('adept'), m = rate('archmage');
  assert.equal(m, 1);
  assert.ok(d > a, `adept ${d} vs apprentice ${a}`);
  assert.ok(a < 0.85, `apprentice too good: ${a}`);
});

test('deterministic given seed + ctx', () => {
  const ctx = ctxOf({
    time: 4.2,
    enemies: [unit('e1', 8), unit('e2', 9, 3), unit('e3', 12, -2)],
    abilities: [ab({ id: 'a', effects: [dmg(18)] }), ab({ id: 'b', effects: [dmg(19)] }), ab({ id: 'c', element: 'wind', effects: [dmg(17)] })]
  });
  for (let seed = 1; seed < 30; seed++) {
    const x = new AbilityAI({ seed, difficulty: 'apprentice' });
    const y = new AbilityAI({ seed, difficulty: 'apprentice' });
    assert.deepEqual(x.choose(ctx), y.choose(ctx));
    assert.deepEqual(x.choose(ctx), x.choose(ctx));
    assert.deepEqual(x.planTurn({ ...ctx, mode: 'turn' }, 3), y.planTurn({ ...ctx, mode: 'turn' }, 3));
  }
  assert.deepEqual(archmage().explain(ctx).map((r) => r.score), archmage().explain(ctx).map((r) => r.score));
});

test('planTurn orders setup -> payoff (soak, then lightning)', () => {
  const soak = ab({ id: 'soak', element: 'water', effects: [{ op: 'status', status: 'wet', duration: 3 }], cost: { resource: 'mana', amount: 10 } });
  const bolt = ab({ id: 'lightning', element: 'storm', effects: [dmg(30)], cost: { resource: 'mana', amount: 20 }, cooldown: 2 });
  const ctx = ctxOf({ mode: 'turn', enemies: [unit('foe', 5, 0, { health: 200, maxHealth: 200 })], abilities: [bolt, soak] });
  for (const difficulty of ['adept', 'archmage']) {
    const plan = new AbilityAI({ difficulty }).planTurn(ctx, 2);
    assert.deepEqual(plan.map((p) => p.abilityId), ['soak', 'lightning'], difficulty);
    assert.ok(plan[1].reasons.some((r) => r.includes('Storm Conduction')), plan[1].reasons.join('; '));
  }
  // resource spend is simulated: only 25 mana -> just one action fits after soak? no: soak (10) + lightning (20) = 30 > 25
  const poor = { ...ctx, self: me({ resources: { mana: 25 } }) };
  const plan = archmage().planTurn(poor, 3);
  const spent = plan.reduce((s, p) => s + ctx.abilities.find((a) => a.id === p.abilityId).cost.amount, 0);
  assert.ok(spent <= 25, `overspent ${spent}`);
  // cooldown simulated: lightning used at most once per turn
  const rich = archmage().planTurn(ctx, 4);
  assert.ok(rich.filter((p) => p.abilityId === 'lightning').length <= 1);
  assert.ok(rich.length >= 2);
});

test('building turret with only area abilities (siege) targets the cluster and structures', () => {
  const mortar = ab({ id: 'mortar', element: 'earth', targeting: 'point', delivery: 'zone', radius: 4, range: 40, effects: [dmg(35)], casters: ['building'] });
  const flak = ab({ id: 'flak', element: 'force', targeting: 'area', delivery: 'zone', radius: 2, range: 25, effects: [dmg(25)], casters: ['building', 'vehicle'] });
  const self = unit('tower', 0, 0, { kind: 'building', team: 'a', resources: {} });
  const ctx = ctxOf({
    self,
    enemies: [unit('lone', 12, -10), unit('tank', 30, 0, { kind: 'vehicle' }), unit('inf1', 31, 2), unit('inf2', 29, 1)],
    abilities: [mortar, flak]
  });
  const c = new AbilityAI({ profile: 'siege', difficulty: 'archmage' }).choose(ctx);
  assert.equal(c.abilityId, 'mortar');
  assert.equal(c.target.kind, 'point');
  assert.ok(c.hits.enemies.includes('tank') && c.hits.enemies.length >= 3, JSON.stringify(c.hits));
  // a humanoid cannot use the building-only mortar
  const human = ctxOf({ ...ctx, self: me() });
  assert.notEqual(new AbilityAI({ profile: 'siege', difficulty: 'archmage' }).choose(human)?.abilityId, 'mortar');
});

test('card caster in turn mode plans a sequence within its mana', () => {
  const self = unit('hero-card', 0, 0, { kind: 'card', team: 'a', resources: { mana: 5 } });
  const cards = [
    ab({ id: 'spark', element: 'storm', range: 99, effects: [dmg(2)], cost: { resource: 'mana', amount: 1 }, casters: ['card'], cooldown: 0 }),
    ab({ id: 'flood', element: 'water', targeting: 'all-enemies', delivery: 'global', range: 99, effects: [dmg(1), { op: 'status', status: 'wet' }], cost: { resource: 'mana', amount: 2 }, casters: ['card'] }),
    ab({ id: 'fireball-card', element: 'fire', range: 99, effects: [dmg(6)], cost: { resource: 'mana', amount: 4 }, casters: ['card'] })
  ];
  const ctx = ctxOf({
    mode: 'turn', self,
    enemies: [unit('minion-a', 1, 0, { kind: 'card', health: 2, maxHealth: 2 }), unit('minion-b', 2, 0, { kind: 'card', health: 3, maxHealth: 3 }), unit('face', 3, 0, { kind: 'card', health: 20, maxHealth: 20 })],
    abilities: cards
  });
  const ai = new AbilityAI({ difficulty: 'archmage' });
  const first = ai.choose(ctx);
  assert.ok(first, 'card AI acts');
  const plan = ai.planTurn(ctx, 3);
  assert.ok(plan.length >= 2);
  const spent = plan.reduce((s, p) => s + cards.find((c) => c.id === p.abilityId).cost.amount, 0);
  assert.ok(spent <= 5, `spent ${spent}`);
  assert.equal(new Set(plan.filter((p) => p.abilityId !== 'spark').map((p) => p.abilityId)).size, plan.filter((p) => p.abilityId !== 'spark').length, 'cooldowns respected');
});

test('candidate targets per targeting type', () => {
  const ctx = ctxOf({ allies: [unit('al', 2, 0, { team: 'a' })], enemies: [unit('e1', 5), unit('e2', 6), unit('e3', 30)] });
  assert.equal(candidateTargets(ab({ id: 's', targeting: 'self', delivery: 'self' }), ctx)[0].kind, 'self');
  assert.equal(candidateTargets(ab({ id: 'u', effects: [dmg(1)] }), ctx).length, 3);
  assert.deepEqual(candidateTargets(ab({ id: 'h', targeting: 'ally', effects: [{ op: 'heal', amount: 1 }] }), ctx).map((c) => c.id), ['me', 'al']);
  const pts = candidateTargets(ab({ id: 'p', targeting: 'point', radius: 2, effects: [dmg(1)] }), ctx);
  assert.ok(pts.length >= 4, 'enemy positions plus a centroid');
  assert.equal(candidateTargets(ab({ id: 'd', targeting: 'direction', delivery: 'line', effects: [dmg(1)] }), ctx)[0].kind, 'direction');
  assert.equal(candidateTargets(ab({ id: 'all', targeting: 'all-enemies', effects: [dmg(1)] }), ctx)[0].kind, 'all');
  assert.equal(candidateTargets(ab({ id: 'r', targeting: 'random', effects: [dmg(1)] }), ctx)[0].kind, 'random');
  // a line through e1 and e2
  const line = ab({ id: 'beam', targeting: 'direction', delivery: 'line', range: 10, effects: [dmg(5)] });
  const hits = unitsHit(line, candidateTargets(line, ctx).find((c) => c.id === 'e1'), ctx);
  assert.deepEqual(hits.enemies.map((u) => u.id).sort(), ['e1', 'e2']);
  assert.equal(classify(line).side, 'enemies');
});

test('environment hazard and creature casters work with the same API', () => {
  const quake = ab({ id: 'quake', element: 'earth', targeting: 'all-enemies', delivery: 'global', effects: [dmg(10)], casters: ['environment'] });
  const hazard = unit('volcano', 0, 0, { kind: 'environment', team: 'world' });
  const c = archmage().choose(ctxOf({ self: hazard, enemies: [unit('a', 50), unit('b', 80)], abilities: [quake] }));
  assert.equal(c.abilityId, 'quake');
  assert.equal(c.hits.enemies.length, 2);
});
