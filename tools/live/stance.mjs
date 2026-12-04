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
    // Snapshot the stance's authored state separately from its shared bank.
    // Missing signatures remain visible to the independent reviewer.
    state.signatures ??= new Set();
    const n = v => Number(v.toFixed(2));
    const owner = m.entities.get('caster');
    const grant = (name,value) => state.signatures.add(name+'='+value);
    if (held.orbits) grant('orbit order',held.orbits.join(''));
    if (held.heavy !== undefined) grant('mass',held.heavy?'heavy':'light');
    if (held.echo) grant('delayed echo due at',held.echo.due);
    if (held.instability !== undefined) grant('instability',held.instability);
    if (held.bloodMode) grant('blood forge',held.bloodMode+'; precision repayments '+(held.precisionHits??0));
    if (held.runes) grant('rune sequence',held.runes.join('/'));
    if (held.decoyUntil) grant('decoy expiry tick',held.decoyUntil);
    if (held.recording) grant('recorded impacts',held.recording.length);
    if (held.chain) grant('vector chain',held.chain);
    if (held.armMode) grant('servo mode',held.armMode);
    if (held.facetStage) grant('facet stage',held.facetStage+'; shield '+n(owner.shields));
    if (held.airStepUntil>m.tick) grant('air step until',held.airStepUntil);
    if (held.beats!==undefined) grant('cadence beats',held.beats);
    if (held.mutation) grant('venom mutation',held.mutation);
    if (held.sunTrail) grant('trail endpoint',held.sunTrail.end.map(n).join(','));
    for (const ev of m.recentEvents) {
      if (ev.abilityUid!==p.uid || !ev.castId?.startsWith(held.id+':')) continue;
      const parts=ev.castId.slice(held.id.length+1);
      if (/^(root|retort|combo|quake|arc|mutation|juggle|cross)[:]/.test(parts)) {
        grant(parts.split(':')[0],ev.type+' '+ev.targetIds.join(',')+' '+(ev.damage??0));
      }
    }
    state.heldAt ??= m.tick;
    state.entered = true;
    state.bank = held.bank;
    if (held.bank > 0 && m.tick >= state.heldAt+10) result.trigger = p.name+' held; bank '+held.bank.toFixed(3)+' from absorbed damage; caster health '+m.entities.get('caster').health.toFixed(3)+', sovereignty '+s.actor('caster').energy.toFixed(2);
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
    result.payoff=p.name+' released; '+impact.id+' health + shield '+impact.before.toFixed(3)+' → '+impact.after.toFixed(3)+'; bank '+state.bank.toFixed(3)+' and held form consumed. Signature observations: '+([...state.signatures].slice(-12).join('; ') || 'no separate passive observed');
  }
  return result;
}

export async function setDrill(d,want) {
  const details=d.frame.locator('details.mechanic-controls');
  const toggle=d.frame.locator('[data-drill="toggle"]');
  if (!await toggle.count()) throw Error('Missing incoming drill '+JSON.stringify(await d.frame.evaluate(()=>({href:location.href,controls:app.combat.mechanics.controls?.root?.outerHTML?.slice(0,200),connected:app.combat.mechanics.controls?.root?.isConnected,details:[...document.querySelectorAll('details')].map(e=>e.className),match:document.querySelector('[data-drill]')?.outerHTML}))));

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
  const passive = await d.frame.evaluate(id=>app.combat.mechanics.auto.presetOf(id).passive,uid);
  if (['ember','tide','cadence','venom','horizon','chain'].includes(passive)) {
    // Distinct standard casts go through player Arm + actual projected clicks.
    // For combo-only forms, aim long so their area burst is the only close hit.
    const attacks = ['codex/permafrost','codex/solarlash','codex/riptide'];
    for (let i=0;i<(passive==='tide'?2:3);i++) {
      const ability=attacks[i];
      await d.select(ability);
      await d.clickArm();
      await d.frame.waitForFunction(uid=>app.slot?.uid===uid && app.activeAim?.isArmed,ability,{timeout:6000});
      await d.aim(...(['ember','tide'].includes(passive) ? [1,-6] : [[.55,-2.5],[3.6,-5.4],[-3.7,-4.2]][i]));
      await d.advance(15);
    }
    await d.select(uid);
  }
  if (passive==='slipstream') {
    await d.page.keyboard.down('KeyD');
    await d.advance(35);
    await d.page.keyboard.up('KeyD');
    await d.page.keyboard.down('KeyA');
    await d.advance(35);
    await d.page.keyboard.up('KeyA');
  }
  for(let i=0;i<36;i++){
    if(await d.frame.evaluate(()=>(app.combat.mechanics.systems.stance.active.get('caster')?.bank??0)>0)) break;
    await d.advance(5);
  }
  await setDrill(d,false);
  await d.advance(3);
  await d.clickArm();
}
