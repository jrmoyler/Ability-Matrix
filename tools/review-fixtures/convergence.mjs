// Stage normal arena dummies and a real element imprint. Move the secondary
// targets into the aimed footprint before impact, then observe committed UCSM
// state and rendered geometry without modifying the resolving cast.
export function stage({ app, h, m, p, mode, state, items }, seedIngredient = true) {
  const first = !state.convergenceStaged;
  if (first) {
    state.convergenceStaged = true;
    const at = mode === 'cast' ? h.auto.ahead(1, -3) : [1, 0, -3];
    state.at = at;
    const slots = app.dummies.ownSlots;
    state.enemies = slots.map(({ dummy }) => app.combat._dummyId(dummy));
    // Cast must supply its own targets, ingredients and hostile construct.
    if (mode === 'cast') {
      state.enemies.push(...p.localShapes.map((_, i) => 'convergence-practice-' + i));
      state.healthBefore = m.entities.get('caster').health;
      return;
    }
    for (const id of state.enemies) {
      const body = m.entities.get(id);
      if (body) {
        body.health = 10;
        body.maxHealth = 10;
      }
    }
    slots[0].dummy.place(at[0] + 0.18, at[2], 0);
    if (mode === 'arm' && seedIngredient)
      m.submit({
        eventId: 'review:seed:' + p.uid + ':' + m.tick,
        type: 'terrain-impact',
        abilityUid: 'practice/ingredient',
        ownerId: 'caster',
        teamId: 'player',
        element: p.ingredientExample,
        position: at,
        shape: { kind: 'disc', x: at[0], z: at[2], r: 1.25 },
        durationTicks: m.ticksFor(20)
      });
    if (p.element === 'void') {
      const id = 'review:deploy:' + mode + ':' + m.tick;
      m.submit({
        eventId: id,
        type: 'spawn',
        abilityUid: 'practice/hostile-construct',
        element: 'void',
        ownerId: state.enemies[0],
        teamId: 'targets',
        position: at,
        tags: ['construct'],
        shape: { kind: 'disc', x: at[0], z: at[2], r: 0.6 },
        durationTicks: m.ticksFor(5)
      });
      state.construct = 'rg:' + id;
      state.expiry = m.tick + m.ticksFor(5);
    }
  }
  if (mode === 'cast') {
    if (p.element === 'void' && !state.construct) {
      const structure = [...m.regions.values()].find((r) => r.sourceUid === 'sandbox/practice-construct');
      if (structure) {
        state.construct = structure.id;
        state.expiry = structure.expiresTick;
      }
    }
    return;
  }
  const charge = items.find((i) => i.data.uid === p.uid && i.kind === 'anticipation');
  if (charge && !state.positioned) {
    state.positioned = true;
    const [x, , z] = charge.data.position,
      [dx, , dz] = charge.data.direction;
    const local = (u, v) => [x + u * dz + v * dx, z - u * dx + v * dz];
    const marks = p.localShapes.map((a) =>
      a.kind === 'disc' ? [a.x, a.z] : [(a.ax + a.bx) / 2, (a.az + a.bz) / 2]
    );
    app.dummies.ownSlots.forEach(({ dummy }, i) => {
      let [u, v] = marks[Math.min(i, marks.length - 1)];
      if (i === 0) {
        u = 0.12;
        v = 0.1;
      }
      if (p.element === 'gravity' && i === 2) v = 1.6;
      dummy.place(...local(u, v), 0);
    });
    state.healthBefore = m.entities.get('caster').health;
  }
}

export function observe({ m, s, p, items, state }) {
  const result = {};
  const charge = items.find((i) => i.data.uid === p.uid && i.kind === 'anticipation');
  if (charge && m.tick - charge.start >= s.t(p.anticipation * 0.5)) {
    const inputs = s.convergence.ingredients(p, charge.data.position);
    if (inputs.some((r) => r.element === p.ingredientExample)) {
      result.trigger = p.ingredientExample + ' imprint in range of ' + p.name + ' during charge';
    }
  }
  const rig = items.find((i) => i.data.uid === p.uid && i.kind === 'convergence');
  if (!rig) return result;
  const impact = m.recentEvents.findLast(
    (e) =>
      e.castId === rig.data.id && e.abilityUid === p.uid && e.type === 'terrain-impact' && e.consumeRegions.length
  );
  const rx =
    impact &&
    m.log.find((r) => r.sourceEventIds.includes(impact.eventId) && r.elements.includes(p.ingredientExample));
  if (!rx || !rig.data.ingredients.some((i) => impact.consumeRegions.includes(i.id) && !m.regions.has(i.id)))
    return result;
  const age = m.tick - rig.start;
  const all = m.recentEvents.filter((e) => e.abilityUid === p.uid && e.castId === impact.castId && e.depth === 1);
  const hits = all.filter((e) => e.type === 'hit' && e.targetIds.some((id) => state.enemies.includes(id)));
  const hit = (tag) => hits.find((e) => e.tags.includes(tag));
  let observed;
  switch (p.element) {
    case 'gravity': {
      const e = hit('echo');
      if (e && Math.hypot(e.shape.x - impact.shape.x, e.shape.z - impact.shape.z) > 0.5)
        observed = 'moving well carried ' + e.element + ' into the contracting ring';
      break;
    }
    case 'shadow':
      if (hit('emerge') && age >= s.t(0.7))
        observed = 'concealed ' + p.ingredientExample + ' emerged from the right wing and hit';
      break;
    case 'void': {
      const structure = m.regions.get(state.construct);
      if (structure && structure.expiresTick < state.expiry && age >= s.t(0.56))
        observed =
          'hostile construct fragmented, lifespan reduced by ' + (state.expiry - structure.expiresTick) + ' ticks';
      break;
    }
    case 'blood': {
      const hp = m.entities.get('caster').health;
      state.minimumHealth = Math.min(state.minimumHealth ?? state.healthBefore, hp);
      if (hit('draw') && hp > state.minimumHealth && state.minimumHealth < state.healthBefore)
        observed =
          'vitality deposited and recovered ' + (hp - state.minimumHealth).toFixed(2) + ' after draining a target';
      break;
    }
    case 'arcane': {
      const typed = all.find((e) => e.type === 'terrain-impact' && e.tags.includes(rx.kind));
      if (typed && hit('compile')) observed = typed.element + ' signature compiled into a damaging blade';
      break;
    }
    case 'illusion':
      if (hits.filter((e) => e.tags.includes('copy') && e.damage <= p.damage * 0.35).length >= 2)
        observed = 'both bounded copies hit their separate chambers at 35% power';
      break;
    case 'time':
      if (hits.filter((e) => e.tags.includes('recall')).length >= 2)
        observed = 'recorded targets struck by both delayed replays';
      break;
    case 'motion': {
      const moved = hits.filter((e) => e.tags.includes('velocity-front'));
      if (moved.length >= 2 && age >= s.t(0.42))
        observed = 'swept front hit separate targets while traversing its aimed switchback';
      break;
    }
    case 'tech':
      if (
        all.some(
          (e) => e.type === 'spawn' && e.tags.includes('bound-relay') && m.regions.has('rg:' + e.eventId)
        ) &&
        hit('relay')
      )
        observed = 'live deployed relay discharged the bound ' + p.ingredientExample + ' into a target';
      break;
    case 'force': {
      const pushed = hit('push');
      if (
        pushed &&
        pushed.targetIds.some((id) => {
          const e = m.entities.get(id),
            prev = m.positionAt(id, 1);
          return e && prev && Math.hypot(e.position[0] - prev[0], e.position[2] - prev[2]) > 0.18;
        })
      )
        observed = 'piledriver contact redirected the target along the aim';
      break;
    }
  }
  if (observed) result.payoff = rx.kind + ' · ' + observed + ' · owner ' + impact.ownerId;
  return result;
}
