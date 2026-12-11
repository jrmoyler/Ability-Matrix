import test from 'node:test';
import assert from 'node:assert/strict';
import { compile, makeGraph } from '../packs/sandbox/src/foundry/compiler.js';
import { unpack } from '../packs/sandbox/src/foundry/package.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import {
  makeDomainGraph, compileDomain, packDomains, unpackDomains, requestDomain, DOMAIN_NODES
} from '../packs/sandbox/src/foundry/domains.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { DomainEngine } from '../packs/sandbox/src/sovereignty/engine.js';

const fire=DOMAINS.find(d=>d.element==='fire');
const receipt={ownerId:'hero',teamId:'green',castId:'cast1',origin:[0,0,0]};
const cast=BLUEPRINTS.find(g=>compile(g).definition.element==='fire');

test('Sovereignty: all signature graphs round-trip and create authoritative instances',()=>{
  const graphs=DOMAINS.map(d=>makeDomainGraph(d));
  assert.equal(graphs.length,23);
  const bundle=packDomains(graphs);
  const decoded=unpackDomains(JSON.stringify(bundle));
  assert.deepEqual(decoded,graphs);
  const used=new Set();
  for(const [index,g] of decoded.entries()){
    const artifact=compileDomain(g);
    for(const n of g.nodes)used.add(n.type);
    assert.deepEqual(artifact.definition,DOMAINS[index]);
    assert(Object.isFrozen(artifact.definition.rules));
    g.nodes.reverse();
    g.edges.reverse();
    assert.deepEqual(compileDomain(JSON.stringify(g)),artifact);
    const engine=new DomainEngine();
    const result=requestDomain(engine,artifact,receipt);
    assert.equal(result.ok,true,result.reason);
    assert.equal(engine.balance('hero'),1000-artifact.definition.cost);
    assert.deepEqual(engine.instances[0].definition,artifact.definition);
    assert.equal(engine.instances[0].expirationTick,artifact.definition.duration+artifact.definition.formation);
  }
  assert(used.size>=23);
  for(const type of used)assert(Object.hasOwn(DOMAIN_NODES,type));
});

test('Sovereignty: v1 stays closed and v2 checks host, namespace and package integrity',()=>{
  const legacy=makeGraph({damage:1});
  assert.throws(()=>compile({...legacy,dependencies:{sovereignty:1}}));
  assert(compile(legacy).hash);
  const graph=makeDomainGraph(fire);
  assert.throws(()=>compile(graph));
  assert.throws(()=>compileDomain(legacy));
  assert.throws(()=>compileDomain(graph,{ucsm:1,sovereignty:1}),/Incompatible host/);
  assert.throws(()=>compileDomain({...graph,dependencies:{...graph.dependencies,sovereignty:2}}),/dependency/);
  assert.throws(()=>packDomains([graph,graph]),/collision/);
  const bundle=packDomains([graph]);
  assert.throws(()=>unpack(bundle));
  assert.throws(()=>unpackDomains(bundle,{ucsm:1}),/host/);
  bundle.domains[0].artifact.definition.cost=0;
  assert.throws(()=>unpackDomains(bundle),/integrity/);
});

test('Sovereignty: actual Foundry cast and ownership restrictions reject without spending',()=>{
  const graph=makeDomainGraph(fire,{cast,ownership:{ownerId:'hero',teamId:'green'}});
  const artifact=compileDomain(graph);
  const engine=new DomainEngine();
  const valid={...receipt,abilityId:compile(cast).definition.uid};
  const before=engine.hash();
  for(const key of ['abilityId','teamId','ownerId']){
    assert.equal(requestDomain(engine,artifact,{...valid,[key]:'other'}).reason,'binding:'+key);
  }
  assert.throws(()=>requestDomain(engine,structuredClone(artifact),valid),/locally compiled/);
  assert.throws(()=>requestDomain(engine,artifact,{...valid,callback:()=>{}}));
  assert.equal(engine.hash(),before);
  assert(requestDomain(engine,artifact,valid).ok);
  assert.equal(engine.instances[0].abilityId,valid.abilityId);
  assert.throws(()=>compileDomain(makeDomainGraph(DOMAINS.find(d=>d.element==='frost'),{cast})),/Incompatible source/);
});

test('Sovereignty: graph wiring and channel values change spatial gameplay',()=>{
  const graph=makeDomainGraph(fire);
  const node=type=>graph.nodes.find(n=>n.type===type);
  const speed=node('channel.movementSpeed');
  speed.value=.77;
  graph.nodes.find(n=>n.id===speed.id+'.target').value='owner';
  node('formation').value=0;
  node('geometry').value={kind:'box',r:4,width:4,length:4};
  node('motion').value={motion:'follow'};
  const engine=new DomainEngine();
  assert(requestDomain(engine,compileDomain(graph),receipt).ok);
  const subject={id:'hero',teamId:'green',element:'fire'};
  assert.equal(engine.facts([0,0,0],subject).values.movementSpeed,.77);
  assert.notEqual(engine.facts([0,0,0],{...subject,id:'friend'}).values.movementSpeed,.77);
  engine.step({hero:[8,0,0]});
  assert.notEqual(engine.facts([0,0,0],subject).values.movementSpeed,.77);
  assert.equal(engine.facts([8,0,0],subject).values.movementSpeed,.77);
});

test('Sovereignty: reject cycles, surplus fields, wrong types and over-budget drafts',()=>{
  for(const mutate of [
    g=>g.nodes.push({...g.nodes[0]}),
    g=>g.nodes.push({id:'unused',type:'cost',value:0}),
    g=>g.edges.push({...g.edges[0]}),
    g=>g.edges.find(e=>e.to==='motion').from='motion',
    g=>g.edges.find(e=>e.in==='cost').from='integrity',
    g=>g.nodes.find(n=>n.type==='geometry').value.r=-1,
    g=>g.nodes.find(n=>n.type==='channel.movementSpeed').value=Infinity,
    g=>g.nodes.find(n=>n.type==='rule.target').value='unregistered',
    g=>g.nodes.find(n=>n.type==='budget').value=0,
    g=>g.nodes.find(n=>n.type==='identity').value.extra=true,
    g=>g.nodes=Array(129).fill({}),
    g=>g.edges=Array(193).fill({})
  ]){
    const g=makeDomainGraph(fire);
    mutate(g);
    assert.throws(()=>compileDomain(g),String(mutate));
  }
});
