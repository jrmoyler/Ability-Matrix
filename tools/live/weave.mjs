// Player controls build every graph. The labeled opponents stage contact only:
// moving a dummy, walking a rider into a lane or launching an opposing attack.
import * as final from '../review-fixtures/weave.mjs';

const mean = (points) =>
  points.reduce((a, p) => a.map((v, i) => v + p[i] / points.length), [0, 0, 0]);
const vit = (body) => body.health + (body.shields ?? 0);
const fmt = (n) => Number(n.toFixed(3));
const owns = (uid, values) =>
  [...values].filter((a) => a.uid === uid && a.ownerId === 'caster');

function moveDummy(ctx, index, at, yaw = 0) {
  const dummy = ctx.app.dummies.ownSlots[index].dummy;
  dummy.place(at[0], at[2], yaw);
  return ctx.app.combat._dummyId(dummy);
}
function shot(ctx, source, to, damage, extra = {}) {
  return ctx.m.submit({
    type: 'hit',
    ownerId: source,
    teamId: 'targets',
    targetIds: [to],
    abilityUid: 'drill/weave-contact',
    tags: ['projectile'],
    element: 'force',
    damage,
    sourcePosition: ctx.m.entities.get(source).position,
    ...extra,
  });
}
export function stage(ctx) {
  const {m, s, p, state, app} = ctx;
  if (p.uid.endsWith('/cryostasis-mesh') && !state.training) {
    const config=app._vendorHost.settings.dummies;
    state.training={mix:config.mix,range:config.archetypes.runnerRange};
    // Give the target a short visible patrol along the link. Restore the
    // field configuration on reset so other scenarios have their stock actors.
    config.mix={standard:1,runner:2,armored:0,giant:0,caster:0};
    config.archetypes.runnerRange=.7;
  }
  state.prePositions=Object.fromEntries([...m.entities.values()].map(e=>[e.id,[...e.position]]));
  state.previousEvents = new Set(m.recentEvents);
  state.preRouteEvents ??= new Set(m.recentEvents);
  state.before = Object.fromEntries(
    [...m.entities.values()].map((e) => [e.id, vit(e)]),
  );
  if (p.windup) {
    final.stage(ctx);
    return;
  }
  const nodes = owns(p.uid, m.anchors.values());
  const links = owns(p.uid, s.weave.links);
  if (nodes.length !== 3 || links.length !== 3) return;
  if (!state.arena) {
    const positions = nodes.map((n) => n.position),
      mid = mean(positions.slice(0, 2)),
      center = mean(positions);
    const at =
      {
        flood: center,
        'standing-wave': positions[0],
        'stellar-strike': center,
        shatter: positions[0],
      }[p.behavior] ?? mid;
    const yaw=p.uid.endsWith('/cryostasis-mesh')
      ? Math.atan2(positions[0][2]-positions[1][2],positions[1][0]-positions[0][0]) : 0;
    const first = moveDummy(ctx, 0, at,yaw);
    const second = moveDummy(ctx, 1, [at[0], 0, at[2] - 1.25]);
    // Give the frost target enough ordinary shield to survive two independent
    // lane contacts. Its normal damage, chill, freeze and expiry still run.
    if (p.uid.endsWith('/cryostasis-mesh')) m.entities.get(first).shields += 1.5;
    // The current moves living bodies. The shield lets the witness survive
    // simultaneous flood and link damage long enough to measure displacement.
    if (p.behavior === 'flood') {
      m.entities.get(first).shields += 3;
      state.prePositions[first] = [...at];
    }
    state.arena = {
      mid,
      center,
      first,
      second,
      tick: m.tick,
      nodes: nodes.map((n) => n.id),
      oldHealth: m.entities.get('caster').health,
    };
    if (
      ['draft', 'shadow-step', 'root-conduit', 'sanctuary'].includes(p.behavior)
    )
      app.character.position.set(...mid);
    if (['shatter','flood'].includes(p.behavior)) {
      const [x0,,z0]=positions[0], [x1,,z1]=positions[1], length=Math.hypot(x1-x0,z1-z0);
      const tx=(x1-x0)/length,tz=(z1-z0)/length;
      const point=(along,across)=>[mid[0]+along*tx-across*tz,0,mid[2]+along*tz+across*tx];
      const thirdSide=(center[0]-mid[0])*(-tz)+(center[2]-mid[2])*tx;
      // Approach the first facet from outside the triangle. Starting behind
      // another facet can produce a genuine but nearly normal-incidence ray.
      const outside=thirdSide<0?1:-1;
      const shooter=point(-2,outside), target=point(4,-2*outside);
      state.arena.shooter=moveDummy(ctx,2,shooter);
      state.arena.aim=target;
      app.character.position.set(...target);
    }
    if (p.behavior === 'draft') {
      // Two identical Chain Arc casts are launched together. Only the first
      // starts inside the observed link. Neither cast changes the wind state.
      const origin = app.character.position.clone().set(...mid);
      const dir = origin.clone().set(positions[1][0]-positions[0][0],0,positions[1][2]-positions[0][2]).normalize();
      const outside = origin.clone().addScaledVector(dir.clone().set(-dir.z,0,dir.x), 8);
      state.draftShots = [origin,outside].map(o=>app.abilities.cast(o,dir,8,'chain'));
    }
    if (p.behavior === 'chain') {
      // An actual hostile command in its windup is the interruption target.
      const pending=s.command({family:'worldshape',ownerId:second,position:[at[0]+3,0,at[2]-1.25]});
      state.arena.charge=pending.id;
    }
    if (p.behavior === 'quake') {
      // Clear the summit before the witness steps onto it. Otherwise normal
      // character collision pushes the caster off the small triangle.
      moveDummy(ctx, 0, [center[0]+4,0,center[2]]);
      moveDummy(ctx, 1, [center[0]-4,0,center[2]]);
      moveDummy(ctx, 2, [center[0],0,center[2]-4]);
      app.character.position.set(...center);
    }
    if (p.behavior === 'root-conduit') shot(ctx, second, 'caster', 0.25);
    return;
  }
  if (state.struck || m.tick - state.arena.tick < 4) return;
  const a = state.arena;
  if (['shatter','flood'].includes(p.behavior) && !state.transitFired) {
    shot(ctx,a.shooter,'caster',.2);
    state.transitFired=true;
    return;
  }
  if (p.behavior === 'shatter') {
    const at = nodes[0].position;
    m.submit({
      type: 'terrain-impact',
      ownerId: a.second,
      teamId: 'targets',
      abilityUid: 'drill/weave-breaker',
      element: 'force',
      position: at,
      shape: {kind: 'disc', x: at[0], z: at[2], r: 0.25},
      intensity: 2,
    });
  }
  if (p.behavior === 'sanctuary') shot(ctx, a.second, 'caster', 0.2);
  if (p.behavior === 'equilibrium') {
    const point = links[0].fieldPoint;
    const c = m.entities.get('caster').position;
    const src = point.map((v, i) => 2 * v - c[i]);
    moveDummy(ctx, 1, src);
    shot(ctx, a.second, 'caster', 0.2, {sourcePosition: src});
  }
  state.struck = true;
}

export function observe(ctx) {
  const {p, m, s, state, app} = ctx;
  if (p.windup) {
    const phases = final.observe(ctx);
    state.contact ??= {};
    const caster=m.entities.get('caster');
    for(const e of m.recentEvents) {
      if(state.previousEvents.has(e) || e.type!=='hit') continue;
      if(e.abilityUid===p.uid && e.tags.includes('circuit-contact')) {
        for(const id of e.targetIds) {
          const body=m.entities.get(id);
          if(body && state.before[id]>vit(body)) {
            state.contact.damage={id,source:e.castId,before:state.before[id],after:vit(body)};
          }
        }
      }
      if(e.abilityUid==='practice/circuit-probe') {
        state.contact.probe={incoming:e.damage,retained:e.targetIds.includes('caster'),
          before:state.before.caster,after:vit(caster)};
      }
    }
    if(!phases.payoff) return phases;
    const {damage,probe}=state.contact;
    if(['compiled-rune','distributed-volley','compression','transfusion'].includes(p.behavior)){
      if(!damage) { delete phases.payoff; return phases; }
      phases.payoff+='; committed '+damage.source+' reduced '+damage.id+' vitality '+fmt(damage.before)+' → '+fmt(damage.after)+'.';
    }
    if(p.behavior==='null-seam' || p.behavior==='compression') {
      const nullified=p.behavior==='null-seam';
      if(!probe || (nullified ? probe.retained || probe.before!==probe.after : !probe.retained || probe.after>=probe.before)){
        delete phases.payoff; return phases;
      }
      phases.payoff+=' Incoming '+fmt(probe.incoming)+'; caster vitality '+fmt(probe.before)+' → '+fmt(probe.after)+'.';
    }
    return phases;
  }
  const anchors = owns(p.uid, m.anchors.values());
  const links = owns(p.uid, s.weave.links);
  const result = {};
  if (links.length && anchors.length >= 2)
    result.trigger =
      anchors.length +
      ' placed anchors form ' +
      links.length +
      ' live links; first link ' +
      links[0].id;
  const a = state.arena;
  if (!a) return result;
  const caster = m.entities.get('caster');
  if (['shatter','flood'].includes(p.behavior)) {
    const shot=m.recentEvents.findLast(e=>!state.preRouteEvents.has(e) && e.abilityUid==='drill/weave-contact' && e.weaveRoutes?.length);
    const route=shot?.weaveRoutes.find(r=>r.uid===p.uid && r.target==='caster' && r.recipient!=='caster');
    if(route && caster.health===a.oldHealth){
      state.transit='Projectile crossed ['+route.kink.map(fmt)+'] toward ['+a.aim.map(fmt)+'], bent to ['+route.endpoint.map(fmt)+']; caster retained '+fmt(caster.health)+' HP.';
    }
  }
  if (p.behavior === 'quake') {
    const ground=s.worldshape.heightAt(a.center);
    if (ground>.6 && Math.abs(app.character.position.y-ground)<.025) {
      result.payoff='Closed triangle lifts the caster and walkable ground to '+fmt(ground)+' m at '+a.center.map(fmt).join(', ')+'. Outside remains '+fmt(s.worldshape.heightAt([10,0,10]))+' m.';
    }
    return result;
  }
  if (p.uid.endsWith('/cryostasis-mesh')) {
    const target=m.entities.get(a.first);
    const cold=target.statuses.find(s=>s.tag==='chilled');
    const runner=app.dummies.ownSlots[0].dummy;
    if (cold && cold.stacks===1 && !state.firstChill) {
      state.firstChill={tick:m.tick,speed:s.speed(target.id),at:runner.position.toArray()};
    }
    if (state.firstChill && target.statuses.some(s=>s.tag==='brittle') && s.speed(target.id)===0) {
      const point=runner.position.toArray();
      state.frozen ??= {tick:m.tick,at:point};
      const drift=Math.hypot(point[0]-state.frozen.at[0],point[2]-state.frozen.at[2]);
      const travel=Math.hypot(point[0]-state.firstChill.at[0],point[2]-state.firstChill.at[2]);
      if (runner.archetype==='runner' && travel>.03 && m.tick-state.frozen.tick>=6 && drift<.001) {
        result.payoff='Shielded runner '+target.id+' slowed to ×'+state.firstChill.speed+' on tick '+state.firstChill.tick+
          ', traveled '+fmt(travel)+' m, then stood at ['+point.map(fmt)+'] for '+(m.tick-state.frozen.tick)+
          ' ticks with brittle exposure and '+fmt(vit(target))+' vitality.';
      }
    }
    return result;
  }
  if (p.behavior === 'draft') {
    const [inside,outside] = state.draftShots ?? [];
    if (s.speed('caster') >= p.draftSpeed && outside?.front > 0.12 &&
        Math.abs(inside.front / outside.front - p.draftSpeed) < .015) {
      result.payoff = 'On-link Chain Arc traveled '+fmt(inside.front)+' m vs '+fmt(outside.front)+
        ' m outside in '+fmt(inside.age)+' s. Caster movement ×'+s.speed('caster')+'.';
    }
  }
  else if (
    p.behavior === 'shadow-step' &&
    caster.statuses.some((status) => status.tag === 'obscured') &&
    Math.hypot(caster.position[0] - a.mid[0], caster.position[2] - a.mid[2]) >
      0.5
  )
    result.payoff =
      'Caster moved from lane midpoint to ' +
      caster.position.map(fmt).join(', ') +
      ' with active concealment.';
  else if (p.behavior === 'root-conduit' && state.before.caster < caster.health)
    result.payoff =
      'Injured caster recovered ' +
      fmt(state.before.caster) +
      ' → ' +
      fmt(caster.health) +
      ' on the connected root.';
  if (['equilibrium', 'sanctuary'].includes(p.behavior)) {
    const hit = m.recentEvents.findLast(
      (e) => !state.preRouteEvents.has(e) && e.abilityUid === 'drill/weave-contact',
    );
    if (hit && state.struck) {
      if (
        p.behavior === 'equilibrium' &&
        !hit.targetIds.includes('caster') &&
        caster.health === a.oldHealth
      )
        result.payoff =
          'The shot missed at the equilibrium point. Removed target and unchanged caster HP ' +
          fmt(caster.health) +
          '.';
      if (
        p.behavior === 'sanctuary' &&
        Math.abs(hit.damageByTarget?.caster - 0.2 * (1 - p.reduction)) <
          0.0001 &&
        caster.health < a.oldHealth
      )
        result.payoff =
          'Consecrated lane reduced incoming 0.2 to ' +
          fmt(hit.damageByTarget.caster) +
          '; HP ' +
          fmt(a.oldHealth) +
          ' → ' +
          fmt(caster.health) +
          '.';
    }
  }
  if (
    [
      'draft',
      'shadow-step',
      'sanctuary',
      'equilibrium',
      'root-conduit',
    ].includes(p.behavior)
  )
    return result;
  const suffix = {
    chain: ':chain',
    quake: ':quake',
    flood: ':flood:',
    shatter: ':shatter:',
  }[p.behavior];
  const hit = m.recentEvents.findLast(
    (e) =>
      !state.previousEvents.has(e) &&
      e.type === 'hit' &&
      e.abilityUid === p.uid &&
      a.nodes.some(id=>e.castId?.startsWith(id+':')) &&
      (!suffix || e.castId?.includes(suffix)) &&
      e.targetIds.some((id) => state.before[id] > vit(m.entities.get(id))),
  );
  if (hit) {
    if (p.behavior==='shatter' && (links.length!==1 || m.anchors.has(a.nodes[0]) || !state.transit)) return result;
    if (p.behavior==='chain') {
      const interruption=s.results.find(r=>r.id===a.charge && r.reason==='Interrupted by Neural Thunder Grid');
      if (!interruption) return result;
    }
    const id = hit.targetIds.find(
      (id) => state.before[id] > vit(m.entities.get(id)),
    );
    result.payoff =
      hit.castId +
      ' hit ' +
      id +
      ': vitality ' +
      fmt(state.before[id]) +
      ' → ' +
      fmt(vit(m.entities.get(id))) +
      (p.behavior==='chain'?' with interrupted windup '+a.charge:'') + '; exposure ' +
      m.entities
        .get(id)
        .statuses.map((s) => s.tag)
        .join(', ') +
      '; ' +
      links.length +
      ' links remain.';
  }
  if(p.behavior==='flood' && result.payoff) {
    const prior=state.prePositions[a.first], after=m.entities.get(a.first).position;
    if(prior && m.entities.get(a.first).alive && Math.abs(Math.hypot(prior[0]-after[0],prior[2]-after[2])-p.width)<.005) state.floodProof=result.payoff+' Current carried '+a.first+' from ['+prior.map(fmt)+'] to ['+after.map(fmt)+'].';
    delete result.payoff;
  }
  if(p.behavior==='flood' && state.floodProof && state.transit) result.payoff=state.floodProof+' '+state.transit;
  if(p.behavior==='shatter' && result.payoff) result.payoff+=' '+state.transit;
  return result;
}

export function dispose({app,state}) {
  if (!state.training) return;
  const config=app._vendorHost.settings.dummies;
  config.mix=state.training.mix;
  config.archetypes.runnerRange=state.training.range;
}

// Follow the naturally expiring earth surface past the payoff frame saved by
// the route runner. There are no additional casts, attacks or forced resets.
export async function exercise(driver, uid, mode) {
  if (uid !== 'mechanics/weave/tectonic-triangulation') return;
  // The spellbook posts its Cast message across the iframe. Return control to
  // the browser between advances so it can deliver that input before expiry.
  let raised = false;
  for (let i = 0; i < 100 && !raised; i++) raised = (await driver.advance(3)).done;
  if (!raised) throw Error('Tectonic summit did not reach the standing caster');
  const timeline=await driver.frame.evaluate(async()=>{
    const systems=app.combat.mechanics.systems;
    const edges=[...systems.weave.tectonicFields()];
    if (edges.length!==1) throw Error('Tectonic floor never became walkable');
    const center=edges[0].vertices.reduce((v,node)=>v.map((n,i)=>n+node[i]/3),[0,0,0]);
    const sample=()=>({
      tick:systems.m.tick,
      surface:systems.worldshape.heightAt(center),
      standing:app.character.position.y,
      activeLinks:systems.weave.links.length,
    });
    const peak=sample();
    if (peak.surface<.6 || Math.abs(peak.surface-peak.standing)>.025) throw Error('Caster did not stand at the lifted centroid '+JSON.stringify({peak,center}));
    let descending,restored;
    for(let i=0;i<680;i++) {
      await review.advance(1);
      const now=sample();
      if (!descending && now.surface>0 && now.surface<peak.surface-.04) descending=now;
      if (now.surface===0 && now.standing===0) { restored=now;break; }
    }
    if(!descending || !restored) throw Error('Walkable triangular ground did not descend and clear');
    return {center,peak,descending,restored};
  });
  const {mkdir,writeFile}=await import('node:fs/promises');
  const {join}=await import('node:path');
  await mkdir(join(driver.out,'regression'),{recursive:true});
  await writeFile(join(driver.out,'regression','tectonic-triangulation-'+mode+'-height.json'),JSON.stringify(timeline,null,2)+'\n');
}
