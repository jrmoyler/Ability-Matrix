import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {trials,runTrial} from '../tools/sovereignty-scenarios.mjs';
import {TerritoryHost} from '../packs/sandbox/src/sovereignty/host.js';
import {DOMAINS} from '../packs/sandbox/src/sovereignty/catalog.js';
import {MechanicSystems} from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import {createSimulation} from '../packs/sandbox/src/metamorphosis/simulation.js';
import {compileDomain,makeDomainGraph} from '../packs/sandbox/src/foundry/domains.js';
const expected=JSON.parse(readFileSync(new URL('../docs/phase-ii/project-sovereignty/scenarios.json',import.meta.url)));
assert.equal(trials.length,46);
assert.ok(expected.filter(r=>r.reactions && r.mutations && r.genesis).length>=12);
for(const [i,t] of trials.entries()) test('Sovereignty integrated '+t.element+' '+t.mode,()=>{
  const result=runTrial(t);
  assert.ok(result.activated && result.reactions>0);
  assert.deepEqual(result,expected[i]);
  assert.deepEqual(runTrial(t),result);
});
const point=[0,0,0];
function setup(){
  const s=createSimulation({genomes:new Map()});
  const m=s.manager;
  const host=new TerritoryHost(m,s.world);
  const mechanics=new MechanicSystems(m);
  return {host,m,mechanics,s};
}
const event={ownerId:'caster',teamId:'player',abilityUid:'linear/meteor',castId:'meteor',element:'fire',position:point};
test('rejected convergence never pays or activates a bound domain, accepted stance does',()=>{
  const {host,m,mechanics}=setup();
  host.arm(DOMAINS[0]);
  mechanics.command({family:'convergence'});
  for(let i=0;i<40;i++) m.advance();
  assert.equal(mechanics.results[0].ok,false);
  assert.equal(host.engine.instances.length,0);
  assert.equal(host.engine.balance('caster'),1000);
  host.arm(DOMAINS[0]);
  mechanics.command({family:'stance'});
  for(let i=0;i<40;i++) m.advance();
  assert.equal(host.engine.instances[0].state,'ACTIVE');
  mechanics.cancel('caster');
  assert.equal(host.engine.instances[0].state,'COLLAPSING');
});
test('UCSM rejects protected targets before applying exposure and accounts for damage on eligible targets',()=>{
  const {host,m}=setup();
  for(const tag of ['invulnerable','immune:fire','vulnerable'])m.upsertEntity({id:tag,teamId:'opponents',health:10,tags:[tag]});
  host.place({...DOMAINS[0],formation:0});
  m.submit({...event,type:'hit',targetIds:['invulnerable','immune:fire','vulnerable'],damage:1});
  m.advance();
  assert.equal(host.metrics.deposits,1);
  for(const id of ['invulnerable','immune:fire']){
    assert.equal(m.entities.get(id).health,10);
    assert.equal(m.entities.get(id).statuses.length,0);
  }
  assert.equal(m.entities.get('vulnerable').health,8.64);
  m.setAlive('caster',false);
  m.advance();
  assert.equal(host.engine.instances[0].state,'COLLAPSING');
});
test('two substeps keep the previous combat boundary for swept observations',()=>{
  const {host,m}=setup();
  m.setPosition('caster',-10,0,0);
  host.place({...DOMAINS[7],formation:0});
  m.setPosition('caster',10,0,0);
  m.advance();
  assert.equal(host.at(point,'caster','player','sound',[...point]).movementSpeed,1.11);
  assert.equal(host.replay().ok,true);
});
test('Catalyst refuses malformed positions, honors inhibition and re-evaluates after exit',()=>{
  const {s,host,m}=setup();
  const r=s.catalyst.engine;
  const packet={elements:['fire','nature'],position:[0,0,4]};
  assert.throws(()=>r.submit({...packet,position:[1,2]}),/position/);
  assert.throws(()=>r.submit({...packet,regions:{a:{position:[0,0,Infinity]}}}),/position/);
  host.place({...DOMAINS[15],formation:0});
  m.advance();
  r.submit(packet);
  assert.equal(r.step()[0].resolution.reason,'territory inhibits reaction');
  r.submit({...packet,position:point});
  assert.notEqual(r.step()[0].resolution.reason,'territory inhibits reaction');
});
test('optional motion ports fail visibly on unsupported host revisions',()=>{
  for(const i of [10,13,14,19]) assert.throws(()=>compileDomain(makeDomainGraph(DOMAINS[i]),{ucsm:1,sovereignty:1}),/metamorphosis/);
  const {host}=setup();
  host.place(DOMAINS[19]);
  assert.ok(host.inspect().metamorphosis.unsupported.includes('localTime'));
});
