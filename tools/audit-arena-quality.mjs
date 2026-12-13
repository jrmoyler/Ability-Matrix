// Read-only. Exit 1 until every registered entry passes independent review.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';
import { SIGNATURE_MUTATIONS } from '../packs/sandbox/src/metamorphosis/signatures.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { catalogRoster } from './certify-catalog.mjs';
import { CRITERIA, validateManifest } from './ascendant-quality-gate.mjs';

function arenaRoster() {
  return [
    ...SIGNATURE_REACTIONS.map(r => [r.id, 'catalyst-reaction', r.element]),
    ...SIGNATURE_MUTATIONS.map(m => [m.id, 'metamorphosis-mutation', m.element]),
    ...BLUEPRINTS.map(b => {
      const value = type => b.nodes.find(n => n.type === type)?.value;
      return [value('uid'), 'foundry-ability', value('element')];
    }),
    ...catalogRoster().map(a => a.kind === 'mechanic'
      ? [a.uid, 'shipped-mechanic', a.element, a.family]
      : [a.uid, 'shipped-castable', a.element]),
  ];
}

const normalize = s => typeof s === 'string' ? s.trim().toLowerCase() : '';

export function auditArena(manifests, currentCommit, roster = arenaRoster()) {
  if (!currentCommit || !roster.length) throw Error('Expected a source commit and nonempty arena roster');
  const expected = new Map();
  for (const [id, family, element, mechanic] of roster) {
    if (!id || expected.has(id)) throw Error('Invalid or duplicate registry ID ' + id);
    expected.set(id, {family, element, mechanic});
  }
  const entries = manifests.map(m => {
    const errors = validateManifest(m, { currentCommit });
    const record = expected.get(m.contentId);
    if (!record) errors.push('Unexpected or repeated record');
    else if (record.family !== m.contentFamily || record.element !== m.element ||
        (record.mechanic && record.mechanic !== m.mechanicFamily)) errors.push('Registry mismatch');
    expected.delete(m.contentId);
    if (m.visualStatus !== 'APPROVED') errors.push(m.visualStatus);
    if (!Number.isFinite(m.visualScore)) errors.push('Missing or invalid current score');
    const weak = CRITERIA.filter(k => !(m.criterionScores?.[k] > 8.5));
    if (weak.length) errors.push('Missing or at/below 8.5: ' + weak.join(', '));
    if (m.liveArenaStatus !== 'live-verified') errors.push('Live verification pending');
    const owner = normalize(m.owner), reviewer = normalize(m.reviewer);
    if (!owner || !reviewer || [owner, reviewer].includes('unassigned') || owner === reviewer)
      errors.push('Independent sign-off required');
    if (!Array.isArray(m.evidenceReferences) || !m.evidenceReferences.some(ref =>
      normalize(ref) && normalize(ref) !== normalize(m.previousReview?.evidence)))
      errors.push('Current gameplay evidence required');
    if (!Array.isArray(m.outstandingDefects)) errors.push('Missing defect list');
    return {id: m.contentId, family: m.contentFamily, status: m.visualStatus,
      score: m.visualScore, defects: m.outstandingDefects, errors};
  });
  const missing = [...expected.keys()];
  return {currentCommit, total: roster.length, missing, entries,
    passed: !missing.length && entries.every(e => !e.errors.length)};
}

function markdown({currentCommit, total, missing, entries, passed}) {
  const out = ['# Arena visual review', '',
    '**' + (passed ? 'Passed' : 'Blocked') + '** against source `' + currentCommit + '`.',
    '', 'The registries contain ' + total + ' entries. ' + missing.length + ' are missing from the manifest.',
    '', '| Family | Records | Current scores | In remediation | Passed |', '|---|---:|---:|---:|---:|'];
  for (const family of new Set(entries.map(e => e.family))) {
    const group = entries.filter(e => e.family === family);
    out.push('| ' + [family, group.length, group.filter(e => Number.isFinite(e.score)).length,
      group.filter(e => e.status === 'IN_REMEDIATION').length, group.filter(e => !e.errors.length).length].join(' | ') + ' |');
  }
  out.push('', 'Unscored entries have no current grade. Historical cards and mechanical validation cannot establish visual quality.',
    'Every criterion must exceed 8.5. The [Ascendant rubric](QUALITY-RUBRIC.md) also requires at least 9 overall and for gameplay readability, elemental identity and motion. This check requires live verification and independent approval. Reviewers must inspect the referenced gameplay footage.',
    '', '## First recorded concern for each entry in remediation', '');
  for (const e of entries.filter(e => e.status === 'IN_REMEDIATION'))
    out.push('- `' + e.id + '` — ' + (e.defects?.[0] || 'See manifest.'));
  out.push('', '## Reproduce', '', 'From the repository root, run `node tools/audit-arena-quality.mjs` to check HEAD. Set `ASCENDANT_EXPECT_COMMIT` to the reviewed source SHA for a separate evidence commit. Add `--json` for each ID, blocker and missing record. Exit code 1 indicates a blocked review.');
  return out.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = process.env.ASCENDANT_EXPECT_COMMIT ||
    execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8', cwd: new URL('../', import.meta.url)}).trim();
  const {manifests} = JSON.parse(readFileSync(new URL('../docs/phase-ii/project-ascendant/quality-manifests.json', import.meta.url)));
  const result = auditArena(manifests, source);
  console.log(process.argv.includes('--json') ? JSON.stringify(result, null, 2) : markdown(result));
  if (!result.passed) process.exitCode = 1;
}
