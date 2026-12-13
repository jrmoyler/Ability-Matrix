// Validate evidence coverage without assigning grades or changing the gate.
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { catalogRoster } from './certify-catalog.mjs';

const root = new URL('../docs/review58/',import.meta.url);
const read = name => readFileSync(new URL(name,root),'utf8');
const {manifests} = JSON.parse(read('../phase-ii/project-ascendant/quality-manifests.json'));
const roster = catalogRoster().filter(r=>r.kind !== 'mechanic');
const documents = new Map();
const seen = new Set();
function document(name) {
  if (!documents.has(name)) {
    const md = read(name);
    for (const [,path] of md.matchAll(/\]\(([^)]+\.(?:webp|jpg|png|json|md|mjs))\)/g)) {
      const url = new URL(path,new URL(name,root));
      if (url.protocol === 'file:') assert.ok(existsSync(url),name+' missing '+path);
    }
    documents.set(name,md.split('\n').filter(x=>x.startsWith('|')).map(x=>
      x.split('|').map(s=>s.trim().replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replaceAll('`',''))));
  }
  return documents.get(name);
}
for (const {contentId:id,contentFamily:family} of manifests) {
  const file = ({
    'catalyst-reaction':'reactions/README.md',
    'metamorphosis-mutation':'mutations/README.md',
    'foundry-ability':'foundry/README.md',
    'shipped-mechanic':'mechanics.md',
    'shipped-castable':roster.slice(0,212).some(a=>a.uid===id)?'first.md':'second.md'
  })[family];
  assert.ok(file && !seen.has(id),id);
  const rows = document(file).filter(r=>r.includes(id));
  assert.ok(rows.some(r=>r.some(s=>s.length>=30 && s!==id)),file+' lacks observation for '+id);
  seen.add(id);
}
assert.equal(seen.size,722);
console.log(seen.size,'review entries. Evidence links checked. No visual approvals assigned.');

// A historical observation cannot substitute for a current arena sample.
const ids = family => manifests.filter(m=>m.contentFamily===family).map(m=>m.contentId).sort();
for (const [group,family] of [['cast','shipped-castable'],['mechanic','shipped-mechanic']]) {
  const rows = document('arena/'+group+'.md').slice(2);
  assert.deepEqual(rows.map(r=>r[1]).sort(),ids(family));
  rows.forEach(([,id,sheet,row,phases],i)=>{
    assert.equal(sheet,group+'-'+String(1+Math.floor(i/6)).padStart(2,'0')+'.webp',id);
    assert.equal(Number(row),1+i%6,id);
    assert.ok(new Set(phases.split(' / ')).size>=2,id);
    if(group==='mechanic') assert.ok(phases.includes('active'),id);
  });
}
const mutations=JSON.parse(read('mutations/records.json'));
assert.deepEqual(Object.keys(mutations).sort(),ids('metamorphosis-mutation'));
for (const [id,{hit,files}] of Object.entries(mutations)) {
  assert.equal(hit.mutationId,id);
  assert.equal(new Set(files).size,2,id);
  for(const f of files) assert.ok(existsSync(new URL('mutations/'+f,root)),f);
}
for(const folder of ['foundry/','foundry/after/']) {
  const hits=JSON.parse(read(folder+'hits.json'));
  assert.deepEqual(hits.map(r=>r.uid).sort(),ids('foundry-ability'));
  assert.ok(hits.every(h=>Number.isInteger(h.tick)&&h.tick>0));
  document(folder+'README.md');
}
console.log('Checked gameplay sample coverage across five families.');
for (const {contentId,contentFamily,evidenceReferences} of manifests) {
  const refs=evidenceReferences.filter(ref=>ref.startsWith('docs/review58/'));
  assert.ok(refs.length,contentId+' missing review evidence');
  for(const ref of refs) {
    const path=ref.slice('docs/review58/'.length);
    assert.ok(existsSync(new URL(path,root)),ref);
    if (contentFamily==='shipped-mechanic'||contentFamily==='shipped-castable') {
      const group=contentFamily==='shipped-mechanic'?'mechanic':'cast';
      assert.ok(document('arena/'+group+'.md').some(r=>r[1]===contentId && 'arena/'+r[2]===path),contentId);
    }
  }
}
console.log('All quality cards link to review evidence.');
