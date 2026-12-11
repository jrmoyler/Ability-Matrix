import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { TerritoryHost } from '../packs/sandbox/src/sovereignty/host.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { attemptFold } from '../packs/sandbox/src/sovereignty/fold.js';

function setup(x=0) {
  const manager=new CombatStateManager();
  new MechanicSystems(manager);
  const position=new Vector3(x-3.6,0,.25);
  const actor=manager.upsertEntity({id:'caster',teamId:'red',position:position.toArray()});
  const host=new TerritoryHost(manager);
  const app={combat:{enabled:true,manager},character:{root:{visible:true},position},
    abilities:{active:[]},locomotion:{dashing:false},_summonOut:()=>false};
  const def=DOMAINS.find(d=>d.element==='cosmic');
  const {id}=host.engine.create(def,{ownerId:'caster',teamId:'red',origin:[x,0,0],castId:'cast'});
  assert.equal(attemptFold(app,host).ok,false);
  for(let i=0;i<def.formation;i++)host.engine.step();
  return {host,position,manager,actor,id,fold:()=>attemptFold(app,host)};
}
test('Twin Horizons permits one allied component crossing and preserves offset and cooldown',()=>{
  const {fold,position,host,actor}=setup();
  assert.equal(fold().ok,true);
  assert.deepEqual(position.toArray(),[3.6,0,.25]);
  assert.deepEqual(actor.position,position.toArray());
  assert.equal(fold().reason,'fold cooldown');
  for(let i=0;i<120;i++)host.engine.step();
  assert.equal(fold().ok,true);
  assert.deepEqual(position.toArray(),[-3.6,0,.25]);
});
test('fold refuses protected movement, path collision, bounds and lost ownership without committing',()=>{
  const {fold,position,host,id,manager,actor}=setup();
  assert.equal(setup(47).fold().reason,'invalid fold path');
  actor.statuses.push({tag:'frozen'});
  assert.equal(fold().reason,'movement locked');
  actor.statuses.length=0;
  manager.mechanics.counter.ridges.set('wall',{shape:{kind:'disc',x:0,z:0,r:.6}});
  assert.equal(fold().reason,'terrain blocks fold');
  manager.mechanics.counter.ridges.clear();
  manager.upsertEntity({id:'dummy',position:[0,0,0]});
  assert.equal(fold().reason,'occupied path');
  manager.setAlive('dummy',false);
  assert(host.engine.action(id,{type:'transfer',actorId:'caster',ownerId:'rival',teamId:'blue'}).ok);
  assert.equal(fold().reason,'no allied active fold');
  assert.deepEqual(position.toArray(),[-3.6,0,.25]);
});
