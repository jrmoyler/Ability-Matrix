import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const wall='mechanics/worldshape/continental-uprising', fire='mechanics/weave/infernal-circuit',
  flood='mechanics/worldshape/the-living-floodplain', storm='mechanics/convergence/storm-catalyst';

async function armAt(d,uid,x,z,wait=40) {
  await d.select(uid); await d.clickArm(); await d.advance(2);
  await d.aim(x,z); await d.advance(wait);
}
async function record(d,id,phase) {
  const data=await d.frame.evaluate(()=>{
    const s=app.combat.mechanics.systems,m=s.m;
    return {tick:m.tick,energy:s.actor('caster').energy,
      anchors:[...m.anchors.values()].map(a=>({id:a.id,at:a.position})), links:s.weave.links.map(l=>l.anchorIds),
      fields:[...s.worldshape.regions.values()].map(f=>({uid:f.uid,id:f.id,expires:f.expiresTick,ridges:f.ridges})),
      imprints:[...m.regions.values()].map(r=>({id:r.id,uid:r.sourceUid,element:r.element,expires:r.expiresTick})),
      results:s.results.slice(-10).map(({uid,id,ok,reason})=>({uid,id,ok,reason})),
      events:m.recentEvents.slice(-40).map(e=>({id:e.eventId,uid:e.abilityUid,type:e.type,consumed:e.consumeRegions})),
      reactionLog:m.log.slice(-8).map(row=>({kind:row.kind,sources:row.sourceEventIds,participants:row.participantIds,terrain:row.worldDeltas,status:row.statusDeltas}))};
  });
  const file=id+'-'+phase+'.jpg';
  const image=await d.frame.evaluate(()=>review.snapshot());
  await writeFile(join(d.out,file),Buffer.from(image.split(',')[1],'base64'));
  return {phase,file,...data};
}

async function floodAndStorm(d,reverse) {
  const id='worldshape-convergence-'+(reverse?'charge-first':'field-first'),log=[];
  await d.reset(flood,'pair');
  if(reverse) {
    await armAt(d,storm,1,-3);
    log.push(await record(d,id,'dry-ground'));
    assert.ok(log.at(-1).results.some(r=>r.uid===storm && !r.ok && /compatible/.test(r.reason)));
  }
  await armAt(d,flood,1,-3);
  log.push(await record(d,id,'water-ready'));
  const water=log.at(-1).imprints.find(r=>r.uid===flood);
  assert.ok(water,'an active water imprint from Floodplain');
  await armAt(d,storm,1,-3,23);
  log.push(await record(d,id,'charged'));
  assert.ok(log.at(-1).events.some(e=>e.uid===storm && e.consumed?.includes(water.id)));
  assert.ok(!log.at(-1).imprints.some(r=>r.id===water.id));
  if(!reverse) {
    await armAt(d,storm,1,-3,12);
    log.push(await record(d,id,'repeat-denied'));
    assert.ok(log.at(-1).results.some(r=>r.uid===storm && !r.ok && /cooldown|recover/.test(r.reason)));
  }
  return {id,moves:[flood,storm],inputs:reverse?['Storm into dry ground','Raise Floodplain','Storm into water']:['Raise Floodplain','Storm into water','Immediate repeat on spent imprint'],
    expected:'Dry charge refuses. A charged water imprint is consumed exactly once. Shared recovery and cooldown apply.',log};
}
async function weaveAndWall(d,reverse) {
  const id='worldshape-weave-'+(reverse?'anchors-first':'wall-first'),log=[];
  await d.reset(wall,'pair');
  // Pick a legal, visible site. All placements below use ordinary arena input.
  const site=await d.frame.evaluate(()=>{
    const s=app.combat.mechanics.systems;
    for(const [x,z] of [[0,-6.9],[-3,-2],[4,-2],[-2,-5],[0,-4],[3,-4]]) {
      const n=Math.hypot(x,z),direction=[x/n,0,z/n],position=[x,0,z];
      if(!s.worldshape.placement({uid:'mechanics/worldshape/continental-uprising',family:'worldshape',direction,position}).reason){
        return {x,z,dx:direction[0]*2.3,dz:direction[2]*2.3};
      }
    }
  });
  assert.ok(site);
  const {x,z,dx,dz}=site;
  if(!reverse) await armAt(d,wall,x,z);
  await armAt(d,fire,x-dx,z-dz);
  await armAt(d,fire,x+dx,z+dz);
  log.push(await record(d,id,reverse?'linked':'link-refused'));
  if(reverse){
    assert.equal(log.at(-1).links.length,1);
    await armAt(d,wall,x,z,24);
    log.push(await record(d,id,'lane-blocked'));
    assert.equal(log.at(-1).links.length,0); assert.equal(log.at(-1).anchors.length,2);
  } else {
    assert.equal(log.at(-1).anchors.length,1);
    assert.ok(log.at(-1).results.some(r=>/blocked by terrain/.test(r.reason)));
  }
  while(await d.frame.evaluate(()=>app.combat.mechanics.systems.worldshape.regions.size)) await d.advance(6);
  if(!reverse) await armAt(d,fire,x+dx,z+dz,16);
  log.push(await record(d,id,'lane-restored'));
  assert.equal(log.at(-1).links.length,1);
  return {id,moves:[wall,fire],site,inputs:reverse?['Place two anchors','Raise ridge across link','Wait for expiry']:['Raise ridge','Place first anchor','Try opposite anchor through ridge','Wait for expiry and retry'],
    expected:'An existing pair loses its link while the ridge blocks line of sight and reconnects on expiry. The same ridge refuses the second anchor if built first.',log};
}
// Use ordinary standard casts to create the substrate or catalyst. Trace the
// resolution participants and world deltas as well as the named reaction.
async function materialInteraction(d, world, standard, reaction, index) {
  const id='material-'+world.split('/').at(-1)+'-'+index;
  await d.reset(world,'pair');
  await armAt(d,world,1,-3);
  const terrain=await record(d,id,'terrain');
  assert.ok(terrain.fields.some(r=>r.uid===world));
  await d.select(standard); await d.clickArm(); await d.advance(3); await d.aim(1,-3);
  let result;
  for(let i=0;i<40;i++){
    await d.advance(3);
    result=await d.frame.evaluate(name=>app.combat.manager.log.findLast(row=>row.kind===name),reaction);
    if(result) break;
  }
  assert.ok(result,world+' + '+standard+' should resolve '+reaction);
  const impact=await record(d,id,'reaction');
  assert.ok(result.worldDeltas.length || result.statusDeltas.length || result.participantIds.length,'committed reaction outcome');
  await writeFile(join(d.out,id+'.json'),JSON.stringify({id,world,standard,reaction,result,log:[terrain,impact]},null,2)+'\n');
}

export async function pairs(d){
  for(const run of [()=>floodAndStorm(d,false),()=>floodAndStorm(d,true),()=>weaveAndWall(d,false),()=>weaveAndWall(d,true)]){
    const row=await run(); await writeFile(join(d.out,row.id+'.json'),JSON.stringify(row,null,2)+'\n');
    console.log('verified',row.id);
  }
  const materials = [
    ['the-scorched-kingdom','codex/pollen','Wildfire'],
    ['the-scorched-kingdom','codex/downburst','Firestorm'],
    ['stormground','codex/maelstrom','Storm Conduction'],
    ['the-glass-labyrinth','codex/aureole','Prism Cathedral']
  ];
  for(const [i,[slug,spell,reaction]] of materials.entries()) {
    await materialInteraction(d,'mechanics/worldshape/'+slug,spell,reaction,i);
  }
}
