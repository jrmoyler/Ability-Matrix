import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, validateBoundary, contains, classify, outline, crosses, advanceBoundary, DomainIndex }
  from '../packs/sandbox/src/sovereignty/spatial.js';

const unit = (kind,options={},origin=[0,0,0],id='x') => ({
  boundary: {kind, r:2, ...options}, origin, id
});
const polygon={points:[[-3,-3],[3,-3],[3,3],[0,0],[-3,3]]};
const composite={parts:[-1,1].map(i=>({kind:'sphere',r:.7,offset:[i*3,0,0]}))};
const options={polygon,composite,terrain:{slope:[1,0]},ring:{inner:1.999}};
for (const kind of KINDS) {
  test('Sovereignty '+kind+' continuous contact respects geometry and yaw',()=>{
    const d=unit(kind,options[kind]);
    validateBoundary(d.boundary);
    for (const loop of outline(d.boundary)) {
      assert.ok(loop.length>=3);
      for (const p of loop) assert.equal(classify(d,p),'surface',kind+' '+p);
    }
    assert.equal(contains(d,[0,0,0]), !['ring','composite'].includes(kind));
    assert.ok(!contains(d,[0,8,0]));
    const z=['cone','corridor'].includes(kind) ? 1 : 0;
    assert.ok(crosses(d,[-5000,0,z],[5000,0,z]));
    assert.ok(!crosses(d,[-5000,8,z],[5000,8,z]));
    d.boundary.yaw=Math.PI/2;
    assert.ok(crosses(d,[z,0,5000],[z,0,-5000]));
    assert.ok(!contains(d,[Infinity,0,0]));
  });
}

test('Sovereignty spatial exclusions, tangency, ramps, holes, directional orientation',()=>{
  const ring=unit('ring',{thickness:.1});
  assert.equal(classify(ring,[1.05,0,0]),'transition');
  assert.equal(classify(ring,[.95,0,0]),'transition');
  assert.ok(!contains(ring,[.95,0,0]));
  assert.ok(!crosses(ring,[0,-5,0],[0,5,0]));
  assert.ok(crosses(ring,[1.5,-5,0],[1.5,5,0]));
  assert.ok(!crosses(unit('polygon',polygon),[-1,0,2],[1,0,2]));
  assert.ok(!crosses(unit('composite',composite),[0,0,-5],[0,0,5]));
  assert.ok(crosses(unit('sphere'),[-10,2,0],[10,2,0]));
  assert.ok(!contains(unit('hemisphere'),[0,-.01,0]));
  assert.ok(!contains(unit('cone'),[1,0,-1]));
  assert.ok(contains(unit('cone',{yaw:Math.PI/2}),[1,0,0]));
  assert.ok(!contains(unit('capsule'),[1.8,0,3.9]));
  const ramp=unit('terrain',{height:.1,slope:[1,-1]});
  assert.ok(contains(ramp,[1,2,-1]));
  assert.ok(!contains(ramp,[1,0,-1]));
  assert.ok(crosses(ramp,[-5,1,-1],[5,1,-1]));
});

test('Sovereignty boundaries reject unbounded, degenerate or executable inputs',()=>{
  for (const b of [
    {kind:'box',r:NaN},{kind:'cube',r:2},{kind:'cylinder',r:1,custom:()=>true},
    {kind:'sphere',r:1,motion:'teleport'}, {kind:'polygon',r:2,points:[[0,0],[2,2],[2,0],[0,2]]},
    {kind:'polygon',r:2,points:[[0,0],[1,0],[1,0]]}, {kind:'ring',r:1,inner:1},
    {kind:'composite',r:2,parts:[{kind:'composite',r:1,...composite}]},
    {kind:'composite',r:2,parts:Array(8).fill({kind:'sphere',r:1})},
    {kind:'corridor',r:20,length:60}
  ]) assert.throws(()=>validateBoundary(b),/boundary/);
});

test('Sovereignty absolute motion, multi-anchor centroid and moving sweeps',()=>{
  const growing=unit('ring',{inner:1.9,motion:'expand',rate:2});
  const first=advanceBoundary(growing,60);
  assert.equal(first.boundary.r,4);
  assert.equal(growing.boundary.r,2);
  const growingNow={...first,previousBoundary:growing.boundary};
  assert.ok(crosses(growingNow,[3,0,0],[3,0,0]));
  const shrinking=advanceBoundary(unit('cylinder',{motion:'contract',rate:5}),1200);
  assert.ok(shrinking.boundary.r>=.1);
  const following=unit('cylinder',{motion:'follow',followIds:['a','b']});
  const move=advanceBoundary(following,1,{a:[-1,2,0],b:[3,2,0]});
  assert.deepEqual(move.origin,[1,2,0]);
  const arc=unit('corridor',{motion:'rotate',width:.1,length:8,rate:Math.PI/2});
  const rotated={...advanceBoundary(arc,60),previousBoundary:arc.boundary};
  assert.ok(crosses(rotated,[4,0,4],[4,0,4]));
  assert.ok(!crosses(rotated,[-4,0,-4],[-4,0,-4]));
});

test('Sovereignty reuses ordered broad phase, excludes unrelated actors and covers fast sweeps',()=>{
  const index=new DomainIndex();
  const near=unit('cylinder',{},[0,0,0],'a');
  const touch=unit('cylinder',{},[4,0,0],'b');
  const far=unit('cylinder',{},[90,0,0],'c');
  const moved={...unit('cylinder',{},[20,0,0],'d'),previousOrigin:[-20,0,0]};
  index.rebuild([far,moved,touch,near]);
  assert.deepEqual(index.overlaps(near),[touch]);
  assert.deepEqual(index.query([0,0,0]),[near,touch,moved]);
  assert.ok(crosses(moved,[0,0,0],[0,0,0]));
  assert.ok(index.query([100,0,0],[-100,0,0]).includes(near));
  assert.deepEqual(index.query([1e300,0,0]),[]);
  index.rebuild([]);
  assert.deepEqual(index.query([0,0,0]),[]);
});

test('Sovereignty randomized swept contacts cover witnessed interior samples',()=>{
  let seed=613;
  function rand() { seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }
  const p=()=>[rand()*10-5,rand()*6-3,rand()*10-5];
  for (const kind of KINDS) for (let i=0;i<100;i++) {
    const d=unit(kind,{...options[kind],yaw:rand()*6});
    const a=p(), b=p();
    for (let j=0;j<=20;j++) if (contains(d,a.map((x,k)=>x+(b[k]-x)*j/20))) {
      assert.ok(crosses(d,a,b),JSON.stringify({d,a,b}));
      break;
    }
  }
});

test('Sovereignty motion ceilings keep all dimensions serializable under the authored schema',()=>{
  for (const motion of ['expand','contract']) {
    for (const b of [
      {kind:'ring',r:12,inner:11.99989,height:60},
      {kind:'composite',r:4,parts:[{kind:'sphere',r:.11,offset:[-3,19,2]}]},
      {kind:'polygon',r:2, ...polygon}
    ]) {
      const {boundary}=advanceBoundary({origin:[0,0,0],boundary:{...b,motion,rate:20}},3600);
      validateBoundary(boundary);
    }
  }
});
