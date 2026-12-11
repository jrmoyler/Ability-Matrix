import test from 'node:test';
import assert from 'node:assert/strict';
import fixtures from './fixtures/sovereignty-downstream.json' with {type:'json'};
import {DOMAINS} from '../packs/sandbox/src/sovereignty/catalog.js';
import {DomainEngine} from '../packs/sandbox/src/sovereignty/engine.js';
import {projectDomain,checkDownstream,observeDefenses} from '../packs/sandbox/src/sovereignty/contracts.js';

test('Sovereignty: published source field probes and five nondeployable host projections',()=>{
  for(const [key,{data,blob}] of Object.entries(fixtures)){
    assert.match(blob,/^[a-f0-9]{40}$/);
    assert(checkDownstream(key,data),key);
    assert(!checkDownstream(key,{}));
    for(const d of DOMAINS){
      const projected=projectDomain(d,key);
      assert.equal(projected.schema,'sovereignty/'+key+'@1');
      assert.equal(projected.deployable,false);
      assert(Object.isFrozen(projected.payload));
      assert.equal(projected.payload.rules.length+projected.unsupported.length,d.rules.length);
      assert.deepEqual(JSON.parse(JSON.stringify(projected)),projected);
      assert.throws(()=>projectDomain(d,key,{revision:2}));
    }
  }
});
test('Sovereignty: SoloForge projection bounds field-card effects independently from seconds and damage',()=>{
  const board={column:0,row:0,controller:'red',turns:2,radius:2};
  assert(checkDownstream('soloforge',{columns:5,rows:5}));
  for(const d of DOMAINS){
    const {payload}=projectDomain(d,'soloforge',{board});
    assert.equal(payload.cells.length,6);
    assert.equal(payload.turns,2);
    for(const modifier of payload.modifiers){
      assert(Math.abs(modifier.movementCells??0)<=1);
      assert((modifier.mitigationBasisPoints??0)<=2000);
    }
    assert.throws(()=>projectDomain(d,'soloforge',{board:{...board,turns:0}}));
    assert.throws(()=>projectDomain(d,'soloforge',{board:{...board,column:5}}));
  }
});
test('Sovereignty: Aegis receives frozen opportunities, capture locks and defense history',()=>{
  const e=new DomainEngine(),def=DOMAINS.find(d=>d.element==='fire');
  const {id}=e.create(def,{ownerId:'one',teamId:'red',origin:[0,0,0],castId:'defense'});
  const forming=observeDefenses(e,id);
  assert.equal(forming.interruptBeforeTick,def.formation);
  for(let i=0;i<def.formation;i++)e.step();
  assert(observeDefenses(e,id).eligible.challenge);
  e.action(id,{type:'capture',actorId:'two',teamId:'blue',amount:25,position:[0,0,1]});
  assert(!observeDefenses(e,id).eligible.challenge);
  e.action(id,{type:'damageAnchor',actorId:'two',amount:1000});
  const hash=e.hash();
  const collapsed=observeDefenses(e,id);
  assert.equal(collapsed.opportunities.length,0);
  assert(collapsed.responses.some(r=>r.type==='anchor-destroyed'));
  assert(Object.isFrozen(collapsed.anchor));
  assert.equal(e.hash(),hash);
  assert.throws(()=>observeDefenses(e,'invalid'));
});
