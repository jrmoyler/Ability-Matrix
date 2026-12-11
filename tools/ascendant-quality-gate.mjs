#!/usr/bin/env node
// Project Ascendant — permanent quality gate (docs/phase-ii/project-ascendant/QUALITY-MANIFEST-SCHEMA.md).
// Validates machine-readable quality manifests. A manifest can only reach APPROVED
// with mechanical validation, evidence references, criterion scores meeting the
// Ascendant floor, performance + accessibility review, and an independent reviewer
// who is not the implementing owner. Automated checks never assign artistic scores.
import { readFileSync } from 'node:fs';

export const CRITERIA = [
  'elementalIdentity', 'originality', 'geometry', 'materialFidelity', 'shaderSophistication',
  'motionQuality', 'spatialComposition', 'gameplayReadability', 'environmentalIntegration', 'overallPolish',
];
export const STATES = ['UNREVIEWED', 'IN_REMEDIATION', 'MECHANICALLY_VALIDATED', 'VISUALLY_REVIEWED', 'PERFORMANCE_REVIEWED', 'APPROVED', 'BLOCKED'];
export const FLOOR = 9.0, CRITERION_FLOOR = 8.5;

export function validateManifest(m, { currentCommit } = {}) {
  const errors = [];
  const need = ['contentId', 'contentVersion', 'sourceCommit', 'contentFamily', 'element', 'mechanicalStatus', 'visualStatus', 'visualScore', 'criterionScores', 'performanceStatus', 'accessibilityStatus', 'liveArenaStatus', 'evidenceReferences', 'reviewer', 'reviewDate', 'outstandingDefects', 'releaseEligibility', 'owner'];
  for (const k of need) if (!(k in m)) errors.push(`${m.contentId ?? '?'}: missing field ${k}`);
  if (!STATES.includes(m.visualStatus)) errors.push(`${m.contentId}: invalid visualStatus ${m.visualStatus}`);
  if (m.releaseEligibility === 'eligible' && m.visualStatus !== 'APPROVED') {
    errors.push(`${m.contentId}: releaseEligibility=eligible requires visualStatus=APPROVED`);
  }
  if (m.visualStatus === 'APPROVED') {
    if (m.mechanicalStatus !== 'validated') errors.push(`${m.contentId}: APPROVED requires mechanicalStatus=validated`);
    if (m.performanceStatus !== 'reviewed') errors.push(`${m.contentId}: APPROVED requires performanceStatus=reviewed`);
    if (m.accessibilityStatus !== 'reviewed') errors.push(`${m.contentId}: APPROVED requires accessibilityStatus=reviewed`);
    if (!(m.visualScore >= FLOOR)) errors.push(`${m.contentId}: APPROVED requires visualScore >= ${FLOOR}, got ${m.visualScore}`);
    for (const c of CRITERIA) {
      const v = m.criterionScores?.[c];
      if (typeof v !== 'number' || !Number.isFinite(v)) errors.push(`${m.contentId}: missing criterion score ${c}`);
      else if (v < 0 || v > 10) errors.push(`${m.contentId}: criterion ${c}=${v} outside 0–10`);
      else if (v < CRITERION_FLOOR) errors.push(`${m.contentId}: criterion ${c}=${v} below ${CRITERION_FLOOR}`);
    }
    for (const c of ['gameplayReadability', 'elementalIdentity', 'motionQuality'])
      if (m.criterionScores?.[c] < FLOOR) errors.push(`${m.contentId}: criterion ${c} must be >= ${FLOOR} for APPROVED`);
    if (!m.evidenceReferences?.length) errors.push(`${m.contentId}: APPROVED requires evidenceReferences`);
    if (!m.reviewer) errors.push(`${m.contentId}: APPROVED requires an independent reviewer`);
    if (m.reviewer && m.reviewer === m.owner) errors.push(`${m.contentId}: reviewer must be independent of owner (${m.owner})`);
    if (!m.reviewDate) errors.push(`${m.contentId}: APPROVED requires reviewDate`);
    if (m.outstandingDefects?.length) errors.push(`${m.contentId}: APPROVED with outstandingDefects is not permitted`);
    if (m.releaseEligibility !== 'eligible') errors.push(`${m.contentId}: APPROVED requires releaseEligibility=eligible`);
    if (currentCommit && m.sourceCommit !== currentCommit) errors.push(`${m.contentId}: stale evidence — sourceCommit ${m.sourceCommit} != current ${currentCommit}; re-review required after material changes`);
  }
  if (m.visualScore != null && (typeof m.visualScore !== 'number' || m.visualScore < 0 || m.visualScore > 10))
    errors.push(`${m.contentId}: visualScore out of range`);
  return errors;
}

export function validateManifestSet(manifests, opts = {}) {
  const errors = [];
  const seen = new Set();
  for (const m of manifests) {
    if (seen.has(m.contentId)) errors.push(`${m.contentId}: duplicate manifest`);
    seen.add(m.contentId);
    errors.push(...validateManifest(m, opts));
  }
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2] ?? 'docs/phase-ii/project-ascendant/quality-manifests.json';
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const manifests = Array.isArray(data) ? data : data.manifests;
  const errors = validateManifestSet(manifests, { currentCommit: process.env.ASCENDANT_EXPECT_COMMIT });
  const approved = manifests.filter((m) => m.visualStatus === 'APPROVED').length;
  console.log(`${manifests.length} manifests, ${approved} APPROVED, ${errors.length} gate errors`);
  for (const e of errors) console.error('GATE:', e);
  process.exit(errors.length ? 1 : 0);
}
