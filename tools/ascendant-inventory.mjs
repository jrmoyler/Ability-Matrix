#!/usr/bin/env node
// Project Ascendant — baseline inventory generator.
// Enumerates every primary remediation entry and shipped castable from the
// authoritative registries. New entries start UNREVIEWED with visualScore
// null: this tool never assigns artistic scores. Reviewers edit the
// reviewed fields; tools/ascendant-quality-gate.mjs validates promotion.
import { attachHistory, readCardHistory } from './ascendant-card-history.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';
import { SIGNATURE_MUTATIONS } from '../packs/sandbox/src/metamorphosis/signatures.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';

const commit = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
const catalog = JSON.parse(readFileSync(new URL('../presets/catalog.json', import.meta.url), 'utf8'));

const skeleton = (contentId, contentFamily, element, extra = {}) => ({
  contentId, contentVersion: 1, sourceCommit: commit, contentFamily, element,
  mechanicalStatus: 'unvalidated', visualStatus: 'UNREVIEWED', visualScore: null,
  previousScore: null, criterionScores: {}, performanceStatus: 'unreviewed',
  accessibilityStatus: 'unreviewed', liveArenaStatus: 'unverified',
  evidenceReferences: [], reviewer: null, reviewDate: null,
  outstandingDefects: ['Independent Ascendant review not yet performed'],
  releaseEligibility: 'not-eligible', owner: 'unassigned', ...extra,
});

const manifests = [];
for (const r of SIGNATURE_REACTIONS)
  manifests.push(skeleton(r.id, 'catalyst-reaction', r.element, { name: r.name, delivery: r.family }));
for (const m of SIGNATURE_MUTATIONS)
  manifests.push(skeleton(m.id, 'metamorphosis-mutation', m.element, { name: m.name, delivery: m.family, liveArenaStatus: 'opt-in' }));
for (const b of BLUEPRINTS) {
  const nodeValue = (t) => b.nodes.find((n) => n.type === t)?.value;
  manifests.push(skeleton(nodeValue('uid'), 'foundry-ability', nodeValue('element'),
    { name: nodeValue('name'), role: nodeValue('role'), liveArenaStatus: 'proxy-only' }));
}
// Shipped castables: the 423 genome records of the Demiurge legacy inventory
// (a superset view of the 250 live catalog castables in presets/catalog.json).
const csv = readFileSync(new URL('../docs/phase-ii/project-demiurge/legacy-inventory.csv', import.meta.url), 'utf8').trim().split('\n').slice(1);
const parseRow = (line) => line.match(/("(?:[^"]|"")*"|[^,]*)/g).filter((_, i) => i % 2 === 0).map((s) => s.replace(/^"|"$/g, '').replaceAll('""', '"'));
for (const line of csv) {
  const [uid, element, delivery, cast, runtime, classification] = parseRow(line);
  manifests.push(skeleton(uid, 'shipped-castable', element,
    { delivery, castShape: cast, runtime, legacyClassification: classification, inLiveCatalog: catalog.abilities.some((a) => a.uid === uid && a.status === 'live') }));
}

// The mechanics catalog is separate from the legacy castable inventory.
const mechanics = JSON.parse(readFileSync(new URL('../presets/mechanics/catalog.json', import.meta.url)));
for (const {uid, element, label, family} of mechanics.abilities)
  manifests.push(skeleton(uid, 'shipped-mechanic', element, {name: label, mechanicFamily: family}));

const counts = {};
for (const m of manifests) counts[m.contentFamily] = (counts[m.contentFamily] ?? 0) + 1;
const out = {
  generatedAt: new Date().toISOString(), baseCommit: commit, counts,
  total: manifests.length, manifests,
};
const dest = new URL('../docs/phase-ii/project-ascendant/quality-manifests.json', import.meta.url);
// Refresh registry attributes without discarding review work or re-dating evidence.
if (existsSync(dest)) {
  const saved = JSON.parse(readFileSync(dest, 'utf8'));
  const byId = new Map(saved.manifests.map(m => [m.contentId, m]));
  for (const m of manifests) {
    const prior = byId.get(m.contentId);
    if (!prior) continue;
    if (prior.mechanicalValidation) m.mechanicalValidation = prior.mechanicalValidation;
    for (const key of Object.keys(skeleton(m.contentId, m.contentFamily, m.element))) {
      if (!['contentId', 'contentFamily', 'element'].includes(key)) m[key] = prior[key];
    }
  }
}
attachHistory(manifests, readCardHistory());
writeFileSync(dest, JSON.stringify(out, null, 1) + '\n');
console.log('wrote', dest.pathname, JSON.stringify(counts), 'total', manifests.length);
