import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { DOMAINS, FAMILIES } from '../packs/sandbox/src/sovereignty/catalog.js';
import { CHANNELS, resolveRules, validateDefinition, validateRule } from '../packs/sandbox/src/sovereignty/rules.js';
import { DomainEngine } from '../packs/sandbox/src/sovereignty/engine.js';

const origin = [0,0,0];
const red = {id:'hero',teamId:'red',element:'fire'};
const blue = {id:'rival',teamId:'blue',element:'fire'};
const instance = (def, id='a', teamId='red') =>
  ({id, ownerId:'player-'+id, teamId, definition:def, state:'ACTIVE'});
function bounded(result) {
  const modes = new Map();
  for (const r of result.active) {
    assert.equal(modes.get(r.channel) ?? r.effectivePolicy,r.effectivePolicy);
    modes.set(r.channel,r.effectivePolicy);
    assert(r.domainId && r.ruleId);
  }
  for (const r of result.suppressed) assert(r.reason && r.domainId && r.ruleId);
  assert.equal(Object.keys(result.values).length, modes.size);
  for (const [key,value] of Object.entries(result.values)) {
    assert(modes.has(key));
    const spec=CHANNELS[key];
    if(spec.type==='boolean') assert.equal(typeof value,'boolean');
    else for (const x of [value].flat()) assert(Number.isFinite(x) && x>=spec.min && x<=spec.max);
  }
}
test('Sovereignty signatures implement 15 families on the canonical 23 elements',()=>{
  assert.deepEqual(DOMAINS.map(d=>d.element),ELEMENT_IDS);
  assert.equal(new Set(DOMAINS.map(d=>d.name)).size,23);
  assert.deepEqual(new Set(DOMAINS.map(d=>d.family)),new Set(FAMILIES));
  assert.equal(FAMILIES.length,15);
  assert.deepEqual(new Set(DOMAINS.flatMap(d=>d.rules.map(r=>r.channel))),new Set(Object.keys(CHANNELS)));
  for(const d of DOMAINS) {
    assert(Object.isFrozen(d.rules[0]) && Object.isFrozen(d.boundary));
    validateDefinition(d);
    assert(d.cost>0 && d.maintenance>0 && d.budget>=d.maintenance*d.duration);
    const seen=new Set();
    for(const actor of [red,blue]) {
      const result=resolveRules([instance(d)],{...actor,element:d.element});
      bounded(result);
      assert(Object.isFrozen(result.values));
      for(const row of result.active) seen.add(row.ruleId);
    }
    assert.equal(seen.size,d.rules.length);
    assert(new Set(d.rules.map(r=>r.channel)).size>=2);
  }
});

test('Sovereignty rejects unregistered inputs, unsafe caps, callbacks and incompatible policies',()=>{
  const d=DOMAINS[0], r=d.rules[0];
  for(const patch of [
    {channel:'constructor'}, {channel:'__proto__'}, {value:NaN}, {value:Infinity}, {target:'anyone'},
    {value:()=>1}, {element:'lightning'}, {priority:-1}, {policy:'add'}, {weight:2},
    {channel:'gravityVector',value:[0,0,Infinity]}, {channel:'healingEligibility',value:1},
    {channel:'gravityVector',value:[1,0,1],policy:'multiply'}
  ]) assert.throws(()=>validateRule({...r,...patch}));
  for(const patch of [
    {formation:-1},{cost:-1},{conflict:'erase'},{duration:3601},{rules:[r,r]},{rules:Array(13).fill(r)},
    {intensity:3},{rules:[]},{budget:Infinity},{after:()=>{}},{boundary:{kind:'sphere',r:1e6}}
  ]) assert.throws(()=>validateDefinition({...d,...patch}));
});

test('Sovereignty channel policies, allegiance, suppression and cancellation are independent',()=>{
  const zone=(id,value,policy,priority=15,conflict='coexist')=>instance({
    ...DOMAINS[0], priority,conflict,rules:[
      {channel:'movementSpeed',target:'all',value,policy},
      {channel:'reactionInhibition',target:'owner',value:true}
    ]
  },id,id==='a'?'red':'blue');
  for(const [policy,expected] of [
    ['priority',1.5],['exclusive',1.5],['minimum',.5],['maximum',1.5],['multiply',.75],
    ['weighted',1],['cancel',undefined]
  ]) {
    const a=zone('a',1.5,policy,20), b=zone('b',.5,policy);
    const subject={...red,id:'player-a'};
    const r=resolveRules([a,b],subject);
    assert.deepEqual(resolveRules([b,a],subject),r);
    assert.equal(r.values.movementSpeed,expected);
    assert.equal(r.values.reactionInhibition,true);
    assert.equal(resolveRules([a,b],red).values.reactionInhibition,undefined);
  }
  const b=zone('b',.5,'multiply');
  for(const [policy,priority,expected] of [['suppress',20,1.5],['neutralize',20,undefined],['contest',15,1]]) {
    assert.equal(resolveRules([zone('a',1.5,'multiply',priority,policy),b]).values.movementSpeed,expected);
  }
  const gravity=instance(DOMAINS.find(d=>d.element==='gravity'));
  assert.deepEqual(resolveRules(Array.from({length:16},(_,i)=>({...gravity,id:String(i)}))).values.gravityVector,[12,-12,0]);
  assert.equal(resolveRules([{...gravity,state:'SUPPRESSED'}]).suppressed.length,1);
  assert.deepEqual(resolveRules([{...gravity,state:'COLLAPSING'}]).values,{});
});

// Equivalence class: shared interior for each boundary including annuli and disconnected components.
// Compress only lifecycle timing. Keep authored costs, geometry, allegiance, channels and conflict policy.
const travel = { ring:[0,0,-4], composite:[3.6,0,0] };
function run(indices) {
  const engine = new DomainEngine({seed:17});
  const counts = new Map();
  for(const i of indices) {
    const def = DOMAINS[i], n = counts.get(i) ?? 0;
    counts.set(i,n+1);
    const {ok,reason}=engine.create({...def,formation:1,duration:1},{
      ownerId:def.element,castId:def.id+'-'+n,teamId:i%2?'red':'blue',
      origin:travel[def.boundary.kind] ?? [0,0,-.25]
    });
    assert(ok,reason);
  }
  assert.equal(engine.facts(origin,red).domainIds.length,0);
  engine.step();
  const instances=engine.instances;
  for(const d of instances) {
    const def=d.definition;
    assert.equal(d.ownerId,def.element);
    assert.equal(d.state,'ACTIVE');
    assert.equal(d.budget,def.budget-def.maintenance);
    assert.equal(d.spent,def.cost+def.maintenance);
    assert.equal(engine.balance(d.ownerId),1000-counts.get(ELEMENT_IDS.indexOf(def.element))*def.cost);
  }
  const result=[red,blue].map(subject=>{
    const observed=engine.facts(origin,subject);
    assert.equal(observed.domainIds.length,indices.length);
    bounded(observed);
    const again=resolveRules([...instances].reverse(),subject);
    for(const key of ['active','values','suppressed']) assert.deepEqual(observed[key],again[key]);
    return observed;
  });
  engine.step();
  assert.equal(engine.facts(origin,red).domainIds.length,0);
  assert(engine.instances.every(d=>d.state==='EXPIRED'));
  engine.step();
  assert.equal(engine.instances.length,0);
  return JSON.stringify(result);
}
for(const arity of [2,3]) test('Sovereignty order-invariant '+(arity===2?'529 pairs (253 mixed)':'12,167 triplets (1,771 distinct)'),()=>{
  const baseline=new Map();
  let total=0, distinct=0;
  for(let x=0;x<23**arity;x++){
    const indices=Array.from({length:arity},(_,i)=>Math.floor(x/23**i)%23);
    const key=[...indices].sort((a,b)=>a-b).join('/');
    const outcome=run(indices);
    if(!baseline.has(key)){
      if(new Set(indices).size===arity)distinct++;
      baseline.set(key,outcome);
    } else assert.equal(outcome,baseline.get(key),key);
    total++;
  }
  assert.equal(total,arity===2?529:12167);
  assert.equal(distinct,arity===2?253:1771);
});

test('reinforcement bonus applies once per aligned allied stack and never amplifies a rival',()=>{
  const wind=DOMAINS.find(d=>d.element==='wind');
  const a=instance(wind), b=instance(wind,'b');
  const stack=resolveRules([a,b],red);
  assert.equal(stack.values.projectileVelocity,1+(1.24**2-1)*1.1);
  assert.equal(stack.values.movementSpeed,CHANNELS.movementSpeed.max);
  assert(stack.active.some(row=>row.reinforced));
  assert.equal(resolveRules([a,{...b,teamId:'blue'}],red).values.projectileVelocity,1.24**2);
});
