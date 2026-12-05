import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function run(page,frame,out) {
  const uid='mechanics/counter/backdraft-reprisal';
  await frame.waitForFunction(()=>app.duel.mode==='duel',null,{timeout:120000});
  await frame.evaluate(async()=>{
    const {installArena}=await import('/tools/review-fixtures/arena.mjs');
    window.duelReview=installArena(app);
    // Eliminate random aim error; the AI still decides when to cast, telegraphs,
    // aims at the player and fires the native cast through its own manager.
    app.duel.brain.random=()=>0.5;
    window.duelTrace=[];
    app.duel.on((kind,detail)=>duelTrace.push({kind,...detail,tick:app.combat.manager.tick,hp:{...app.duel.round?.hp}}));
  });
  const advance=n=>frame.evaluate(n=>duelReview.advance(n),n);
  async function until(fn,arg,limit=600){
    const result=await frame.evaluate(async({source,arg,limit})=>{
      const check=(0,eval)('('+source+')');
      for(let n=0;n<=limit;n++){const v=check(arg);if(v)return v;await duelReview.advance(1);}
      return null;
    },{source:fn.toString(),arg,limit});
    assert.ok(result,'Duel timed out: '+fn);
    return result;
  }
  async function pic(name) {
    await frame.evaluate(()=>duelReview.snapshot());
    await page.screenshot({path:join(out,'duel-counter-'+name+'.jpg'),type:'jpeg',quality:90});
  }
  await page.locator('#selectOnly').check();
  await page.locator('#list [data-uid="'+uid+'"]').click();
  await until(()=>duelTrace.find(e=>e.kind==='cast'&&e.fired));
  const baseline=await until(()=>{
    const contact=duelTrace.find(e=>e.kind==='player-hit');
    const release=duelTrace.findLast(e=>e.kind==='cast'&&e.fired&&e.tick<=contact?.tick);
    if(contact&&release)return {contact,release,delay:contact.tick-release.tick};
  });
  let success;
  for(let attempt=0;attempt<3&&!success;attempt++) {
    const tick=await frame.evaluate(()=>app.combat.manager.tick);
    await until(t=>duelTrace.some(e=>e.kind==='windup'&&e.tick>=t),tick);
    await pic('telegraph');
    const fired=await until(t=>duelTrace.findLast(e=>e.kind==='cast'&&e.fired&&e.tick>=t),tick);
    const before=await frame.evaluate(()=>({...app.duel.round.hp}));
    const age=await frame.evaluate(t=>app.combat.manager.tick-t,fired.tick);
    await advance(Math.max(0,baseline.delay-age-8-attempt));
    await page.locator('#castBtn').click();
    // The button posts to the arena iframe. Let it receive the real input
    // before advancing the scheduled frames of the one-click recipe.
    await frame.waitForFunction(() => Boolean(app.combat.mechanics.auto._session), null, { polling: 10, timeout: 3000 });
    const guard = await frame.evaluate(async () => {
      for (let n = 0; n < 15; n++) {
        const active = app.combat.mechanics.systems.counter.windows.get('caster');
        if (active) return { id: active.id, tick: app.combat.manager.tick, perfectUntil: active.perfectUntil };
        await duelReview.advance(1);
      }
    });
    if (guard) await pic('guard');
    await advance(12);
    success=await frame.evaluate(({tick,before,uid})=>{
      const m=app.combat.manager,after={...app.duel.round.hp};
      const incoming=m.recentEvents.find(e=>e.tick>=tick&&e.castId?.startsWith('duel:contact:')&&e.type==='hit');
      const returned=m.recentEvents.find(e=>e.tick>=tick&&e.abilityUid===uid&&e.tags.includes('counter-return')&&e.targetIds.includes(app.duel.ownerId));
      if(incoming&&!incoming.targetIds.includes('caster')&&returned&&before.player===after.player&&before.wizard>after.wizard)
        return {before,after,incoming,returned,events:duelTrace,practice:m.recentEvents.filter(e=>e.tick>=tick&&['sandbox/strike','practice/telegraphed-strike'].includes(e.abilityUid))};
    },{tick,before,uid});
    if (success) {
      assert.ok(guard, 'The defensive window appeared before the return');
      assert.equal(success.returned.castId, guard.id + ':return');
    }
  }
  assert.ok(success,'Real CPU contact was not reversed: '+JSON.stringify(await frame.evaluate(()=>duelTrace)));
  assert.equal(success.practice.length,0);
  await pic('payoff');
  await writeFile(join(out,'duel-counter.json'),JSON.stringify({setup:'Apprentice Solar Lash CPU duel, stationary player, fixed 30 Hz. AI random midpoint removes spread. Time the normal Cast button from the previous unguarded contact. No staged hits or direct command calls.',baseline,...success},null,2)+'\n');
}
