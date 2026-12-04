// Both controls use the same simulation and fixed arena clock. When a field
// needs a participant, the named live training dummy walks into the field after
// legal placement. No fixture calls worldshape.activate or edits the output ledger.
import { stage as domainSetup, observe as domainProof } from '../review-fixtures/worldshape.mjs';

const round = value => Number(value.toFixed(3));
const dist = (a,b) => Math.hypot(a[0]-b[0], a[2]-b[2]);
const fieldOf = ({s,p}) => [...s.worldshape.regions.values()].find(r=>r.uid===p.uid);
function entities(m) {
  return Object.fromEntries([...m.entities.values()].map(e=>[e.id,{
    health:e.health, shield:e.shields, pos:[...e.position], statuses:e.statuses.map(st=>st.tag)
  }]));
}

export function stage(ctx) {
  const {app,m,mode,p,state}=ctx;
  state.before=entities(m);
  state.bodyPosition=app.character.position.toArray();
  state.speed=app.locomotion.velocity.length();
  state.clock=app.elapsed;
  if (!state.ready) {
    // No caster may place a ridge through an occupied body.
    app.dummies.ownSlots.forEach(({dummy},i)=>dummy.place((i-1)*3.5,-9.2,0));
    state.ready=true;
    state.clearedBuildSite=true;
  }
  if (p.domain && mode==='arm' && p.element!=='shadow') domainSetup(ctx);
  const r=fieldOf(ctx);
  if (!r || state.placed || p.domain) return;
  const slot=app.dummies.ownSlots.find(({dummy})=>dummy.alive);
  if (!slot) return;
  const [dx,,dz]=r.direction, side=p.element==='sound'?2.05:0.17;
  const [x,,z]=r.position;
  slot.dummy.place(x+dz*side+.32*dx, z-dx*side+.32*dz,0);
  state.placed=true;
}

export function observe(ctx) {
  const {app,s,m,p,items,state}=ctx;
  const out=p.domain ? domainProof(ctx) : {};
  const charge=items.find(i=>i.kind==='anticipation' && i.data.uid===p.uid);
  if(charge && !s.worldshape.placement(charge.data).reason && m.tick-charge.start>=s.t(p.anticipation*.55)) {
    out.trigger=p.name+' legal build site at '+charge.data.position.map(round).join(', ')+'; '+s.actor('caster').energy.toFixed(1)+' energy remaining';
  }
  const r=fieldOf(ctx);
  if (!r) return out;
  const hits=m.recentEvents.filter(e=>e.abilityUid===p.uid && e.type==='hit' && e.tick>=r.formedTick && e.targetIds.length);
  for (const hit of hits.slice(-4)) {
    for(const id of hit.targetIds) {
      const before=state.before[id], now=m.entities.get(id);
      if(before && now && before.health+before.shield>now.health+now.shields) {
        state.hit=id+' vitality '+round(before.health+before.shield)+' → '+round(now.health+now.shields);
        state.contactTick=m.tick;
      }
    }
  }
  const caster=m.entities.get('caster'), prev=state.before.caster;
  if(prev && caster.shields>prev.shield) state.shield='caster shield '+round(prev.shield)+' → '+round(caster.shields);
  if(prev && caster.health>prev.health) state.heal='caster health '+round(prev.health)+' → '+round(caster.health);
  if(p.domain) {
    if (out.payoff) {
      if(p.element==='blood' && !state.heal || p.element==='force' && !state.shield) delete out.payoff;
      else if(state.hit || state.heal || state.shield) out.payoff += ' · '+[state.hit,state.heal,state.shield].filter(Boolean).join(' · ');
    }
    return out;
  }
  if (m.tick<r.formedTick+6) return out;
  const dt=app.elapsed-state.clock;
  const from=state.bodyPosition,to=app.character.position.toArray(),v=app.locomotion.velocity;
  const intended=[from[0]+v.x*dt,0,from[2]+v.z*dt];
  const delta=dist(from,to), speed=v.length();
  if (delta>.005 && dist(from,r.position)<p.radius) state.walked=(state.walked||0)+delta;
  if(p.element==='earth'||p.element==='crystal'){
    const blocked=s.worldshape.movementBlocked(from,intended,.4);
    if(blocked && speed>.5 && dist(to,intended)>.009 && state.walked>.03){
      state.coverContact={at:to.map(round),attempt:intended.map(round),walked:round(state.walked)};
    }
    if(state.coverContact) out.payoff='Arena movement: walked '+state.coverContact.walked+' m within the field before the ridge stopped the body at '+state.coverContact.at.join(', ')+' (requested '+state.coverContact.attempt.join(', ')+'); '+r.ridges.length+' standing colliders';
  } else if(p.current){
    const residual=[to[0]-intended[0],to[2]-intended[2]];
    const downstream=residual[0]*r.direction[0]+residual[1]*r.direction[2];
    const requested=dist(from,intended);
    if(requested>.005 && downstream>0 && Math.abs(downstream-p.current*requested)<.002){
      state.currentTravel=(state.currentTravel||0)+downstream;
      if(state.currentTravel>.12)
        out.payoff='WASD drove the player '+round(state.walked)+' m through the field; measured '+round(state.currentTravel)+' m extra downstream displacement beyond the locomotion input; elevation '+round(to[1])+' m';
    }
  } else if(p.element==='frost'){
    const braking=(state.speed-speed)/dt;
    if(!app.locomotion.moving && state.speed>.65 && speed>.1 && braking>0 && dist(from,r.position)<p.radius){
      const dry=app._vendorHost.settings.move.deceleration;
      if(Math.abs(braking-dry*.5)<.1) out.payoff='After movement key release on the shelf: player speed '+round(state.speed)+' → '+round(speed)+' m/s. Braking '+round(braking)+' m/s²; ordinary ground '+dry+' m/s²; '+r.ridges.length+' cover ridges';
    }
  } else if(p.element==='holy' && state.shield) out.payoff=state.shield;
  else if(state.hit && m.tick>=state.contactTick+2) out.payoff=p.name+' '+state.hit+' · field persists through tick '+r.expiresTick;
  return out;
}

// The manual dusk route walks into a gate using the keyboard. Record the actual
// traversal cue in observe(). Other final profiles identify their deterministic
// attacker and prerequisite spell in tools/review-fixtures/worldshape.mjs.
export async function manual(d,uid) {
  await d.aim(1,-3);
  if(!uid.endsWith('/the-endless-dusk')) return;
  await d.advance(24);
  for(let i=0;i<65;i++) {
    const info=await d.frame.evaluate(()=>{
      const h=app.combat.mechanics,s=h.systems;
      const r=[...s.worldshape.regions.values()].find(r=>r.uid.endsWith('/the-endless-dusk'));
      if(!r || [...h.presentation.items.values()].some(i=>i.data.domainBeat==='traverse'))return null;
      const gate=r.position.map((v,i)=>v+(i===0?-1.8*r.direction[2]:i===2?1.8*r.direction[0]:0));
      const v=app.camera.getWorldDirection(app.character.position.clone()); v.y=0; v.normalize();
      const x=gate[0]-app.character.position.x,z=gate[2]-app.character.position.z;
      const f=x*v.x+z*v.z,side=x*(-v.z)+z*v.x;
      return Math.abs(f)>Math.abs(side)?(f>0?'w':'s'):(side>0?'d':'a');
    });
    if(!info)break;
    await d.page.keyboard.down(info);
    try {await d.advance(2);} finally {await d.page.keyboard.up(info);}
  }
}

// Both manual and one-click routes receive identical keyboard follow-through.
export async function exercise(d,uid) {
  const slug=uid.split('/').at(-1);
  const walking=['continental-uprising','the-glass-labyrinth','glaciers-dominion','the-living-floodplain','jetstream-province'];
  if(!walking.includes(slug)) return;
  let formed=false;
  for(let attempt=0;attempt<35;attempt++) {
    await d.advance(4);
    formed=await d.frame.evaluate(id=>[...app.combat.mechanics.systems.worldshape.regions.values()].some(r=>r.uid===id),uid);
    if(formed)break;
  }
  if(!formed) throw Error('No live terrain after the input for '+uid);
  await d.frame.evaluate(()=>window.focus());
  // Actual arena click gives the child frame keyboard focus. The mechanic's
  // one-shot aim is consumed by this point.
  await d.aim(0,-2);
  await d.advance(2);
  for(let n=0;n<35;n++){
    const aim=await d.frame.evaluate(slug=>{
      const s=app.combat.mechanics.systems,r=[...s.worldshape.regions.values()].at(-1);
      if(!r)return null;
      const cover=slug==='the-glass-labyrinth'||slug==='continental-uprising';
      const body=app.character.position;
      const target=cover?[...r.ridges].sort((a,b)=>Math.hypot(body.x-a.x,body.z-a.z)-Math.hypot(body.x-b.x,body.z-b.z))[0]:{x:r.position[0],z:r.position[2]};
      const cam=app.camera.getWorldDirection(body.clone());cam.y=0;cam.normalize();
      const x=target.x-body.x,z=target.z-body.z;
      const forward=x*cam.x+z*cam.z,side=x*(-cam.z)+z*cam.x;
      return Math.abs(forward)>Math.abs(side)?(forward>0?'w':'s'):(side>0?'d':'a');
    },slug);
    if(!aim)break;
    await d.page.keyboard.down(aim);
    let status;
    try{status=await d.advance(3);}finally{await d.page.keyboard.up(aim);}
    if(slug==='glaciers-dominion' && n>=3) status=await d.advance(2);
    if(status.done)break;
  }
}
