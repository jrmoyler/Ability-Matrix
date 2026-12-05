// A separate manual setup places a live body and the required prerequisite spell.
// In Cast mode the normal UI recipe is responsible for staging the move.
export function stage({ app, s, m, p, mode, state }) {
  if (mode !== 'arm' || state.domainStaged) return;
  if (!state.clearedBuildSite) {
    app.dummies.ownSlots.forEach(({ dummy }, i) => dummy.place((i - 1) * 3.5, -9.2, 0));
    state.clearedBuildSite = true;
  }
  const field = [...s.worldshape.regions.values()].find((r) => r.uid === p.uid);
  if (!field) return;
  const [dx, , dz] = field.direction;
  const point = (side, fore) => [
    field.position[0] + side * dz + fore * dx,
    0,
    field.position[2] - side * dx + fore * dz
  ];
  const foe = point(p.element === 'illusion' ? 2.4 : 0.24, p.element === 'illusion' ? 0 : 0.37);
  const slot = app.dummies.ownSlots.find(({ dummy }) => dummy.alive && dummy.root.visible);
  if (!slot) throw Error('Worldshape review requires a live dummy');
  const id = app.combat._dummyId(slot.dummy);
  slot.dummy.place(foe[0], foe[2], Math.atan2(-dx, -dz));
  m.setPosition(id, ...foe);
  const rear = point(0.1, -1.3);
  if (['blood', 'force'].includes(p.element)) {
    app.character.position.fromArray(rear);
    m.setPosition('caster', ...rear);
  }
  if (p.element === 'blood') {
    m.submit({
      type: 'hit',
      element: 'blood',
      abilityUid: 'review/training-blow',
      ownerId: id,
      teamId: 'targets',
      targetIds: ['caster'],
      damage: 0.26,
      position: foe
    });
  } else if (p.element === 'void' || p.element === 'arcane') {
    const hostile = p.element === 'void',
      at = hostile ? foe : point(-2.1, 0);
    m.submit({
      type: hostile ? 'spawn' : 'terrain-impact',
      abilityUid: hostile ? 'review/rune-construct' : 'review/channel-spell',
      ownerId: hostile ? id : 'caster',
      teamId: hostile ? 'targets' : 'player',
      element: hostile ? 'arcane' : 'crystal',
      position: at,
      shape: { kind: 'disc', x: at[0], z: at[2], r: 0.6 }
    });
  } else if (p.element === 'shadow') {
    const result = s.worldshape.move(point(-1.8, -0.86), point(-1.8, 0));
    app.character.position.fromArray(result);
    m.setPosition('caster', ...result);
  }
  state.domainStaged = true;
}

export function observe({ s, m, p, items, state }) {
  const result = {};
  const charge = items.find((i) => i.kind === 'anticipation' && i.data.uid === p.uid);
  if (
    charge &&
    !s.worldshape.placement(charge.data).reason &&
    m.tick - charge.start >= s.t(p.anticipation * 0.54) &&
    charge.g.getObjectByName('domain-plan:' + p.style)
  )
    result.trigger = p.name + ' terrain plan locked · ' + p.ridges.length + ' solid placements';
  const region = [...s.worldshape.regions.values()].find((r) => r.uid === p.uid);
  if (!region) return result;
  const wanted = {
    gravity: 'gravity',
    shadow: 'traverse',
    void: 'rupture',
    blood: 'transfusion',
    arcane: 'conduct',
    illusion: 'right',
    time: 'replay',
    motion: 'motion',
    tech: 'locked',
    force: 'force'
  }[p.element];
  const pulse = items.find(
    (i) => i.kind === 'terrain-pulse' && i.data.uid === p.uid && i.data.domainBeat === wanted
  );
  if (!pulse) return result;
  const { domainTargets: ids, domainFocus: points } = pulse.data;
  const foe = ids.map((id) => m.entities.get(id)).find((e) => e?.teamId === 'targets');
  const hit = m.recentEvents.find(
    (e) =>
      e.abilityUid === p.uid && e.type === 'hit' && e.targetIds.includes(foe?.id) && e.tick >= pulse.data.tick - 1
  );
  const owner = m.entities.get('caster');
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  if (p.element === 'shadow') {
    const gates = [-1, 1].map(sign => [
      region.position[0] + sign * 1.8 * region.direction[2], 0,
      region.position[2] - sign * 1.8 * region.direction[0]
    ]);
    const crossed = points.length === 2 && gates.some((gate, index) =>
      distance(points[0], gate) < 0.95 && distance(points[1], gates[1 - index]) < 0.05);
    if (crossed && distance(owner.position, points[1]) < 0.8)
      state.domainProof = 'caster traversed linked dusk pools · ' + distance(...points).toFixed(1) + ' m';
  } else if (hit && foe) {
    if (p.element === 'force' && !ids.includes('caster')) return result;
    if (p.element === 'blood' && !ids.includes('caster')) return result;
    if (p.element === 'gravity' || p.element === 'motion') {
      const i = ids.indexOf(foe.id),
        travel = distance(points[i], foe.position);
      if (travel < 0.65) return result;
      state.domainProof = foe.id + ' displaced ' + travel.toFixed(2) + ' m by ' + p.element;
    } else {
      const effect = {
        void: 'hostile imprint dissolved · rupture',
        blood: 'bleeding target fed caster transfusion',
        arcane: 'spell relayed down leyline',
        illusion: 'walk-through mirage deceived target',
        time: 'earlier floor restored · recorded position struck',
        tech: 'reacquired target · reinforced shot',
        force: 'caster shielded behind bridge · forward shock'
      }[p.element];
      state.domainProof = effect + ' · ' + foe.id + ' · ' + hit.damage.toFixed(2) + ' damage';
    }
  }
  // Capture while the post-trigger target contact is large enough to read.
  if (state.domainProof && m.tick - pulse.start >= 2) result.payoff = state.domainProof;
  return result;
}
