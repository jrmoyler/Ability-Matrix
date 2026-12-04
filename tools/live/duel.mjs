import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';

export async function run(page, frame, out) {
  await frame.waitForFunction(()=>app.duel.mode==='duel',null,{timeout:120000});
  await frame.evaluate(async()=>{
    const {installArena}=await import('/tools/review-fixtures/arena.mjs');
    window.duelReview=installArena(app);
  });
  async function advanceUntil(fn,arg) {
    for(let i=0;i<75;i++) {
      if(await frame.evaluate(fn,arg)) return;
      await frame.evaluate(()=>duelReview.advance(2));
    }
    throw Error('Duel condition did not settle');
  }
  const fusion='mechanics/convergence/promethean-ignition', guard='mechanics/counter/backdraft-reprisal';
  await page.locator('#selectOnly').check();
  const actions=[];
  async function cast(uid) {
    await page.locator('#list [data-uid="'+uid+'"]').click();
    const tick=await frame.evaluate(()=>app.combat.manager.tick);
    await page.locator('#castBtn').click();
    await advanceUntil(([uid,t])=>app.combat.mechanics.systems.results.some(r=>r.uid===uid && r.ownerId==='caster' && r.tick>t),[uid,tick]);
    const state=await frame.evaluate(([uid,t])=>{
      const m=app.combat.manager,s=app.combat.mechanics.systems;
      return {uid,tick:m.tick,duel:app.duel.state(),actor:s.actor('caster'),
        result:s.results.findLast(r=>r.uid===uid && r.ownerId==='caster' && r.tick>t),
        artificial:m.recentEvents.filter(e=>e.tick>t && ['sandbox/imprint','sandbox/strike'].includes(e.abilityUid)).map(e=>e.eventId)};
    },[uid,tick]);
    assert.equal(state.artificial.length,0,'duel did not inject a practice event');
    actions.push(state);
    return state.result;
  }
  const dry=await cast(fusion);
  assert.equal(dry.ok,false);
  assert.match(dry.reason,/compatible/);
  await advanceUntil(()=>app.combat.manager.tick>=app.combat.mechanics.systems.actor('caster').recoveryUntil);
  assert.equal((await cast(guard)).ok,true);
  const repeated=await cast(guard);
  assert.equal(repeated.ok,false);
  assert.match(repeated.reason,/recover|cooldown/);
  await frame.evaluate(()=>duelReview.snapshot());
  await page.screenshot({path:join(out,'duel-cooldown.jpg'),type:'jpeg',quality:88});
  await writeFile(join(out,'duel-cooldown.json'),JSON.stringify({setup:'Fixed 30 Hz frames after the production duel starts. No per-move fixture, reset or injected threat.',inputs:['Start apprentice duel via URL','Cast Promethean Ignition on bare ground','Cast Backdraft Reprisal','Cast Backdraft again before recovery'],actions},null,2)+'\n');
}
