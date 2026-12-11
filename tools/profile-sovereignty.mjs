// Run with node --expose-gc tools/profile-sovereignty.mjs. Output is JSON on stdout.
import assert from 'node:assert/strict';
import os from 'node:os';
import { DomainEngine, LIMITS } from '../packs/sandbox/src/sovereignty/engine.js';
import { DomainIndex, contains, crosses } from '../packs/sandbox/src/sovereignty/spatial.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { resolveRules } from '../packs/sandbox/src/sovereignty/rules.js';
import { TerritoryHost } from '../packs/sandbox/src/sovereignty/host.js';
import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { MUTATION_GRAPH } from '../packs/sandbox/src/metamorphosis/graph.js';

const now=()=>performance.now();
function distribution(samples) {
  samples.sort((a,b)=>a-b);
  const q=p=>+samples[Math.ceil(samples.length*p/100)-1].toFixed(4);
  return {n:samples.length,p50:q(50),p95:q(95),p99:q(99),max:q(100)};
}
function heap() {
  global.gc?.();
  return process.memoryUsage().heapUsed;
}
function measure(count,clusterSize,entityCount,ticks,swept=false) {
  const before=heap();
  const engine=new DomainEngine(), index=new DomainIndex();
  const times=[],spatial=[],overlaps=[],rules=[];
  let maxAffected=0, pairs=0,events=0;
  const cluster=i=>Math.floor(i/clusterSize);
  const origin=i=>[cluster(i)*24,0,0];
  for (let i=0;i<count;i++) {
    const def=DOMAINS[i%DOMAINS.length];
    const receipt=engine.create({...def,formation:1,duration:3600,budget:3600*def.maintenance,
      boundary:{kind:'cylinder',r:4,motion:clusterSize===1?'static':'follow'}},
      {ownerId:'o'+i,teamId:i%2?'red':'blue',origin:origin(i),castId:'s'+i});
    assert.ok(receipt.ok,receipt.reason);
  }
  const probes=Array.from({length:entityCount},(_,i)=>({
    id:'actor'+i,teamId:i%2?'red':'blue',element:DOMAINS[i%DOMAINS.length].element,
    position:[origin(i%count)[0]+i%5-2,0,(i%3)-1]
  }));
  const positions={};
  for (let t=0;t<ticks;t++) {
    if (clusterSize>1) for(let i=0;i<count;i++)
      positions['o'+i]=[origin(i)[0]+Math.sin((t+i)*.02),0,0];
    if (swept) for (let i=0;i<probes.length;i++) {
      const e=probes[i];
      e.previousPosition=e.position;
      e.position=[origin(i%count)[0]+(t%2?7:-7),0,(i%3)-1];
    }
    const start=now();
    engine.step(positions);
    if(t%15===0) {
      const d=engine.instances[0];
      const receipt=engine.action(d.id,{type:'capture',amount:5,position:d.origin,
        actorId:'challenger'+t,teamId:t%2?'gold':'green'});
      assert.ok(receipt.ok,receipt.reason);
    }
    const facts=engine.sampleEntities(probes);
    times.push(now()-start);
    maxAffected=Math.max(maxAffected,facts.filter(f=>f.active.length).length);
    assert.equal(engine.instances.length,count);
    events+=engine.history.filter(e=>e.tick===engine.tick).length;
    // Separate instrumentation, outside the tick timer. Use the same spatial
    // implementation and measured poses. No instrumentation in gameplay code.
    if(t%3===0) {
      const a=now();
      index.rebuild(engine.instances);
      const hits=probes.map(e=>index.query(e.position).filter(d=>swept?crosses(d,e.previousPosition,e.position):contains(d,e.position)));
      const b=now();
      const n=engine.instances.reduce((s,d)=>s+index.overlaps(d).length,0);
      const c=now();
      for(let i=0;i<hits.length;i++) resolveRules(hits[i],probes[i]);
      const end=now();
      spatial.push(b-a); overlaps.push(c-b); rules.push(end-c);
      pairs=Math.max(pairs,n/2);
    }
  }
  for (const d of engine.instances) engine.cancel(d.id);
  for (let t=0;t<=LIMITS.collapse;t++) engine.step();
  index.rebuild(engine.instances);
  assert.equal(engine.instances.length,0);
  assert.ok(engine.sampleEntities(probes).every(f=>!f.domainIds.length));
  return {count,clusterSize,entityCount,ticks,swept,maxAffected,pairs,events,
    tickMs:distribution(times),indexAndQueryMs:distribution(spatial),
    overlapScanMs:distribution(overlaps),uncachedRulesMs:distribution(rules),
    remaining:engine.instances.length,history:engine.history.length,heapDelta:heap()-before};
}
function mixed(enabled,ticks=180) {
  const genomes=createGenomeRegistry(CASTABLES);
  const live=[...genomes.values()].filter(g=>g.runtime==='live').sort((a,b)=>a.uid<b.uid?-1:a.uid>b.uid?1:0);
  const sim=createSimulation({genomes,seed:11});
  const host=enabled?new TerritoryHost(sim.manager,sim.world):null;
  host?.attachMutation(sim.engine);
  if(host) for(const i of [0,1,2,4]) assert.ok(host.place(DOMAINS[i],i%2===1).ok);
  for(const id of ['caster','rival']) sim.engine.arm(id,MUTATION_GRAPH.definitions.map(d=>d.id));
  for (let i=0;i<4;i++) sim.seedWorld(['water','fire','storm','nature'][i],[-6+i*4,0,6],{radius:3});
  const samples=[];
  let reactions=0,peakDomains=0;
  for(let t=0;t<ticks;t++) {
    if(t%6===0) for(let k=0;k<9;k++) {
      const rival=k%3===2;
      sim.cast(live[(t*7+k*13)%live.length].uid,{castId:'s'+t+'-'+k,ownerId:rival?'rival':'caster',
        position:[k%5-2,0,rival?14:0],direction:[0,rival?-1:1]});
    }
    if(t%15===7) sim.react(['fire','water','wind','cosmic'][t%4], ['nature','light','poison','gravity'][t%4],[0,0,6]);
    const start=now();
    sim.tick();
    samples.push(now()-start);
    reactions+=sim.records.length;
    peakDomains=Math.max(peakDomains,host?.engine.instances.length??0);
  }
  const {peakInstances,mutations}=sim.engine.stats;
  const result={enabled,peakDomains,peakInstances,mutations,reactionRecords:reactions,resolved:sim.catalyst.engine.counts.resolved,
    deposits:host?.metrics.deposits??0,tickMs:distribution(samples)};
  host?.dispose();
  return result;
}
measure(4,4,32,20);
measure(16,16,32,20);
mixed(false,45);
mixed(true,45);
const rows=[1,4,8,16,32,LIMITS.domains].map(n=>measure(n,1,32,120));
rows.push(measure(16,16,32,120),measure(16,16,32,120,true),measure(LIMITS.domains,16,LIMITS.entities,120),measure(4,4,4,3599));
console.log(JSON.stringify({node:process.version,cpu:os.cpus()[0].model,forcedGC:!!global.gc,rows,
  mixed:[mixed(false),mixed(true)]},null,2));
