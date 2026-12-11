// Each trial drives the existing headless combat harness. No visual proxies or wall timers.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';
import { pickCastable } from '../packs/sandbox/src/metamorphosis/probes.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MECHANIC_PRESETS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';
import { TerritoryHost } from '../packs/sandbox/src/sovereignty/host.js';
import { compileDomain,makeDomainGraph } from '../packs/sandbox/src/foundry/domains.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';

const genomes=createGenomeRegistry(CASTABLES);
const origin=[0,0,0];
const families=Object.keys(MECHANIC_PRESETS);
export const trials=DOMAINS.flatMap((d,index)=>['expression','conflict'].map(mode=>({element:d.element,index,mode})));
export function runTrial({element,index,mode}) {
  const seed=73+index, conflict=mode==='conflict';
  const sim=createSimulation({genomes,seed});
  const {manager,world,engine:mutation}=sim;
  const host=new TerritoryHost(manager,world,seed);
  const mechanics=new MechanicSystems(manager);
  host.attachMutation(mutation);
  const e=host.engine;
  const artifact=compileDomain(makeDomainGraph(DOMAINS[index]));
  const def=artifact.definition;
  const primary=[...genomes.values()].find(g=>g.element===element && g.runtime==='live');
  assert.ok(primary,element);
  host.arm(def);
  manager.submit({type:'cast-start',ownerId:'caster',teamId:'player',abilityUid:primary.uid,castId:'first',element,position:origin});
  sim.tick();
  const id=host.lastResult.id;
  assert.ok(host.lastResult.ok,host.lastResult.reason);
  assert.equal(e.balance('caster'),1000-def.cost);
  const point=def.boundary.kind==='ring'?[0,0,4]:element==='cosmic'?[3.6,0,0]:[0,0,1];
  if(conflict) {
    assert.ok(host.record('create',DOMAINS[element==='gravity'?4:13],{ownerId:'rival',teamId:'opponents',origin:point,castId:'contest'}).ok);
    if(index%3===0) assert.ok(host.record('create',DOMAINS[4],{ownerId:'ally',teamId:'player',origin:point,castId:'reinforce'}).ok);
  }
  sim.run(15);
  const subject={id:'caster',teamId:'player',element};
  const own=e.facts(point,subject),foe=e.facts(point,{id:'rival',teamId:'opponents',element});
  assert.ok(own.domainIds.includes(id));
  assert.equal(own.domainIds.length,conflict?(index%3===0?3:2):1);
  assert.equal(e.facts([50,0,50],subject).domainIds.length,0);
  const channels=[...new Set([...own.active,...foe.active].filter(r=>r.domainId===id).map(r=>r.channel))];
  assert.ok(channels.length>=2,element+' '+channels);
  const current=e.instances.find(d=>d.id===id);
  assert.equal(current.budget,def.budget-(e.tick-def.formation-1)*def.maintenance);
  // Compare a real control crossing to an unmodified exterior stride.
  const stride=own.values.movementSpeed??foe.values.movementSpeed;
  if(!conflict && stride===undefined) assert.ok(own.values.damageMitigation>0 || foe.values.damageMitigation>0);
  const before=world.stateHash();
  const family=families[index%families.length];
  assert.ok(mechanics.command({family,ownerId:'ally',position:family==='worldshape'?[5,0,-4]:[0,0,-3]}).ok);
  assert.ok(sim.cast(primary.uid,{castId:'first',position:point}));
  const bolt=pickCastable(genomes,'fire',['projectile']);
  mutation.arm('ally',['fire/ignition-front']);
  assert.ok(sim.cast(bolt.uid,{castId:'secondary',ownerId:'ally',position:point}));
  sim.react('fire','nature',point);
  sim.run(26);
  assert.notEqual(world.stateHash(),before);
  const reaction=sim.catalyst.engine.counts.resolved;
  const mutations=mutation.stats.mutations;
  const mechanism=mechanics.results.find(r=>r.family===family);
  assert.ok(mechanism, family);
  let end;
  if(conflict && index%3===0) {
    for(let i=0;i<4;i++) {
      const reply=host.action(id,{type:'capture',actorId:'rival',teamId:'opponents',amount:25,position:point});
      assert.ok(reply.ok,reply.reason);
      sim.tick();
    }
    assert.equal(e.instances.find(d=>d.id===id).ownerId,'rival');
    end='capture';
  } else if(conflict && def.anchor) {
    assert.ok(host.action(id,{type:'damageAnchor',actorId:'rival',amount:def.integrity}).ok);
    assert.equal(e.instances.find(d=>d.id===id).state,'COLLAPSING');
    end='anchor';
  } else if(!conflict && index<5) {
    sim.run(Math.floor((current.expirationTick-e.tick-4)/2));
    assert.ok(sim.cast(bolt.uid,{castId:'late',position:point}));
    sim.run(4);
    assert.ok(!e.instances.some(d=>d.id===id));
    end='expiration';
  } else {
    assert.ok(host.action(id,{type:'suppress',actorId:'rival',ticks:18}).ok);
    assert.ok(!e.facts(point,subject).active.some(r=>r.domainId===id));
    end='suppression';
  }
  for(const d of e.instances) if(d.state!=='COLLAPSING') host.cancel(d.id);
  sim.run(8);
  assert.equal(e.instances.length,0);
  assert.equal(e.facts(point,subject).active.length,0);
  assert.ok(host.replay().ok);
  return {element,mode,seed,cast:primary.uid,channels,domains:own.domainIds.length,
    cost:current.spent,remainingBudget:current.budget,mechanic:family,activated:mechanism.ok,reason:mechanism.reason,
    reactions:reaction,mutations,deposits:host.metrics.deposits,end,hash:e.hash(),...sim.hashes()};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(trials.map(runTrial),null,2));
