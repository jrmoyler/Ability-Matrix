#!/usr/bin/env node
/**
 * Before/after for the role-budget pass.
 *
 *   node tools/balance-evidence.mjs [--base HEAD] [--out docs/framework/balance-before-after.md]
 *
 * "Before" is the balance table on the base ref (raw stationary damage, which
 * that file stored as effects[damage]). "After" is the working tree: the same
 * raw blow count, the role window, and the competitive expectation.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const base = opt('base', 'HEAD');
const out = path.resolve(ROOT, opt('out', 'docs/framework/balance-before-after.md'));

const after = JSON.parse(fs.readFileSync(path.join(ROOT, 'presets/balance.json'), 'utf8'));
const before = JSON.parse(execFileSync('git', ['show', `${base}:presets/balance.json`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }));

const dmg = (e) => (e?.effects ?? []).filter((f) => f.op === 'damage').reduce((n, f) => n + f.amount, 0);
const med = (xs) => {
  const s = xs.filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const packOf = (uid) => uid.slice(0, uid.indexOf('/'));
const fmt = (n) => (n === null || n === undefined || Number.isNaN(n) ? '—' : String(Math.round(n * 10) / 10));

const ids = [...new Set([...Object.keys(before.abilities), ...Object.keys(after.abilities)])].sort();
const rows = ids.map((id) => {
  const b = before.abilities[id];
  const a = after.abilities[id];
  const g = a?.governance ?? {};
  return {
    id,
    pack: packOf(id),
    before: b ? dmg(b) : null,
    raw: g.rawStationaryDamage ?? (a?.measured?.blowsMaxTarget != null ? a.measured.blowsMaxTarget * 10 : null),
    stationary: g.stationaryDamage ?? (a ? dmg(a) : null),
    competitive: g.competitiveDamage ?? null,
    role: g.role ?? null,
    cdBefore: b?.cooldown ?? null,
    cdAfter: a?.cooldown ?? null,
    blowsBefore: b?.measured?.blowsMaxTarget ?? null,
    blowsAfter: a?.measured?.blowsMaxTarget ?? null
  };
});

const arch = 150;
const beforeKills = rows.filter((r) => r.before >= arch);
const afterKills = rows.filter((r) => r.stationary >= arch);
const packs = [...new Set(rows.map((r) => r.pack))].sort();
const roles = {};
for (const r of rows) if (r.role) roles[r.role] = (roles[r.role] ?? 0) + 1;

const changedBlows = rows.filter((r) => (r.blowsBefore ?? null) !== (r.blowsAfter ?? null) && (r.blowsBefore != null || r.blowsAfter != null));

const L = [];
L.push('# Balance before / after', '',
  `Before: \`${base}:presets/balance.json\` (${before.generatedAt ?? 'unspecified'}), ${Object.keys(before.abilities).length} castables. That file stores the raw stationary measurement as \`effects[damage]\` (10 HP × blows on the most-hit body, target never leaves the volume).`,
  `After: working tree \`presets/balance.json\` (${after.generatedAt}), ${Object.keys(after.abilities).length} castables, governance \`${after.rules?.governance ?? 'none'}\`.`,
  '',
  'Three numbers, not one:',
  '',
  '- **Raw** — blows × 10 if the target stands in the volume until the cast ends or the 20 s cap. An upper bound, not a duel.',
  '- **Stationary** — the same cast after the role\'s damage window. This is what one unmoving Archmage loses. It does not reach 150.',
  '- **Competitive** — stationary × the role\'s movement factor. A moving target steps out, so this is lower. It is an expectation, not a second sandbox measurement.',
  '');

L.push('## What changed for the one-casts', '',
  'These are the casts whose *before* damage reached a full-health Archmage (150) against a stationary target.',
  '',
  '| ability | role | before | raw now | stationary | competitive | cooldown before | cooldown after | blows before | blows after |',
  '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const r of beforeKills.sort((a, b) => b.before - a.before || (a.id < b.id ? -1 : 1))) {
  L.push(`| ${r.id} | ${r.role ?? '—'} | ${r.before} | ${r.raw ?? '—'} | ${r.stationary ?? '—'} | ${r.competitive ?? '—'} | ${r.cdBefore ?? '—'} | ${r.cdAfter ?? '—'} | ${r.blowsBefore ?? '—'} | ${r.blowsAfter ?? '—'} |`);
}
L.push('',
  `Casts at or above 150 before: ${beforeKills.length}. Casts at or above 150 stationary after: ${afterKills.length}${afterKills.length ? ` (${afterKills.map((r) => r.id).join(', ')})` : ''}.`,
  '');

L.push('## Pack medians', '',
  'Before is the old effects damage (raw stationary). After columns are the governed numbers.',
  '',
  '| pack | n | median before | median raw | median stationary | median competitive | median cd before | median cd after |',
  '|---|---:|---:|---:|---:|---:|---:|---:|');
for (const p of packs) {
  const rs = rows.filter((r) => r.pack === p);
  L.push(`| ${p} | ${rs.length} | ${fmt(med(rs.map((r) => r.before)))} | ${fmt(med(rs.map((r) => r.raw)))} | ${fmt(med(rs.map((r) => r.stationary)))} | ${fmt(med(rs.map((r) => r.competitive)))} | ${fmt(med(rs.map((r) => r.cdBefore)))} | ${fmt(med(rs.map((r) => r.cdAfter)))} |`);
}
L.push('');

L.push('## Roles', '',
  Object.entries(roles).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`).join('\n'),
  '');

L.push('## Remeasure', '',
  changedBlows.length
    ? `${changedBlows.length} casts changed their most-hit blow count versus ${base}. The governance pass was applied on top of the new measurement. Largest shifts:`
    : `No cast changed its most-hit blow count versus ${base}. The remeasure confirmed the previous stationary blow counts; governance is what changed the HP the duel spends.`,
  '');
if (changedBlows.length) {
  const top = [...changedBlows].sort((a, b) => Math.abs(b.blowsAfter - b.blowsBefore) - Math.abs(a.blowsAfter - a.blowsBefore)).slice(0, 20);
  L.push('| ability | blows before | blows after | raw before | raw after |', '|---|---:|---:|---:|---:|');
  for (const r of top) L.push(`| ${r.id} | ${r.blowsBefore ?? '—'} | ${r.blowsAfter ?? '—'} | ${r.before ?? '—'} | ${r.raw ?? '—'} |`);
  L.push('');
}

L.push('## How to read a duel', '',
  'A portal that is still on screen at 20 s does not deal 430. The mesh keeps its lifetime. After the persistent window (3.6 s) further blows on that target add 0 until the caster leaves the volume long enough for the ledger to reset (0.8 s). The wizard steps out of player volumes unless it is winding up. Conditionals are not chosen until primed. Defense and support do not chip the wizard.',
  '',
  '## Visual identities', '',
  'Public ids, meshes, shaders and preset settings were not rewritten. The three Linear packs stay the quality bar. The Elemental Atelier remaster and the linear lighting pass stay as they shipped. Restyling casts in this change would have moved the hit volumes the remeasure just recorded.',
  '');

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, L.join('\n'));
process.stdout.write(`wrote ${out} (${rows.length} rows, ${changedBlows.length} blow-count changes)\n`);
