import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  BalanceSimulator, suggestTuning, toMarkdown, greedyPolicy, balanceReport, wilson95
} from '../../packs/sandbox/src/framework/simulator.js';
import { stableStringify } from '../../packs/sandbox/src/framework/schema.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const strike = (id, element, amount, extra = {}) => ({
  id, name: id, element, delivery: 'projectile', targeting: 'enemy', range: 15, cooldown: 1,
  effects: [{ op: 'damage', amount }], ...extra
});
const NORMAL = ['fire', 'frost', 'earth', 'wind', 'sound', 'tech'].map((e, i) => strike(`normal-${i}`, e, 10));

test('determinism: same seed gives identical duel, report and matrix', () => {
  const a = [strike('a', 'fire', 10)];
  const b = [strike('b', 'water', 9)];
  const d1 = new BalanceSimulator({ seed: 7 }).duel(a, b, { trials: 12 });
  const d2 = new BalanceSimulator({ seed: 7 }).duel(a, b, { trials: 12 });
  assert.equal(stableStringify(d1), stableStringify(d2));
  const r1 = new BalanceSimulator({ seed: 7 }).abilityReport(NORMAL.slice(0, 3), { trials: 4 });
  const r2 = new BalanceSimulator({ seed: 7 }).abilityReport(NORMAL.slice(0, 3), { trials: 4 });
  assert.equal(stableStringify(r1), stableStringify(r2));
  const m1 = new BalanceSimulator({ seed: 7 }).interactionMatrix(NORMAL.slice(0, 4));
  const m2 = new BalanceSimulator({ seed: 7 }).interactionMatrix(NORMAL.slice(0, 4));
  assert.equal(stableStringify(m1), stableStringify(m2));
  const d3 = new BalanceSimulator({ seed: 8 }).duel(a, b, { trials: 12 });
  assert.notEqual(stableStringify(d1), stableStringify(d3), 'a different seed changes the fights');
});

test('symmetric mirror match is ~50% within its 95% CI', () => {
  const sim = new BalanceSimulator({ seed: 11 });
  const kit = [strike('m1', 'fire', 10), strike('m2', 'storm', 6, { delivery: 'zone', targeting: 'point', radius: 2, cooldown: 2 })];
  const d = sim.duel(kit, kit, { trials: 50 });
  assert.equal(d.trials, 50);
  assert.ok(d.ci95.low <= 0.5 && d.ci95.high >= 0.5, `0.5 inside [${d.ci95.low}, ${d.ci95.high}] (score ${d.scoreA})`);
  assert.ok(Math.abs(d.scoreA - 0.5) <= 0.2);
  assert.ok(d.avgTime > 0 && d.ttk > 0);
  assert.ok(Math.abs(d.avgDamage.A - d.avgDamage.B) / d.avgDamage.A < 0.2);
});

test('a strictly stronger ability (double damage) wins clearly', () => {
  const sim = new BalanceSimulator({ seed: 3 });
  const d = sim.duel([strike('strong', 'fire', 20)], [strike('weak', 'fire', 10)], { trials: 30 });
  assert.ok(d.winRateA >= 0.9, `winRateA ${d.winRateA}`);
  assert.ok(d.ci95.low > 0.5);
  assert.ok(d.avgDamage.A > d.avgDamage.B);
});

test('zero-cost, zero-cooldown stun lock is flagged degenerate', () => {
  const lock = { id: 'perma-stun', element: 'force', delivery: 'projectile', targeting: 'enemy', range: 15, cooldown: 0, effects: [{ op: 'stun', duration: 1 }] };
  const rep = new BalanceSimulator({ seed: 5 }).abilityReport([...NORMAL.slice(0, 3), lock], { trials: 6 });
  const row = rep.abilities.find((r) => r.id === 'perma-stun');
  assert.ok(row.dummy.controlUptime >= 0.9, `uptime ${row.dummy.controlUptime}`);
  assert.ok(row.flags.includes('degenerate'), row.flags.join(','));
  for (const r of rep.abilities.filter((x) => x.id !== 'perma-stun')) assert.ok(!r.flags.includes('degenerate'), r.id);
  assert.ok(rep.flagged.degenerate.includes('perma-stun'));
});

test('an overtuned outlier is flagged among normal abilities; suggestTuning lowers it', () => {
  const outlier = strike('outlier', 'light', 40);
  const rep = new BalanceSimulator({ seed: 9 }).abilityReport([...NORMAL, outlier], { trials: 8 });
  const row = rep.abilities.find((r) => r.id === 'outlier');
  assert.ok(row.flags.includes('overtuned'), `${row.flags} z=${row.z}`);
  assert.ok(row.z > 2);
  for (const r of rep.abilities.filter((x) => x.id !== 'outlier')) assert.ok(!r.flags.includes('overtuned') && !r.flags.includes('undertuned'), `${r.id} z=${r.z}`);
  const sugg = suggestTuning(rep);
  const mine = sugg.filter((s) => s.abilityId === 'outlier');
  assert.ok(mine.length > 0);
  assert.ok(mine.some((s) => (s.field === 'cooldown' && s.to > s.from) || (/amount/.test(s.field) && s.to < s.from)), JSON.stringify(mine));
  const dmg = mine.find((s) => s.field === 'effects[0].amount');
  assert.ok(dmg && dmg.to < 40 && dmg.to >= 5, JSON.stringify(dmg));
  assert.ok(!sugg.some((s) => s.abilityId.startsWith('normal-')));
  const md = toMarkdown(rep);
  assert.match(md, /outlier/);
  assert.match(md, /overtuned/);
});

test('a reaction is counted when a water → storm sequence occurs', () => {
  const sim = new BalanceSimulator({ seed: 2 });
  const water = strike('tide', 'water', 10);
  const storm = strike('bolt', 'storm', 10);
  const c = sim.combo([water, storm]);
  assert.equal(c.reactions['Storm Conduction'], 1);
  assert.equal(c.reactionTiers.authored, 1);
  const solo = sim.combo([storm]);
  assert.ok(c.value > solo.value * 2, 'combo beats storm alone by more than the water hit');
  const d = sim.duel([water, storm], [strike('dummy-ish', 'force', 3)], { trials: 6 });
  assert.ok((d.reactions['Storm Conduction'] ?? 0) > 0, JSON.stringify(d.reactions));
});

test('interactionMatrix carries fusion data, reaction tiers and combo values', () => {
  const sim = new BalanceSimulator({ seed: 4 });
  const defs = [strike('tide', 'water', 10), strike('bolt', 'storm', 10), strike('stone', 'earth', 10), strike('glow', 'light', 10)];
  const m = sim.interactionMatrix(defs);
  assert.equal(m.kind, 'interactionMatrix');
  assert.equal(m.pairs.length, 6);
  const wet = m.pairs.find((p) => [p.a, p.b].sort().join() === 'bolt,tide');
  assert.equal(wet.fusion.ok, true);
  assert.equal(wet.fusion.tierName, 'authored');
  assert.equal(wet.fusion.name, 'Storm Conduction');
  assert.ok(wet.fusion.power > 0 && wet.fusion.parentPower.length === 2);
  assert.equal(typeof wet.fusion.scaled, 'boolean');
  assert.ok(wet.fusion.ratio <= 1.6 + 1e-6, 'fusion stays inside the budget');
  assert.ok(wet.combo.best > wet.combo.soloA + wet.combo.soloB, 'reaction combo beats the solos');
  const grounded = m.pairs.find((p) => [p.a, p.b].sort().join() === 'bolt,stone');
  assert.equal(grounded.fusion.ok, false);
  assert.equal(grounded.reaction.ab.tierName, 'incompatible');
  const sum = Object.values(m.tierCounts).reduce((a, b) => a + b, 0);
  assert.equal(sum, 6);
  assert.ok(m.tierCounts.authored >= 1 && m.tierCounts.incompatible >= 1);
  assert.equal(m.fusionCounts.ok + m.fusionCounts.refused, 6);
  // A k low enough flags the reacting pair as combo-overtuned.
  const loose = sim.interactionMatrix(defs.slice(0, 2), { k: 1.05 });
  assert.ok(loose.pairs[0].flags.includes('combo-overtuned'));
  assert.match(toMarkdown(m), /Interaction matrix/);
});

test('turn mode works: duels resolve in rounds and the stronger side wins', () => {
  const sim = new BalanceSimulator({ seed: 6, mode: 'turn', maxTurns: 60 });
  const d = sim.duel([strike('strong', 'fire', 20, { cooldown: 2 })], [strike('weak', 'fire', 10, { cooldown: 2 })], { trials: 10 });
  assert.equal(d.mode, 'turn');
  assert.ok(d.winRateA >= 0.9, `winRateA ${d.winRateA}`);
  assert.ok(Number.isInteger(d.avgTime) || d.avgTime > 0);
  const rep = sim.abilityReport(NORMAL.slice(0, 3), { trials: 3 });
  assert.equal(rep.mode, 'turn');
  assert.ok(rep.abilities.every((r) => r.dummy.casts > 0));
});

test('roundRobin: standings, win matrix and Elo', () => {
  const sim = new BalanceSimulator({ seed: 1 });
  const rr = sim.roundRobin({ strong: [strike('s', 'fire', 20)], mid: [strike('m', 'fire', 14)], weak: [strike('w', 'fire', 8)] }, { trials: 6 });
  assert.equal(rr.standings[0].name, 'strong');
  assert.equal(rr.standings[2].name, 'weak');
  assert.ok(rr.elo.strong > rr.elo.mid && rr.elo.mid > rr.elo.weak);
  assert.equal(rr.winMatrix.length, 3);
  assert.equal(rr.winMatrix[0][0], null);
  assert.ok(Math.abs(rr.winMatrix[0][1] + rr.winMatrix[1][0] - 1) < 1e-9);
  assert.match(toMarkdown(rr), /Round robin/);
});

test('pluggable policy, passives and dead-ability detection', () => {
  let calls = 0;
  const policy = (ctx) => { calls++; return greedyPolicy(ctx); };
  const sim = new BalanceSimulator({ seed: 1, policy });
  const d = sim.duel({ abilities: [strike('a', 'fire', 10)], passives: ['kindling'] }, [strike('b', 'fire', 10)], { trials: 4 });
  assert.ok(calls > 0);
  assert.ok(d.winRateA >= 0.75, `kindling should help: ${d.winRateA}`);
  // A policy that never casts 'never' marks it dead.
  const picky = (ctx) => greedyPolicy({ ...ctx, abilities: ctx.abilities.filter((a) => a.id !== 'never') });
  const rep = new BalanceSimulator({ seed: 1, policy: picky }).abilityReport([strike('ok', 'fire', 10), strike('never', 'frost', 10)], { trials: 3 });
  assert.ok(rep.abilities.find((r) => r.id === 'never').flags.includes('dead'));
  assert.ok(!rep.abilities.find((r) => r.id === 'ok').flags.includes('dead'));
});

test('wilson95 and balanceReport markdown', () => {
  const w = wilson95(0.5, 100);
  assert.ok(w.low < 0.5 && w.high > 0.5 && w.halfWidth > 0.09 && w.halfWidth < 0.11);
  const res = balanceReport([strike('x', 'fire', 10), strike('y', 'water', 10)], { trials: 3, title: 'T' });
  const md = toMarkdown(res);
  assert.match(md, /^# T/);
  assert.match(md, /Tuning suggestions/);
});

test('CLI runs on a small pack sample and prints markdown', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/balance-sim.mjs'), '--pack', 'collective', '--limit', '5', '--trials', '5'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^# Balance report — collective/);
  assert.match(r.stdout, /\*\*sampled\*\*: 5/);
  assert.match(r.stdout, /## Per-ability metrics/);
  assert.match(r.stdout, /## Interaction matrix/);
  assert.match(r.stdout, /\| collective\//);
  // The CLI installs presets/balance.json: no ability falls back to the inferred placeholders.
  assert.match(r.stdout, /\*\*balance\*\*: presets\/balance\.json/);
  assert.doesNotMatch(r.stdout, /\*\*sources\*\*:.*inferred/);
  assert.match(r.stdout, /\*\*sources\*\*: (measured|derived)/);
  const none = spawnSync(process.execPath, [path.join(ROOT, 'tools/balance-sim.mjs'), '--pack', 'collective', '--limit', '3', '--trials', '3', '--balance', 'none'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  assert.equal(none.status, 0, none.stderr);
  assert.match(none.stdout, /\*\*sources\*\*: inferred 12/);
});

test('default mirror is head-to-head vs the set median, so win rates do not saturate', () => {
  const set = [strike('weak', 'fire', 5), strike('mid-a', 'frost', 10), strike('mid-b', 'earth', 10), strike('mid-c', 'wind', 10), strike('strong', 'tech', 20)];
  const rep = new BalanceSimulator({ seed: 4 }).abilityReport(set, { trials: 20 });
  assert.equal(rep.mirrorMode, 'vs-median');
  // A panel of the 3 abilities nearest the median (trials split between them).
  assert.deepEqual([...rep.baseline].sort(), ['mid-a', 'mid-b', 'mid-c']);
  assert.equal(new BalanceSimulator({ seed: 4 }).abilityReport(set, { trials: 4, panel: 1 }).baseline.length, 1);
  const win = Object.fromEntries(rep.abilities.map((r) => [r.id, r.mirror.winRate]));
  assert.ok(win.strong > 0.8, `strong ${win.strong}`);
  assert.ok(win.weak < 0.2, `weak ${win.weak}`);
  assert.ok(win['mid-b'] > 0.2 && win['mid-b'] < 0.8, `a median ability vs the panel ${win['mid-b']}`);
  // Damage share is the continuous reading: ~0.5 for the reference against itself.
  const share = Object.fromEntries(rep.abilities.map((r) => [r.id, r.mirror.damageShare]));
  assert.ok(Math.abs(share['mid-b'] - 0.5) < 0.1, `median share ${share['mid-b']}`);
  assert.ok(share.strong > 0.6 && share.weak < 0.4, JSON.stringify(share));
  // The old kit test is still available.
  const kit = new BalanceSimulator({ seed: 4 }).abilityReport(set.slice(0, 2), { trials: 4, baseline: 'strike' });
  assert.equal(kit.mirrorMode, 'kit');
  assert.deepEqual(kit.baseline, ['baseline/strike']);
});

test('extra.uninterruptible keeps a cast through knockback (balance-data casts)', () => {
  // A slow-landing heavy hit against a fast knockback zone: without the flag
  // every wind-up is broken; with it the heavy hit lands and wins.
  const fast = { id: 'fast', name: 'fast', element: 'force', delivery: 'zone', targeting: 'point', range: 18, radius: 3, cooldown: 1.5, castTime: 0.4,
    effects: [{ op: 'damage', amount: 10 }, { op: 'knockback', amount: 6 }] };
  const heavy = (extra) => ({ id: 'heavy', name: 'heavy', element: 'earth', delivery: 'line', targeting: 'direction', range: 18, cooldown: 1.5, castTime: 0.6,
    effects: [{ op: 'damage', amount: 100 }], extra });
  const sim = new BalanceSimulator({ seed: 2 });
  const broken = sim.duel([heavy({})], [fast], { trials: 6 });
  const kept = sim.duel([heavy({ uninterruptible: true })], [fast], { trials: 6 });
  assert.ok(broken.winRateA < 0.5, `interruptible heavy should lose (${broken.winRateA})`);
  assert.equal(kept.winRateA, 1);
});
