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
  if(p.element==='earth') {
    const solid=r.ridges[1],from=[solid.x,0,solid.z-1.8],to=[solid.x,0,solid.z+1.8];
    const height=s.worldshape.heightAt(r.position);
    if(s.worldshape.blocked(from,to) && s.worldshape.movementBlocked(from,to,.35) && height>0)
      out.payoff=r.ridges.length+' physical ridges block traversal and line of sight; center ramp '+round(height)+' m';
  } else if(p.current) {
    const [x,,z]=r.position,[dx,,dz]=r.direction, from=[x,0,z],to=[x+.35*dz,0,z-.35*dx];
    const adjusted=s.worldshape.move(from,to);
    if(dist(adjusted,to)>.08) out.payoff='Normal movement resolver, 0.35 m cross-current step displaced '+round(dist(adjusted,to))+' m downstream; floor '+round(adjusted[1])+' m';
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
