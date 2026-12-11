import test from 'node:test';
import assert from 'node:assert/strict';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { reliefGeometry } from '../packs/sandbox/src/sovereignty/relief.js';

test('Canonical reliefs retain streamlines or sails at both quality levels within per-signature triangle budgets',()=>{
  for(const high of [false,true]) for(const d of DOMAINS){
    const g=reliefGeometry(d.boundary,d.element,d.anchor,high,d);
    const {position:p,aRelief:a}=g.attributes;
    assert.ok(g.index.count/3<=(high?22000:6000),d.element);
    assert.ok(g.index.array.every(i=>i<p.count));
    assert.ok(p.array.every(Number.isFinite)&&a.array.every(Number.isFinite));
    let top=-Infinity;
    for(let i=0;i<a.count;i++){
      if(a.getX(i)===6||a.getX(i)===7) top=Math.max(top,p.getY(i));
    }
    assert.ok(Number.isFinite(top),d.element);
    if(['sound','gravity','arcane'].includes(d.element)){
      // The topmost centreline reaches the authored radius. Account for
      // the tube's physical thickness in the vertex bound.
      assert.ok(Math.abs(top-d.boundary.r)<.05,d.element);
    }
    if(d.element==='motion') assert.ok(top<.6);
    g.dispose();
  }
});

test('Gravity ribbons bend along the authored horizontal projection independently of station orientation',()=>{
  const d=DOMAINS.find(def=>def.element==='gravity');
  for(const [x,z] of [[3,0],[-3,0],[0,3],[0,-3]]){
    const def={...d,rules:[{channel:'gravityVector',value:[x,-4,z]}]};
    const g=reliefGeometry(d.boundary,d.element,d.anchor,true,def);
    const {position:p,aRelief:a}=g.attributes;
    const crest=[],landing=[];
    for(let i=0;i<a.count;i++){
      if(a.getX(i)!==6||Math.abs(a.getW(i))>1e-6) continue;
      if(a.getY(i)===0) crest.push(p.getY(i));
      if(a.getY(i)===1) landing.push([p.getX(i),p.getZ(i)]);
    }
    assert.equal(crest.length,3);
    assert.equal(landing.length,3);
    assert.ok(crest.every(y=>Math.abs(y-d.boundary.r)<.05));
    assert.ok(landing.every(([px,pz])=>px*x+pz*z>(d.boundary.r-.05)*3));
    g.dispose();
  }
});
