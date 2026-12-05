// Reset starts an isolated encounter. The drill's public toggle schedules and
// telegraphs a real impact; the probe only reads its impact tick to time input.
import { observe as finalEffect } from '../review-fixtures/counter.mjs';

const vitality = e => e.health + (e.shields ?? 0);
const fmt = value => Number(value.toFixed(3));
export function stage({app,m,p,s,state}) {
  if (!state.before) {
    if (p.uid.endsWith('/backdraft-reprisal')) app.dummies.ownSlots[1]?.dummy.place(.9,-4.15,0);
    if (p.splash) {
      // Group the two visible opponents for the authored area-return signature.
      const slots=app.dummies.ownSlots;
      slots[1]?.dummy.place(1.3,-2.6,0);
    }
    state.before=Object.fromEntries([...m.entities.values()].map(e=>[e.id,vitality(e)]));
    state.shield=m.entities.get('caster').shields;
  }
  if (p.antidote && m.entities.get('caster').statuses.some(s=>s.tag==='poisoned'))state.wasPoisoned=true;
  if (p.counterEffect==='blood') {
    const id=[...s.counter.heartbeats.keys()][0];
    const body=app.dummies.ownSlots.find(({dummy})=>app.combat._dummyId(dummy)===id)?.dummy;
    const beat=s.counter.heartbeats.get(id);
    if(body?.alive && beat){
      const phase=m.tick<beat.start+beat.beat ? 0 : 1;
      state.steps??=new Set();
      if(!state.steps.has(phase)){
        if(phase===1)state.firstSuppression=beat.suppressed;
        body.position.x+=.5;
        state.steps.add(phase);
      }
    }
  }
}

export function observe(ctx) {
  const {p,s,m,state,items}=ctx;
  const guard=s.counter.windows.get('caster');
  if(guard?.uid===p.uid){
    state.guardId=guard.id;
    return {trigger:p.name+' guard opened; caster health '+m.entities.get('caster').health+'; perfect window ends at tick '+guard.perfectUntil};
  }
  const id=state.guardId+':return';
  const ret=m.recentEvents.find(e=>e.castId===id && e.type==='hit' && e.abilityUid===p.uid && e.targetIds.length);
  const cue=items.find(i=>i.kind==='reversal'&&i.data.id===id);
  if(!ret || !cue || m.tick-cue.start<4) return;
  const foe=m.entities.get(ret.targetIds[0]);
  if(!foe || !(vitality(foe)<state.before[foe.id])) return;
  const who=m.entities.get('caster'), prefix=foe.id+' vitality '+fmt(state.before[foe.id])+' → '+fmt(vitality(foe))+'; ';
  if(p.counterEffect){
    if(p.counterEffect==='blood'){
      const pulse=s.counter.heartbeats.get(foe.id);
      if(!(state.firstSuppression>.1 && pulse?.suppressed>state.firstSuppression+.05))return;
      return {payoff:prefix+'both attempted movement beats suppressed, '+fmt(state.firstSuppression)+' m then '+fmt(pulse.suppressed-state.firstSuppression)+' m'};
    }
    const finale=finalEffect(ctx)?.payoff;
    return finale ? {payoff:prefix+finale} : undefined;
  }
  let effect='returned '+fmt(ret.damage)+' '+ret.element+' damage';
  if(p.antidote){
    if(!state.wasPoisoned || who.statuses.some(st=>st.tag==='poisoned'))return;
    effect+='; existing poison cleared, poison dose returned';
  }
  if(p.store){
    const hit=m.recentEvents.findLast(e=>e.type==='hit' && e.ownerId===foe.id && e.castId!==id && e.tick<=ret.tick);
    if(!hit || !(ret.damage>p.damage) || Math.abs(ret.damage-(p.damage+Math.min(1.2,hit.damage*p.store)))>1e-5)return;
    effect+='; ranged hit '+fmt(hit.damage)+' added '+fmt(ret.damage-p.damage)+' stored damage';
  }
  if(p.uid.endsWith('/shatterpoint-reversal')){
    const grip=cue.data.counterOutcome;
    if(!grip?.fractured || grip.prevented!==1 || s.counter.frostGrips.has(foe.id))return;
    effect+='; frozen limb prevented one melee follow-through; riposte fractured the restraint';
  }
  if(p.uid.endsWith('/facet-reprisal')){
    if(!ret.tags.includes('reflected') || !ret.tags.includes('projectile'))return;
    effect+='; crystal-plane projectile returned from '+ret.sourcePosition.join(',')+' to first contact';
  }
  if(p.uid.endsWith('/backdraft-reprisal')){
    const rear=m.recentEvents.find(e=>e.castId===id+':splash' && e.type==='hit' && e.targetIds.length);
    const contact=rear?.targetIds.map(x=>m.entities.get(x)).find(e=>e && vitality(e)<state.before[e.id]);
    if(!contact)return;
    effect+='; rear flame burst struck '+contact.id+' vitality '+fmt(state.before[contact.id])+' → '+fmt(vitality(contact));
  }
  if(p.uid.endsWith('/faultline-retort')){
    const ridge=s.counter.ridges.get(id);
    if(!ridge || !s.worldshape.blocked([ridge.position[0]-2,0,ridge.position[2]],[ridge.position[0]+2,0,ridge.position[2]]))return;
    effect+='; ridge at '+ridge.position.map(fmt).join(',')+' raised ground to '+fmt(s.worldshape.heightAt(ridge.position))+' m and blocks line of sight';
  }
  if(p.uid.endsWith('/feedback-execution')){
    const stopped=cue.data.counterOutcome?.interrupted;
    if(items.some(i=>i.kind==='anticipation' && stopped?.includes(i.data.id)))return;
    if(!stopped?.length || !stopped.every(id=>s.results.some(r=>r.id===id && r.reason==='Interrupted by Feedback Execution')))return;
    effect+='; interrupted hostile cast '+stopped.join(', ');
  }
  if(p.uid.endsWith('/undertow-reversal')){
    const outcome=cue.data.counterOutcome;
    if (!outcome) return;
    const distance=Math.hypot(outcome.sourceAfter[0]-outcome.sourceBefore[0],outcome.sourceAfter[2]-outcome.sourceBefore[2]);
    if(distance<.2)return;
    effect+='; rushing attacker diverted '+fmt(distance)+' m sideways';
  }
  if (p.footprint){
    const imprint=[...m.regions.values()].find(r=>r.sourceUid===p.uid && r.element===p.element);
    if(!imprint) return;
    effect+='; live '+p.element+' imprint '+imprint.id;
  }
  if(p.splash){
    const area=m.recentEvents.find(e=>e.castId===id+':splash'&&e.type==='hit'&&e.targetIds.length);
    const other=area?.targetIds.map(id=>m.entities.get(id)).find(e=>e && vitality(e)<state.before[e.id]);
    if(!other)return;
    effect+='; '+other.id+' splash vitality '+fmt(state.before[other.id])+' → '+fmt(vitality(other));
  }
  if (p.allyShield||p.shield){
    if(!(who.shields>state.shield))return;
    effect+='; caster shield '+fmt(state.shield)+' → '+fmt(who.shields);
  }
  if(p.disrupt){
    const until=s.actors.get(foe.id)?.recoveryUntil;
    if(!(until>m.tick))return;
    effect+='; attacker recovery locked through tick '+until;
  }
  if(p.bind||p.expose){
    const mark=foe.statuses.find(st=>st.counterMark);
    if(!mark)return;
    effect+='; '+mark.tag+' multiplier '+mark.counterMark.factor;
  }
  return {payoff:prefix+effect+'; guard consumed'};
}

export async function drill(d,enabled){
  const toggle=d.frame.locator('[data-drill="toggle"]');
  if((await toggle.textContent()).trim().endsWith('on')===enabled)return;
  const details=d.frame.locator('details.mechanic-controls');
  if(!await details.evaluate(e=>e.open))await details.locator('summary').click();
  await toggle.click();
  if(await details.evaluate(e=>e.open))await details.locator('summary').click();
}
export async function manual(d){
  await drill(d,true);
  let due;
  for(let i=0;i<150;i++){
    due=await d.frame.evaluate(()=>{
      const h=app.combat.mechanics,t=h.threats.find(t=>!t.targetAnchorId);
      return t ? t.impact-h.systems.m.tick : null;
    });
    if(due>=4 && due<=5)break;
    await d.advance(due>7?due-5:1);
  }
  if(!(due>=4&&due<=5))throw Error('Incoming-attack drill never offered a timed contact');
  await d.aim(.55,-2.5);
  await d.advance(15);
  await drill(d,false);
}

export async function prepare(d,uid){
  if(!uid.endsWith('/antivenom-paradox'))return;
  // Let an ordinary incoming poison strike land before raising the guard.
  // This exposes the cleanse through player controls in both route variants.
  await d.clickArm();
  await d.advance(2);
  await drill(d,true);
  let poisoned=false;
  for(let i=0;i<40 && !poisoned;i++){
    await d.advance(4);
    poisoned=await d.frame.evaluate(()=>app.combat.manager.entities.get('caster').statuses.some(st=>st.tag==='poisoned'));
  }
  await drill(d,false);
  if(!poisoned)throw Error('Unprotected poison drill did not apply its status');
}

export async function exercise(d,uid,mode){
  const slug=uid.split('/').at(-1);
  if(!['briar-retribution','flashpoint-riposte','adaptive-countermeasure'].includes(slug))return;
  const wait=async predicate=>{
    for(let i=0;i<95;i++){
      const result=await predicate();
      if(result)return result;
      await d.advance(2);
    }
    throw Error('No verified follow-up for '+uid+' '+mode);
  };
  const ret=await wait(()=>d.frame.evaluate(id=>{
    const m=app.combat.manager, h=app.combat.mechanics;
    const item=[...h.presentation.items.values()].find(i=>i.data.uid===id && i.kind==='reversal');
    const e=item && m.recentEvents.find(e=>e.castId===item.data.id && e.type==='hit');
    return e && {tick:m.tick,id:e.castId,source:e.targetIds[0]};
  },uid));
  const idleDrill=slug==='briar-retribution'||(slug==='adaptive-countermeasure'&&mode==='cast');
  if(idleDrill){
    await drill(d,true);
  }else{
    // Let the original free-practice recipe finish; selecting the next move
    // sooner would cancel it and make an apparent return a failed Cast.
    if(mode==='cast')await wait(()=>d.page.evaluate(id=>replies.some(r=>r.uid===id&&r.matrix==='cast'&&r.fired),uid));
    await wait(()=>d.frame.evaluate(()=>app.combat.manager.tick>=app.combat.mechanics.systems.actor('caster').recoveryUntil));
    await d.select('mechanics/stance/aegis-exemplar');
    if(slug==='flashpoint-riposte'){
      await d.clickArm(); await d.advance(2); await d.aim(.55,-2.5);
      await wait(()=>d.frame.evaluate(()=>!!app.combat.mechanics.systems.stance.active.get('caster')));
      await d.clickArm();
    }else await d.clickCast();
  }
  const measured=await wait(()=>d.frame.evaluate(([slug,ret,idleDrill])=>{
    const s=app.combat.mechanics.systems,m=s.m;
    const follow=m.recentEvents.find(e=>{
      if(e.tick<ret.tick || e.type!=='hit')return false;
      if(slug==='flashpoint-riposte')
        return e.abilityUid==='mechanics/stance/aegis-exemplar' && e.targetIds.includes(ret.source) && e.castId?.endsWith(':finish');
      if(slug==='adaptive-countermeasure')
        return e.abilityUid===(idleDrill?'practice/telegraphed-strike':'sandbox/strike') && e.element==='fire' && e.targetIds.includes('caster');
      return e.abilityUid==='practice/telegraphed-strike' && e.ownerId===ret.source && e.targetIds.includes('caster');
    });
    if(!follow)return;
    const target=slug==='flashpoint-riposte'?ret.source:'caster';
    const actual=follow.damageByTarget?.[target];
    const multiplier=slug==='briar-retribution'?.5:slug==='flashpoint-riposte'?1.35:.25*(idleDrill?1:1-s.preset({family:'stance'}).reduction);
    if(!(actual>0 && Math.abs(follow.damage*multiplier-actual)<1e-5))return;
    const remaining=slug==='adaptive-countermeasure'?s.counter.adaptations.has('caster'):
      m.entities.get(ret.source).statuses.some(st=>st.counterMark);
    if(remaining)return;
    return {target,event:follow.eventId,followUp:follow.abilityUid,raw:follow.damage,actual,multiplier,singleUseResourceConsumed:true};
  },[slug,ret,idleDrill]));
  if(idleDrill)await drill(d,false);
  const {mkdir,writeFile}=await import('node:fs/promises');
  const {join}=await import('node:path');
  const directory=join(d.out,'follow-ups');
  await mkdir(directory,{recursive:true});
  const name=slug+'-'+mode;
  await writeFile(join(directory,name+'.json'),JSON.stringify({move:uid,route:mode,returnId:ret.id,measured},null,2)+'\n');
  const image=await d.frame.evaluate(()=>review.snapshot());
  await writeFile(join(directory,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'));
}
