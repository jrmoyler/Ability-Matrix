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
      anchors:[...m.anchors.values()].map(a=>({id:a.id,at:a.position,expires:a.expiresTick})), links:s.weave.links.map(l=>l.anchorIds),
      fields:[...s.worldshape.regions.values()].map(f=>({uid:f.uid,id:f.id,expires:f.expiresTick,ridges:f.ridges})),
      imprints:[...m.regions.values()].map(r=>({id:r.id,uid:r.sourceUid,element:r.element,expires:r.expiresTick})),
      results:s.results.slice(-10).map(({uid,id,ok,reason})=>({uid,id,ok,reason})),
      events:m.recentEvents.slice(-40).map(e=>({id:e.eventId,uid:e.abilityUid,type:e.type,consumed:e.consumeRegions})),
      reactionLog:m.log.slice(-8).map(row=>({kind:row.kind,sources:row.sourceEventIds,participants:row.participantIds,terrain:row.worldDeltas,status:row.statusDeltas}))};
  });
  const file=id+'-'+phase+'.jpg';
  const image=await d.frame.evaluate(()=>review.snapshot());
  const panel=d.frame.locator('details.mechanic-controls');
  const opened=await panel.evaluate(el=>el.open);
  if(!opened)await panel.locator('summary').click();
  const status=panel.locator('p[aria-live="polite"]');
  data.visibleStatus=await status.textContent();
  const hud=await status.screenshot();
  if(!opened)await panel.locator('summary').click();
  const result=await d.page.evaluate(async ([view,strip])=>{
    const [scene,status]=await Promise.all([view,strip].map(async src=>{
      const img=new Image();img.src=src;await img.decode();return img;
    }));
    const c=document.createElement('canvas');c.width=scene.width;c.height=scene.height+status.height+12;
    const g=c.getContext('2d');g.fillStyle='#10171d';g.fillRect(0,0,c.width,c.height);
    g.drawImage(scene,0,0);g.drawImage(status,12,scene.height+6);
    return c.toDataURL('image/jpeg',.88).split(',')[1];
  },[image,'data:image/png;base64,'+hud.toString('base64')]);
  await writeFile(join(d.out,file),Buffer.from(result,'base64'));
  return {phase,file,...data};
}

async function floodAndStorm(d,reverse) {
  const id='worldshape-convergence-'+(reverse?'charge-first':'field-first'),log=[];
  await d.reset(flood,'pair');
  if(reverse) {
    await d.select(storm);await d.clickArm();await d.advance(2);await d.aim(1,-3);await d.advance(5);
    log.push(await record(d,id,'dry-charge'));
    await d.advance(16);
    log.push(await record(d,id,'dry-ground'));
    assert.ok(log.at(-1).results.some(r=>r.uid===storm && !r.ok && /compatible/.test(r.reason)));
    await d.advance(18);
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
  log.push(await record(d,id,reverse?'after-ridge-expiry':'lane-restored'));
  const last=log.at(-1);
  const eligible=last.anchors.filter(a=>a.expires>last.tick);
  assert.equal(last.fields.length,0);
  assert.equal(last.links.length,eligible.length===2?1:0);
  if(!reverse)assert.equal(last.links.length,1);
  else assert.ok(log[0].anchors.some(a=>a.expires<=last.tick) || last.links.length===1);
  return {id,moves:[wall,fire],site,inputs:reverse?['Place two anchors','Raise ridge across link','Wait for expiry']:['Raise ridge','Place first anchor','Try opposite anchor through ridge','Wait for expiry and retry'],
    expected:'An existing pair loses its link while the ridge blocks line of sight and reconnects on expiry only if both anchors still exist. An expired anchor cannot leave a phantom link. The same ridge refuses the second anchor if built first.',log};
}
// Use ordinary standard casts to create the substrate or catalyst. Trace the
// resolution participants and world deltas as well as the named reaction.
async function materialInteraction(d, world, standard, reaction, expectedStatus, index) {
  const id='material-'+world.split('/').at(-1)+'-'+index;
  await d.reset(world,'pair');
  const at=await d.frame.evaluate(uid=>{
    const s=app.combat.mechanics.systems;
    return [[1,-3],[-3,-2],[2,-5],[-3,-4],[0,-6.8]].find(([x,z])=>{
      const len=Math.hypot(x,z),cmd={uid,family:'worldshape',ownerId:'caster',position:[x,0,z],direction:[x/len,0,z/len]};
      const pos=review.aim(x,z),bounds=app.canvas.getBoundingClientRect();
      return !s.worldshape.placement(cmd).reason && pos.x>10 && pos.x<bounds.width-10 && pos.y>10 && pos.y<bounds.height-10;
    });
  },world);
  assert.ok(at,'legal visible ground');
  await armAt(d,world,...at);
  const participant=await d.frame.evaluate(([x,z])=>{
    const slot=app.dummies.ownSlots.find(({dummy})=>dummy.alive && dummy.root.visible);
    if(!slot)return null;
    slot.dummy.place(x+.3,z,0);
    return app.combat._dummyId(slot.dummy);
  },at);
  assert.ok(participant,'a visible live participant can enter the field');
  await d.advance(2);
  const terrain=await record(d,id,'terrain');
  const field = terrain.fields.find(row => row.uid === world);
  assert.ok(field, 'the selected field formed before the standard cast');
  await d.select(standard);
  await d.clickArm();
  // A cold pack loads asynchronously after Arm. Wait until the player can aim it.
  await d.frame.waitForFunction(uid => app.slot?.uid === uid && app.activeAim.isArmed, standard);
  const pointer = await d.frame.evaluate(([x,z]) => review.aim(x,z), at);
  await d.frame.locator('#viewport').hover({position:pointer, force:true});
  await d.advance(3);
  await d.aim(...at);
  let result;
  for(let i=0;i<40;i++){
    await d.advance(3);
    result=await d.frame.evaluate(name=>app.combat.manager.log.findLast(row=>row.kind===name),reaction);
    if(result) break;
  }
  if (!result) {
    const diagnostic = await d.frame.evaluate(() => ({
      events: app.combat.manager.recentEvents.slice(-20).map(e => [e.type, e.abilityUid, e.element, e.position, e.shape]),
      reactions: app.combat.manager.log.slice(-8).map(row => row.kind),
      regions: [...app.combat.manager.regions.values()].map(row => row.sourceUid)
    }));
    assert.fail(world + ' + ' + standard + ' expected ' + reaction + ': ' + JSON.stringify(diagnostic));
  }
  const impact=await record(d,id,'reaction');
  const sources = impact.events.filter(event => result.sourceEventIds.includes(event.id));
  const earlierEvents = new Set(terrain.events.map(event => event.id));
  assert.ok(sources.some(event => event.uid === standard && !earlierEvents.has(event.id)), 'the new standard cast supplied the catalyst');
  assert.ok(sources.some(event => event.uid === world && event.id === field.id + ':terrain-impact'), 'the field placed in this encounter supplied the substrate');
  assert.ok(result.participantIds.includes(participant),'reaction reached the named participant');
  assert.ok(result.statusDeltas.some(delta=>delta.entityId===participant && delta.added===expectedStatus),'applied ' + expectedStatus + ' to the participant');
  if(reaction==='Wildfire'||reaction==='Firestorm')assert.ok(result.worldDeltas.some(delta=>delta.element==='fire'),'spawned altered fire footprint');
  await writeFile(join(d.out,id+'.json'),JSON.stringify({id,world,standard,reaction,setup:'One visible training target enters the field 0.3 m from the aim point',participant,result,log:[terrain,impact]},null,2)+'\n');
}

export async function pairs(d) {
  const terrainCases = [
    ['field-first', () => floodAndStorm(d, false)],
    ['charge-first', () => floodAndStorm(d, true)],
    ['wall-first', () => weaveAndWall(d, false)],
    ['anchors-first', () => weaveAndWall(d, true)]
  ];
  const cases = terrainCases.map(([name, run]) => [name, async () => {
    const row = await run();
    await writeFile(join(d.out, row.id + '.json'), JSON.stringify(row, null, 2) + '\n');
  }]);
  const materials = [
    ['the-scorched-kingdom', 'codex/pollen', 'Wildfire', 'burning'],
    ['the-scorched-kingdom', 'codex/downburst', 'Firestorm', 'burning'],
    ['stormground', 'codex/maelstrom', 'Storm Conduction', 'shocked'],
    ['the-glass-labyrinth', 'codex/aureole', 'Prism Cathedral', 'dazzled']
  ];
  for (const [index, [slug, spell, reaction, status]] of materials.entries()) {
    cases.push([reaction, () => materialInteraction(d, 'mechanics/worldshape/' + slug, spell, reaction, status, index)]);
  }
  const requested = process.env.WORLDSHAPE_CASE;
  const selected = requested ? cases.filter(([name]) => name === requested) : cases;
  assert.ok(selected.length, 'Unknown Worldshaping scenario ' + requested);
  const failures = [];
  for (const [name, run] of selected) {
    try {
      await run();
      console.log('verified', name);
    } catch (error) {
      console.error('FAILED', name, error.message);
      failures.push(error);
    }
  }
  if (failures.length) throw new AggregateError(failures, 'Worldshaping interaction failures');
}
