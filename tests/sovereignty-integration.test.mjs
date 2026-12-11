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

test('blood denies recovery inside its boundary, UCSM admits the same heal after exit',()=>{
  const {host,m}=setup();
  host.place({...DOMAINS[16],formation:0},true);
  m.submit({...event,type:'hit',ownerId:'rival',teamId:'opponents',targetIds:['caster'],damage:1});
  const heal={...event,type:'heal',targetIds:['caster'],heal:.5,element:'water'};
  m.submit(heal);
  m.advance();
  assert.equal(m.entities.get('caster').health,4);
  assert.equal(m.rejected.at(-1).reason,'territory inhibits healing');
  m.setPosition('caster',12,0,0);
  m.submit(heal);
  m.advance();
  assert.equal(m.entities.get('caster').health,4.5);
});
test('directional territory uses the actual aim and pending cancel consumes nothing',()=>{
  const {host,m}=setup();
  host.arm(DOMAINS[0]);
  host.disarm();
  m.submit({...event,type:'cast-start'});
  m.advance();
  assert.equal(host.engine.balance('caster'),1000);
  host.arm({...DOMAINS[0],formation:0});
  host.aim({x:1,z:0});
  m.submit({...event,type:'cast-start',castId:'east'});
  m.advance();
  assert.equal(host.at([4,0,0],'caster','player','fire').elementalAmplification,1.36);
  assert.equal(host.at([-4,0,0],'caster','player','fire').elementalAmplification,undefined);
});
test('missing member of a multi-anchor boundary withdraws its rules',()=>{
  const {host,m}=setup();
  host.place({...DOMAINS[7],formation:0,boundary:{...DOMAINS[7].boundary,followIds:['caster','ally']}});
  m.advance();
  assert.deepEqual(host.engine.instances[0].origin,[0,0,-1.5]);
  m.setAlive('ally',false);
  m.advance();
  assert.equal(host.engine.instances[0].state,'COLLAPSING');
});
test('pause suspends output, including stepping across an imprint pulse',()=>{
  const {host,m}=setup();
  host.place({...DOMAINS[0],formation:1});
  host.paused=true;
  m.advance();
  assert.equal(host.engine.tick,0);
  host.step();
  assert.equal(host.metrics.deposits,0);
  assert.deepEqual(host.values('caster','fire'),{});
});
test('eligible projectiles receive bounded local motion and retain the same global age',async()=>{
  const {syntheticGenome}=await import('../packs/sandbox/src/metamorphosis/genome.js');
  const {host,s}=setup();
  host.attachMutation(s.engine);
  const g=syntheticGenome({element:'fire',delivery:'projectile'});
  s.register(g);
  host.place({...DOMAINS[19],formation:0});
  const id=s.cast(g.uid,{castId:'local-clock'});
  const other=s.cast(g.uid,{castId:'exterior',position:[20,0,0]});
  s.tick();
  const a=s.engine.instances.get(id), b=s.engine.instances.get(other);
  assert.ok(a.position[2]>b.position[2]);
  assert.equal(a.phenotype.temporal.ageTicks,b.phenotype.temporal.ageTicks);
  assert.equal(a.phenotype.temporal.lifeTicks,b.phenotype.temporal.lifeTicks);
  assert.equal(a.control.cooldownLockUntil,b.control.cooldownLockUntil);
});
test('a hostile void suppresses ignition, the same registered mutation works outside it',async()=>{
  const {CASTABLES}=await import('../packs/sandbox/src/metamorphosis/data/castables.js');
  const {createGenomeRegistry}=await import('../packs/sandbox/src/metamorphosis/genome.js');
  const {pickCastable}=await import('../packs/sandbox/src/metamorphosis/probes.js');
  const genomes=createGenomeRegistry(CASTABLES);
  const uid=pickCastable(genomes,'fire',['projectile']).uid;
  function count(inside){
    const sim=createSimulation({genomes});
    const host=new TerritoryHost(sim.manager,sim.world);
    host.attachMutation(sim.engine);
    host.place({...DOMAINS[15],formation:0,boundary:{kind:'cylinder',r:12}},true);
    sim.engine.arm('caster',['fire/ignition-front']);
    sim.cast(uid,{castId:'front',position:[inside?0:18,0,0]});
    sim.run(10);
    return sim.engine.stats.mutations;
  }
  assert.equal(count(true),0);
  assert.ok(count(false)>0);
});
