// Rebuild content evidence from the public, isolated runtime.
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { LEGACY } from '../packs/sandbox/src/foundry/legacy.js';
import { compile } from '../packs/sandbox/src/foundry/compiler.js';
import { simulate } from '../packs/sandbox/src/foundry/runtime.js';

const dir = new URL('../docs/phase-ii/project-demiurge/',import.meta.url);
function save(file,lines) {
  writeFileSync(new URL(file,dir),lines.join('\n')+'\n');
}
const rows = [
  '# Foundry demonstration collection',
  '',
  'Run `node tools/demiurge-content.mjs` to refresh this record. Each entry is a graph in `BLUEPRINTS`. The source rows in `contentCollection.js` only configure reusable nodes. No entry modifies the shipped catalog.',
  '',
  'The measurements use seed 7. Tactical and signature entries face the multiple-target encounter. Systemic entries face the integrated encounter with a shipped partner. The runner recompiles a JSON copy and compares the entire second replay, including frames, events and simulation hashes. Both runs must activate and terminate.',
  '',
  'Payload is the authored per-hit damage or healing in UCSM units. Delivered is the measured total assigned to the draft by the lab. Successful transformations and environmental effects can coincide with zero direct damage. Reaction and mutation counts are encounter observations and do not prove a particular modifier or product fired. Children is the peak concurrent count for the draft. These numbers provide no visual certification.',
  '',
  '| Element | Study | Ability | Delivery | Energy spent | Payload | Delivered | Reactions | Mutations | Children | Ticks |',
  '|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|'
];
for (const graph of BLUEPRINTS) {
  const compiled = compile(graph);
  const d = compiled.definition;
  const options = {seed:7,scenario:d.role==='systemic'?'integrated':'multiple'};
  const r = simulate(compiled,options);
  assert.ok(r.activated && r.terminated && !r.cancelled);
  assert.deepEqual(r,simulate(compile(JSON.stringify(graph)),options));
  rows.push('| '+[d.element,d.role,d.name,d.delivery,r.energy,d.healing?'heal '+d.healing:d.damage,
    d.healing?'heal '+r.healing:r.damage,r.reactions,r.mutations,r.peakChildren,r.ticks].join(' | ')+' |');
}
save('SIGNATURE-BLUEPRINTS.md',rows);
save('legacy-inventory.csv',[
  'uid,element,delivery,cast,runtime,classification,reason,source',
  ...LEGACY.map(row=>['uid','element','delivery','cast','runtime','classification','reason','source']
    .map(k=>'"'+String(row[k]).replaceAll('"','""')+'"').join(','))
]);
