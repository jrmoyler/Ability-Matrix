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
      regions:[...m.regions.values()].map(r=>({id:r.id,source:r.sourceUid,element:r.element,expires:r.expiresTick})),
      terrain:[...s.worldshape.regions.values()].map(r=>({id:r.id,uid:r.uid})),
      results:s.results.slice(-10).map(r=>({id:r.id,uid:r.uid,ok:r.ok,reason:r.reason})),
      events:m.recentEvents.slice(-34).map(e=>({id:e.eventId,uid:e.abilityUid,type:e.type,cast:e.castId,targets:e.targetIds,spent:e.consumeRegions}))};
  });
}
async function mark(d,key,out){
  const image=await d.frame.evaluate(()=>review.snapshot());
  await writeFile(join(d.out,key+'.jpg'),Buffer.from(image.split(',')[1],'base64'));
  out.push({image:key+'.jpg',...(await state(d))});
  return out.at(-1);
}
async function terrainChain(d,terrainFirst){
  const key='counter-terrain-'+(terrainFirst?'terrain-first':'counter-first'), log=[];
  await d.reset(counter,'pair'); await drill(d,false);
  if(terrainFirst) {
    await arena(d,world,-4,-3);
    await arena(d,counter,0,-2);
  }else{
    await arena(d,counter,0,-2);
    await arena(d,world,-4,-3);
  }
  await d.advance(20);
  const blocked=await mark(d,key+'-recovery',log);
  assert.ok(blocked.results.some(r=>!r.ok && /recover|cooldown/.test(r.reason)));
  await d.advance(70);
  if(!terrainFirst){await arena(d,world,-4,-3);await d.advance(45);}
  await arm(d,counter);
  const before=await state(d);
  await manual(d);
  const payoff=await mark(d,key+'-return',log);
  assert.ok(payoff.terrain.some(r=>r.uid===world));
  assert.ok(payoff.events.some(e=>e.uid===counter&&e.type==='hit'&&e.targets.length));
  assert.ok(payoff.actors.some(e=>before.actors.find(x=>x.id===e.id)?.hp>e.hp));
  await writeFile(join(d.out,key+'.json'),JSON.stringify({pair:'Resonant Counters × Worldshaping',moves:[counter,world],order:terrainFirst?[world,counter]:[counter,world],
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
  await writeFile(join(d.out,key+'.json'),JSON.stringify({pair:'Resonant Counters × Convergence Casting',moves:[counter,fusion],
    expected:'Ignition refuses a dry charge. A timed water return leaves an imprint. Ignition consumes it once and injures a target.',
    inputs:['Arm Ignition on bare ground','Arm Undertow and click on the opt-in attack drill telegraph','After recovery Arm Ignition at the attacker'],log},null,2)+'\n');
}
export async function pairs(d){
  await terrainChain(d,true);
  await terrainChain(d,false);
  await ignitionChain(d);
}
