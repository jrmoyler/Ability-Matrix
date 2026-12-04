// Player controls build every graph. The labeled opponents stage contact only:
// moving a dummy, walking a rider into a lane or launching an opposing attack.
import * as final from '../review-fixtures/weave.mjs';

const mean = (points) =>
  points.reduce((a, p) => a.map((v, i) => v + p[i] / points.length), [0, 0, 0]);
const vit = (body) => body.health + (body.shields ?? 0);
const fmt = (n) => Number(n.toFixed(3));
const owns = (uid, values) =>
  [...values].filter((a) => a.uid === uid && a.ownerId === 'caster');

function moveDummy(ctx, index, at) {
  const dummy = ctx.app.dummies.ownSlots[index].dummy;
  dummy.place(at[0], at[2], 0);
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
    const first = moveDummy(ctx, 0, at);
    const second = moveDummy(ctx, 1, [at[0], 0, at[2] - 1.25]);
    // Give the frost target enough ordinary shield to survive two independent
    // lane contacts. Its normal damage, chill, freeze and expiry still run.
    if (p.uid.endsWith('/cryostasis-mesh')) m.entities.get(first).shields += 1.5;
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
      const shooter=point(-2,-1), target=point(4,2);
      state.arena.shooter=moveDummy(ctx,2,shooter);
      state.arena.aim=target;
      app.character.position.set(...target);
    }
    if (p.behavior === 'chain') {
      // An actual hostile command in its windup is the interruption target.
      const pending=s.command({family:'worldshape',ownerId:second,position:[at[0]+3,0,at[2]-1.25]});
      state.arena.charge=pending.id;
    }
    if (p.behavior === 'quake') app.character.position.set(...center);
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
    if (cold && cold.stacks===1) state.firstChill={tick:m.tick,speed:s.speed(target.id)};
    if (state.firstChill && target.statuses.some(s=>s.tag==='brittle') && s.speed(target.id)===0) {
      result.payoff='Armored target '+target.id+' slowed to ×'+state.firstChill.speed+' on tick '+state.firstChill.tick+
        ', then froze at ×0 with brittle exposure and '+fmt(vit(target))+' remaining vitality.';
    }
    return result;
  }
  if (p.behavior === 'draft' && s.speed('caster') >= p.draftSpeed)
    result.payoff =
      'Caster on the wind lane has measured movement multiplier ' +
      s.speed('caster') +
      '×.';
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
    if(prior && Math.hypot(prior[0]-after[0],prior[2]-after[2])>.05) state.floodProof=result.payoff+' Current carried '+a.first+' from ['+prior.map(fmt)+'] to ['+after.map(fmt)+'].';
    delete result.payoff;
  }
  if(p.behavior==='flood' && state.floodProof && state.transit) result.payoff=state.floodProof+' '+state.transit;
  if(p.behavior==='shatter' && result.payoff) result.payoff+=' '+state.transit;
  return result;
}
