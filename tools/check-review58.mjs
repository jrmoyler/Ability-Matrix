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
