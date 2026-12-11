import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene,OrthographicCamera} from 'three';
import {DOMAINS} from '../packs/sandbox/src/sovereignty/catalog.js';
import {DomainEngine} from '../packs/sandbox/src/sovereignty/engine.js';
import {DomainPresentation} from '../packs/sandbox/src/sovereignty/presentation.js';
import {observeEdges} from '../packs/sandbox/src/sovereignty/signals.js';

const subject={id:'a',teamId:'a'};
function setup(x){
  const engine=new DomainEngine();
  for(const [id,pos] of [['a',0],['b',x]]){
    const def={...DOMAINS[0],boundary:{kind:'cylinder',r:4,height:4},conflict:'contest',
      rules:[{channel:'movementSpeed',value:id==='a'?1.2:.8,target:'all'}]};
    const r=engine.create(def,{ownerId:id,teamId:id,castId:id,origin:[pos,0,0]});
    assert.ok(r.ok,r.reason);
  }
  for(let i=0;i<25;i++)engine.step();
  return engine;
}
test('Edge stitches use observer-specific committed contests only on the intersecting arc',()=>{
  const engine=setup(4),hash=engine.hash();
  const samples=observeEdges(engine,subject,engine.instances);
  assert.equal(samples.size,2);
  for(const points of samples.values()){
    assert.ok(points.length>0 && points.length<16);
    for(const {point,role} of points){
      assert.equal(role,3);
      assert.equal(engine.facts(point,subject).domainIds.length,2);
    }
  }
  assert.equal(engine.hash(),hash);
  const far=setup(12);
  for(const points of observeEdges(far,subject,far.instances).values())assert.equal(points.length,0);
});
test('Coincident crests separate even under reduced motion and dispose with their geometry',()=>{
  const engine=setup(0),scene=new Scene(),view=new DomainPresentation(scene,{high:false});
  const render=()=>view.update(engine.instances,engine.tick,engine.history,true,null,subject,
    observeEdges(engine,subject,engine.instances));
  render();
  const camera=new OrthographicCamera(-8,8,6,-6,.1,40);
  camera.position.z=10;
  camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  const nodes=scene.children.map(mesh=>mesh.children[0]);
  nodes[0].onBeforeRender({getCurrentViewport:v=>v.set(0,0,416,256)},scene,camera);
  const [a,b]=nodes.map(n=>n.material.uniforms);
  assert.equal(a.side.value,-b.side.value);
  assert.notEqual(a.side.value,0);
  assert.ok(Math.abs(a.shift.value.x-b.shift.value.x)*208>=30);
  let freed=0;
  for(const n of nodes){
    n.geometry.addEventListener('dispose',()=>freed++);
    n.material.addEventListener('dispose',()=>freed++);
  }
  render();
  assert.equal(freed,0);
  view.dispose();
  view.dispose();
  assert.equal(freed,4);
});
