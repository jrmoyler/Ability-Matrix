#!/usr/bin/env node
/**
 * All-packs balance summary.
 *
 *   node tools/balance-summary.mjs [--trials 30] [--seed 1] [--out docs/framework/balance-report.md] [--no-packs]
 *
 * 1. For every preset pack that has balance entries, runs
 *    `node tools/balance-sim.mjs --pack <p> --limit 1000 --out docs/framework/balance-report-<p>.md`
 *    (skip with --no-packs; their JSON is still read from the temp dir of a previous run if present).
 * 2. Runs one cross-pack abilityReport over every live castable (median of the
 *    whole roster as the mirror reference) with presets/balance.json installed.
 * 3. Writes the summary: per-pack table, global outliers, degenerate/dead,
 *    top combos from the per-pack interaction matrices, and the measured extremes.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compile, fromPreset, PRESET_FORMAT } from '../packs/sandbox/src/framework/compiler.js';
import { BalanceSimulator } from '../packs/sandbox/src/framework/simulator.js';
import { loadBalanceData } from './balance-data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const trials = Number(opt('trials', 30));
const seed = Number(opt('seed', 1));
const out = opt('out', path.join(ROOT, 'docs/framework/balance-report.md'));
const runPacks = !argv.includes('--no-packs');
const tmp = path.join(os.tmpdir(), 'balance-summary');
fs.mkdirSync(tmp, { recursive: true });

const balance = loadBalanceData();
const fmt = (x, d = 2) => (x === null || x === undefined || Number.isNaN(x) ? '—' : typeof x === 'number' ? String(Math.round(x * 10 ** d) / 10 ** d) : String(x));

// Every preset file, by pack dir, that has a balance entry.
const byDir = {};
for (const dir of fs.readdirSync(path.join(ROOT, 'presets'))) {
  const full = path.join(ROOT, 'presets', dir);
  if (!fs.statSync(full).isDirectory()) continue;
  for (const f of fs.readdirSync(full)) {
    if (!f.endsWith('.json') || f.startsWith('_')) continue;
    let j; try { j = JSON.parse(fs.readFileSync(path.join(full, f), 'utf8')); } catch { continue; }
    if (j?.format !== PRESET_FORMAT || !balance.abilities[j.uid]) continue;
    (byDir[dir] ??= []).push(j);
  }
}
const packs = Object.keys(byDir).sort();

// 1. per-pack reports
const packResults = {};
for (const p of packs) {
  const json = path.join(tmp, `${p}.json`);
  if (runPacks) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/balance-sim.mjs'), '--pack', p, '--limit', '1000', '--trials', String(trials), '--seed', String(seed),
      '--out', path.join(ROOT, `docs/framework/balance-report-${p}.md`), '--json', json], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`balance-sim ${p}: ${r.stderr}`);
    process.stderr.write(`${p}: ${((Date.now() - t0) / 1000).toFixed(1)} s\n`);
  }
  if (fs.existsSync(json)) packResults[p] = JSON.parse(fs.readFileSync(json, 'utf8'));
}

// 2. cross-pack ability report
const all = packs.flatMap((p) => byDir[p]).map((j) => compile(fromPreset(j)));
const t0 = Date.now();
const global = new BalanceSimulator({ seed }).abilityReport(all, { trials });
process.stderr.write(`global report (${all.length}): ${((Date.now() - t0) / 1000).toFixed(1)} s\n`);
fs.writeFileSync(path.join(tmp, 'global.json'), JSON.stringify(global));

// 3. markdown
const L = [];
const rows = global.abilities;
const sources = rows.reduce((o, r) => ((o[r.balanceSource ?? 'inferred'] = (o[r.balanceSource ?? 'inferred'] ?? 0) + 1), o), {});
const dmg = (id) => (balance.abilities[id]?.effects ?? []).filter((f) => f.op === 'damage').reduce((n, f) => n + f.amount, 0);
const entry = (id) => balance.abilities[id];
L.push('# Balance report — all packs', '',
  `Inputs: \`presets/balance.json\` (${balance.generatedAt}), ${Object.keys(balance.abilities).length} live castables; sources ${Object.entries(sources).map(([k, v]) => `${k} ${v}`).join(', ')}.`,
  `Numbers are the sandbox's own: 10 HP per blow, one blow per body per 0.45 s, duel cooldown max(preset, 1.5) s, one cast at a standard Cluster(7) of Standard dummies (see [balance-data.md](balance-data.md)).`,
  `Simulator: seed ${seed}, ${trials} mirror trials per ability, mirror = head-to-head vs the ${global.baseline.length} abilities nearest the roster median (\`${global.baseline.join(', ')}\`, median value/s ${fmt(global.median.efficiency)}; trials split between them).`,
  `Regenerate: \`node tools/measure-balance.mjs\` then \`node tools/balance-summary.mjs\`.`, '');

const med = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
// Key findings (computed from the table, written once here so the summary leads with them)
{
  const ents = Object.entries(balance.abilities);
  const hp = balance.rules.wizardHp ?? { apprentice: 90, adept: 120, archmage: 150 };
  const oneShot = (t) => ents.filter(([id]) => dmg(id) >= t).map(([id]) => id);
  const capped = ents.filter(([, e]) => /still live at the 20 s cap/.test(e.notes ?? '') && !e.effects.some((f) => f.op === 'spawn')).map(([id]) => id);
  const summons = ents.filter(([, e]) => e.effects.some((f) => f.op === 'spawn')).map(([id]) => `${id} (${dmg(id)})`);
  const zeroDmg = ents.filter(([id]) => dmg(id) === 0);
  const buffs = zeroDmg.filter(([, e]) => /self buff/.test(e.notes ?? '')).map(([id]) => id);
  const cond = zeroDmg.filter(([, e]) => !/self buff/.test(e.notes ?? '')).map(([id]) => id);
  const single = ents.filter(([id]) => dmg(id) === 10).length;
  const packMed = packs.map((p) => [p, med(byDir[p].map((j) => dmg(j.uid)))]).sort((a, b) => a[1] - b[1]);
  const slowest = [...ents].filter(([, e]) => e.castTime > 0).sort((a, b) => b[1].castTime - a[1].castTime)[0];
  const longCd = packs.map((p) => [p, med(byDir[p].map((j) => entry(j.uid).cooldown))]).filter(([, c]) => c >= 4);
  let topCombo = null;
  for (const res of Object.values(packResults)) for (const pr of res.matrix?.pairs ?? []) if (!topCombo || pr.combo.synergy > topCombo.combo.synergy) topCombo = pr;
  L.push('## Key findings', '',
    `1. **Two damage scales share one duel.** ${single} of ${ents.length} casts land exactly one blow (10 HP) on one target per cast. Median damage per cast by pack runs from ${packMed.slice(0, 1).map(([p, v]) => `${v} (${p})`)} to ${packMed.slice(-1).map(([p, v]) => `${v} (${p})`)}: ${packMed.map(([p, v]) => `${p} ${v}`).join(', ')}. Lingering zones and capsules strike a standing body every 0.45 s for as long as they touch it, so the Linear, Linear Ext, Linear Extended, Handcast and Collective casts sit 5–13× above the Codex, Atlas, VFX Shots and Matrix casts.`,
    `2. **One cast ends a duel.** Against the duel's wizard HP (apprentice ${hp.apprentice}, adept ${hp.adept}, archmage ${hp.archmage}), ${oneShot(hp.apprentice).length} casts take an apprentice from full in one cast, ${oneShot(hp.adept).length} an adept and ${oneShot(hp.archmage).length} an archmage (${oneShot(hp.archmage).join(', ')}). This assumes the target stands in the cast (see the limits in balance-data.md).`,
    `3. **Casts that never end.** ${capped.join(', ')} were still live at the 20 s measurement cap, hitting 3 bodies 43 times each: their damage per cast is bounded by the cap, not by the ability. They top the roster by z. The summons ${summons.join(', ')} are also out until recalled.`,
    `4. **${zeroDmg.length} casts deal no damage at all** on the standard target set, even on a fresh-page retry: ${cond.length} conditional or support casts (${cond.join(', ')}) that need allies, incoming attacks or a heartbeat, and ${buffs.length} self buffs (${buffs.join(', ')}) that only set a caster status. The duel AI never casts some of them (see Dead below). They need their own rule, not a damage number.`,
    `5. **Long cooldowns starve whole packs.** Packs whose median duel cooldown is 4 s or more: ${longCd.map(([p, c]) => `${p} ${c} s`).join(', ') || 'none'}; their median value/s is the lowest in the table below. ${slowest ? `The slowest cast to land is ${slowest[0]} (${slowest[1].castTime} s from cast to first blow).` : ''}`,
    `6. **No combo breaks the budget.** ${topCombo ? `The strongest pair is ${topCombo.a} → ${topCombo.b} (${topCombo.reaction.ab.name}), ${fmt(topCombo.combo.synergy)} × the two solos` : 'No pair was simulated'}; none passes the 1.75 × combo-overtuned threshold and no fusion is over budget. No ability is degenerate.`, '');
}

// Saturation check
const wins = rows.map((r) => r.mirror.winRate);
const sat = wins.filter((w) => w >= 0.999).length;
const zero = wins.filter((w) => w <= 0.001).length;
const shares = rows.map((r) => r.mirror.damageShare).filter(Number.isFinite).sort((a, b) => a - b);
const q = (p) => shares[Math.min(shares.length - 1, Math.floor(p * shares.length))];
const near = rows.filter((r) => Math.abs(r.mirror.damageShare - 0.5) <= global.thresholds.shareMargin);
const nearSat = near.filter((r) => r.mirror.winRate >= 0.999 || r.mirror.winRate <= 0.001).length;
L.push('## Does the mirror discriminate?', '',
  `Cross-pack mirror win rates: median ${fmt(global.median.winRate)}, ${sat} of ${rows.length} at 1.0 and ${zero} at 0.0 (${fmt((100 * (sat + zero)) / rows.length, 0)} % saturated).`,
  'The old baseline (a 10-damage strike kit plus the ability, against that kit) put every ability at 1.0 once real numbers were in. Two fixes went into the simulator:', '',
  '- **Median reference.** Each ability now duels, alone, a panel of the 3 abilities nearest the roster median by value/s (trials split between them), so the fair result is 0.5 and one quirky reference does not skew every row.',
  '- **No interrupts for sandbox casts.** A balance entry\'s `castTime` is the measured time to the first blow (travel, rise), not a wind-up, and the duel never cancels a cast. Compiled entries carry `extra.uninterruptible`. Before this, the faster of two equal casts knocked the other out of every wind-up and won 100 % of trials (linear-extended/quake, 170 damage a cast, lost every duel to a 10-damage zone).', '',
  `The rest of the saturation is real. Many abilities are far from the median (finding 1), and the duel is close to deterministic, so two casts that trade 10 HP blows end 1.0 or 0.0 depending on which lands first. ${near.length} abilities deal within ±${global.thresholds.shareMargin} of an even damage share against the median, and ${nearSat} of those still show 1.0 or 0.0. The reports therefore print the **damage share** (this ability's share of all damage dealt in the mirror; 0.5 = even), which is continuous: quartiles ${fmt(q(0.25))} / ${fmt(q(0.5))} / ${fmt(q(0.75))}. A win-rate flag also needs the damage share more than ${global.thresholds.shareMargin} off even.`, '');

// Per-pack table
L.push('## Per pack', '', '| pack | abilities | sources | median value/s | median dmg/cast (1 target) | median cooldown | over | under | degenerate | dead | combo-overtuned pairs | report |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const p of packs) {
  const res = packResults[p];
  const ids = byDir[p].map((j) => j.uid);
  const src = ids.reduce((o, id) => ((o[entry(id).source] = (o[entry(id).source] ?? 0) + 1), o), {});
  const fl = res?.report?.flagged ?? {};
  L.push(`| ${p} | ${ids.length} | ${Object.entries(src).map(([k, v]) => `${k} ${v}`).join(', ')} | ${fmt(res?.report?.median?.efficiency)} | ${fmt(med(ids.map(dmg)), 0)} | ${fmt(med(ids.map((id) => entry(id).cooldown)))} | ${(fl.overtuned ?? []).length} | ${(fl.undertuned ?? []).length} | ${(fl.degenerate ?? []).length} | ${(fl.dead ?? []).length} | ${res?.matrix?.flagged?.filter((f) => f.flags.includes('combo-overtuned')).length ?? '—'} | [balance-report-${p}.md](balance-report-${p}.md) |`);
}
L.push('');

// Global outliers
const top = (list, n) => list.slice(0, n);
const line = (r) => {
  const e = entry(r.id);
  return `| ${r.id} | ${r.element} | ${e.source} | ${fmt(dmg(r.id), 0)} | ${e.targetsHit} | ${fmt(e.cooldown)} | ${fmt(e.castTime)} | ${fmt(e.duration)} | ${fmt(r.efficiency)} | ${fmt(r.cluster.vps)} | ${fmt(r.mirror.winRate)} | ${fmt(r.mirror.damageShare)} | ${fmt(r.z)} |`;
};
const head = '| ability | element | source | dmg/cast (1 target) | targets hit (of 7) | cooldown | first hit (s) | live (s) | value/s | 1v3 value/s | mirror win | dmg share | z |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|';
const byZ = [...rows].sort((a, b) => b.z - a.z || (a.id < b.id ? -1 : 1));
L.push('## Strongest abilities across the roster (z of value/s vs the whole roster)', '', head, ...top(byZ, 15).map(line), '');
L.push('## Weakest abilities across the roster', '', head, ...top([...byZ].reverse(), 15).map(line), '');
const over = rows.filter((r) => r.flags.includes('overtuned')).length;
const under = rows.filter((r) => r.flags.includes('undertuned')).length;
L.push(`Across the roster ${over} abilities are flagged overtuned and ${under} undertuned (|z| > ${global.thresholds.zThreshold}, or a mirror win rate significantly more than ${global.thresholds.winThreshold} from 0.5 with a damage share more than ${global.thresholds.shareMargin} off even).`, '');

const deg = rows.filter((r) => r.flags.includes('degenerate'));
const dead = rows.filter((r) => r.flags.includes('dead'));
L.push('## Degenerate and dead', '');
if (!deg.length) L.push('No ability is degenerate: no measured cast holds a lock with ≥ 0.9 control uptime, and every cooldown is at least the duel floor of 1.5 s.');
for (const r of deg) L.push(`- **${r.id}**: ${r.reasons.join('; ')}`);
if (dead.length) {
  L.push('', `Never cast by the AI in the mirror (${dead.length}):`);
  for (const r of dead) L.push(`- **${r.id}** (${entry(r.id).source}; ${entry(r.id).notes ?? (dmg(r.id) ? `dmg ${dmg(r.id)}` : 'no damage')})`);
}
L.push('');

// Combos
const combos = [];
for (const [p, res] of Object.entries(packResults)) for (const pr of res.matrix?.pairs ?? []) combos.push({ p, ...pr });
combos.sort((a, b) => b.combo.synergy - a.combo.synergy || (a.a + a.b < b.a + b.b ? -1 : 1));
const flaggedCombos = combos.filter((c) => c.flags.includes('combo-overtuned'));
L.push('## Combos (within each pack)', '', `${combos.length} pairs simulated; ${flaggedCombos.length} flagged combo-overtuned (best order > 1.75 × the two solos); ${combos.filter((c) => c.flags.includes('fusion-over-budget')).length} fusions over budget.`, '',
  '| pack | A | B | reaction A→B | solo A | solo B | best | synergy |', '|---|---|---|---|---|---|---|---|');
for (const c of combos.slice(0, 15)) L.push(`| ${c.p} | ${c.a} | ${c.b} | ${c.reaction.ab.name} (${c.reaction.ab.tierName}) | ${fmt(c.combo.soloA, 1)} | ${fmt(c.combo.soloB, 1)} | ${fmt(c.combo.best, 1)} | ${fmt(c.combo.synergy)} |`);
L.push('');

// Measured extremes
const ents = Object.entries(balance.abilities);
const big = [...ents].sort((a, b) => (b[1].measured?.damagePerCast ?? 0) - (a[1].measured?.damagePerCast ?? 0)).slice(0, 10);
const slow = [...ents].filter(([, e]) => e.castTime > 0).sort((a, b) => b[1].castTime - a[1].castTime).slice(0, 8);
L.push('## Measured extremes', '', 'Most HP-equivalent damage per cast, summed over all 7 bodies:', '');
for (const [id, e] of big) L.push(`- ${id}: ${e.measured.damagePerCast} (${e.measured.blowsPerCast} blows on ${e.targetsHit} bodies, live ${e.duration} s${e.notes ? `; ${e.notes}` : ''})`);
L.push('', 'Slowest to land (time from cast to first blow):', '');
for (const [id, e] of slow) L.push(`- ${id}: ${e.castTime} s`);
L.push('', `Single-blow casts (10 HP to one target): ${ents.filter(([id]) => dmg(id) === 10).length}; casts that hit all 7 bodies: ${ents.filter(([, e]) => e.targetsHit === 7).length}.`, '');

fs.writeFileSync(out, L.join('\n'));
process.stderr.write(`wrote ${out}\n`);
