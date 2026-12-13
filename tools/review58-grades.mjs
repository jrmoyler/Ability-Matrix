// Summarize reviewers' observations. Never infer a visual grade from test or capture success.
import {readFileSync, existsSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../docs/review58/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const {manifests} = JSON.parse(read('../phase-ii/project-ascendant/quality-manifests.json'));
const roster = new Map(manifests.map(m => [m.contentId, m.contentFamily]));
const groups = [
  ['first', 'Castables 1–212', 'shipped-castable', 212],
  ['second', 'Castables 213–423', 'shipped-castable', 211],
  ['mechanic', 'Mechanics', 'shipped-mechanic', 115],
  ['reaction', 'Catalyst', 'catalyst-reaction', 69],
  ['mutation', 'Mutations', 'metamorphosis-mutation', 46],
  ['foundry', 'Foundry', 'foundry-ability', 69],
];
const entries = new Map();
const summary = [];
function number(cell) {
  if (!/^(?:10|[0-9])(?:\.\d+)?$/.test(cell)) return null;
  assert.ok(Number(cell) <= 10);
  return Number(cell);
}
function parse(file, family, retakes = false) {
  const seen = new Set();
  for (const [i, line] of read(file).split('\n').entries()) {
    // A later table may reproduce previous takes for comparison.
    if (seen.size && !line.startsWith('|')) break;
    if (!line.startsWith('|')) continue;
    const [id, score, ...fields] = line.slice(1).split('|').map(x => x.trim().replaceAll('`',''));
    if (number(score) === null) continue;
    assert.equal(roster.get(id), family, file+' unknown ID '+id);
    assert.ok(!seen.has(id),file+' duplicate '+id);
    seen.add(id);
    const links = [...line.matchAll(/\]\(([^)]+)\)/g)].map(m => m[1]);
    for (const ref of links) {
      const url = new URL(ref, new URL(file, root));
      assert.ok(url.href.startsWith(root.href) && existsSync(url),file+' missing '+ref);
    }
    assert.ok(links.length && fields.some(f => f.length >= 20),id+' missing review evidence');
    const row = {id, file, line:i+1};
    if (retakes) {
      assert.ok(entries.has(id),id);
      entries.set(id,{...row, initial:entries.get(id).initial, latest:Number(score), retaken:true});
    } else {
      assert.ok(!entries.has(id),id);
      const next = number(fields[0]);
      entries.set(id,{...row, initial:Number(score), latest:next ?? Number(score), retaken:next !== null});
    }
  }
  return [...seen];
}
for (const [key, label, family, size] of groups) {
  const file = key+'-grades.md';
  const ids = parse(file, family);
  assert.equal(ids.length,size,key);
  const retake = key+'-retakes.md';
  const extra = existsSync(new URL(retake,root));
  if (extra) {
    const expected = ids.filter(id => entries.get(id).initial <= 8.5);
    assert.deepEqual(parse(retake,family,true).sort(),expected.sort(),key+' retake roster');
  }
  const rows = ids.map(id => entries.get(id));
  for (const row of rows) {
    row.family = label;
    if (row.initial <= 8.5) assert.ok(row.retaken, row.id+' missing post-change review');
  }
  summary.push('| ['+label+']('+file+')'+(extra?' · [Retakes]('+retake+')':'')+' | '+stats(rows)+' |');
}
assert.equal(entries.size,722);
const all = [...entries.values()];
function stats(rows) {
  return [rows.length, rows.filter(r=>r.initial<=8.5).length, rows.filter(r=>r.retaken).length,
    rows.filter(r=>r.latest>8.5).length, rows.filter(r=>r.latest<=8.5).length].join(' | ');
}
const pending = all.filter(r=>r.latest<=8.5).sort((a,b)=>a.latest-b.latest || a.id.localeCompare(b.id,'en'));
const report = [
  '# Arena gameplay review', '',
  'Each entry links to a reviewer’s observations and sampled gameplay. The cutoff is **strictly above 8.5**. A score of 8.5 remains open. A retake replaces an earlier score only after visual inspection. Where there is no retake, the table retains the original sample score.', '',
  'These are provisional agent judgments of the linked frames. The samples come from different builds. They cannot certify continuous animation, physical device performance or [Ascendant release approval](../phase-ii/project-ascendant/RELEASE-GATES.md).', '',
  '| Gameplay evidence | Entries | Initially ≤8.5 | Rescored | Latest >8.5 | Latest ≤8.5 |',
  '|---|---:|---:|---:|---:|---:|', ...summary, '| **Total** | '+stats(all)+' |','',
  '[All 722 scores in CSV](samples.csv) · [Review conditions and reproduction](RETAKES.md)', '',
  'The lowest latest sample score is **'+Math.min(...all.map(r=>r.latest)).toFixed(1)+'/10**. '+all.filter(r=>!r.retaken).length+' entries retain their original grades. Three mutation samples show partial transmutations.', '',
  ...(pending.length ? ['## Open entries by lowest sampled grade', '',
  '| Entry | Initial | Latest | Evidence |', '|---|---:|---:|---|',
  ...pending.map(r=>'| '+r.id+' | '+r.initial.toFixed(1)+' | '+r.latest.toFixed(1)+' | ['+(r.retaken?'Retake':'Initial')+']('+r.file+'?plain=1#L'+r.line+') |'),
  ''] : ['All sampled grades exceed the cutoff.',''])
].join('\n');
const csv = ['Group,Entry,Initial,Latest,Sample,Review file,Line',
  ...all.map(r=>[r.family,r.id,r.initial.toFixed(1),r.latest.toFixed(1),r.retaken?'Retake':'Initial',r.file,r.line].join(','))
].join('\n')+'\n';
for (const [file,content] of [['SCORES.md',report],['samples.csv',csv]]) {
  if (process.argv.includes('--write')) writeFileSync(new URL(file,root),content);
  else assert.equal(read(file),content,'Run node tools/review58-grades.mjs --write after grading');
}
console.log('Entries, initially at or below 8.5, rescored, latest above, latest at or below');
console.log(stats(all));
if (process.argv.includes('--require-above') && pending.length) process.exitCode = 1;
