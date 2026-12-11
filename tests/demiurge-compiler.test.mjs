import test from 'node:test';
import assert from 'node:assert/strict';
import {compile,makeGraph,canonical,isCompiled} from '../packs/sandbox/src/foundry/compiler.js';
import {NODES} from '../packs/sandbox/src/foundry/nodes.js';
import {evaluate,PROFILES} from '../packs/sandbox/src/foundry/balance.js';
import {migrate,pack,unpack,beginReview,advance,ENGINES,adapt} from '../packs/sandbox/src/foundry/package.js';
import {save,history,list,remove,restore,revert} from '../packs/sandbox/src/foundry/storage.js';
import {BLUEPRINTS} from '../packs/sandbox/src/foundry/content.js';
import {SIGNATURE_MUTATIONS} from '../packs/sandbox/src/metamorphosis/signatures.js';
import {FOUNDRY_DRAFT_SCHEMA} from '../packs/sandbox/src/metamorphosis/foundry.js';

const graph=(overrides={})=>makeGraph({damage:.5,...overrides});
test('every node validates its parameter and lowers to a scoped instruction',()=>{
  assert.equal(new Set(Object.values(NODES).map(n=>n.family)).size,23);
  assert.ok(Object.keys(NODES).length>=115);
  for(const [k,n] of Object.entries(NODES)){
    const value=k==='damage'?.5:n.default;
    const g=graph({[k]:value}),a=compile(g);
    assert.equal(a.ir.params[k],value,k);
    assert.equal(a.ir.source[k],k);
    assert.ok(Object.isFrozen(a.genome.base));
    assert.ok(isCompiled(a)&&!isCompiled({...a}));
    g.nodes.find(node=>node.type===k).value={};
    assert.throws(()=>compile(g),e=>e.nodeId===k);
  }
});
test('canonicalization, scoped subgraphs and data wiring',()=>{
  const g=graph({range:3,radius:1});
  g.edges.push({from:'range',to:'radius',out:'value',in:'value'});
  const a=compile(g);
  assert.equal(a.genome.base.radius,3);
  g.edges.reverse();g.nodes.reverse();
  assert.equal(compile(JSON.stringify(g)).hash,a.hash);
  g.fragments={shot:{nodes:[{id:'power',type:'damage',value:1}],edges:[],entry:'power',exit:'power'}};
  g.nodes[g.nodes.findIndex(n=>n.type==='damage')]={id:'damage',type:'fragment',ref:'shot',args:{power:1.25}};
  assert.equal(compile(g).genome.base.damage,1250000);
  g.fragments.shot.nodes=[{id:'power',type:'fragment',ref:'shot'}];
  assert.throws(()=>compile(g),/recursive/);
});
test('reject malformed, over-budget and cyclic graphs before combat',()=>{
  for(const option of [{uid:'casting/dragon'},{modifier:'absent'},{reaction:'bogus'},{energy:0},{duration:361},
    {targets:8,repeat:8,damage:1},{damage:2,amplification:2},{status:'arbitrary'},{children:5},{sourceUid:'bad'},
    {target:'self'},{particles:250,particleLimit:200},{maxCoverage:1},{maxRange:1},{maxEnergy:2},{reserve:95},
    {minTelegraph:2},{operationLimit:1},{haste:1},{maxSustain:.1},{diameter:1,coverage:1},{healLimit:.1,healing:.5}])
    assert.throws(()=>compile(graph(option)),JSON.stringify(option));
  const g=graph();
  assert.throws(()=>compile({...g,dependencies:{genesis:9}}));
  assert.throws(()=>compile({...g,nodes:Array(193).fill(g.nodes[0])}));
  assert.throws(()=>compile({...g,edges:[...g.edges,{from:'energy',to:'damage',out:'value',in:'value'}]}),/Incompatible/);
  assert.throws(()=>compile({...g,edges:[...g.edges,{from:'damage',to:'uid',out:'next',in:'exec'}]}),/Cycle/);
  assert.throws(()=>compile({...g,edges:[]}),/Missing/);
  assert.throws(()=>canonical(JSON.parse('{"__proto__":1}')));
  assert.throws(()=>canonical('a'.repeat(70000)));
});
test('derived budgets, locks and balance profiles are independent from cooldown',()=>{
  const a=compile(graph({diameter:6,charge:4,frequency:5,amplification:2,lifeshare:.25,lockTime:true}));
  assert.equal(a.definition.radius,3);assert.equal(a.definition.interval,6);
  assert.equal(a.definition.healing,.25);assert.equal(a.genome.base.damage,750000);
  assert.equal(a.genome.channels.temporal,false);
  assert.equal(compile(graph({cooldown:900})).genome.base.damage,500000);
  for(const policy of Object.values(PROFILES))assert.equal(evaluate(a.definition,policy).measured,null);
  assert.throws(()=>evaluate(a.definition,{}));
});
test('legacy draft migration and locally namespaced mutation isolation',()=>{
  const old={schema:FOUNDRY_DRAFT_SCHEMA,castable:{uid:'foundry/old',element:'fire',delivery:'projectile'}};
  assert.throws(()=>migrate(old));
  assert.equal(compile(migrate(old,{energy:4,damage:1}).graph).genome.uid,old.castable.uid);
  const m=SIGNATURE_MUTATIONS.find(x=>x.element==='fire'&&x.deliveries.includes('projectile'));
  const id='fire/foundry-session';
  const g={...graph({modifier:id}),mutations:[{...m,id}]};
  assert.ok(compile(g).graph.lookup(id));
  assert.equal(compile(graph()).graph.lookup(id),null);
  assert.throws(()=>compile({...g,mutations:[m]}));
});
test('all 69 package round trips recompile and verify. Review receipts are external',()=>{
  const bundle=pack(BLUEPRINTS);
  assert.equal(unpack(JSON.stringify(bundle)).length,69);
  assert.throws(()=>pack([graph(),graph()]));
  bundle.abilities[0].genome.base.damage++;
  assert.throws(()=>unpack(bundle),/Integrity/);
  assert.throws(()=>unpack('{'));
  for(const target of ENGINES)assert.equal(adapt(compile(graph()),target).deployable,false);
  const r=beginReview(graph());
  assert.throws(()=>advance({...r,state:'approved'},[],()=>true));
  assert.throws(()=>advance(r,[],()=>true));
  const receipts=r.required.map(kind=>({kind,hash:r.hash,reference:'test',reviewer:'test'}));
  assert.throws(()=>advance(r,receipts,()=>false));
  assert.equal(advance(r,receipts,()=>true).state,'mechanically validated');
});
test('revision conflict, soft deletion, quota failure and restore',()=>{
  const data=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),key:i=>[...data.keys()][i],get length(){return data.size}
  }});
  const id=save(graph()),time=history(id)[0].time;
  save(graph({name:'Renamed'}),{},id,time);
  assert.throws(()=>save(graph(),{},id,time),/Newer/);
  assert.equal(list()[0].name,'Renamed');
  remove(id);assert.equal(list().length,0);restore(id);revert(id,time);
  assert.equal(history(id).length,3);
  localStorage.setItem=()=>{throw Error('quota')};
  assert.throws(()=>save(graph(),{},id),/quota/);
  assert.equal(history(id).length,3);
  delete globalThis.localStorage;
});
test('encounter conditions branch to bounded manifestations or Genesis and account for channel upkeep',async()=>{
  const {simulate}=await import('../packs/sandbox/src/foundry/runtime.js');
  const config={children:1,childDelay:3,predicate:'energy',thresholdValue:80,otherwise:'residue',deposit:.5};
  const hit=simulate(compile(graph(config))),miss=simulate(compile(graph({...config,energy:40})));
  assert.ok(hit.events.some(e=>e.type==='child'));assert.equal(hit.deposits,0);
  assert.equal(miss.deposits,1);assert.equal(miss.peakChildren,0);
  assert.throws(()=>compile(graph({reaction:'catalyst:frost:needle-seam',secondary:'water'})));
  assert.throws(()=>compile(graph({children:1,childDelay:15,duration:5})));
  const c=compile(graph({activation:'channel',energy:10,maxEnergy:10,duration:90,interval:10,channelCost:9}));
  assert.equal(c.balance.estimates.energy,82);
  assert.equal(simulate(c).energy,10);
});
test('local conditions cannot inject malformed predicates and descendants share the child budget',async()=>{
  const {simulate}=await import('../packs/sandbox/src/foundry/runtime.js');
  const m=SIGNATURE_MUTATIONS[0],id='fire/foundry-invalid';
  assert.throws(()=>compile({...graph({modifier:id}),mutations:[{...m,id,when:{trigger:'tick',self:{dominant:123}}}]}),/condition list/);
  for(const g of BLUEPRINTS.filter(g=>g.nodes.some(n=>n.type==='modifier'&&n.value))){
    const limited=compile({...g,nodes:g.nodes.map(n=>n.type==='children'?{...n,value:0}:n)});
    const bounded=compile(makeGraph({...limited.ir.params,childLimit:0,children:0}));
    assert.equal(simulate(bounded,{scenario:'integrated'}).peakChildren,0);
  }
});
test('scrubbing keyframes is stateless, portable and isolated from combat',async()=>{
  const {simulate}=await import('../packs/sandbox/src/foundry/runtime.js');
  const {sampleTrack}=await import('../packs/sandbox/src/foundry/timeline.js');
  const g={...graph(),timeline:{scale:[[10,1.5],[0,.5]],opacity:[[0,1],[8,0]]}};
  const c=compile(unpack(pack([g]))[0]), track=c.definition.timeline.scale;
  assert.deepEqual([9,1,5].map(t=>sampleTrack(track,t)),[1.4,.6,1]);
  assert.equal(simulate(c).damage,simulate(compile(graph())).damage);
  assert.throws(()=>compile({...g,timeline:{scale:[[0,1],[0,2]]}}));
});
