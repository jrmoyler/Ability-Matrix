// Fusion Engine (packs/sandbox/src/framework/fusion.js): validated ability combinations.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const load = (p) => import(pathToFileURL(path.join(root, 'packs/sandbox/src', p)).href);
const { fuse, canFuse, fusionTable, powerOf, reactionEffects, FUSION_PRECEDENCE, FUSION_FORMULAS } = await load('framework/fusion.js');
const { validateDef, stableStringify, DELIVERY, TARGETING, BEHAVIORS, CASTER_KINDS } = await load('framework/schema.js');
const { AUTHORED, INCOMPATIBLE, TIER, resolvePair } = await load('combat/ucsm/reactions.js');
const { ELEMENT_IDS } = await load('combat/ucsm/ontology.js');

const mk = (element, over = {}) => ({
  id: `test/${element}-bolt`,
  element,
  delivery: 'projectile',
  targeting: 'direction',
  range: 20,
  radius: 1,
  cooldown: 2,
  cost: { resource: 'mana', amount: 10 },
  effects: [{ op: 'damage', amount: 3 }],
  tags: [element],
  ...over
});

test('precedence tables cover every schema enum exactly once', () => {
  assert.deepEqual([...FUSION_PRECEDENCE.delivery].sort(), [...DELIVERY].sort());
  assert.deepEqual([...FUSION_PRECEDENCE.targeting].sort(), [...TARGETING].sort());
  assert.deepEqual([...FUSION_PRECEDENCE.behavior].sort(), [...BEHAVIORS].sort());
});

test('fuse is order independent (same id and identical def)', () => {
  const a = mk('fire', { delivery: 'zone', radius: 4, behavior: 'channel' });
  const b = mk('water', { cooldown: 5 });
  const ab = fuse(a, b);
  const ba = fuse(b, a);
  assert.ok(ab.ok, ab.reasons.join());
  assert.equal(ab.def.id, 'fusion/test/fire-bolt+test/water-bolt');
  assert.equal(stableStringify(ab.def), stableStringify(ba.def));
  assert.equal(ab.tier, ba.tier);
  assert.equal(ab.reaction.name, 'Vapor Dominion');
});

test('all 15 authored pairs fuse ok, named after the reaction, driver as primary', () => {
  assert.equal(Object.keys(AUTHORED).length, 15);
  for (const [key, spec] of Object.entries(AUTHORED)) {
    const [x, y] = key.split('|');
    const r = fuse(mk(x), mk(y));
    assert.ok(r.ok, `${key}: ${r.reasons.join()}`);
    assert.equal(r.tier, TIER.AUTHORED, key);
    assert.equal(r.def.name, spec.name, key);
    assert.equal(r.def.element, spec.driver, key);
    assert.deepEqual([...r.def.elements].sort(), [x, y].sort(), key);
    assert.deepEqual(validateDef(r.def), [], key);
    assert.ok(r.def.effects.some((fx) => fx.source === 'reaction'), `${key} carries a reaction effect`);
    assert.ok(r.def.tags.includes('fusion'));
  }
});

test('incompatible pairs are refused with the reason', () => {
  for (const [key, why] of Object.entries(INCOMPATIBLE)) {
    const [x, y] = key.split('|');
    const r = fuse(mk(x), mk(y));
    assert.equal(r.ok, false, key);
    assert.equal(r.tier, TIER.INCOMPATIBLE);
    assert.equal(r.def, undefined);
    assert.ok(r.reasons[0].includes(why), key);
    assert.equal(canFuse(mk(y), mk(x)).ok, false);
  }
});

test('generic pairs need allowGeneric and produce an amplified stack', () => {
  const a = mk('fire', { id: 'a/fire' });
  const b = mk('fire', { id: 'b/fire' });
  const refused = fuse(a, b);
  assert.equal(refused.ok, false);
  assert.equal(refused.tier, TIER.GENERIC);
  const ok = fuse(a, b, { allowGeneric: true, budgetMultiplier: 100 });
  assert.ok(ok.ok, ok.reasons.join());
  assert.equal(ok.def.name, 'Amplified Fire saturation');
  assert.deepEqual(ok.def.elements, ['fire']);
  const dmg = ok.def.effects.find((fx) => fx.op === 'damage');
  assert.equal(dmg.amount, Math.round(6 * FUSION_FORMULAS.genericAmplify * 1000) / 1000);
  assert.ok(!ok.def.effects.some((fx) => fx.source === 'reaction'));
  assert.deepEqual(validateDef(ok.def), []);
});

test('casters are intersected; an empty intersection refuses', () => {
  const a = mk('fire', { casters: ['humanoid', 'card', 'vehicle'] });
  const b = mk('frost', { casters: ['vehicle', 'card', 'building'] });
  const r = fuse(a, b);
  assert.ok(r.ok);
  assert.deepEqual(r.def.casters, CASTER_KINDS.filter((k) => ['card', 'vehicle'].includes(k)));
  const none = fuse(mk('fire', { casters: ['humanoid'] }), mk('frost', { casters: ['building'] }));
  assert.equal(none.ok, false);
  assert.deepEqual(none.reasons, ['no caster can cast both']);
});

test('merge tables and numeric formulas', () => {
  const a = mk('fire', { delivery: 'projectile', targeting: 'direction', behavior: 'homing', range: 30, radius: 2, cooldown: 4, castTime: 0.5, cost: { resource: 'mana', amount: 20 } });
  const b = mk('frost', { delivery: 'zone', targeting: 'area', behavior: 'instant', range: 10, radius: 5, cooldown: 2, castTime: 0.2, cost: { resource: 'energy', amount: 8 } });
  const { def } = fuse(a, b);
  assert.equal(def.delivery, 'zone');
  assert.equal(def.targeting, 'area');
  assert.equal(def.behavior, 'homing');
  assert.equal(def.range, 30);
  assert.equal(def.radius, 5 + FUSION_FORMULAS.radiusBonus);
  assert.equal(def.cooldown, (4 + 2) * FUSION_FORMULAS.cooldownFactor);
  assert.equal(def.castTime, 0.6);
  assert.equal(def.cost.resource, 'mana');
  assert.equal(def.cost.amount, 25);
  assert.equal(def.element, 'frost'); // Thermal Shock: frost drives
});

test('reaction effects derive from the UCSM effect', () => {
  const r = resolvePair('fire', 'nature'); // Wildfire: kill + status + region
  const fx = reactionEffects(r, [{ op: 'damage', amount: 10 }]);
  assert.ok(fx.find((e) => e.op === 'damage' && e.amount > 0));
  assert.ok(fx.find((e) => e.op === 'status' && e.status === 'burning'));
  assert.ok(fx.find((e) => e.op === 'terrain' && e.status === 'wildfire'));
  const ally = reactionEffects(resolvePair('earth', 'nature'));
  assert.equal(ally.find((e) => e.op === 'status').target, 'ally');
  const purge = reactionEffects(resolvePair('arcane', 'void'));
  assert.ok(purge.find((e) => e.op === 'cleanse' && e.status === 'inscribed'));
});

test('power budget: fused power is scaled to <= budgetMultiplier x stronger parent', () => {
  const a = mk('fire', { radius: 4, cooldown: 2, effects: [{ op: 'damage', amount: 10 }] });
  const b = mk('frost', { radius: 4, cooldown: 2, effects: [{ op: 'damage', amount: 10 }, { op: 'heal', amount: 2 }] });
  const r = fuse(a, b);
  assert.ok(r.ok);
  const cap = Math.max(powerOf(a), powerOf(b)) * FUSION_FORMULAS.budgetMultiplier;
  assert.ok(powerOf(r.def) <= cap + 1e-9, `${powerOf(r.def)} <= ${cap}`);
  assert.ok(r.reasons.includes('scaled to budget'));
  const tight = fuse(a, b, { budgetMultiplier: 1 });
  assert.ok(powerOf(tight.def) <= Math.max(powerOf(a), powerOf(b)) + 1e-9);
  // A weak fusion is not scaled.
  const weak = fuse(mk('fire', { cooldown: 1, radius: 0, effects: [{ op: 'damage', amount: 10 }] }), mk('frost', { cooldown: 20, radius: 0, effects: [{ op: 'damage', amount: 1 }] }));
  assert.ok(!weak.reasons.includes('scaled to budget'), weak.reasons.join());
});

test('invalid parents are refused with prefixed reasons', () => {
  const r = fuse(mk('fire', { delivery: 'teleport' }), mk('frost'));
  assert.equal(r.ok, false);
  assert.ok(r.reasons.some((m) => m.startsWith('a (test/fire-bolt)') && m.includes('delivery')));
});

test('every fused def across all element pairs validates; table is stable', () => {
  const defs = ELEMENT_IDS.map((e) => mk(e));
  const table = fusionTable(defs, { allowGeneric: true });
  assert.equal(table.length, (23 * 22) / 2);
  let ok = 0;
  for (const row of table) {
    if (row.ok) { ok++; assert.deepEqual(validateDef(row.def), [], row.def.id); assert.ok(row.a < row.b); }
    else assert.equal(row.tier, TIER.INCOMPATIBLE, `${row.a}+${row.b}: ${row.reasons}`);
  }
  assert.equal(ok, table.length - Object.keys(INCOMPATIBLE).length);
  const again = fusionTable([...defs].reverse(), { allowGeneric: true });
  assert.equal(stableStringify(again.map((r) => r.def ?? r.reasons)), stableStringify(table.map((r) => r.def ?? r.reasons)));
  // Without allowGeneric only reacting pairs (tiers 1-2) fuse.
  for (const row of fusionTable(defs)) if (row.ok) assert.ok(row.tier <= TIER.RULE);
});

test('fuse does not mutate its inputs and records lineage', () => {
  const a = mk('storm');
  const b = mk('water');
  const before = stableStringify([a, b]);
  const r = fuse(a, b, { seed: 7 });
  assert.equal(stableStringify([a, b]), before);
  assert.deepEqual(r.def.extra.fusion.parents, ['test/storm-bolt', 'test/water-bolt']);
  assert.equal(r.def.extra.fusion.reaction, 'Storm Conduction');
  assert.equal(r.def.extra.fusion.seed, 7);
});
