import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Scene } from 'three';
import { DomainPresentation } from '../packs/sandbox/src/sovereignty/presentation.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { reliefGeometry } from '../packs/sandbox/src/sovereignty/relief.js';
import { advanceBoundary } from '../packs/sandbox/src/sovereignty/spatial.js';

function resident(definition, id = 'one') {
  return {
    id, definition, origin:[0,0,0], ownerId:'blue',teamId:'allies',
    state:'ACTIVE', integrity:definition.integrity, createdTick:0,
    anchor:definition.anchor ? {position:[1,0,-1],integrity:definition.integrity} : null,
    boundary:definition.boundary
  };
}

test('Sovereignty reliefs have distinct finite topology independent of pigment and footprint',()=>{
  for(const high of [true,false]){
    const forms=new Set();
    for(const def of DOMAINS){
      const g=reliefGeometry({kind:'box',r:2},def.element,false,high);
      const {position,aRelief}=g.attributes;
      assert.ok(position.array.every(Number.isFinite));
      assert.ok(aRelief.array.every(Number.isFinite));
      assert.equal(position.count,aRelief.count);
      assert.ok(g.index.array.every(i=>i<position.count));
      assert.equal(g.index.count%3,0);
      assert.ok(g.index.count>0);
      forms.add(createHash('sha256').update(position.array).digest('hex'));
      g.dispose();
    }
    assert.equal(forms.size,23);
  }
});

test('Footprints retain ring holes and disjoint islands, including reduced quality',()=>{
  for(const high of [true,false]){
    const g=reliefGeometry({kind:'composite',r:6,parts:[
      {kind:'ring',r:2,inner:1,offset:[-3,0,0]},
      {kind:'box',r:1,offset:[2,0,0]}
    ]},'void',true,high);
    const {position:p,aRelief}=g.attributes;
    let area=0;
    for(let i=0;i<g.index.count;i+=3){
      const [a,b,c]=g.index.array.subarray(i,i+3);
      if(aRelief.getX(a)!==0) continue;
      area+=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-
        (p.getX(c)-p.getX(a))*(p.getZ(b)-p.getZ(a)))/2;
    }
    assert.ok(Math.abs(area-(3*Math.PI+4))<.07);
    g.dispose();
  }
});

test('All domain meshes reuse buffers across motion, freeze animation and release exactly once',()=>{
  const scene=new Scene();
  const view=new DomainPresentation(scene);
  for(const def of DOMAINS){
    const d=resident(def);
    view.update([d],32);
    assert.equal(scene.children.length,1);
    const mesh=scene.children[0];
    const {geometry,material}=mesh;
    let disposed=0;
    geometry.addEventListener('dispose',()=>disposed++);
    material.addEventListener('dispose',()=>disposed++);
    const moved=advanceBoundary(d,65,{blue:[1,0,3]});
    view.update([{...d,...moved}],65,[],true);
    assert.equal(mesh.geometry,geometry);
    assert.equal(mesh.material,material);
    assert.deepEqual(mesh.position.toArray(),[moved.origin[0],moved.origin[1]+.026,moved.origin[2]]);
    assert.equal(mesh.scale.x,moved.boundary.r/def.boundary.r);
    assert.equal(mesh.rotation.y,moved.boundary.yaw??0);
    assert.equal(material.uniforms.uTime.value,0);
    assert.equal(material.uniforms.uStill.value,1);
    assert.equal(disposed,0);
    view.update([],66);
    assert.equal(disposed,2);
    assert.equal(scene.children.length,0);
  }
  view.dispose();
});

test('Conflict signals come from committed observations and control, not proximity',()=>{
  const scene=new Scene();
  const view=new DomainPresentation(scene);
  const d=resident(DOMAINS[0]),other=resident(DOMAINS[1],'two');
  view.update([d,other],60);
  const u=scene.children[0].material.uniforms;
  assert.equal(u.uContest.value,0);
  assert.equal(u.uLink.value,0);
  assert.equal(u.uMute.value,0);
  view.update([{...d,state:'CONTESTED'},other],61,[],true,{
    active:[d,other].map(a=>({domainId:a.id,teamId:a.teamId,channel:'movementSpeed',reinforced:true})),
    suppressed:[{domainId:d.id,channel:'reactionThreshold'}]
  });
  assert.equal(u.uContest.value,1);
  assert.equal(u.uLink.value,1);
  assert.ok(u.uMute.value>0 && u.uMute.value<1);
  view.update([{...d,state:'SUPPRESSED',ownerId:'red'}],63,[{type:'ownership',id:d.id,tick:62}]);
  assert.equal(u.uMute.value,1);
  assert.equal(u.uLink.value,0);
  assert.ok(u.uMark.value>0);
  view.update([{...d,state:'COLLAPSING',collapseTick:66,anchor:{...d.anchor,integrity:0}}],72);
  assert.equal(u.uFall.value,.5);
  assert.equal(u.uCharge.value,0);
  view.dispose();
  view.dispose();
  assert.equal(scene.children.length,0);
});
