import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODIFIER_TYPES, MODIFIER_CATEGORIES, applyModifiers, validateModifier, modifier, conflicts, orderModifiers
} from '../../packs/sandbox/src/framework/modifiers.js';
import { normalizeDef, validateDef, BEHAVIORS, TARGETING } from '../../packs/sandbox/src/framework/schema.js';

const base = (over = {}) => normalizeDef({
  id: 'test/bolt', element: 'fire', delivery: 'projectile', targeting: 'direction',
  range: 20, radius: 0, duration: 2, cooldown: 4, castTime: 0.5,
  cost: { resource: 'mana', amount: 10 },
  effects: [{ op: 'damage', amount: 20 }, { op: 'slow', amount: 0.3, duration: 2 }],
  ...over
});
const withMods = (...mods) => applyModifiers({ ...base(), modifiers: mods });

test('registry: every type is frozen, categorised, has params and a pure apply', () => {
  assert.ok(Object.isFrozen(MODIFIER_TYPES));
  for (const [type, spec] of Object.entries(MODIFIER_TYPES)) {
    assert.equal(spec.type, type);
    assert.ok(MODIFIER_CATEGORIES.includes(spec.category), `${type} category`);
    assert.equal(typeof spec.apply, 'function');
    assert.equal(typeof spec.params, 'object');
    assert.ok(Array.isArray(spec.conflictsWith));
  }
  for (const t of ['range.scale', 'range.add', 'range.set', 'range.min', 'range.max', 'range.clamp',
    'duration.scale', 'duration.add', 'duration.extend-per-stack', 'behavior.set', 'targeting.set',
    'targeting.widen', 'targeting.chain', 'potency.scale', 'cooldown.scale', 'cost.scale',
    'cost.swap-resource', 'element.infuse', 'caster.restrict', 'radius.scale']) {
    assert.ok(MODIFIER_TYPES[t], `missing ${t}`);
  }
  const cats = new Set(Object.values(MODIFIER_TYPES).map((s) => s.category));
  for (const c of ['range', 'duration', 'behavior', 'targeting', 'potency', 'economy', 'element', 'caster']) assert.ok(cats.has(c), c);
});

test('range: scale, add, set, min, max, clamp', () => {
  assert.equal(withMods({ type: 'range.scale', factor: 1.5 }).range, 30);
  assert.equal(withMods({ type: 'range.add', amount: -5 }).range, 15);
  assert.equal(withMods({ type: 'range.set', value: 7 }).range, 7);
  assert.equal(withMods({ type: 'range.min', value: 25 }).range, 25);
  assert.equal(withMods({ type: 'range.max', value: 12 }).range, 12);
  assert.equal(withMods({ type: 'range.clamp', min: 2, max: 10 }).range, 10);
  assert.equal(withMods({ type: 'range.clamp', min: 30 }).range, 30);
  assert.equal(withMods({ type: 'range.add', amount: -100 }).range, 0, 'clamped >= 0');
});

test('radius modifiers', () => {
  assert.equal(withMods({ type: 'radius.set', value: 4 }).radius, 4);
  assert.equal(withMods({ type: 'radius.set', value: 4 }, { type: 'radius.scale', factor: 0.5 }).radius, 2);
  assert.equal(withMods({ type: 'radius.add', amount: 3 }).radius, 3);
});

test('duration: scale (also effect durations), add, set, extend-per-stack, cast-time', () => {
  const d = withMods({ type: 'duration.scale', factor: 2 });
  assert.equal(d.duration, 4);
  assert.equal(d.effects[1].duration, 4);
  assert.equal(withMods({ type: 'duration.add', amount: 1.5 }).duration, 3.5);
  assert.equal(withMods({ type: 'duration.set', value: 9 }).duration, 9);
  const st = withMods({ type: 'duration.extend-per-stack', amount: 1, maxStacks: 2, stacks: 5 });
  assert.equal(st.duration, 4, 'stacks capped at maxStacks');
  assert.deepEqual(st.extra.stacking, { durationPerStack: 1, maxStacks: 2 });
  assert.ok(st.tags.includes('stacking'));
  assert.equal(withMods({ type: 'duration.extend-per-stack', amount: 1 }).duration, 2, 'no pre-applied stacks by default');
  assert.equal(withMods({ type: 'cast-time.scale', factor: 0 }).castTime, 0);
});

test('behavior.set: every BEHAVIORS entry yields a valid def', () => {
  for (const b of BEHAVIORS) {
    const d = withMods({ type: 'behavior.set', behavior: b });
    assert.equal(d.behavior, b);
    assert.deepEqual(validateDef(d), [], b);
  }
});

test('behavior.set side effects', () => {
  const bounce = withMods({ type: 'behavior.set', behavior: 'bouncing', count: 4 });
  assert.equal(bounce.extra.behaviorParams.count, 4);
  assert.equal(bounce.extra.behaviorParams.falloff, 0.25);
  const rep = withMods({ type: 'behavior.set', behavior: 'repeating', count: 5, interval: 0.2 });
  assert.deepEqual(rep.extra.behaviorParams, { count: 5, interval: 0.2 });
  const charge = withMods({ type: 'behavior.set', behavior: 'charge', chargeTime: 1.5 });
  assert.equal(charge.castTime, 2, 'charge time adds to castTime');
  const chan = withMods({ type: 'behavior.set', behavior: 'channel', ticks: 10, interval: 0.5 });
  assert.equal(chan.duration, 5, 'channel duration covers all ticks');
  const homing = applyModifiers({ ...base({ delivery: 'zone', targeting: 'point' }), modifiers: [{ type: 'behavior.set', behavior: 'homing' }] });
  assert.equal(homing.delivery, 'projectile');
  assert.equal(homing.targeting, 'enemy');
  const pierce = applyModifiers({ ...base({ delivery: 'zone', targeting: 'point' }), modifiers: [{ type: 'behavior.set', behavior: 'piercing' }] });
  assert.equal(pierce.delivery, 'line');
  const inst = withMods({ type: 'behavior.set', behavior: 'repeating' }, { type: 'behavior.set', behavior: 'instant' });
  assert.equal(inst.behavior, 'instant');
  assert.equal(inst.extra.behaviorParams, undefined, 'instant clears behaviour params');
});

test('targeting.set covers every TARGETING entry with coherent delivery', () => {
  for (const t of TARGETING) {
    const d = withMods({ type: 'targeting.set', targeting: t });
    assert.equal(d.targeting, t);
    assert.deepEqual(validateDef(d), [], t);
  }
  const selfAura = withMods({ type: 'targeting.set', targeting: 'self', radius: 5 });
  assert.equal(selfAura.delivery, 'aura');
  assert.equal(selfAura.radius, 5);
  assert.equal(selfAura.range, 0);
  const selfOnly = withMods({ type: 'targeting.set', targeting: 'self' });
  assert.equal(selfOnly.delivery, 'self');
  assert.equal(withMods({ type: 'targeting.set', targeting: 'all-enemies' }).delivery, 'global');
  const area = withMods({ type: 'targeting.set', targeting: 'area' });
  assert.ok(area.radius >= 3);
  const back = applyModifiers({ ...base({ delivery: 'self', targeting: 'self' }), modifiers: [{ type: 'targeting.set', targeting: 'point' }] });
  assert.equal(back.delivery, 'zone');
});

test('targeting.widen and targeting.chain', () => {
  const w = withMods({ type: 'targeting.widen', radius: 4 });
  assert.equal(w.targeting, 'area');
  assert.equal(w.radius, 4);
  const c = withMods({ type: 'targeting.chain', jumps: 2 });
  assert.equal(c.delivery, 'chain');
  assert.equal(c.targeting, 'enemy');
  assert.deepEqual(c.extra.chain, { jumps: 2, jumpRange: 5, falloff: 0.2 });
});

test('potency, cooldown, cost', () => {
  const p = withMods({ type: 'potency.scale', factor: 2 });
  assert.equal(p.effects[0].amount, 40);
  assert.equal(p.effects[1].amount, 0.6);
  const only = withMods({ type: 'potency.scale', factor: 2, ops: ['damage'] });
  assert.equal(only.effects[0].amount, 40);
  assert.equal(only.effects[1].amount, 0.3);
  const add = withMods({ type: 'potency.add-effect', effect: { op: 'stun', duration: 1 } });
  assert.equal(add.effects.at(-1).op, 'stun');
  assert.equal(withMods({ type: 'cooldown.scale', factor: 0.5 }).cooldown, 2);
  assert.equal(withMods({ type: 'cooldown.add', amount: -10 }).cooldown, 0);
  assert.equal(withMods({ type: 'cost.scale', factor: 3 }).cost.amount, 30);
  assert.deepEqual(withMods({ type: 'cost.swap-resource', resource: 'health', ratio: 0.5 }).cost, { resource: 'health', amount: 5 });
  assert.deepEqual(withMods({ type: 'cost.swap-resource', resource: 'none' }).cost, { resource: 'none', amount: 0 });
});

test('element.infuse and caster.restrict', () => {
  const inf = withMods({ type: 'element.infuse', element: 'storm', withStatus: true });
  assert.deepEqual(inf.elements, ['storm']);
  assert.ok(inf.tags.includes('electric') && inf.tags.includes('conductive'));
  assert.equal(inf.effects.at(-1).status, 'charged');
  assert.deepEqual(withMods({ type: 'element.infuse', element: 'fire' }).elements, [], 'primary not duplicated');
  const r = withMods({ type: 'caster.restrict', casters: ['vehicle', 'card'] });
  assert.deepEqual(r.casters, ['card', 'vehicle']);
  const none = withMods({ type: 'caster.restrict', casters: ['card'] }, { type: 'caster.restrict', casters: ['vehicle'] });
  assert.deepEqual(none.casters, []);
  assert.ok(validateDef(none).length > 0, 'empty caster list is caught by validateDef');
});

test('ordering: category order then insertion; deterministic', () => {
  const mods = [
    { type: 'range.scale', factor: 2 },
    { type: 'targeting.set', targeting: 'self' },
    { type: 'range.add', amount: 5 },
    { type: 'behavior.set', behavior: 'channel' }
  ];
  assert.deepEqual(orderModifiers(mods).map((m) => m.type), ['behavior.set', 'targeting.set', 'range.scale', 'range.add']);
  // targeting self zeroes range before the range mods run: (0 * 2) + 5
  assert.equal(withMods(...mods).range, 5);
  // within a category insertion order matters
  assert.equal(withMods({ type: 'range.scale', factor: 2 }, { type: 'range.add', amount: 5 }).range, 45);
  assert.equal(withMods({ type: 'range.add', amount: 5 }, { type: 'range.scale', factor: 2 }).range, 50);
  assert.deepEqual(withMods(...mods), withMods(...mods));
});

test('immutability and provenance', () => {
  const input = { ...base(), modifiers: [{ type: 'range.scale', factor: 2 }, { type: 'element.infuse', element: 'frost' }] };
  const snapshot = structuredClone(input);
  const out = applyModifiers(input);
  assert.deepEqual(input, snapshot, 'input untouched');
  assert.notEqual(out, input);
  assert.deepEqual(out.modifiers, input.modifiers, 'modifiers kept for provenance');
  assert.notEqual(out.modifiers, input.modifiers);
  assert.equal(input.range, 20);
});

test('no modifiers is an identity (apart from clamping)', () => {
  assert.deepEqual(applyModifiers(base()), base());
});

test('validateModifier reports problems', () => {
  assert.deepEqual(validateModifier({ type: 'range.scale', factor: 2 }), []);
  assert.match(validateModifier(null)[0], /object/);
  assert.match(validateModifier({ type: 'nope' })[0], /unknown modifier type/);
  assert.match(validateModifier({ type: 'range.scale' }).join(), /missing required param "factor"/);
  assert.match(validateModifier({ type: 'range.scale', factor: -1 }).join(), />= 0/);
  assert.match(validateModifier({ type: 'range.scale', factor: 'x' }).join(), /number/);
  assert.match(validateModifier({ type: 'range.scale', factor: 1, bogus: 1 }).join(), /unknown param "bogus"/);
  assert.match(validateModifier({ type: 'behavior.set', behavior: 'teleport' }).join(), /not one of/);
  assert.match(validateModifier({ type: 'behavior.set', behavior: 'repeating', count: 1.5 }).join(), /integer/);
  assert.match(validateModifier({ type: 'caster.restrict', casters: ['dragon'] }).join(), /unknown value/);
  assert.match(validateModifier({ type: 'element.infuse', element: 'plasma' }).join(), /not one of/);
  assert.match(validateModifier({ type: 'potency.add-effect', effect: { op: 'explode' } }).join(), /unknown effect op/);
  assert.match(validateModifier({ type: 'element.infuse', element: 'fire', withStatus: 'yes' }).join(), /boolean/);
});

test('modifier() helper builds and validates', () => {
  assert.deepEqual(modifier('range.scale', { factor: 2 }), { type: 'range.scale', factor: 2 });
  assert.throws(() => modifier('range.scale', {}), TypeError);
  assert.throws(() => modifier('nope'), TypeError);
});

test('conflicts finds exclusive clashes and declared pairs', () => {
  assert.deepEqual(conflicts([]), []);
  const a = conflicts([
    { type: 'behavior.set', behavior: 'homing' },
    { type: 'range.scale', factor: 2 },
    { type: 'behavior.set', behavior: 'bouncing' }
  ]);
  assert.equal(a.length, 1);
  assert.equal(a[0].i, 0);
  assert.equal(a[0].j, 2);
  assert.equal(conflicts([{ type: 'behavior.set', behavior: 'homing' }, { type: 'behavior.set', behavior: 'homing' }]).length, 0, 'identical is not a conflict');
  assert.equal(conflicts([{ type: 'range.scale', factor: 2 }, { type: 'range.scale', factor: 3 }]).length, 0, 'stacking type');
  const b = conflicts([{ type: 'targeting.widen' }, { type: 'targeting.chain' }]);
  assert.equal(b.length, 1);
  assert.match(b[0].reason, /conflicts with/);
  assert.equal(conflicts([{ type: 'nope' }, { type: 'nope' }]).length, 0);
});

test('applyModifiers throws on unknown type', () => {
  assert.throws(() => withMods({ type: 'nope' }), /unknown modifier type/);
});
