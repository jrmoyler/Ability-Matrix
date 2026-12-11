// Writes only to stdout. No editor storage, wall-clock samples or catalog edits.
// Run with --full for all frame observations. Default report omits the frames.
import { compile } from '../packs/sandbox/src/foundry/compiler.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { simulate } from '../packs/sandbox/src/foundry/runtime.js';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import assert from 'node:assert/strict';

const games = BLUEPRINTS.map(compile);
const trials = {tactical:'stationary',systemic:'integrated',signature:'multiple'};
const seed = 7;
const rows = [];
for (const element of ELEMENT_IDS) {
  const entries = {};
  for (const [role,scenario] of Object.entries(trials)) {
    const c = games.find(item=>item.definition.element===element && item.definition.role===role);
    const result = simulate(c,{scenario,seed});
    assert.deepEqual(result,simulate(c,{scenario,seed}));
    const {frames,events, ...metrics} = result;
    entries[role] = {name:c.definition.name,uid:c.definition.uid,...metrics};
    if (process.argv.includes('--full')) Object.assign(entries[role],{events,frames});
    else entries[role].timeline = events.map(e=>[e.tick,e.type,e.id ?? e.targetId ?? e.uid ?? null,e.amount ?? null]);
  }
  rows.push({element,...entries});
}
const count = predicate=>rows.filter(predicate).length;
const summary = {
  seed, scenarios:rows.length, replays:rows.length*3,
  partnerContact:count(r=>r.systemic.contact),
  mechanics:count(r=>r.systemic.mechanic.resolutions.some(a=>a.ok)),
  genesisCatalystMutation:count(({systemic:r})=>r.deposits && r.reactions && r.mutations),
  tacticalSupport:count(r=>r.tactical.healing>0),
  signatureBranches:count(r=>r.signature.peakChildren>0)
};
console.log(JSON.stringify({summary,rows},null,process.argv.includes('--full') ? 0 : 2));
