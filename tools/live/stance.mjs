// This probe only reads combat state. All attack, drill and release input comes
// through the shell or visible arena controls.
export function stage({s,m,state}) {
  state.vitals = Object.fromEntries([...m.entities].map(([id,e]) => [id, e.health + (e.shields ?? 0)]));
  state.firstTick ??= m.tick;
  state.energyBefore ??= s.actor('caster').energy;
}

export function observe({m,s,p,state,items}) {
  const held = s.stance.active.get('caster');
  const result = {};
  if (held?.uid === p.uid) {
    state.entered = true;
    state.bank = held.bank;
    if (held.bank > 0) result.trigger = p.name+' held; bank '+held.bank.toFixed(3)+' from absorbed damage; caster health '+m.entities.get('caster').health.toFixed(3)+', sovereignty '+s.actor('caster').energy.toFixed(2);
  }
  if (!state.entered || held || !(state.bank > 0)) return result;
  const hit = m.recentEvents.findLast(e=>e.type==='hit' && e.abilityUid===p.uid && e.castId?.endsWith(':finish') && e.targetIds.length);
  if (hit && !state.impact) {
    for (const id of hit.targetIds) {
      const foe=m.entities.get(id);
      if (!foe || !Number.isFinite(state.vitals[id])) continue;
      const after=foe.health+(foe.shields??0), before=state.vitals[id];
      if(before>after) {state.impact={id,before,after,tick:m.tick,cast:hit.castId};break;}
    }
  }
  const impact=state.impact;
  if (impact && m.tick >= impact.tick+3 && items.some(i=>i.kind==='finisher' && i.data.id===impact.cast)) {
    result.payoff=p.name+' released; '+impact.id+' health + shield '+impact.before.toFixed(3)+' → '+impact.after.toFixed(3)+'; bank '+state.bank.toFixed(3)+' and held form consumed';
  }
  return result;
}

export async function setDrill(d,want) {
  const details=d.frame.locator('details.mechanic-controls');
  const toggle=details.locator('[data-drill="toggle"]');
  if ((await toggle.textContent()).endsWith('on')===want) return;
  const summary=details.locator('summary');
  if (!await details.evaluate(el=>el.open)) await summary.press('Enter');
  await toggle.press('Enter');
  await summary.press('Enter');
}

export async function manual(d,uid) {
  await d.aim(.55,-2.5);
  await d.advance(22);
  await setDrill(d,true);
  const interactive=await d.frame.evaluate(uid=>['orrery','mass','umbral','phase','sanguine','rune','double','replay','ricochet','servos'].includes(app.combat.mechanics.auto.presetOf(uid)?.passive),uid);
  if(interactive) {
    await d.aim(.55,-2.5);
    await d.advance(13);
    await d.aim(1.1,-4.8);
    await d.advance(13);
  }
  for(let i=0;i<36;i++){
    if(await d.frame.evaluate(()=>(app.combat.mechanics.systems.stance.active.get('caster')?.bank??0)>0)) break;
    await d.advance(5);
  }
  await setDrill(d,false);
  await d.advance(3);
  await d.clickArm();
}
