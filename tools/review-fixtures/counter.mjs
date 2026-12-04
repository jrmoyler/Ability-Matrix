const metres = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const rounded = (n) => Number(n.toFixed(2));

export function stage({ app, h, s, m, p, mode, state }) {
  if (p.counterEffect === 'blood' && !state.stepAttempt) {
    const entry = [...s.counter.heartbeats][0];
    const dummy =
      entry && app.dummies.ownSlots.find((slot) => app.combat._dummyId(slot.dummy) === entry[0])?.dummy;
    if (dummy?.alive) {
      state.stepAttempt = true;
      dummy.position.x += 0.5;
    }
  }
  const guard = s.counter.windows.get('caster');
  if (mode !== 'arm' || state.sent || guard?.uid !== p.uid || m.tick >= guard.perfectUntil) return;
  const target = m.entities.get('caster');
  const attackers = (app.dummies.ownSlots ?? [])
    .filter(({ dummy }) => dummy.alive && dummy.root.visible)
    .map(({ dummy }) => m.entities.get(app.combat._dummyId(dummy)))
    .filter((e) => e?.alive)
    .sort((a, b) => metres(a.position, target.position) - metres(b.position, target.position));
  const source = attackers[0];
  if (!source) throw Error('No rendered attacker for ' + p.uid);
  const id = 'review:' + guard.id;
  h.prepareCounterThreat(p, source, target, id);
  m.submit({
    type: 'hit',
    eventId: id,
    ownerId: source.id,
    teamId: source.teamId,
    abilityUid: 'practice/telegraphed-strike',
    position: source.position,
    sourcePosition: source.position,
    targetIds: ['caster'],
    ...p.practiceHit
  });
  state.sent = id;
}

export function observe({ s, m, p, items, state }) {
  const guard = s.counter.windows.get('caster');
  if (guard?.uid === p.uid && items.some((i) => i.kind === 'counter' && i.data.uid === p.uid)) {
    state.guardId = guard.id;
    return { trigger: `${p.name} opened its perfect guard on caster at tick ${m.tick}.` };
  }
  const item = items.find(
    (i) => i.kind === 'reversal' && i.data.uid === p.uid && i.data.id === state.guardId + ':return'
  );
  if (!item || m.tick - item.start < 4 || !item.g.getObjectByName('counter-impact')?.visible) return;
  const event = m.recentEvents.find(
    (e) => e.type === 'hit' && e.castId === item.data.id && e.abilityUid === p.uid
  );
  const o = item.data.counterOutcome;
  if (!event || !o || !event.targetIds.includes(o.recipient)) return;
  let outcome;
  switch (p.counterEffect) {
    case 'gravity':
      if (!m.entities.get(o.recipient).statuses.some((e) => e.tag === 'heavy')) return;
      outcome = `downward slam, heavy status and ${o.slamRadius} m impact radius`;
      break;
    case 'shadow':
      if (!o.stepped || metres(o.defenderBefore, o.defenderAfter) < 1) return;
      outcome = `defender stepped ${rounded(metres(o.defenderBefore, o.defenderAfter))} m behind the attacker`;
      break;
    case 'void':
      if (!o.severed || m.regions.has(o.severed)) return;
      outcome = 'one touching hostile construct dispelled';
      break;
    case 'blood':
      {
        const pulse = s.counter.heartbeats.get(o.recipient);
        if (!(pulse?.suppressed > 0.1)) return;
        outcome = `${rounded(pulse.suppressed)} m of movement suppressed on the first heartbeat; second pulse scheduled`;
      }
      break;
    case 'arcane':
      if (event.element !== p.practiceHit.element || Math.abs(event.damage - p.practiceHit.damage * 0.6) > 1e-6)
        return;
      outcome = `matched ${event.element} return for ${rounded(event.damage)} damage`;
      break;
    case 'illusion':
      if (
        !o.swapped ||
        metres(o.defenderAfter, o.sourceBefore) > 0.01 ||
        metres(o.sourceAfter, o.defenderBefore) > 0.01
      )
        return;
      outcome = 'defender and attacker exchanged positions';
      break;
    case 'time':
      if (!o.rewound || metres(o.defenderBefore, o.defenderAfter) < 0.2) return;
      outcome = `defender rewound ${rounded(metres(o.defenderBefore, o.defenderAfter))} m`;
      break;
    case 'motion':
      if (metres(o.sourceBefore, o.sourceAfter) < 0.2) return;
      outcome = `rush diverted ${rounded(metres(o.sourceBefore, o.sourceAfter))} m sideways`;
      break;
    case 'tech':
      if (s.counter.adaptations.get('caster')?.element !== p.practiceHit.element) return;
      outcome = `${o.sample}-matched interception module deployed on caster`;
      break;
    case 'force':
      if (!(o.impulse > 0)) return;
      outcome = `${rounded(o.impulse)} m of opposing impulse`;
      break;
  }
  return { payoff: `${o.recipient} received ${rounded(event.damage)} ${event.element} damage; ${outcome}.` };
}
