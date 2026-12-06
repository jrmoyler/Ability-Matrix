import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compile, fromPreset, setBalanceData, getBalanceData, balanceEntryFor, BALANCE_FORMAT, PRESET_FORMAT
} from '../../packs/sandbox/src/framework/compiler.js';
import { EFFECT_OPS } from '../../packs/sandbox/src/framework/schema.js';
import { loadBalanceData } from '../../tools/balance-data.mjs';
import { cooldownFor, ARCHMAGE_HP } from '../../packs/sandbox/src/combat/balance/budgets.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PRESETS = path.join(ROOT, 'presets');
const BALANCE = JSON.parse(fs.readFileSync(path.join(PRESETS, 'balance.json'), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(PRESETS, 'catalog.json'), 'utf8'));
const expansionFiles = (dir) => fs.readdirSync(path.join(PRESETS, dir)).filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => ({ file: path.join(PRESETS, dir, f), j: JSON.parse(fs.readFileSync(path.join(PRESETS, dir, f), 'utf8')) }))
  .filter(({ j }) => j.format === PRESET_FORMAT && j.status === 'live' && j.kind !== 'move');
const EXPANSION = ['expansion', 'atelier'].flatMap(expansionFiles);
// Live castables: the catalog's (kind != move) plus the Matrix Expansion casts.
const LIVE = [
  ...catalog.abilities.filter((a) => a.status === 'live' && a.kind !== 'move'),
  ...EXPANSION.map(({ file, j }) => ({ uid: j.uid, kind: j.kind, cooldown: j.settings?.cooldown, file }))
];
const FILE = new Map(LIVE.map((a) => [a.uid, a.file ?? path.join(PRESETS, `${a.uid}.json`)]));
const presetOf = (uid) => JSON.parse(fs.readFileSync(FILE.get(uid) ?? path.join(PRESETS, `${uid}.json`), 'utf8'));
const damageOf = (e) => e.effects.filter((fx) => fx.op === 'damage').reduce((n, fx) => n + fx.amount, 0);

test('balance.json has the expected header and rules from the sandbox', () => {
  assert.equal(BALANCE.format, BALANCE_FORMAT);
  assert.ok(!Number.isNaN(Date.parse(BALANCE.generatedAt)));
  assert.equal(BALANCE.rules.hpPerBlow, 10);
  assert.equal(BALANCE.rules.blowInterval, 0.45);
  assert.equal(BALANCE.rules.duelMinCooldown, 1.5);
  assert.equal(BALANCE.rules.governance, 'role-budgets@1');
});

test('every live castable in the catalog has a balance entry with a source', () => {
  assert.ok(LIVE.length >= 300, `expected many live castables, got ${LIVE.length}`);
  const missing = LIVE.filter((a) => !BALANCE.abilities[a.uid]).map((a) => a.uid);
  assert.deepEqual(missing, []);
  for (const a of LIVE) {
    const e = BALANCE.abilities[a.uid];
    assert.ok(['measured', 'derived'].includes(e.source), `${a.uid} source ${e.source}`);
    assert.ok(Array.isArray(e.effects), a.uid);
    for (const fx of e.effects) assert.ok(EFFECT_OPS.includes(fx.op), `${a.uid}: op ${fx.op}`);
    for (const k of ['cooldown', 'castTime', 'range', 'radius', 'duration', 'targetsHit']) {
      assert.ok(Number.isFinite(e[k]) && e[k] >= 0, `${a.uid}.${k} = ${e[k]}`);
    }
    if (e.source === 'derived') assert.ok(e.derived?.rule || e.notes, `${a.uid}: derived entries say how`);
    if (e.source === 'measured') assert.ok(e.measured && Number.isFinite(e.measured.blowsPerCast), `${a.uid}: measured entries carry the raw numbers`);
  }
  // Most of the roster is measured in the real sandbox, not derived.
  const measured = LIVE.filter((a) => BALANCE.abilities[a.uid].source === 'measured').length;
  assert.ok(measured / LIVE.length >= 0.8, `measured ${measured}/${LIVE.length}`);
});

test('no entry is the old placeholder; numbers vary across abilities', () => {
  const entries = LIVE.map((a) => BALANCE.abilities[a.uid]);
  const placeholder = entries.filter((e) => e.cooldown === 0.6 && e.effects.length === 1 && e.effects[0].op === 'damage' && e.effects[0].amount === 10);
  assert.ok(placeholder.length < entries.length * 0.1, `${placeholder.length} entries look like damage 10 / cooldown 0.6`);
  const damages = new Set(entries.map(damageOf));
  const cooldowns = new Set(entries.map((e) => e.cooldown));
  const targets = new Set(entries.map((e) => e.targetsHit));
  const durations = new Set(entries.map((e) => e.duration));
  assert.ok(damages.size >= 8, `distinct damage values ${[...damages]}`);
  assert.ok(cooldowns.size >= 6, `distinct cooldowns ${[...cooldowns]}`);
  assert.ok(targets.size >= 4, `distinct targetsHit ${[...targets]}`);
  assert.ok(durations.size >= 10, `distinct durations ${durations.size}`);
  // Stationary damage is the governed upper bound, not a string of raw 10 HP blows.
  for (const e of entries) {
    const g = e.governance;
    assert.ok(g?.role, 'governance.role');
    assert.ok(g.stationaryDamage < ARCHMAGE_HP, `stationary ${g.stationaryDamage}`);
    assert.ok(g.competitiveDamage <= g.stationaryDamage + 1);
    assert.ok(g.competitiveDamage < ARCHMAGE_HP);
  }
  // The duel never casts faster than its floor.
  for (const e of entries) assert.ok(e.cooldown >= BALANCE.rules.duelMinCooldown);
});

test('measured cooldowns follow the role floor, never under the duel minimum', () => {
  for (const a of LIVE) {
    const e = BALANCE.abilities[a.uid];
    const cd = Number.isFinite(e.measured?.presetCooldown)
      ? e.measured.presetCooldown
      : (Number.isFinite(a.cooldown) ? a.cooldown : 3);
    const role = e.governance?.role ?? 'strike';
    assert.equal(e.cooldown, cooldownFor(role, cd), a.uid);
  }
});

test('fromPreset uses the balance data when installed, and flags the fallback', () => {
  setBalanceData(null);
  const aegis = presetOf('collective/aegis');
  const before = fromPreset(aegis);
  assert.equal(before.extra.balanceSource, 'inferred');
  assert.equal(before.extra.uninterruptible, undefined);
  assert.equal(before.cooldown, 0.6, 'without data the preset cooldown is used');

  const n = setBalanceData(BALANCE);
  assert.equal(n, Object.keys(BALANCE.abilities).length);
  assert.equal(getBalanceData().format, BALANCE_FORMAT);
  const entry = balanceEntryFor('collective/aegis');
  const def = fromPreset(aegis);
  assert.equal(def.extra.balanceSource, entry.source);
  assert.equal(def.cooldown, entry.cooldown);
  assert.equal(def.castTime, entry.castTime);
  assert.equal(def.radius, entry.radius);
  assert.equal(def.duration, entry.duration);
  assert.equal(def.range, entry.range);
  assert.deepEqual(def.effects.map((fx) => fx.op), entry.effects.map((fx) => fx.op));
  assert.equal(def.extra.balance.targetsHit, entry.targetsHit);
  assert.equal(def.extra.uninterruptible, true, 'measured castTime is time to first blow; the duel never interrupts');
  // compile() of the raw preset follows the installed table.
  assert.equal(compile(aegis).estimate.damage > 0, damageOf(entry) > 0);

  // A uid with no entry still compiles, flagged as inferred.
  const unknown = fromPreset({ format: PRESET_FORMAT, uid: 'nowhere/x', element: 'fire', cast: 'line' });
  assert.equal(unknown.extra.balanceSource, 'inferred');

  // Per-call override: { balance: null } ignores the installed table.
  assert.equal(fromPreset(aegis, { balance: null }).extra.balanceSource, 'inferred');
  setBalanceData(null);
  assert.equal(fromPreset(aegis, { balance: BALANCE }).extra.balanceSource, entry.source);
  assert.throws(() => setBalanceData({ format: 'nope', abilities: {} }), TypeError);
  assert.throws(() => setBalanceData({ format: BALANCE_FORMAT }), TypeError);
});

test('every live castable compiles from its preset with balance data, none inferred', () => {
  loadBalanceData();
  try {
    const sources = {};
    const powers = new Set();
    for (const a of LIVE) {
      const c = compile(presetOf(a.uid));
      const src = c.def.extra.balanceSource;
      sources[src] = (sources[src] ?? 0) + 1;
      powers.add(c.estimate.power);
    }
    assert.equal(sources.inferred ?? 0, 0, JSON.stringify(sources));
    assert.ok(powers.size >= 20, `estimated power should vary (${powers.size} distinct)`);
  } finally {
    setBalanceData(null);
  }
});
