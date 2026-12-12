import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {auditCatalog, catalogRoster} from '../tools/certify-catalog.mjs';
import {readCardHistory} from '../tools/ascendant-card-history.mjs';
import {CRITERIA} from '../tools/ascendant-quality-gate.mjs';

const inventory = JSON.parse(readFileSync(new URL('../docs/phase-ii/project-ascendant/quality-manifests.json', import.meta.url)));
test('every selectable ability and mechanic has its own release record and historical image', () => {
  const roster = catalogRoster();
  const cards = readCardHistory();
  assert.equal(roster.length, 538);
  const rows = new Map(inventory.manifests.map(row => [row.contentId, row]));
  assert.equal(rows.size, inventory.total);
  for (const entry of roster) {
    const row = rows.get(entry.uid);
    assert.equal(row.element, entry.element);
    assert.equal(row.previousScore, cards.get(entry.uid).score);
    assert.equal(row.previousReview.evidence, cards.get(entry.uid).evidence);
    assert.ok(!row.evidenceReferences.includes(row.previousReview.evidence));
    if (entry.kind === 'mechanic') assert.equal(row.mechanicFamily, entry.family);
  }
  assert.equal(inventory.counts['shipped-mechanic'],115);
});

test('a valid pending record is not a release certificate', () => {
  const roster = [catalogRoster()[0]];
  const row = inventory.manifests.find(m => m.contentId === roster[0].uid);
  const pending = {...row,visualStatus:'UNREVIEWED',releaseEligibility:'not-eligible'};
  const result = auditCatalog([pending],'sample',roster);
  assert.deepEqual(result.errors,[]);
  assert.equal(result.certified,false);
  assert.deepEqual(result.pending,[row.contentId]);
  assert.equal(auditCatalog([],'sample',roster).certified,false);
});

test('approval requires matching evidence, complete scores and a distinct reviewer', () => {
  const roster = [catalogRoster()[0]];
  const row = inventory.manifests.find(m => m.contentId === roster[0].uid);
  const example = {...row, sourceCommit:'example', owner:'author', reviewer:'reviewer', reviewDate:'2026-12-12',
    visualStatus:'APPROVED', visualScore:9, criterionScores:Object.fromEntries(CRITERIA.map(k=>[k,9])),
    mechanicalStatus:'validated', performanceStatus:'reviewed', accessibilityStatus:'reviewed',
    liveArenaStatus:'live-verified', outstandingDefects:[], releaseEligibility:'eligible', evidenceReferences:['sample-gameplay']};
  assert.ok(auditCatalog([example],'example',roster).certified);
  for (const patch of [{reviewer:' AUTHOR '},{owner:'unassigned'},{visualScore:8.99},
    {sourceCommit:'prior'},{liveArenaStatus:'unverified'},{evidenceReferences:[row.previousReview.evidence]}])
    assert.equal(auditCatalog([{...example,...patch}],'example',roster).certified,false);
  assert.equal(auditCatalog([example,example],'example',roster).certified,false);
});

test('each recorded activation links to its own observation on the tested revision', () => {
  const path = 'docs/phase-ii/project-ascendant/activation-evidence.json';
  const evidence = JSON.parse(readFileSync(new URL('../'+path, import.meta.url)));
  assert.match(evidence.sourceCommit,/^[a-f0-9]{40}$/);
  const rows = new Map(inventory.manifests.map(m=>[m.contentId,m]));
  const observations = new Map(evidence.records.map(r=>[r.uid,r]));
  assert.equal(observations.size,evidence.records.length);
  for (const {uid,kind} of catalogRoster()) {
    const row = rows.get(uid);
    const record = observations.get(uid);
    assert.ok(record,uid);
    assert.deepEqual(row.mechanicalValidation,{sourceCommit:evidence.sourceCommit,evidence:path},uid);
    assert.ok(!row.evidenceReferences.includes(path),uid);
    if (kind === 'mechanic') {
      assert.equal(record.check,'activation-and-finite-poses');
      assert.deepEqual(record.motion,['normal','reduced']);
    } else {
      assert.equal(record.check,kind === 'buff' ? 'buff-toggle' : 'cast-and-step');
      assert.ok(record.samples.length,uid);
      if (kind !== 'buff') assert.ok(record.samples.some(s=>s.active>0),uid);
    }
    observations.delete(uid);
  }
  assert.equal(observations.size,0);
});
