// Reset starts an isolated encounter. The drill's public toggle schedules and
// telegraphs a real impact; the probe only reads its impact tick to time input.
import { observe as finalEffect } from '../review-fixtures/counter.mjs';

const vitality = e => e.health + (e.shields ?? 0);
const fmt = value => Number(value.toFixed(3));
export function stage({app,m,p,s,state}) {
  if (!state.before) {
    if (p.splash) {
      // Group the two visible opponents for the authored area-return signature.
      const slots=app.dummies.ownSlots;
      slots[1]?.dummy.place(1.3,-2.6,0);
    }
    state.before=Object.fromEntries([...m.entities.values()].map(e=>[e.id,vitality(e)]));
    state.shield=m.entities.get('caster').shields;
  }
  if (p.counterEffect==='blood' && !state.step) {
    const id=[...s.counter.heartbeats.keys()][0];
    const body=app.dummies.ownSlots.find(({dummy})=>app.combat._dummyId(dummy)===id)?.dummy;
    if(body?.alive){body.position.x+=.5;state.step=true;}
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
    const finale=finalEffect(ctx)?.payoff;
    return finale ? {payoff:prefix+finale} : undefined;
  }
  let effect='returned '+fmt(ret.damage)+' '+ret.element+' damage';
  if(p.uid.endsWith('/feedback-execution')){
    const stopped=cue.data.counterOutcome?.interrupted;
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
