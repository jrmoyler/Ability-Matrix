import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MutationEngine } from '../packs/sandbox/src/metamorphosis/engine.js';
import { syntheticGenome } from '../packs/sandbox/src/metamorphosis/genome.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { DomainEngine } from '../packs/sandbox/src/sovereignty/engine.js';

function launch(fields,{range,wall,targets=[],curve='straight',authority='all'}={}) {
  const genome=syntheticGenome({speed:60,radius:.2});
  const e=new MutationEngine({genomeOf:()=>genome,authority,ports:{combat:{targets:()=>targets}}});
  const territory=new DomainEngine();
  for(const {channel,value,origin=[0,0,0],boundary={kind:'cylinder',r:1}} of fields) {
    const result=territory.create({...DOMAINS[0],id:'test/'+channel+origin[2],formation:0,
      boundary,rules:[{channel,value,target:'all'}]},{
      ownerId:'caster',teamId:'player',castId:channel+origin[2],origin
    });
    assert.ok(result.ok,result.reason);
  }
  const probes=[];
  e.territory={at(position,id,teamId,element,previous) {
    probes.push(position);
    return territory.facts(position,{id,teamId,element},previous).values;
  }};
  const shot=e.instances.get(e.spawn({uid:genome.uid,castId:'shot',range}));
  shot.phenotype.kinetic.curve=curve;
  if(wall) {
    const barrier=e.instances.get(e.spawn({uid:genome.uid,castId:'wall',teamId:'red',ownerId:'other',position:[0,0,wall]}));
    barrier.phenotype.delivery='construct';
    barrier.phenotype.kinetic.speed=0;
    barrier.phenotype.effect.blocks=true;
  }
  const energy=shot.phenotype.energetic.energy, hash=territory.hash();
  e.step();
  assert.equal(shot.phenotype.temporal.ageTicks,1);
  assert.equal(shot.phenotype.kinetic.speed,60);
  assert.equal(shot.phenotype.energetic.energy,energy);
  assert.equal(territory.hash(),hash);
  return {shot,e,probes};
}
const boost={channel:'projectileVelocity',value:1.8};
const narrow=(x,z)=>({origin:[x,0,z],boundary:{kind:'box',r:1,width:.03,length:.02}});

test('a boosted authoritative projectile catches and obeys a second narrow territory exactly once',()=>{
  const redirect={channel:'projectileSteering',value:1,...narrow(-.09,2.7)};
  redirect.boundary.width=.24;
  const {shot,e,probes}=launch([boost,redirect]);
  assert.deepEqual(probes,[[0,0,2],[0,0,3.6],[-.119,0,3.596]]);
  assert.deepEqual(shot.position,probes.at(-1));
  assert.deepEqual(shot.phenotype.kinetic.dir,[-.033,.999]);
  assert.equal(e.stateHash(),launch([redirect,boost]).e.stateHash());
});

test('steering catches an off-axis slow strip, helix probes include sway',()=>{
  const slow={channel:'projectileVelocity',value:.7,...narrow(-.1,1)};
  const {shot,probes}=launch([{channel:'projectileSteering',value:3},slow]);
  assert.deepEqual(shot.position,[-.14,0,1.393]);
  assert.equal(probes.length,3);
  const helical=launch([{...slow,...narrow(-.057,1)}],{curve:'helix'});
  assert.equal(helical.shot.position[2],1.4);
});

test('an oscillating boost and slow pair commits only a checked prefix and reports the sweep limit',()=>{
  const {shot,e,probes}=launch([boost,{channel:'projectileVelocity',value:.4,...narrow(0,3)}]);
  assert.equal(probes.length,4);
  assert.equal(e.stats.refusals['territory-sweep-limit'],1);
  assert.ok(shot.position[2]<=2);
  assert.ok(probes.some(p=>p[2]===shot.position[2]));
});

test('motion cannot extend aimed range, exceed the local speed ceiling or accelerate vendored shadows',()=>{
  const fields=[boost,{channel:'localTime',value:1.5}];
  const {shot}=launch(fields,{range:2.2});
  assert.equal(shot.travelled,2.2);
  assert.equal(shot.rangeEnded,true);
  assert.equal(launch(fields).shot.travelled,4);
  const shadow=launch(fields,{authority:'mutated'});
  assert.equal(shadow.probes.length,0);
  assert.equal(shadow.shot.travelled,2);
});

test('swept contacts preserve immunity and hit only the first eligible actor, once',()=>{
  const actor=(id,z)=>({id,position:[0,0,z],alive:true,teamId:'red',radius:.1});
  const targets=[actor('a',2.5),actor('z',1.3),{...actor('b',.7),invulnerable:true}];
  const {e}=launch([boost],{targets});
  assert.deepEqual(e.drain().hits.map(h=>h.targetId),['z']);
  e.step();
  assert.equal(e.drain().hits.length,0);
});

test('a wall behind the first eligible body cannot cancel its hit or reverse impact direction',()=>{
  const targets=[{id:'enemy',position:[0,0,1.3],alive:true,teamId:'red',radius:.1}];
  for(const wall of [undefined,2.9]) {
    const {e,shot}=launch([boost],{targets,wall});
    const {hits}=e.drain();
    assert.equal(hits.length,1);
    assert.equal(hits[0].targetId,'enemy');
    assert.deepEqual(hits[0].sourcePosition,[0,0,0]);
    assert.deepEqual(shot.position,[0,0,1]);
    assert.equal(shot.travelled,1);
    assert.equal(e.instances.get('m:wall')?.phenotype.energetic.energy??1000000,1000000);
  }
});
test('a barrier before a body still intercepts a boosted shot',()=>{
  const targets=[{id:'enemy',position:[0,0,1.3],alive:true,teamId:'red',radius:.1}];
  const {e}=launch([boost],{targets,wall:.6});
  const {hits,presentation}=e.drain();
  assert.equal(hits.length,0);
  assert.ok(presentation.some(p=>p.kind==='block'));
  assert.ok(e.instances.get('m:wall').phenotype.energetic.energy<1000000);
});

test('a narrow steering channel cannot indefinitely hold a straight projectile',()=>{
  const field={channel:'projectileSteering',value:3,...narrow(0,1)};
  const {e,shot,probes}=launch([field]);
  assert.deepEqual(shot.position,[0,0,.99]);
  assert.deepEqual(shot.phenotype.kinetic.dir,[-.1,.995]);
  assert.ok(probes.length<=16);
  e.step();
  assert.ok(shot.position[0]<0 && shot.position[2]>2.9);
  for(let i=2;i<15;i++) e.step();
  assert.ok(shot.travelled>=16);
  assert.equal(e.stats.refusals['territory-sweep-limit'],undefined);
});

test('Only confirmed corrections expose wakes and they retire at the next unaffected step',()=>{
  const {e,shot}=launch([boost]);
  const hash=e.stateHash();
  assert.deepEqual([...e.correctedFlights()],[shot]);
  assert.equal(e.stateHash(),hash);
  assert.deepEqual([...launch([boost],{authority:'mutated'}).e.correctedFlights()],[]);
  assert.deepEqual([...launch([]).e.correctedFlights()],[]);
  e.step();
  assert.deepEqual([...e.correctedFlights()],[]);
});
