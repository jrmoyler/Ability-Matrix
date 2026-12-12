// Record technical checks only. Never grant a visual grade or release approval.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {catalogRoster} from './certify-catalog.mjs';

const input = process.argv[2];
if (!input) throw Error('Supply the fresh --simulate output directory for this build');
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim();
const sourceCommit = git('rev-parse','HEAD');
git('diff','--exit-code','HEAD','--','packs','presets');
const dir = 'docs/phase-ii/project-ascendant';
const file = join(dir,'quality-manifests.json');
const inventory = JSON.parse(readFileSync(file));
const byId = new Map(inventory.manifests.map(m=>[m.contentId,m]));
const roster = catalogRoster();
assert.equal(new Set(roster.map(a => a.uid)).size, roster.length);
const checks = execFileSync(process.execPath, ['--test', '--test-reporter=tap', 'tests/catalog-activation.test.mjs'], {encoding:'utf8'});
const mechanics = new Set([...checks.matchAll(/^ok \d+ - activation and finite poses in both motion modes for (\S+)$/gm)].map(m=>m[1]));
assert.equal(mechanics.size, roster.filter(a=>a.kind==='mechanic').length);
const records = [];
for (const entry of roster) {
  const {uid,kind} = entry;
  const row = byId.get(uid);
  assert.equal(row?.element,entry.element,uid);
  if (kind === 'mechanic') {
    assert.ok(mechanics.has(uid),uid);
    records.push({uid,check:'activation-and-finite-poses',motion:['normal','reduced']});
  } else {
    const result = JSON.parse(readFileSync(join(input,uid.replace('/','__')+'.simulation.json')));
    assert.equal(result.uid,uid);
    assert.equal(result.mode,'simulation');
    assert.ok(result.ok,result.issue);
    assert.ok(result.frames.length > 0 && result.frames.every((s,i) =>
      Number.isInteger(s.frame) && s.frame > (result.frames[i-1]?.frame ?? 0) &&
      Number.isInteger(s.active) && s.active >= 0),uid);
    // A buff toggles a runtime flag through runAction and never occupies an ability slot.
    if (kind !== 'buff') assert.ok(result.frames.some(s=>s.active>0),'No active sample for '+uid);
    records.push({uid,check:kind === 'buff' ? 'buff-toggle' : 'cast-and-step',samples:result.frames});
  }
  // Preserve prior visual decisions, including explicitly outstanding corrections.
  if (!['UNREVIEWED','IN_REMEDIATION','MECHANICALLY_VALIDATED'].includes(row.visualStatus)) continue;
  row.mechanicalStatus = 'validated';
  if (row.visualStatus === 'UNREVIEWED') row.visualStatus = 'MECHANICALLY_VALIDATED';
  row.mechanicalValidation = {sourceCommit, evidence:dir+'/activation-evidence.json'};
}
const evidence = {sourceCommit, description:'Runtime smoke checks only. Simulation frames are state observations, not screenshots or frame-rate measurements.'};
writeFileSync(join(dir,'activation-evidence.json'), JSON.stringify(evidence).slice(0,-1) +
  ',\n"records":[\n' + records.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n]}\n');
writeFileSync(file,JSON.stringify(inventory,null,1)+'\n');
console.log(records.length,'technical checks recorded');
