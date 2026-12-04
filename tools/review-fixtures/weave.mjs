import {
  advanceClockRider,
  stageCircuitPractice
} from '../../packs/sandbox/src/combat/ucsm/mechanics/WeaveFinal.js';

export function stage({ app, m, p, mode, state }) {
  if (mode !== 'arm') return;
  const anchors = [...m.anchors.values()].filter((a) => a.ownerId === 'caster' && a.uid === p.uid);
  if (anchors.length !== 3) return;
  if (!state.staged) {
    state.staged = true;
    stageCircuitPractice(app, anchors, p);
  }
  const lock = anchors.find((a) => a.circuitLock)?.circuitLock;
  if (p.behavior === 'delayed-coordinate' && !state.moved && lock && lock.release - m.tick < m.ticksFor(0.7))
    state.moved = advanceClockRider(app, anchors);
}

export function observe({ s, m, p, items }) {
  const result = {};
  const list = items.filter(
    (i) => i.kind === 'weave-burst' && i.data.uid === p.uid && i.data.weaveEffect === p.behavior
  );
  const hasGraph = s.weave.links.filter((l) => l.uid === p.uid && l.ownerId === 'caster').length === 3;
  if (!hasGraph) return result;
  const hit = list.find((i) => i.data.circuitPhase === 'trigger' && m.tick - i.start >= 4);
  if (hit)
    result.trigger =
      'Three linked anchors acquire ' +
      hit.data.targetId +
      ' at [' +
      hit.data.position.map((x) => x.toFixed(1)).join(', ') +
      ']';
  const impact = list.find((i) => i.data.circuitPhase === 'payoff' && m.tick - i.start >= 4);
  if (!impact) return result;
  const c = impact.data;
  if (p.behavior === 'delayed-coordinate' || p.behavior === 'rail-launch') {
    if (c.travel > 0.05)
      result.payoff =
        c.targetId +
        (p.behavior === 'rail-launch' ? ' traversed the rail ' : ' rewound ') +
        c.travel.toFixed(2) +
        ' m';
  } else if (p.behavior === 'folded-image') {
    if (c.rays.length === 2 && m.entities.get('caster')?.alive)
      result.payoff =
        c.targetId + ' aimed down the false corridor at [' + c.position.map((x) => x.toFixed(1)).join(', ') + ']';
  } else if (p.behavior === 'null-seam') {
    if (c.prevented > 0)
      result.payoff =
        'Incoming construct from ' +
        c.targetId +
        ' severed at the seam, ' +
        c.prevented.toFixed(2) +
        ' damage prevented';
  } else if (
    m.recentEvents.some((e) => e.type === 'hit' && e.abilityUid === p.uid && e.targetIds.includes(c.targetId))
  ) {
    const amount = c.amount.toFixed(2);
    if (p.behavior === 'compiled-rune')
      result.payoff = 'The placement order compiled ' + c.element + ', dealing ' + amount + ' to ' + c.targetId;
    if (p.behavior === 'distributed-volley')
      result.payoff = c.rays.length + ' linked transmitters focused ' + c.targetId + ' for ' + amount;
    if (p.behavior === 'compression')
      result.payoff = amount + ' force absorbed across three braces and returned to ' + c.targetId;
    if (p.behavior === 'transfusion' && c.recovered > 0 && c.energy > 0)
      result.payoff =
        amount +
        ' damage to ' +
        c.targetId +
        ', ' +
        c.recovered.toFixed(2) +
        ' health and ' +
        c.energy.toFixed(2) +
        ' energy returned';
  }
  return result;
}
