import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { WEAVE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveVariants.js';
const make = () => {
 const m=new CombatStateManager(); m.upsertEntity({id:'caster',teamId:'player',position:[0,0,0],health:10});
 m.upsertEntity({id:'enemy',teamId:'enemy',position:[5,0,0],health:10});
 m.upsertEntity({id:'other',teamId:'enemy',position:[5,0,2],health:10});
 const s=new MechanicSystems(m), scene=new Scene(), v=new MechanicPresentation(scene,s);
 return {m,s,v,scene};
};
const meshes = (g) => {const out=[];g.traverse(n=>{if(n.isMesh)out.push(n);});return out;};
test('weave links have distinct finite bounded layouts with a fixed mesh budget', () => {
 const {v}=make(), signatures=[];
 for(const p of WEAVE_VARIANTS){
  const g=v.build('link',{uid:p.uid,shape:{kind:'capsule',ax:2,az:4,bx:12,bz:4,r:p.width}}), ms=meshes(g);
  assert.ok(ms.length <= 20 && ms.length >= 10,p.name);
  for(const mesh of ms){assert.ok(mesh.position.toArray().every(Number.isFinite));assert.ok(mesh.scale.toArray().every(Number.isFinite));if(mesh.parent===g)assert.ok(Math.abs(mesh.position.z-4)<=p.width,p.name);}
  signatures.push(JSON.stringify(ms.map(n=>[n.geometry.type,n.position.toArray(),n.scale.toArray()])));
 }
 assert.equal(new Set(signatures).size,WEAVE_VARIANTS.length);v.dispose();
});
test('link markers and anchor details animate on combat ticks, remain fixed with reduced motion, and clear', () => {
 const run=(reduced)=>{
  const {m,s,v,scene}=make();v.reducedMotion=reduced;
  const p=WEAVE_VARIANTS.find(x=>x.behavior==='draft');
  s.weave.activate({id:'a',uid:p.uid,family:'weave',ownerId:'caster',position:[2,0,4],direction:[0,0,1]});
  s.weave.activate({id:'b',uid:p.uid,family:'weave',ownerId:'caster',position:[12,0,4],direction:[0,0,1]});
  m.advance();v.update();
  const link=v.items.get('a:b'),anchor=v.items.get('a');
  let marker,spinner;link.g.traverse(n=>{if(n.userData.weaveSlide&&!marker)marker=n;});anchor.g.traverse(n=>{if(n.userData.weaveSpin&&!spinner)spinner=n;});
  assert.ok(marker&&spinner);assert.deepEqual(link.g.scale.toArray(),[1,1,1]);
  const before=marker.position.toArray(), rotation=spinner.rotation.z;
  m.tick+=15;v.update();
  if(reduced){assert.deepEqual(marker.position.toArray(),before);assert.equal(spinner.rotation.z,rotation);}
  else {assert.notDeepEqual(marker.position.toArray(),before);assert.notEqual(spinner.rotation.z,rotation);}
  s.cancel('caster');v.update();assert.equal(v.items.has('a:b'),false);v.dispose();assert.equal(scene.children.length,0);
 };
 run(false);run(true);
});
test('chain and flood cues carry resolved spatial data; break, expiry and active cues stay bounded and dispose', () => {
 const {m,s,v,scene}=make(),p=WEAVE_VARIANTS.find(x=>x.behavior==='chain');
 for(const [id,pos] of [['a',[1,0,0]],['b',[9,0,0]]])s.weave.activate({id,uid:p.uid,family:'weave',ownerId:'caster',position:pos,direction:[0,0,1]});
 m.advance();const chain=m.cues.find(c=>c.weaveEffect==='chain');assert.deepEqual(chain.arcTargets,[[5,0,2]]);
 const chainGeometry=v.build('weave-burst',chain);assert.ok(meshes(chainGeometry).length>=6);
 const shatter=v.build('weave-burst',{uid:WEAVE_VARIANTS.find(x=>x.behavior==='shatter').uid,position:[0,0,0],weaveEffect:'shatter',radius:3});
 assert.ok(meshes(shatter).some(n=>n.geometry.type==='TorusGeometry' && n.scale.x===3), 'shatter ring matches its gameplay radius');
 for(let i=0;i<40;i++)v.cue({kind:'mechanic',phase:'anchor-break',id:`test:${i}`,uid:p.uid,ownerId:'caster',position:[0,0,0],tick:i});
 assert.ok(v.effects.length<=32); assert.ok(scene.children.length<=32);
 const a=m.anchors.get('a');a.expiresTick=m.tick;m.advance();assert.ok(m.cues.some(c=>c.phase==='anchor-expire'&&c.id==='a'));
 v.dispose();assert.equal(scene.children.length,0);
 const next=make(),w=WEAVE_VARIANTS.find(x=>x.behavior==='flood');
 next.m.setPosition('enemy',5,0,2);next.m.setPosition('other',0,0,15);
 for(const [id,pos] of [['x',[1,0,0]],['y',[9,0,0]],['z',[5,0,8]]])next.s.weave.activate({id,uid:w.uid,family:'weave',ownerId:'caster',position:pos,direction:[0,0,1]});
 next.m.advance();const flood=next.m.cues.find(c=>c.weaveEffect==='flood');assert.deepEqual(flood.triangle,[[1,0,0],[9,0,0],[5,0,8]]);assert.ok(meshes(next.v.build('weave-burst',flood)).length>=10);next.v.dispose();
});

test('explicit arena clear removes both live and already departing weave geometry', () => {
  const { m, s, v, scene } = make();
  const preset = WEAVE_VARIANTS[0];
  const anchor = { family: 'weave', uid: preset.uid, ownerId: 'caster', direction: [0, 0, 1] };
  s.weave.activate({ ...anchor, id: 'one', position: [1, 0, 0] });
  s.weave.activate({ ...anchor, id: 'two', position: [5, 0, 0] });
  m.advance();
  v.update();
  m.anchors.delete('one');
  m.advance();
  v.update();
  assert.ok(scene.children.length > v.items.size, 'normal expiry retains a departing mesh');
  s.reset();
  v.clear();
  assert.equal(scene.children.length, 0, 'the next cast starts with an empty scene');
  v.dispose();
});

test('every weave carries a distinct, bounded, pooled silhouette at the gameplay scale', () => {
  const {v} = make();
  const cases = [['infernal-circuit', 'fire'], ['cryostasis-mesh','frost'], ['neural-thunder-grid','storm'],
    ['hydrostatic-labyrinth','water'], ['tectonic-triangulation','earth'], ['prismatic-cathedral','crystal'], ['jetstream-loom','wind']];
  const silhouettes = new Set();
  for (const [slug, style] of cases) {
    const uid = 'mechanics/weave/' + slug;
    const key = 'weaveMetalwork:' + style;
    const first = v.build('anchor', {uid});
    const geometry = meshes(first).find((mesh) => mesh.geometry.name === key)?.geometry;
    assert.ok(geometry && geometry.getAttribute('position').array.every(Number.isFinite), slug);
    assert.ok(geometry.boundingSphere.radius < 2, slug);
    assert.ok(meshes(v.build('anchor', {uid})).some((mesh) => mesh.geometry === geometry), slug);
    silhouettes.add(JSON.stringify(geometry.getAttribute('position').array.slice(0, 90)));
  }
  assert.equal(silhouettes.size, cases.length);
  v.dispose();
});

test('fire and frost direct contacts mark actual target positions exactly once per pulse', () => {
  for (const [uid, effect] of [['mechanics/weave/infernal-circuit','kindle'],['mechanics/weave/cryostasis-mesh','rime']]) {
    const {m,s,v} = make();
    for (const [id, x] of [['a',2],['b',9]])
      s.weave.activate({id, uid, family:'weave', ownerId:'caster', position:[x,0,0]});
    m.advance(); m.advance();
    const impacts = m.cues.filter((c) => c.weaveEffect === effect);
    assert.equal(impacts.length, 1);
    assert.deepEqual(impacts[0].position, m.entities.get('enemy').position);
    assert.equal(meshes(v.build('weave-burst', impacts[0])).length, 3);
    v.dispose();
  }
});

test('a perfectly countered weave crossing leaves no contact mark on the defender', () => {
  const {m,s,v} = make();
  const uid = 'mechanics/weave/infernal-circuit';
  for (const [id, x] of [['a',2],['b',9]])
    s.weave.activate({id, uid, ownerId:'caster', family:'weave', position:[x,0,0]});
  s.counter.activate({ id:'guard', ownerId:'enemy', family:'counter', position:[5,0,0], direction:[-1,0,0] });
  m.advance();
  assert.ok(m.cues.some((c) => c.phase === 'reversal'));
  assert.equal(m.cues.some((c) => c.weaveEffect === 'kindle'), false);
  v.dispose();
});
