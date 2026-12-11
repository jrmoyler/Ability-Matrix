import test from 'node:test';
import assert from 'node:assert/strict';
import { DomainEngine, LIMITS } from '../packs/sandbox/src/sovereignty/engine.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';

const zero=[0,0,0];
const def={...DOMAINS[0],formation:1,duration:10,maintenance:1,budget:10,
  boundary:{kind:'cylinder',r:2}};
const cast=(castId,ownerId='ally',origin=zero)=>({castId,ownerId,origin});
const run=(e,n)=>{for(let i=0;i<n;i++)e.step();};
const first=e=>e.instances[0];

test('creation admission is atomic and current facts have no mutable references',()=>{
  const e=new DomainEngine({resources:{ally:def.cost}});
  assert.equal(e.create({...def,rules:[{channel:'invalid'}]},cast('a')).ok,false);
  assert.equal(e.create(def,cast('a','ally',[0,0,Infinity])).ok,false);
  assert.equal(e.create({...def,evil:()=>{}},cast('a')).ok,false);
  assert.equal(e.balance('ally'),def.cost);
  const req=cast('a','ally',[0,0,0]),{id}=e.create(def,req);
  req.origin[0]=100;
  assert.equal(e.balance('ally'),0);
  assert.equal(e.create(def,cast('a')).reason,'duplicate-cast');
  assert.equal(e.create(def,cast('b')).reason,'resources');
  assert.equal(first(e).state,'FORMING');
  assert.deepEqual(e.facts(zero).active,[]);
  e.step();
  assert.equal(e.facts(zero).values.reactionThreshold,.78);
  assert.equal(e.facts([20,0,0],{},[-20,0,0]).values.reactionThreshold,.78);
  assert.throws(()=>e.facts(zero).values.reactionThreshold=1);
  assert.throws(()=>first(e).origin[0]=100);
  assert.throws(()=>first(e).definition.rules.pop());
  assert.equal(e.cancel(id).ok,true);
  assert.equal(e.cancel(id).ok,false);
  assert.equal(e.facts(zero).active.length,0);
  run(e,LIMITS.collapse);
  assert.equal(e.instances.length,0);
  assert.deepEqual(e.history.map(x=>x.state),['VALIDATING','FORMING','ACTIVE','COLLAPSING','DISPOSED']);
});

test('capture requires repeated presence and a cooldown, original attribution survives capture',()=>{
  const e=new DomainEngine(),{id}=e.create(def,cast('a'));
  const attempt={type:'capture',actorId:'b',teamId:'B',position:zero,amount:25};
  e.step();
  assert.equal(e.action(id,{...attempt,position:[3,0,0]}).ok,false);
  assert.equal(e.action(id,{type:'transfer',actorId:'b',ownerId:'b',teamId:'B'}).ok,false);
  for(let i=1;i<=4;i++){
    assert.ok(e.action(id,attempt).ok);
    assert.equal(e.action(id,attempt).ok,false);
    if(i<4)assert.equal(first(e).state,'CONTESTED');
    e.step();
  }
  assert.equal(first(e).ownerId,'b');
  assert.equal(first(e).originalOwnerId,'ally');
  assert.equal(e.history.filter(x=>x.type==='ownership').length,1);
  assert.equal(e.action(id,{...attempt,actorId:'c',teamId:'C'}).ok,false);
  e.removeOwner('ally');
  assert.equal(first(e).state,'ACTIVE');
  e.removeOwner('b');
  assert.equal(first(e).state,'COLLAPSING');
});

test('anchor and suppression remove facts immediately and repair consumes escrow',()=>{
  const e=new DomainEngine(),{id}=e.create(def,cast('a'));
  e.step();
  const apply=(type,params)=>e.action(id,{actorId:'ally',type,...params}).ok;
  assert.ok(apply('suppressAnchor',{ticks:2}));
  assert.equal(e.facts(zero).active.length,0);
  assert.ok(e.facts(zero).suppressed.length>0);
  run(e,2);
  assert.equal(first(e).state,'ACTIVE');
  assert.ok(apply('damage',{amount:2}));
  assert.ok(apply('repair',{amount:2}));
  assert.equal(first(e).budget,5);
  assert.ok(apply('replaceAnchor',{anchorId:'follower',position:zero}));
  e.step({follower:[1,0,0]});
  assert.deepEqual(first(e).anchor.position,[1,0,0]);
  assert.ok(apply('damageAnchor',{amount:def.integrity}));
  assert.equal(first(e).terminationReason,'anchor-destroyed');
  assert.equal(e.facts(zero).active.length,0);
});

test('snapshot preserves final-tick commands, full precision and future hash',()=>{
  const e=new DomainEngine(),{id}=e.create(def,cast('a','ally',[1e-13,0,.123456789012345]));
  e.step();
  assert.ok(e.queue(id,{type:'damage',actorId:'b',amount:.0000001},11).ok);
  const snap=JSON.parse(JSON.stringify(e.snapshot()));
  const resumed=new DomainEngine().restore(snap);
  snap.data.instances[0].origin[0]=999;
  assert.throws(()=>e.restore(snap),/snapshot/);
  assert.equal(first(resumed).origin[0],1e-13);
  for(let i=0;i<10;i++){
    e.step();resumed.step();
    assert.equal(resumed.hash(),e.hash());
  }
  assert.equal(first(e).state,'EXPIRED');
  assert.equal(first(e).budget,0);
  assert.equal(first(e).integrity,def.integrity-.0000001);
  e.step();
  assert.deepEqual(e.instances,[]);
});

for(const conflict of ['fragment','displace','fuse','collapse','reject']){
  test('structural contact policy '+conflict,()=>{
    const e=new DomainEngine(),rule={...def,conflict};
    const {id}=e.create(rule,cast('a'));
    const other=e.create(rule,cast('b',conflict==='fuse'?'ally':'enemy',[1.5,0,0]));
    e.step();
    if(conflict==='reject'){
      assert.equal(other.reason,'conflict-rejected');
      assert.equal(e.balance('enemy'),1000);
      return;
    }
    assert.ok(e.history.some(x=>x.type===conflict));
    if(conflict==='fuse'){
      assert.equal(e.instances[1].state,'SUPPRESSED');
      assert.deepEqual(e.facts([3,0,0]).active.map(x=>x.domainId),[id,id]);
      e.cancel(id);
      assert.equal(e.instances[1].state,'ACTIVE');
      assert.equal(e.facts([3,0,0]).active[0].domainId,other.id);
    }
    if(conflict==='fragment'){
      assert.equal(first(e).boundary.parts.length,2);
      assert.ok(!e.facts(zero).domainIds.includes(id));
      assert.ok(e.facts([-1,0,0]).domainIds.includes(id));
    }
    if(conflict==='displace')assert.equal(first(e).boundary.r,1);
    if(conflict==='collapse')assert.equal(first(e).state,'COLLAPSING');
  });
}

test('admission caps, overflow and maintenance failure have observable causes',()=>{
  const e=new DomainEngine();
  for(let i=0;i<LIMITS.domains;i++){
    const req=cast(String(i),'team'+i,[10*Math.floor(i/16),0,0]);
    assert.ok(e.create(def,req).ok);
    if(i===15)assert.equal(e.create(def,cast('more','different')).reason,'overlap-limit');
  }
  assert.equal(e.create(def,cast('b')).reason,'domain-limit');
  assert.throws(()=>e.sampleEntities(Array(193)),/entity-limit/);
  e.step();
  for(let i=0;i<LIMITS.pending;i++)assert.ok(e.queue(first(e).id,{actorId:'b',type:'damage',amount:.1}).ok);
  assert.equal(e.cancel('missing').reason,'inactive');
  assert.equal(e.queue(first(e).id,{}).reason,'command-limit');
  run(e,12);
  assert.deepEqual(e.instances,[]);
  const small=new DomainEngine();
  small.create({...def,budget:1},cast('a'));
  run(small,2);
  assert.equal(first(small).terminationReason,'resources');
});

test('one stable lineage stops at the configured depth, including immediate activation',()=>{
  const e=new DomainEngine();
  let parentId=null;
  for(let i=0;i<=LIMITS.depth;i++){
    const created=e.create({...def,formation:0},{...cast(String(i)),parentId});
    assert.ok(created.ok);
    parentId=created.id;
  }
  assert.equal(e.create(def,{...cast('x'),parentId}).reason,'invalid-parent');
  assert.ok(e.instances.every(d=>d.budget===9 && d.rootId===first(e).id));
});

test('batch admission and replay remain deterministic across stalled and irregular render cadences',()=>{
  const entries=DOMAINS.slice(0,6).map((definition,i)=>({definition,request:cast('c'+i,'actor'+i)}));
  const play=(entries,frames)=>{
    const e=new DomainEngine();
    const receipts=e.createBatch(entries);
    const end=Math.max(...e.instances.map(d=>d.expirationTick))+1;
    assert.ok(receipts.every(r=>r.ok));
    let elapsed=0,index=0;
    while(e.tick<end){
      elapsed+=frames[index++%frames.length];
      const target=Math.min(end,Math.floor(elapsed*60/1000));
      while(e.tick<target){
        e.step({actor2:[Math.sin(e.tick*.01),0,0]});
        if(e.tick===64)assert.ok(e.queue(first(e).id,{type:'suppress',actorId:'z',ticks:8},70).ok);
      }
      // Rendering and inspection can be late, frequent, or absent.
      e.facts(zero,{id:'actor0',teamId:'actor0',element:'fire'});
      e.facts(zero,{id:'helper',teamId:'actor0',element:'fire'});
    }
    assert.equal(e.instances.length,0);
    return e.hash();
  };
  const hash=play(entries,[1000/60]);
  for(const frames of [[1000/30],[1000/144],[11,47,2,8],[5,5,1000]])
    assert.equal(play([...entries].reverse(),frames),hash);
});

test('a cancelled cast clears queued actions before ID reuse, including during formation',()=>{
  const e=new DomainEngine(),{id}=e.create(def,cast('a'));
  e.queue(id,{type:'damage',amount:90,actorId:'rival'},30);
  e.cancel(id);
  assert.equal(e.snapshot().data.pending.length,0);
  assert.ok(e.history.some(x=>x.type==='refused' && x.reason==='terminated'));
  run(e,LIMITS.collapse);
  assert.equal(e.instances.length,0);
});

test('membership caching preserves allegiance and elemental filtering',()=>{
  const e=new DomainEngine();
  e.create(def,cast('a'));
  e.step();
  const sample=(id,teamId,element)=>e.facts(zero,{id,teamId,element});
  const own=sample('ally','ally','fire'),helper=sample('other','ally','fire');
  assert.equal(own.values.elementalAmplification,1.36);
  assert.equal(helper.values.elementalAmplification,1.36);
  assert.equal(sample('ally','ally','storm').values.elementalAmplification,undefined);
  assert.ok(sample('foe','B','fire').values.movementSpeed<1);
  assert.equal(sample('foe',null,'fire').values.movementSpeed,undefined);
  assert.equal(sample('a','B','earth'),sample('b','C','wind'));
});

test('every signature round-trips moving poses and escrow through natural expiry',()=>{
  for (const definition of DOMAINS) {
    const e=new DomainEngine();
    assert.ok(e.create(definition,cast('one')).ok);
    const end=definition.duration+definition.formation;
    for(let t=0;t<=end;t++){
      if(t%25===0 || t===end){
        const restored=new DomainEngine().restore(JSON.parse(JSON.stringify(e.snapshot())));
        assert.equal(restored.hash(),e.hash(),definition.id+' at tick '+t);
      }
      e.step({ally:[Math.sin(t/60),0,0]});
    }
    assert.deepEqual(e.instances,[]);
  }
});
