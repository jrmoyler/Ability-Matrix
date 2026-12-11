import test from 'node:test';
import assert from 'node:assert/strict';
import { validateManifest, validateManifestSet, CRITERIA } from '../tools/ascendant-quality-gate.mjs';

const base = {
  contentId: 'test-entry', contentVersion: 1, sourceCommit: 'abc', contentFamily: 'catalyst-reaction',
  element: 'fire', mechanicalStatus: 'validated', visualStatus: 'UNREVIEWED', visualScore: null,
  criterionScores: {}, performanceStatus: 'unreviewed', accessibilityStatus: 'unreviewed',
  liveArenaStatus: 'unverified', evidenceReferences: [], reviewer: null, reviewDate: null,
  outstandingDefects: [], releaseEligibility: 'not-eligible', owner: 'implementer-a',
};
const approvedScores = Object.fromEntries(CRITERIA.map((c) => [c, 9.2]));

test('unreviewed manifest passes schema gate without approval claims', () => {
  assert.deepEqual(validateManifest(base), []);
});

test('APPROVED requires floor scores, evidence, and independent reviewer', () => {
  const m = { ...base, visualStatus: 'APPROVED', visualScore: 8.9, criterionScores: approvedScores, performanceStatus: 'reviewed', accessibilityStatus: 'reviewed', evidenceReferences: ['evidence/x.webp'], reviewer: 'implementer-a', reviewDate: '2026-12-11', releaseEligibility: 'eligible' };
  const errs = validateManifest(m);
  assert.ok(errs.some((e) => e.includes('visualScore')), errs.join(';'));
  assert.ok(errs.some((e) => e.includes('independent')), errs.join(';'));
});

test('APPROVED rejects any criterion below 8.5 and key criteria below 9', () => {
  const m = { ...base, visualStatus: 'APPROVED', visualScore: 9.4, criterionScores: { ...approvedScores, geometry: 8.4, motionQuality: 8.9 }, performanceStatus: 'reviewed', accessibilityStatus: 'reviewed', evidenceReferences: ['e'], reviewer: 'reviewer-b', reviewDate: '2026-12-11', releaseEligibility: 'eligible' };
  const errs = validateManifest(m);
  assert.ok(errs.some((e) => e.includes('geometry')));
  assert.ok(errs.some((e) => e.includes('motionQuality')));
});

test('stale evidence after material change blocks approval', () => {
  const m = { ...base, visualStatus: 'APPROVED', visualScore: 9.5, criterionScores: approvedScores, performanceStatus: 'reviewed', accessibilityStatus: 'reviewed', evidenceReferences: ['e'], reviewer: 'reviewer-b', reviewDate: '2026-12-11', releaseEligibility: 'eligible' };
  assert.ok(validateManifest(m, { currentCommit: 'def' }).some((e) => e.includes('stale')));
  assert.deepEqual(validateManifest(m, { currentCommit: 'abc' }), []);
});

test('release eligibility cannot outrun an unapproved manifest', () => {
  const m = { ...base, releaseEligibility: 'eligible' };
  const errs = validateManifest(m);
  assert.ok(errs.some((e) => e.includes('releaseEligibility')));
  assert.equal(errs.length, 1);
});

test('APPROVED rejects criterion scores outside 0–10', () => {
  const m = { ...base, visualStatus: 'APPROVED', visualScore: 9.5, criterionScores: { ...approvedScores, geometry: 95 }, performanceStatus: 'reviewed', accessibilityStatus: 'reviewed', evidenceReferences: ['e'], reviewer: 'reviewer-b', reviewDate: '2026-12-11', releaseEligibility: 'eligible' };
  const errs = validateManifest(m);
  assert.ok(errs.some((e) => e.includes('geometry') && e.includes('outside')));
});

test('duplicate contentIds are rejected', () => {
  assert.ok(validateManifestSet([base, base]).some((e) => e.includes('duplicate')));
});
