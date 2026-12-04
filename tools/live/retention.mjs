import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';

export async function run(d,revision) {
  const ridge='mechanics/worldshape/continental-uprising';
  const counter='mechanics/counter/backdraft-reprisal';
  const log=[];
  async function record(label) {
    const state=await d.frame.evaluate(()=>{
      const s=app.combat.mechanics.systems;
      return {tick:s.m.tick,regions:[...s.worldshape.regions.values()].map(r=>({id:r.id,uid:r.uid,expires:r.expiresTick})),
        guard:[...s.counter.windows.values()].map(w=>w.uid),counterCooldown:s.actor('caster').cooldowns.counter};
    });
    const image=await d.frame.evaluate(()=>review.snapshot());
    const file=revision+'-'+label+'.jpg';
    await writeFile(join(d.out,file),Buffer.from(image.split(',')[1],'base64'));
    log.push({label,file,...state});
    return state;
  }
  await d.reset(ridge,'pair');
  await d.select(ridge);
  await d.clickArm();
  await d.advance(3);
  const site=await d.frame.evaluate(uid=>{
    const s=app.combat.mechanics.systems;
    for(const [x,z] of [[-4,-2],[0,-7],[3,-6],[-5,-4]]) {
      const n=Math.hypot(x,z);
      if(!s.worldshape.placement({family:'worldshape',uid,position:[x,0,z],direction:[x/n,0,z/n]}).reason) return [x,z];
    }
  },ridge);
  assert.ok(site,'visible clear build site');
  await d.aim(...site);
  for(let i=0;i<10;i++) {
    await d.advance(5);
    if(await d.frame.evaluate(()=>app.combat.mechanics.systems.worldshape.regions.size)) break;
  }
  const placed=await record('placed');
  assert.ok(placed.regions.length===1,'the Arm input raised a ridge');
  await d.select(counter);
  await d.clickCast();
  for(let i=0;i<20;i++) {
    await d.advance(2);
    if(await d.frame.evaluate(()=>app.combat.mechanics.systems.actor('caster').cooldowns.counter)) break;
  }
  const guarded=await record('guard');
  assert.ok(placed.regions[0].expires>guarded.tick,'ridge lifetime must outlast observation');
  assert.equal(guarded.regions.some(r=>r.id===placed.regions[0].id),revision==='retention-fixed');
  await writeFile(join(d.out,revision+'.json'),JSON.stringify({moves:[ridge,counter],inputs:['Arm Continental Uprising and click clear ground','Cast Backdraft Reprisal in the same encounter'],expected:'Starting a guard preserves the existing ridge until its own expiry.',log},null,2)+'\n');
}
