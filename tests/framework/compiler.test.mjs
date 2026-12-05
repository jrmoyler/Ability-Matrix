import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compile, compileAll, clearCompileCache, fromPreset, AbilityCompileError, estimate, CAST_MAP, PRESET_FORMAT,
  setBalanceData, balanceEntryFor
} from '../../packs/sandbox/src/framework/compiler.js';
import { COMPILED_FORMAT, validateDef, hash32, stableStringify } from '../../packs/sandbox/src/framework/schema.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PRESETS = path.join(ROOT, 'presets');

const bolt = () => ({
  id: 'test/bolt', name: 'Bolt', element: 'storm', delivery: 'projectile', targeting: 'direction',
  range: 20, radius: 0, duration: 1, cooldown: 2, castTime: 0.5,
  cost: { resource: 'mana', amount: 10 },
  effects: [{ op: 'damage', amount: 30 }, { op: 'stun', duration: 1 }],
  tags: ['zap']
});

const isDeepFrozen = (o) => {
  if (!o || typeof o !== 'object') return true;
  if (!Object.isFrozen(o)) return false;
  return Object.values(o).every(isDeepFrozen);
};

test('compile returns the documented CompiledAbility shape', () => {
  const c = compile(bolt());
  assert.equal(c.format, COMPILED_FORMAT);
  for (const k of ['id', 'name', 'hash', 'element', 'elements', 'delivery', 'targeting', 'behavior', 'casters',
    'range', 'radius', 'duration', 'cooldown', 'castTime', 'cost', 'effects', 'tags', 'turn', 'estimate', 'def']) {
    assert.ok(k in c, k);
  }
  assert.equal(c.id, 'test/bolt');
  assert.match(c.hash, /^[0-9a-f]{8}$/);
  assert.equal(c.hash, hash32(stableStringify(c.def)).toString(16).padStart(8, '0'));
  assert.deepEqual(c.elements, ['storm']);
  assert.deepEqual(validateDef(c.def), []);
});

test('tags = def.tags ∪ capabilities of all elements, deduped and sorted', () => {
  const c = compile({ ...bolt(), elements: ['fire', 'storm'], tags: ['zap', 'heat'] });
  assert.deepEqual(c.elements, ['storm', 'fire']);
  assert.deepEqual(c.tags, ['conductive', 'electric', 'heat', 'ignite', 'zap']);
});

test('modifiers are applied and recorded', () => {
  const c = compile({ ...bolt(), modifiers: [{ type: 'range.scale', factor: 2 }, { type: 'element.infuse', element: 'frost' }] });
  assert.equal(c.range, 40);
  assert.deepEqual(c.elements, ['storm', 'frost']);
  assert.ok(c.tags.includes('cold'));
  assert.equal(c.def.modifiers.length, 2);
});

test('deterministic hash regardless of key order; different input → different hash', () => {
  const a = bolt();
  const b = Object.fromEntries(Object.entries(bolt()).reverse());
  b.cost = { amount: 10, resource: 'mana' };
  clearCompileCache();
  const ca = compile(a);
  clearCompileCache();
  const cb = compile(b);
  assert.equal(ca.hash, cb.hash);
  assert.notEqual(compile({ ...bolt(), range: 21 }).hash, ca.hash);
});

test('result is deep-frozen and the input untouched', () => {
  const input = { ...bolt(), modifiers: [{ type: 'potency.scale', factor: 2 }] };
  const snap = structuredClone(input);
  const c = compile(input);
  assert.ok(isDeepFrozen(c));
  assert.throws(() => { 'use strict'; c.range = 1; }, TypeError);
  assert.throws(() => { c.effects[0].amount = 1; }, TypeError);
  assert.deepEqual(input, snap);
});

test('memo cache: same input returns the same object; clearCompileCache empties it', () => {
  clearCompileCache();
  assert.equal(compile.cache.size, 0);
  const a = compile(bolt());
  assert.equal(compile.cache.size, 1);
  const b = compile(bolt());
  assert.equal(a, b);
  const reordered = Object.fromEntries(Object.entries(bolt()).reverse());
  assert.equal(compile(reordered), a, 'cache key is order independent');
  assert.notEqual(compile(bolt(), { turnSeconds: 2 }), a, 'options are part of the key');
  clearCompileCache();
  assert.equal(compile.cache.size, 0);
  assert.notEqual(compile(bolt()), a);
  assert.equal(compile(bolt()).hash, a.hash);
});

test('turn view = ceil(seconds / turnSeconds)', () => {
  const c = compile({ ...bolt(), cooldown: 2.5, duration: 3, castTime: 0.5 });
  assert.deepEqual(c.turn, { cooldownTurns: 3, durationTurns: 3, castTurns: 1 });
  const c6 = compile({ ...bolt(), cooldown: 12, duration: 3, castTime: 0 }, { turnSeconds: 6 });
  assert.deepEqual(c6.turn, { cooldownTurns: 2, durationTurns: 1, castTurns: 0 });
  assert.equal(compile({ ...bolt(), cooldown: 0.3 * 3 }, { turnSeconds: 0.3 }).turn.cooldownTurns, 3, 'float noise tolerated');
  assert.throws(() => compile(bolt(), { turnSeconds: 0 }), AbilityCompileError);
});

test('estimates: damage, heal, control, dps, area, power', () => {
  const c = compile(bolt());
  assert.equal(c.estimate.damage, 30);
  assert.equal(c.estimate.heal, 0);
  assert.equal(c.estimate.control, 1);
  assert.equal(c.estimate.dps, 15);
  assert.equal(c.estimate.area, 0);
  assert.ok(c.estimate.power > 0);
  const rep = compile({ ...bolt(), modifiers: [{ type: 'behavior.set', behavior: 'repeating', count: 4 }] });
  assert.equal(rep.estimate.damage, 120, 'repeats multiply damage');
  const chan = compile({ ...bolt(), modifiers: [{ type: 'behavior.set', behavior: 'channel', ticks: 3 }] });
  assert.equal(chan.estimate.damage, 90);
  const wide = compile({ ...bolt(), modifiers: [{ type: 'targeting.widen', radius: 2 }] });
  assert.equal(wide.estimate.area, Math.round(Math.PI * 4 * 1e4) / 1e4);
  assert.ok(wide.estimate.power > c.estimate.power);
  const heal = compile({ ...bolt(), effects: [{ op: 'heal', amount: 25 }, { op: 'slow', duration: 2 }] });
  assert.equal(heal.estimate.heal, 25);
  assert.equal(heal.estimate.control, 1);
  const fast = compile({ ...bolt(), cooldown: 0, castTime: 0 });
  assert.equal(fast.estimate.dps, 300, 'dps divisor floors at 0.1');
  assert.deepEqual(estimate(c.def), c.estimate);
});

test('errors: AbilityCompileError with .errors and .id', () => {
  const bad = (input, re) => {
    try { compile(input); assert.fail('expected throw'); } catch (e) {
      assert.ok(e instanceof AbilityCompileError, String(e));
      assert.ok(e instanceof Error);
      assert.ok(Array.isArray(e.errors) && e.errors.length > 0);
      assert.match(e.errors.join('\n'), re);
      return e;
    }
  };
  bad(null, /object/);
  bad({ ...bolt(), id: '' }, /id is required/);
  assert.equal(bad({ ...bolt(), element: 'plasma' }, /unknown element/).id, 'test/bolt');
  bad({ ...bolt(), delivery: 'teleport' }, /unknown delivery/);
  bad({ ...bolt(), range: -1 }, /range/);
  bad({ ...bolt(), range: '5' }, /range/);
  bad({ ...bolt(), effects: [{ op: 'explode' }] }, /unknown effect op/);
  bad({ ...bolt(), effects: [{ op: 'damage', amount: -3 }] }, /amount/);
  bad({ ...bolt(), modifiers: [{ type: 'nope' }] }, /modifiers\[0\]: unknown modifier type/);
  bad({ ...bolt(), modifiers: [{ type: 'range.scale' }] }, /missing required/);
  bad({ ...bolt(), modifiers: 'x' }, /modifiers must be an array/);
  bad({ ...bolt(), modifiers: [{ type: 'caster.restrict', casters: ['card'] }, { type: 'caster.restrict', casters: ['vehicle'] }] }, /casters/);
  bad({ ...bolt(), cost: { resource: 'gold', amount: 1 } }, /cost resource/);
});

test('errors are not cached', () => {
  clearCompileCache();
  assert.throws(() => compile({ ...bolt(), element: 'plasma' }), AbilityCompileError);
  assert.equal(compile.cache.size, 0);
});

test('compileAll collects abilities and errors, rejects duplicate ids', () => {
  const { abilities, errors } = compileAll([
    bolt(),
    { ...bolt(), id: 'test/other' },
    { ...bolt(), range: 99 },
    { ...bolt(), id: 'test/broken', element: 'plasma' }
  ]);
  assert.ok(abilities instanceof Map);
  assert.deepEqual([...abilities.keys()], ['test/bolt', 'test/other']);
  assert.equal(abilities.get('test/bolt').range, 20, 'first wins');
  assert.equal(errors.length, 2);
  assert.match(errors[0].errors[0], /duplicate id "test\/bolt"/);
  assert.equal(errors[1].id, 'test/broken');
  const fromObj = compileAll({ a: bolt() }, { turnSeconds: 2 });
  assert.equal(fromObj.abilities.get('test/bolt').turn.cooldownTurns, 1);
});

// ── presets ─────────────────────────────────────────────────────────────────
function presetFiles(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) out.push(...presetFiles(p));
    else if (f.endsWith('.json')) out.push(p);
  }
  return out;
}
const ALL_PRESETS = presetFiles(PRESETS)
  .map((f) => ({ f, j: JSON.parse(fs.readFileSync(f, 'utf8')) }))
  .filter(({ j }) => j.format === PRESET_FORMAT);

test('fromPreset maps aegis (zone) correctly (no balance data: inferred fallback)', () => {
  const aegis = JSON.parse(fs.readFileSync(path.join(PRESETS, 'collective/aegis.json'), 'utf8'));
  setBalanceData(null);
  const def = fromPreset(aegis);
  assert.equal(def.extra.balanceSource, 'inferred', 'the fallback is flagged');
  assert.equal(def.id, 'collective/aegis');
  assert.equal(def.name, 'Aegis Bulwark');
  assert.equal(def.element, 'force');
  assert.equal(def.delivery, 'zone');
  assert.equal(def.targeting, 'point');
  assert.equal(def.range, 16);
  assert.equal(def.radius, 3.2);
  assert.equal(def.duration, 4.5);
  assert.equal(def.cooldown, 0.6);
  assert.ok(def.effects.some((e) => e.op === 'shield'));
  assert.ok(def.effects.some((e) => e.op === 'knockback' && e.amount === 7.5));
  const c = compile(def);
  assert.ok(c.tags.includes('barrier') && c.tags.includes('cast:zone'));
  assert.equal(compile(aegis).hash, c.hash, 'compile() accepts raw presets too');
});

test('fromPreset cast mapping and defaults', () => {
  assert.deepEqual(fromPreset({ uid: 'x/a', element: 'fire', cast: 'line' }).delivery, 'line');
  assert.equal(fromPreset({ uid: 'x/a', element: 'fire', cast: 'line' }).targeting, 'direction');
  const self = fromPreset({ uid: 'x/s', element: 'storm', cast: 'self', kind: 'buff', duration: 5 });
  assert.equal(self.targeting, 'self');
  assert.equal(self.range, 0);
  assert.ok(self.effects.some((e) => e.op === 'haste'));
  const bare = fromPreset({ pack: 'p', id: 'q' });
  assert.equal(bare.id, 'p/q');
  assert.equal(bare.element, 'force');
  assert.equal(bare.extra.elementInferred, true);
  assert.deepEqual(bare.effects, [{ op: 'damage', amount: 10 }], 'damage effect by default');
  assert.equal(fromPreset({ uid: 'x/z', element: 'fire', cast: 'weird' }).delivery, 'projectile');
  for (const [cast, m] of Object.entries(CAST_MAP)) {
    const d = fromPreset({ uid: `x/${cast}`, element: 'fire', cast });
    assert.deepEqual(validateDef(d), [], cast);
    assert.equal(d.targeting, m.targeting);
  }
  assert.throws(() => fromPreset(null), TypeError);
});

test('every cast value used in repo presets is mapped', () => {
  const casts = new Set(ALL_PRESETS.map(({ j }) => j.cast));
  for (const c of casts) assert.ok(CAST_MAP[c], `unmapped cast "${c}"`);
});

test('every live catalog preset with a file compiles with zero errors', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(PRESETS, 'catalog.json'), 'utf8'));
  const live = catalog.abilities.filter((a) => a.status === 'live');
  const files = live.map((a) => path.join(PRESETS, `${a.uid}.json`)).filter((f) => fs.existsSync(f));
  assert.ok(files.length >= 200, `expected many live presets, got ${files.length}`);
  const { abilities, errors } = compileAll(files.map((f) => fromPreset(JSON.parse(fs.readFileSync(f, 'utf8')))));
  assert.deepEqual(errors, []);
  assert.equal(abilities.size, files.length);
});

test('every preset file in the repo compiles with zero errors', () => {
  assert.ok(ALL_PRESETS.length > 0);
  const { abilities, errors } = compileAll(ALL_PRESETS.map(({ j }) => fromPreset(j)));
  assert.deepEqual(errors, []);
  assert.equal(abilities.size, ALL_PRESETS.length);
  for (const c of abilities.values()) {
    assert.ok(Object.isFrozen(c));
    assert.ok(c.estimate.power >= 0 && Number.isFinite(c.estimate.power), c.id);
  }
});

test('fromPreset uses presets/balance.json when it is installed', () => {
  const balance = JSON.parse(fs.readFileSync(path.join(PRESETS, 'balance.json'), 'utf8'));
  setBalanceData(balance);
  try {
    const aegis = JSON.parse(fs.readFileSync(path.join(PRESETS, 'collective/aegis.json'), 'utf8'));
    const e = balanceEntryFor('collective/aegis');
    assert.ok(e, 'aegis has an entry');
    const def = fromPreset(aegis);
    assert.equal(def.extra.balanceSource, e.source);
    assert.equal(def.cooldown, e.cooldown);
    assert.notEqual(def.cooldown, 0.6, 'not the preset placeholder cooldown');
    assert.deepEqual(def.effects.map((fx) => fx.op), e.effects.map((fx) => fx.op));
    assert.equal(def.id, 'collective/aegis');
    assert.equal(def.delivery, 'zone');
    // Different abilities now carry different numbers.
    const meteor = fromPreset(JSON.parse(fs.readFileSync(path.join(PRESETS, 'linear/meteor.json'), 'utf8')));
    const dmg = (d) => d.effects.filter((fx) => fx.op === 'damage').reduce((n, fx) => n + fx.amount, 0);
    assert.ok(dmg(def) !== dmg(meteor) || def.cooldown !== meteor.cooldown || def.duration !== meteor.duration);
    // Every preset file still compiles with the data installed.
    const { errors } = compileAll(ALL_PRESETS.map(({ j }) => fromPreset(j)));
    assert.deepEqual(errors, []);
  } finally {
    setBalanceData(null);
  }
});
