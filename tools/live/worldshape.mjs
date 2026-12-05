// Both controls use the same simulation and fixed arena clock. When a field
// needs a participant, the named live training dummy walks into the field after
// legal placement. No fixture calls worldshape.activate or edits the output ledger.
import { prepare, evidence, witnessed } from './worldshape-witness.mjs';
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
    app.dummies.ownSlots.forEach(({dummy},i)=>dummy.place((i-1)*3.5,i===1?-7.5:-9.2,0));
    state.ready=true;
    state.clearedBuildSite=true;
  }
  const r=fieldOf(ctx);
  if (p.domain && mode==='arm') {
    if(['blood','arcane','force'].includes(p.element)) {
      if(r && !state.placed){
        const slot=app.dummies.ownSlots.find(({dummy})=>dummy.alive);
        if(slot){
          slot.dummy.place(r.position[0]+.29*r.direction[0],r.position[2]+.29*r.direction[2],0);
          state.placed=true;
        }
      }
    } else if(p.element!=='shadow') domainSetup(ctx);
  }
  if (r && p.element==='void') {
    const owned=[...m.regions.values()].find(v=>v.teamId==='targets' &&
      ['review/rune-construct','sandbox/domain-arcane'].includes(v.sourceUid));
    if(owned)state.hostileImprint={id:owned.id,expiry:owned.expiresTick};
  }
  if (r && p.element==='time' && r.recorded?.length)
    state.recorded=r.recorded.map(v=>[...v]);
  if (!r || p.domain) return;
  if(state.placed){prepare(ctx,r);return;}
  const slot=app.dummies.ownSlots.find(({dummy})=>dummy.alive);
  if (!slot) return;
  const [dx,,dz]=r.direction, side=p.element==='nature'?2.85:p.element==='poison'?.65:0.17;
  const [x,,z]=r.position;
  slot.dummy.place(x+dz*side+.32*dx, z-dx*side+.32*dz,0);
  if(p.element==='poison'){
    const other=app.dummies.ownSlots[1].dummy;
    other.place(x+dz*2.05+.32*dx,z-dx*2.05+.32*dz,0);
    state.host=app.combat._dummyId(slot.dummy);
    state.secondary=app.combat._dummyId(other);
  }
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
    if(out.payoff && p.element==='void'){
      const old=state.hostileImprint;
      if(!old || old.expiry<=m.tick || m.regions.has(old.id))delete out.payoff;
      else out.payoff+=' · removed '+old.id+' before tick '+old.expiry;
    }
    if(out.payoff && p.element==='time'){
      if(!r.restored || !state.recorded?.length)delete out.payoff;
      else out.payoff+=' · restored causeway, recorded at '+state.recorded[0].map(round).join(', ');
    }
    if(out.payoff && p.element==='tech'){
      const victim=r.lockId;
      const shots=m.recentEvents.filter(e=>e.abilityUid===p.uid && e.type==='hit' && e.targetIds.includes(victim));
      if(!shots.some(e=>Math.abs(e.damage-p.damage)<.0001) || !shots.some(e=>Math.abs(e.damage-p.damage*2.1)<.0001))delete out.payoff;
      else out.payoff+=' · same lock '+victim+' from '+round(p.damage)+' to '+round(p.damage*2.1);
    }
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
    if(state.coverContact) {
      const contact = 'Walked '+state.coverContact.walked+' m before the ridge stopped the body at '+state.coverContact.at.join(', ')+'; '+r.ridges.length+' solid colliders';
      if (p.element === 'earth') out.payoff = contact;
      else {
        for (const ability of app.combat._tracked) {
          const meta = app.combat._meta.get(ability), hit = meta?.reflection;
          if (meta?.uid !== 'codex/caustic' || hit?.field !== p.uid) continue;
          const x = ability.position.x - hit.point[0], z = ability.position.z - hit.point[2];
          const along = x * hit.direction[0] + z * hit.direction[2];
          const incoming = hit.incident[0] * hit.normal[0] + hit.incident[2] * hit.normal[2];
          const outgoing = hit.direction[0] * hit.normal[0] + hit.direction[2] * hit.normal[2];
          if (along > 0.55 && Math.abs(incoming + outgoing) < 0.001) {
            out.payoff = contact+'; Caustic Cast crossed '+round(along)+' m on the reflected ray. Incident ['+hit.incident.map(round)+'], facet ['+hit.point.map(round)+'], outgoing ['+hit.direction.map(round)+']';
          }
        }
      }
    }
  } else if (p.style === 'scorched') {
    const dx = r.position[0] - intended[0], dz = r.position[2] - intended[2];
    const distance = Math.hypot(dx,dz);
    const requested = dist(from,intended), inward = distance > 0
      ? ((to[0]-intended[0])*dx + (to[2]-intended[2])*dz)/distance : 0;
    if (requested > 0.01 && inward > 0.001 && distance < p.radius*0.6) {
      state.draft = (state.draft || 0) + inward;
      if (state.draft > 0.08 && state.hit)
        out.payoff = 'WASD travelled '+round(state.walked)+' m through the thermal inflow; the player moved '+round(state.draft)+' m toward the fissure beyond requested motion; '+state.hit;
    }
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
  } else if(witnessed.has(p.element)){
    const proof=evidence(ctx,r);if(proof)state.rule=proof;
    if(state.rule)out.payoff=state.rule;
  }
  else if(state.hit && m.tick>=state.contactTick+2) out.payoff=p.name+' '+state.hit+' · field persists through tick '+r.expiresTick;
  return out;
}

// The manual dusk route walks into a gate using the keyboard. Record the actual
// traversal cue in observe(). Other final profiles identify their deterministic
// attacker and prerequisite spell in tools/review-fixtures/worldshape.mjs.
export async function manual(d,uid) {
  await d.aim(1,-3);
  const blood=uid.endsWith('/the-crimson-biome'), relay=uid.endsWith('/leyline-dominion');
  if(!blood && !relay && !uid.endsWith('/the-endless-dusk')) return;
  await d.advance(26);
  if(blood){
    const {drill}=await import('./counter.mjs');
    await drill(d,true);
    try{
      for(let i=0;i<80;i++){if((await d.advance(3)).done)break;}
    }finally{await drill(d,false);}
    return;
  }
  if(relay){
    await d.select('codex/pollen');
    await d.clickArm();
    await d.frame.waitForFunction(() => app.slot?.uid === 'codex/pollen' && app.activeAim.isArmed);
    await d.advance(3);await d.aim(1,-3);
    return;
  }
  await d.frame.evaluate(()=>window.focus());
  await d.aim(0,-2);
  for(let i=0;i<65;i++) {
    const info=await d.frame.evaluate(()=>{
      const h=app.combat.mechanics,s=h.systems;
      const r=[...s.worldshape.regions.values()].find(r=>r.uid.endsWith('/the-endless-dusk'));
      if(!r || [...h.presentation.items.values()].some(i=>i.data.domainBeat==='traverse'))return null;
      const body=app.character.position;
      const gate=[-1,1].map(sign=>[r.position[0]+sign*1.8*r.direction[2],0,r.position[2]-sign*1.8*r.direction[0]])
        .sort((a,b)=>Math.hypot(a[0]-body.x,a[2]-body.z)-Math.hypot(b[0]-body.x,b[2]-body.z))[0];
      const v=app.camera.getWorldDirection(app.character.position.clone()); v.y=0; v.normalize();
      const x=gate[0]-app.character.position.x,z=gate[2]-app.character.position.z;
      const f=x*v.x+z*v.z,side=x*(-v.z)+z*v.x;
      return Math.abs(f)>Math.abs(side)?(f>0?'w':'s'):(side>0?'d':'a');
    });
    if(!info)break;
    await d.keyDown(info);
    try {await d.advance(2);} finally {await d.keyUp(info);}
  }
}

// Both manual and one-click routes receive identical keyboard follow-through.
export async function exercise(d,uid) {
  const slug=uid.split('/').at(-1);
  const walking=['the-scorched-kingdom','continental-uprising','the-glass-labyrinth','glaciers-dominion','the-living-floodplain','jetstream-province'];
  const acoustic=slug==='resonant-amphitheater', cosmic=slug==='celestial-fracture';
  if(!walking.includes(slug) && !acoustic && !cosmic) return;
  let formed=false;
  for(let attempt=0;attempt<35;attempt++) {
    await d.advance(4);
    formed=await d.frame.evaluate(id=>[...app.combat.mechanics.systems.worldshape.regions.values()].some(r=>r.uid===id),uid);
    if(formed)break;
  }
  if(!formed) throw Error('No live terrain after the input for '+uid);
  if(cosmic){
    const {drill}=await import('./counter.mjs');
    await drill(d,true);
    try{
      for(let i=0;i<90;i++){if((await d.advance(3)).done)break;}
    }finally{await drill(d,false);}
    return;
  }
  if(acoustic)await d.advance(6);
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
    await d.keyDown(aim);
    let status;
    try{status=await d.advance(3);}finally{await d.keyUp(aim);}
    if(slug==='glaciers-dominion' && n>=3) status=await d.advance(2);
    if(status.done)break;
    if(slug==='the-glass-labyrinth' && await d.frame.evaluate(() => review.diagnostic().stateKeys.includes('coverContact'))) break;
  }
  if (slug === 'the-glass-labyrinth') await aimLightAcrossPillar(d);
}

async function aimLightAcrossPillar(d) {
  await d.select('codex/caustic');
  await d.clickArm();
  await d.frame.waitForFunction(() => app.slot?.uid === 'codex/caustic' && app.activeAim.isArmed);
  // The player has just released a movement key on contact with cover. Let
  // braking finish before projecting the next shot from the actual cast origin.
  await d.advance(8);
  const targets = await d.frame.evaluate(() => {
    const origin = app.activeAim.origin;
    const terrain = app.combat.mechanics.systems.worldshape;
    const field = [...terrain.regions.values()].find(r => r.uid.endsWith('/the-glass-labyrinth'));
    if (!field) return [];
    const bounds = app.canvas.getBoundingClientRect();
    const candidates = [];
    for (const ridge of field.ridges) {
      const vx = ridge.x - origin.x, vz = ridge.z - origin.z, length = Math.hypot(vx,vz);
      if (length < 1.6) continue;
      for (const offset of [0, -.45, .45]) {
        const x = vx - offset * vz / length * ridge.r;
        const z = vz + offset * vx / length * ridge.r;
        const scale = (length + 3.2) / Math.hypot(x,z);
        const target = [origin.x + x * scale, origin.z + z * scale];
        const pointer = review.aim(...target);
        if (pointer.x >= 6 && pointer.y >= 6 && pointer.x < bounds.width-6 && pointer.y < bounds.height-6 &&
            document.elementFromPoint(bounds.left + pointer.x, bounds.top + pointer.y) === app.canvas) {
          candidates.push(target);
        }
      }
    }
    return candidates;
  });
  for (const target of targets) {
    const pointer = await d.frame.evaluate(([x,z]) => review.aim(x,z), target);
    await d.frame.locator('#viewport').hover({position:pointer,force:true});
    await d.advance(2);
    const canReflect = await d.frame.evaluate(async () => {
      const { mirrorContact } = await import('/packs/sandbox/src/combat/ucsm/mechanics/GlassReflection.js');
      const terrain = app.combat.mechanics.systems.worldshape;
      const { origin, direction, distance, valid } = app.activeAim;
      if (!valid) return false;
      const hit = mirrorContact(terrain, origin.x, origin.z, direction.x, direction.z, distance);
      if (!hit || distance - hit.distance < 1) return false;
      const approach = [hit.point[0] - direction.x * .002, 0, hit.point[2] - direction.z * .002];
      return !terrain.blocked(origin.toArray(), approach);
    });
    if (canReflect) {
      await d.aim(...target);
      const sample = () => d.frame.evaluate(() => {
        const aim = app.activeAim;
        const beams = [...app.combat._tracked].filter(beam => app.combat._meta.get(beam)?.uid === 'codex/caustic');
        return {armed:aim.isArmed, origin:aim.origin.toArray(), heading:aim.direction.toArray(), distance:aim.distance,
          beams:beams.map(beam => ({origin:beam.origin.toArray(), heading:beam.direction.toArray(),
            front:beam.front, length:beam.length, reflected:app.combat._meta.get(beam).reflection?.point}))};
      });
      const samples = [await sample()];
      for (let tick=0; tick<40; tick+=2) {
        if ((await d.advance(2)).done) return;
        samples.push(await sample());
      }
      throw Error('Light shot did not reflect after the player confirmed: '+JSON.stringify(samples.filter((_,i) => i % 3 === 0)));
    }
  }
  throw Error('No visible legal shot across a Glass Labyrinth pillar');
}
