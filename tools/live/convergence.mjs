// Arm uses a Worldshaping input to create each ingredient. The finale target
// formation is a disclosed deterministic encounter input. It never supplies the
// player's cast, ingredient, reaction, or outgoing damage.
import {stage as stageFinal,observe as observeFinal} from '../review-fixtures/convergence.mjs';

const terrain = {
  fire:'the-scorched-kingdom', frost:'glaciers-dominion', storm:'stormground',
  water:'the-living-floodplain', earth:'continental-uprising', crystal:'the-glass-labyrinth',
  poison:'blight-territory', holy:'consecrated-ground', shadow:'the-endless-dusk',
  arcane:'leyline-dominion', illusion:'unreliable-reality', time:'epoch-overlap',
  motion:'kinetic-landscape', tech:'nanoforge-territory', force:'bastion-geometry'
};

export async function manual(d,uid) {
  const element=await d.frame.evaluate(id=>app.combat.mechanics.auto.presetOf(id).ingredientExample || 'water',uid);
  const producer='mechanics/worldshape/'+terrain[element];
  await d.select(producer);
  await d.clickArm();
  await d.advance(2);
  await d.aim(-4.5,-1);
  await d.advance(36);
  const live=await d.frame.evaluate(id=>[...app.combat.manager.regions.values()].some(r=>r.sourceUid===id),producer);
  if(!live) throw Error('Worldshaping prerequisite did not produce '+element+' with '+producer);
  await d.select(uid);
  await d.clickArm();
  await d.advance(2);
  await d.aim(uid.endsWith('sacred-concordance')?0:1,uid.endsWith('sacred-concordance')?-1.8:-3);
}

export function stage(ctx) {
  const {app,m,p,state}=ctx;
  state.shieldBefore ??= m.entities.get('caster').shields || 0;
  if(p.beats) stageFinal(ctx,false);
  else state.enemies ??= app.dummies.ownSlots.map(({dummy})=>app.combat._dummyId(dummy));
}

export function observe(ctx) {
  const {p,s,m,items,state,mode}=ctx;
  const element=p.ingredientExample || 'water';
  const phase={};
  const charge=items.find(i=>i.kind==='anticipation' && i.data.uid===p.uid);
  if(charge && m.tick-charge.start>=s.t(p.anticipation*.45)) {
    const r=s.convergence.ingredients(p,charge.data.position).find(r=>r.element===element);
    if(r) {
      state.source={id:r.id,uid:r.sourceUid};
      phase.trigger=element+' ingredient '+r.id+' from '+r.sourceUid+' in charge radius';
    }
  }
  const rig=items.find(i=>i.kind==='convergence' && i.data.uid===p.uid);
  if(!rig || !state.source) return phase;
  const impact=m.recentEvents.findLast(e=>e.type==='terrain-impact' && e.abilityUid===p.uid && e.castId===rig.data.id && e.consumeRegions.includes(state.source.id));
  if(!impact || m.regions.has(state.source.id)) return phase;
  const reaction=m.log.find(r=>r.sourceEventIds.includes(impact.eventId) && r.elements.includes(element));
  if(!reaction) return phase;
  const age=m.tick-rig.start;
  if(p.beats) {
    const final=observeFinal(ctx);
    if(final.payoff) {
      phase.payoff=final.payoff+'; consumed '+state.source.id;

    }
    return phase;
  }
  if(age<s.t(.27)) return phase;
  const hits=m.recentEvents.filter(e=>e.type==='hit' && e.abilityUid===p.uid && e.castId===impact.castId && e.targetIds.length);
  const summary=reaction.kind+' consumed '+state.source.id;
  if(!p.pattern) {phase.payoff=summary;return phase;}
  if(p.element==='holy') {
    const shield=m.entities.get('caster').shields;
    if(shield>state.shieldBefore) phase.payoff=summary+'; caster shield '+state.shieldBefore+' → '+shield;
    return phase;
  }
  if(!hits.length) return phase;
  const struck=hits.flatMap(e=>e.targetIds).join(', ');
  if(['nature','cosmic','wind'].includes(p.element)) {
    const echo=m.recentEvents.find(e=>e.type==='terrain-impact' && e.abilityUid===p.uid && e.depth===1 && e.element===element);
    if(echo) phase.payoff=summary+'; '+struck+' hit, '+element+' relayed by '+echo.eventId;
  } else if(['sound','poison'].includes(p.element)) {
    const echo=m.recentEvents.find(e=>e.type==='hit' && e.abilityUid===p.uid && e.castId.includes(':response:') && e.targetIds.length);
    if(echo) phase.payoff=summary+'; secondary strike '+echo.damage+' to '+echo.targetIds.join(', ');
  } else phase.payoff=summary+'; '+hits[0].damage+' shaped hit to '+struck;
  return phase;
}
