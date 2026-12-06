import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ARCHMAGE_HP, BUDGETS, damageAfterBlows, governEntry, marginalBlow, classifyRole
} from '../../packs/sandbox/src/combat/balance/budgets.js';
import { mechanicBudget, stackIsLegal, stackedDamage } from '../../packs/sandbox/src/combat/balance/mechanics.js';
import { scenarioFor } from '../../packs/sandbox/src/combat/balance/scenarios.js';
import { fleeZones, chooseCast } from '../../packs/sandbox/src/combat/duel/DuelAI.js';
import { AbilityAI } from '../../packs/sandbox/src/framework/ai.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const balance = JSON.parse(fs.readFileSync(path.join(ROOT, 'presets/balance.json'), 'utf8'));
const mechanics = JSON.parse(fs.readFileSync(path.join(ROOT, 'presets/mechanics/catalog.json'), 'utf8'));

test('no governed cast removes an Archmage who stands in it, and competitive is lower', () => {
  assert.equal(Object.keys(balance.abilities).length, 423);
  for (const [uid, entry] of Object.entries(balance.abilities)) {
    const g = entry.governance;
    assert.ok(g, uid);
    assert.ok(BUDGETS[g.role], `${uid} ${g.role}`);
    assert.ok(g.stationaryDamage < ARCHMAGE_HP, `${uid} stationary ${g.stationaryDamage}`);
    assert.ok(g.competitiveDamage < g.stationaryDamage || g.stationaryDamage === 0, uid);
    if (g.rawStationaryDamage >= ARCHMAGE_HP) assert.ok(g.stationaryDamage < g.rawStationaryDamage, uid);
    if (g.role === 'conditional' || g.role === 'defense' || g.role === 'support') {
      assert.equal(g.stationaryDamage, 0, uid);
    }
  }
});

test('the eight stationary killers are inside a window and no longer end the round', () => {
  const killers = [
    'linear-ext/aether', 'linear-ext/firePortal', 'linear-ext/portal',
    'handcast/drone', 'handcast/monowheel',
    'linear-extended/quake', 'linear-ext/kraken', 'linear-extended/acid'
  ];
  for (const uid of killers) {
    const g = balance.abilities[uid].governance;
    assert.ok(g.rawStationaryDamage >= 150, `${uid} raw ${g.rawStationaryDamage}`);
    assert.ok(g.stationaryDamage < 150, uid);
    assert.ok(g.capped, uid);
    assert.ok(g.competitiveDamage < g.stationaryDamage, uid);
    const stayed = damageAfterBlows(g.role, 99, g.shape);
    const left = marginalBlow(g.role, 0, g.shape);
    assert.ok(stayed < ARCHMAGE_HP && left < stayed, `${uid} stay ${stayed} leave ${left}`);
  }
});

test('marginal blows sum to the stationary window and then stop', () => {
  let sum = 0;
  for (let i = 0; i < 40; i++) sum += marginalBlow('persistent', i, 0.5);
  assert.equal(sum, damageAfterBlows('persistent', 99, 0.5));
  assert.equal(marginalBlow('persistent', 30, 0.5), 0);
  assert.ok(sum < ARCHMAGE_HP);
});

test('same raw blow count still spreads by shape', () => {
  const low = governEntry({ uid: 'x/low', cast: 'line' }, {
    effects: [{ op: 'damage', amount: 10 }], cooldown: 1.5, castTime: 0.2, range: 12, radius: 0.4, duration: 0.6, targetsHit: 1,
    measured: { blowsMaxTarget: 1, blowsPerCast: 1, presetCooldown: 1.5, impulse: 1, active: 0.6 }
  });
  const wide = governEntry({ uid: 'x/wide', cast: 'zone' }, {
    effects: [{ op: 'damage', amount: 10 }], cooldown: 1.5, castTime: 1.2, range: 16, radius: 4.8, duration: 1.2, targetsHit: 7,
    measured: { blowsMaxTarget: 1, blowsPerCast: 7, presetCooldown: 1.5, impulse: 12, active: 1.2 }
  });
  assert.equal(low.governance.role, 'strike');
  assert.ok(wide.governance.stationaryDamage > low.governance.stationaryDamage);
  assert.notEqual(low.governance.stationaryDamage, wide.governance.stationaryDamage);
});

test('conditional stays at 0 until primed, and the AI will not spend it early', () => {
  const entry = balance.abilities['matrix-expansion/antiphase'];
  assert.equal(entry.governance.role, 'conditional');
  assert.equal(entry.governance.stationaryDamage, 0);
  const scene = scenarioFor(entry.governance);
  assert.equal(scene.conditional.unmetDamage, 0);
  assert.ok(scene.conditional.primedStationary > 0);
  assert.ok(scene.conditional.primedStationary < ARCHMAGE_HP);
  assert.ok(scene.competitive.damage < scene.conditional.primedStationary);

  const conditional = {
    id: 'matrix-expansion/antiphase', delivery: 'zone', targeting: 'enemy', range: 16, radius: 3,
    cooldown: 5.5, castTime: 0, cost: { resource: 'mana', amount: 14 },
    effects: [{ op: 'status', status: 'primed', duration: 1.8 }],
    tags: [], casters: ['humanoid'], element: 'sound',
    def: { extra: { balance: { role: 'conditional' } } },
    estimate: { damage: 0, heal: 0, control: 0, dps: 0, area: 1, power: 1 }
  };
  const bolt = {
    ...conditional, id: 'bolt', effects: [{ op: 'damage', amount: 24 }],
    def: { extra: { balance: { role: 'strike' } } },
    estimate: { damage: 24, heal: 0, control: 0, dps: 10, area: 0, power: 24 }
  };
  const enemy = { id: 'foe', kind: 'humanoid', team: 'b', position: [8, 0, 0], health: 150, maxHealth: 150, statuses: [], resources: {} };
  const self = { id: 'me', kind: 'humanoid', team: 'a', position: [0, 0, 0], health: 150, maxHealth: 150, statuses: [], resources: { mana: 100 }, maxResources: { mana: 100 }, cooldowns: {} };
  const ai = new AbilityAI({ difficulty: 'archmage', seed: 1 });
  const quiet = ai.explain({ self, allies: [], enemies: [enemy], abilities: [conditional, bolt], mode: 'realtime', time: 0 });
  const quietTrap = quiet.find((row) => row.abilityId === conditional.id);
  assert.equal(quietTrap.eligible, false);
  assert.equal(ai.choose({ self, allies: [], enemies: [enemy], abilities: [conditional, bolt], mode: 'realtime', time: 0 }).abilityId, 'bolt');
  const primed = ai.explain({ self, allies: [], enemies: [{ ...enemy, statuses: ['shocked'] }], abilities: [conditional, bolt], mode: 'realtime', time: 1, primed: true });
  const primedTrap = primed.find((row) => row.abilityId === conditional.id);
  assert.equal(primedTrap.eligible, true);
});

test('the wizard steps out of a volume instead of standing in the measurement', () => {
  const flee = fleeZones({ x: 0, z: 0 }, [{ x: 1, z: 0, radius: 3 }], 3);
  assert.ok(flee.x < 0, flee.x);
  assert.equal(fleeZones({ x: 10, z: 0 }, [{ x: 0, z: 0, radius: 2 }], 3), null);
});

test('classic choice holds a conditional until it is primed', () => {
  const loadout = [
    { id: 'trap', range: 18, minRange: 0, role: 'conditional' },
    { id: 'bolt', range: 18, minRange: 0, role: 'strike' }
  ];
  const ready = () => true;
  const random = () => 0;
  assert.equal(chooseCast(loadout, { distance: 8, ready, random, sense: {} }).id, 'bolt');
  assert.equal(chooseCast(loadout, { distance: 8, ready, random, sense: { primed: true } }).id, 'trap');
});

test('all 115 mechanics stay under an Archmage and do not stack to a one-shot', () => {
  assert.equal(mechanics.abilities.length, 115);
  const families = new Set();
  let worst = 0;
  for (const entry of mechanics.abilities) {
    const budget = mechanicBudget(entry);
    families.add(budget.family);
    assert.ok(budget.stationaryDamage < ARCHMAGE_HP, entry.uid);
    assert.ok(budget.cooldown >= 3, entry.uid);
    assert.ok(budget.counterplay, entry.uid);
    for (const cast of Object.values(balance.abilities)) {
      const stacked = stackedDamage(cast.governance.stationaryDamage, budget.stationaryDamage);
      if (stacked > worst) worst = stacked;
      assert.ok(stackIsLegal(cast.governance.stationaryDamage, budget.stationaryDamage), `${cast && entry.uid}`);
    }
  }
  assert.ok(families.has('weave') && families.has('counter') && families.has('worldshape') && families.has('convergence') && families.has('stance'));
  assert.ok(worst < ARCHMAGE_HP, worst);
});

test('classify keeps the named persistent gates and does not invent damage for a buff', () => {
  assert.equal(classifyRole({ uid: 'linear-ext/portal', cast: 'gate' }, { duration: 20, measured: { blowsMaxTarget: 43, active: 20 }, effects: [{ op: 'damage', amount: 430 }] }), 'persistent');
  assert.equal(classifyRole({ uid: 'linear-ext/boost', kind: 'buff', cast: 'self' }, { effects: [], measured: { blowsMaxTarget: 0 } }), 'support');
});
