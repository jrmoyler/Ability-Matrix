// Release audit for the two selectable rosters. This deliberately does not
// assign scores, infer reviewer identity or promote entries from test results.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { validateManifest } from './ascendant-quality-gate.mjs';

const root = new URL('../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
export function catalogRoster() {
  const casts = ['catalog', 'expansion/catalog', 'atelier/catalog']
    .flatMap(file => read('presets/' + file + '.json').abilities)
    .filter(a => a.status === 'live' && ['ability','buff','summon'].includes(a.kind));
  const mechanics = read('presets/mechanics/catalog.json').abilities;
  return [...casts, ...mechanics];
}

export function auditCatalog(manifests, sourceCommit, roster = catalogRoster()) {
  if (!sourceCommit) throw Error('Supply the reviewed source commit');
  const expected = new Map(roster.map(a => [a.uid, a]));
  if (!expected.size || expected.size !== roster.length) throw Error('Empty or duplicate catalog');
  const approved = [], pending = [], errors = [];
  const rows = manifests.filter(m => expected.has(m.contentId) ||
    ['shipped-castable','shipped-mechanic'].includes(m.contentFamily));

  for (const m of rows) {
    const a = expected.get(m.contentId);
    if (!a) {
      errors.push('Unexpected or repeated record ' + m.contentId);
      continue;
    }
    expected.delete(a.uid);
    const priorErrors = errors.length;
    errors.push(...validateManifest(m, {currentCommit:sourceCommit}));
    const family = a.kind === 'mechanic' ? 'shipped-mechanic' : 'shipped-castable';
    if (m.contentFamily !== family || m.element !== a.element ||
        (a.kind === 'mechanic' && m.mechanicFamily !== a.family))
      errors.push('Catalog mismatch ' + a.uid);
    if (m.visualStatus !== 'APPROVED') {
      pending.push(a.uid);
      continue;
    }
    if (!m.owner?.trim() || m.owner === 'unassigned' || !m.reviewer?.trim() ||
        m.owner.trim().toLowerCase() === m.reviewer.trim().toLowerCase())
      errors.push('Missing independent sign-off ' + a.uid);
    if (!m.evidenceReferences?.some(ref => ref && ref !== m.previousReview?.evidence))
      errors.push('Missing current evidence ' + a.uid);
    if (m.liveArenaStatus !== 'live-verified') errors.push('Missing live arena verification ' + a.uid);
    if (errors.length === priorErrors) approved.push(a.uid);
  }
  for (const uid of expected.keys()) errors.push('Missing manifest ' + uid);
  return {approved, pending, errors, certified: !errors.length && !pending.length && approved.length === roster.length};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {manifests} = read('docs/phase-ii/project-ascendant/quality-manifests.json');
  const result = auditCatalog(manifests, process.argv[2] || process.env.ASCENDANT_EXPECT_COMMIT);
  console.log(result.approved.length, 'approved,', result.pending.length, 'pending,', result.errors.length, 'errors');
  for (const error of result.errors) console.error(error);
  if (!result.certified) process.exitCode = 1;
}
