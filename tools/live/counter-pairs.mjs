import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {manual,drill} from './counter.mjs';

const counter='mechanics/counter/undertow-reversal';
const world='mechanics/worldshape/continental-uprising';
const fusion='mechanics/convergence/promethean-ignition';

async function arm(d,uid){
  await d.select(uid);
  await d.clickArm();
  await d.advance(2);
}
async function arena(d,uid,x,z){
  await arm(d,uid);
  await d.aim(x,z);
  await d.advance(1);
}
async function state(d){
  return d.frame.evaluate(()=>{
    const h=app.combat.mechanics,s=h.systems,m=s.m;
    return {tick:m.tick,energy:s.actor('caster').energy,
      actors:[...m.entities.values()].map(e=>({id:e.id,hp:e.health,shield:e.shields,alive:e.alive})),
      regions:[...m.regions.values()].map(r=>({id:r.id,source:r.sourceUid,element:r.element,shape:r.shape,expires:r.expiresTick})),
      terrain:[...s.worldshape.regions.values()].map(r=>({id:r.id,uid:r.uid})),
      results:s.results.slice(-10).map(r=>({id:r.id,uid:r.uid,ok:r.ok,reason:r.reason})),
      events:m.recentEvents.slice(-34).map(e=>({id:e.eventId,uid:e.abilityUid,type:e.type,cast:e.castId,targets:e.targetIds,spent:e.consumeRegions}))};
  });
}
async function mark(d,key,out){
  const image=await d.frame.evaluate(()=>review.snapshot());
  // Keep the built-in combat HUD in the contested frame; the refusal toast
  // is the player's visible payoff when cooldown/recovery rejects a command.
  if(key.endsWith('-recovery')||key.endsWith('-bare')){
    await d.page.locator('#stage').screenshot({path:join(d.out,key+'-hud.jpg'),type:'jpeg',quality:85});
  }
  await writeFile(join(d.out,key+'.jpg'),Buffer.from(image.split(',')[1],'base64'));
  out.push({image:key+'.jpg',...((key.endsWith('-recovery')||key.endsWith('-bare'))?{hud:key+'-hud.jpg'}:{}),...(await state(d))});
  return out.at(-1);
}
async function clearTerrainPoint(d) {
  // Read the same placement predicate used by the green player preview. Keep
  // the nearest drill dummy's firing lane open for the second part.
  return d.frame.evaluate(()=>{
    const h=app.combat.mechanics,s=h.systems;
    const caster=s.m.entities.get('caster').position;
    const source=s.m.entities.get('dummy:0').position;
    for(const [x,z] of [[4,-1],[-4,-1],[4,-2],[-3,-1],[3,-1],[0,-5],[3,-4],[-2,-4]]){
      const length=Math.hypot(x-caster[0],z-caster[2]);
      const proposal=s.worldshape.placement({family:'worldshape',position:[x,0,z],direction:[(x-caster[0])/length,0,(z-caster[2])/length]});
      if(proposal.reason)continue;
      const ax=source[0]-caster[0],az=source[2]-caster[2];
      const coversShot=proposal.ridges.some(r=>{
        const t=Math.max(0,Math.min(1,((r.x-caster[0])*ax+(r.z-caster[2])*az)/(ax*ax+az*az)));
        return Math.hypot(r.x-caster[0]-t*ax,r.z-caster[2]-t*az)<=r.r+.25;
      });
      const projected=review.aim(x,z),rect=app.canvas.getBoundingClientRect();
      if(!coversShot && projected.x>20 && projected.x<rect.width-20 && projected.y>20 && projected.y<rect.height-20)return [x,z];
    }
    throw Error('No visible clear ridge location');
  });
}
async function terrainChain(d,terrainFirst){
  const key='counter-terrain-'+(terrainFirst?'terrain-first':'counter-first'), log=[];
  await d.reset(counter,'pair'); await drill(d,false);
  const point=await clearTerrainPoint(d);
  if(terrainFirst) {
    await arena(d,world,...point);
    await arena(d,counter,0,-2);
  }else{
    await arena(d,counter,0,-2);
    await arena(d,world,...point);
  }
  await d.advance(1);
  const blocked=await mark(d,key+'-recovery',log);
  assert.ok(blocked.results.some(r=>!r.ok && /recover|cooldown/.test(r.reason)));
  await d.advance(89);
  if(!terrainFirst){await arena(d,world,...point);await d.advance(45);}
  await arm(d,counter);
  const before=await state(d);
  await manual(d);
  const payoff=await mark(d,key+'-return',log);
  assert.ok(payoff.terrain.some(r=>r.uid===world),JSON.stringify(payoff.results));
  assert.ok(payoff.events.some(e=>e.uid===counter&&e.type==='hit'&&e.targets.length));
  assert.ok(payoff.actors.some(e=>before.actors.find(x=>x.id===e.id)?.hp>e.hp));
  await writeFile(join(d.out,key+'.json'),JSON.stringify({pair:'Resonant Counters × Worldshaping',moves:[counter,world],order:terrainFirst?[world,counter]:[counter,world], terrainPoint:point,
    expected:'Shared recovery rejects the overlapping second command. After recovery, open terrain and a timed counter coexist. The return damages the attacker and leaves the existing ridge active.',
    inputs:['Arm first move and click','Arm second move and click immediately','Wait out recovery','Raise missing ridge then Arm counter on the drill telegraph'],log},null,2)+'\n');
}
async function ignitionChain(d){
  const key='counter-convergence',log=[];
  await d.reset(counter,'pair'); await drill(d,false);
  await arena(d,fusion,.55,-2.5);await d.advance(38);
  const bare=await mark(d,key+'-bare',log);
  assert.ok(bare.results.some(r=>r.uid===fusion&&!r.ok&&r.reason.includes('compatible')));
  await arm(d,counter);await manual(d);
  const wet=await mark(d,key+'-imprint',log);
  const water=wet.regions.filter(r=>r.source===counter&&r.element==='water');
  assert.ok(water.length);
  // Counter recovery must expire while its two-second footprint still exists.
  await d.advance(15);
  await arena(d,fusion,.55,-2.5); await d.advance(19);
  const resolved=await mark(d,key+'-nova',log);
  assert.ok(resolved.events.some(e=>e.uid===fusion&&e.type==='terrain-impact'&&e.spent.some(id=>water.some(w=>w.id===id))));
  assert.ok(resolved.events.some(e=>e.uid===fusion&&e.type==='hit'&&e.targets.length));
  assert.ok(resolved.actors.some(e=>wet.actors.find(x=>x.id===e.id)?.hp>e.hp));
  // No reset: let Ignition's cooldown finish, earn a second water footprint,
  // deliberately miss its lifetime, then attempt the same charge on that spot.
  await d.advance(205);
  await arm(d,counter);
  await manual(d);
  const second=await mark(d,key+'-second-imprint',log);
  const expiring=second.regions.find(r=>r.source===counter && r.element==='water');
  assert.ok(expiring && !water.some(r=>r.id===expiring.id));
  await d.advance(expiring.expires-second.tick+2);
  assert.ok(!(await state(d)).regions.some(r=>r.id===expiring.id));
  await arena(d,fusion,expiring.shape.x,expiring.shape.z);
  await d.advance(20);
  const late=await mark(d,key+'-expired-bare',log);
  const refusal=late.results.findLast(r=>r.uid===fusion);
  assert.ok(refusal && !refusal.ok && refusal.reason.includes('compatible'));
  assert.ok(!late.events.some(e=>e.uid===fusion && e.cast===refusal.id && e.spent.length));
  await writeFile(join(d.out,key+'.json'),JSON.stringify({pair:'Resonant Counters × Convergence Casting',moves:[counter,fusion],
    expected:'Ignition refuses a dry charge. A timed water return leaves an imprint. Ignition consumes it once and injures a target.',
    inputs:['Arm Ignition on bare ground','Arm Undertow and click on the opt-in attack drill telegraph','After recovery Arm Ignition at the attacker','Earn a second Undertow footprint, wait for expiry, then aim Ignition at its former location'],log},null,2)+'\n');
}
async function drillRegression(d,revision){
  for(const slug of ['vacuum-riposte','antivenom-paradox']){
    const uid='mechanics/counter/'+slug,key=slug+'-'+revision,log=[];
    await d.reset(uid,'pair'); await drill(d,false);
    await arm(d,uid);
    const before=await mark(d,key+'-before',log);
    await manual(d);
    const after=await mark(d,key+'-contact',log);
    const returned=after.events.some(e=>e.uid===uid&&e.type==='hit'&&e.targets.length);
    assert.equal(returned,revision==='fixed',JSON.stringify(after.events));
    const caster=ledger=>ledger.actors.find(e=>e.id==='caster').hp;
    assert.equal(caster(after)<caster(before),revision==='base');
    await writeFile(join(d.out,key+'.json'),JSON.stringify({uid,revision,returned,expected:'A compatible drill strike returns damage to its source and prevents contact damage to the defender.',inputs:['Select guard','Arm','Enable Incoming attacks','Click on telegraphed contact'],log},null,2)+'\n');
  }
}
export async function pairs(d){
  if(process.env.COUNTER_DRILL_REVISION) return drillRegression(d,process.env.COUNTER_DRILL_REVISION);
  await terrainChain(d,true);
  await terrainChain(d,false);
  await ignitionChain(d);
}
