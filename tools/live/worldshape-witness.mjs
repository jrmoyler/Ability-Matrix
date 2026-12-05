// Named opponents supply the indicated attacks. These are ordinary UCSM
// events. Health, shield, status removal, rebounds and field hits are observed
// after the frame and are never written by the witness.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const round=n=>Number(n.toFixed(3));
const got=(entity,tag)=>entity?.statuses.some(st=>st.tag===tag);
export function prepare({app,m,p,state},r){
  const owner=m.entities.get('caster'), dummy=app.dummies.ownSlots[0]?.dummy;
  if(!dummy||!r)return;
  const source=m.entities.get(app.combat._dummyId(dummy));
  if(!source)return;
  const fire=(name,target,type,element,damage)=>m.submit({
    eventId:r.id+':witness:'+name,abilityUid:'review/'+name,ownerId:source.id,
    teamId:source.teamId,targetIds:[target],type,element,damage,sourcePosition:[...source.position]
  });
  if(p.element==='sound'){
    const near=dist(owner.position,r.position)<p.radius*.44;
    const key=near?'inner-tone':'outer-tone';
    if(!state[key] && source.alive && m.tick-r.formedTick>2){
      state[key]={hp:owner.health,sourceHp:source.health,source:source.id};
      fire(key,'caster','hit','sound',.2);
    }
  }else if(p.element==='light' && !state.shaded){
    fire('conceal-target',source.id,'status','shadow',null);state.shaded=true;
  }else if(p.element==='holy' && !state.chilled){
    fire('chill-owner','caster','status','frost',null);state.chilled=true;
  }else if(p.element==='nature' && !state.water && m.tick>=r.formedTick+p.pulse*m.budget.tickRate+2){
    state.water={hp:source.health,source:source.id};
    const [x,,z]=r.position;
    m.submit({eventId:r.id+':witness:rain',abilityUid:'review/fringe-rain',ownerId:source.id,
      teamId:source.teamId,type:'terrain-impact',element:'water',position:r.position,
      shape:{kind:'disc',x,z,r:.6}});
  }else if(p.element==='cosmic' && !state.shot){
    const shot=app.combat.mechanics.threats.find(t=>!t.targetAnchorId && dist(t.end,owner.position)>.91);
    if(shot)state.shot={id:shot.id,hp:owner.health,end:[...shot.end],at:[...owner.position],impact:shot.impact};
  }
}
export function evidence({m,p,state},r){
  const owner=m.entities.get('caster'),previous=state.before.caster;
  if(p.element==='sound'){
    const outer=state['outer-tone'],inner=state['inner-tone'];
    const echo=m.recentEvents.find(e=>e.abilityUid===p.uid && e.tags.includes('chamber-echo') && e.targetIds.includes(outer?.source));
    const damp=m.recentEvents.find(e=>e.abilityUid==='review/inner-tone' && Math.abs(e.damageByTarget?.caster-.1)<1e-6);
    if(echo && outer && m.entities.get(outer.source).health<outer.sourceHp)state.echo='outer echo '+round(echo.damage)+' to '+outer.source;
    if(damp && inner && owner.health<=inner.hp-.099 && state.echo)return state.echo+'; matching 0.2 sound inside baffles spent only 0.1 HP ('+round(inner.hp)+' → '+round(owner.health)+')';
  }else if(p.element==='nature'){
    const added=state.water;
    const hit=m.recentEvents.find(e=>e.abilityUid===p.uid && e.type==='hit' && e.targetIds.includes(added?.source));
    const foe=m.entities.get(added?.source);
    if(hit && foe.health<added.hp && dist(foe.position,r.position)>p.radius*.53 && got(foe,'entangled'))
      return 'First dry pulse missed fringe; rain extended root reach to '+round(dist(foe.position,r.position))+' m: '+foe.id+' entangled, HP '+round(added.hp)+' → '+round(foe.health);
  }else if(p.element==='light'){
    for(const entity of m.entities.values()) {
      if(state.before[entity.id]?.statuses.includes('obscured') && !got(entity,'obscured') && got(entity,'illuminated') && state.hit)
        return 'Rotating light lane stripped obscured and illuminated '+entity.id+'; '+state.hit;
    }
  }else if(p.element==='holy'){
    if(previous?.statuses.includes('chilled') && !got(owner,'chilled') && state.shield)
      return 'Liturgy cleansed chilled and supplied '+state.shield;
  }else if(p.element==='poison'){
    const first=m.entities.get(state.host),second=m.entities.get(state.secondary);
    const hits=m.recentEvents.filter(e=>e.abilityUid===p.uid && e.type==='hit');
    if(first && second && hits.some(e=>e.targetIds.includes(first.id) && !e.targetIds.includes(second.id)) && hits.some(e=>e.targetIds.includes(second.id)) && got(second,'poisoned'))
      return 'Infected host '+first.id+' spread poison to '+second.id+' at '+round(dist(second.position,r.position))+' m, beyond the 1.7 m initial infection radius; HP '+round(second.health);
  }else if(p.element==='cosmic'){
    const shot=state.shot;
    if(shot && m.tick>shot.impact+1 && owner.health===shot.hp && state.hit)
      return 'Real drill endpoint bent '+round(dist(shot.at,shot.end))+' m from player; caster kept '+round(owner.health)+' HP, seam '+state.hit;
  }
  return null;
}
export const witnessed=new Set(['sound','nature','light','holy','poison','cosmic']);
