// Preserve a real visible opponent through the demonstration. Manual Arm goes
// through the same projected arena click as a human performing the held form.
export function stage({ app, h, s, m, p, mode, state }) {
  const held = s.stance.active.get('caster');
  // Frame the original attack close, then pull back before the actual radial
  // release. This preserves the near-side ornaments and the hit boundary.
  const pullingBack = held?.uid === p.uid && held.strokes >= 3;
  if (pullingBack) state.wide = true;
  app._vendorHost.settings.camera.distance = state.wide ? Math.max(10.2, p.finisherRadius * 2.22) : 8;
  if (!state.prepared) {
    if (app.scene.getObjectByName('sovereign-double'))
      throw Error('A fighter double from the previous encounter survived reset');
    const dummy = app.dummies.ownSlots[0]?.dummy;
    if (!dummy) throw Error('Stance review requires a rendered opponent');
    dummy.place(0.8, -2.6, 0);
    state.target = app.combat._dummyId(dummy);
    const opponent = m.entities.get(state.target),
      wearer = m.entities.get('caster');
    opponent.health = opponent.maxHealth = 12;
    opponent.shields = p.element === 'void' ? 2 : 0;
    wearer.health = wearer.maxHealth = 15;
    state.prepared = true;
  }
  const a = s.stance.active.get('caster');
  if (mode !== 'arm' || a?.uid !== p.uid) return;
  const owner = m.entities.get('caster'),
    enemy = m.entities.get(state.target);
  state.heldAt ??= m.tick;
  const age = m.tick - state.heldAt;
  if ([4, 19, 33].includes(age)) {
    const at = [...enemy.position],
      dx = at[0] - owner.position[0],
      dz = at[2] - owner.position[2],
      distance = Math.hypot(dx, dz) || 1;
    if (age === 19 && p.passive !== 'replay') {
      const reach = p.passive === 'ricochet' ? -2 : 4.6;
      at[0] = owner.position[0] + (reach * dx) / distance;
      at[2] = owner.position[2] + (reach * dz) / distance;
    }
    const screen = app.character.position.clone().fromArray(at).project(app.camera);
    const rect = app.canvas.getBoundingClientRect();
    h.castAt(rect.left + ((screen.x + 1) * rect.width) / 2, rect.top + ((1 - screen.y) * rect.height) / 2);
  }
  if ([8, 23, 38].includes(age)) {
    m.submit({
      type: 'hit',
      ownerId: enemy.id,
      teamId: enemy.teamId,
      targetIds: ['caster'],
      damage: 1.25,
      element: 'fire',
      abilityUid: 'practice/strike',
      tags: ['pulse'],
      position: [...enemy.position],
      sourcePosition: [...enemy.position]
    });
  }
  if (age === 49) state.release = true;
}

const triggerActions = {
  cosmic: (t) => t.startsWith('orbit-'),
  gravity: (t) => t === 'heavy-impact',
  shadow: (t) => t === 'echo-strike',
  void: (t) => t === 'phase-cut',
  blood: (t) => t.startsWith('blood-'),
  arcane: (t) => t.includes('ward') || t.includes('bolt'),
  illusion: (t) => t === 'decoy-struck',
  time: (t) => t === 'record-strike',
  motion: (t) => t === 'vector-rebound',
  tech: (t) => t === 'servo-rail'
};

export function observe({ m, p, items, state }) {
  const result = {};
  const item = items.find(
    (i) =>
      i.data.uid === p.uid &&
      i.kind === 'reversal' &&
      triggerActions[p.element](i.data.action ?? '') &&
      m.tick - i.start >= 4 &&
      m.tick - i.start <= 16
  );
  if (item) {
    const a = m.activeStances.get('caster');
    if (
      a?.uid === p.uid &&
      (p.element !== 'blood' || a.precisionHits > 0) &&
      (p.element !== 'time' || a.recording?.length)
    ) {
      state.action = item.data.action;
      result.trigger = p.name + ' · ' + item.data.action + ' · ' + a.strokes + ' attack input(s)';
    }
  }
  const release = items.find((i) => i.kind === 'finisher' && i.data.uid === p.uid && m.tick - i.start >= 7);
  const impact =
    release && m.recentEvents.find((e) => e.castId === release.data.id && e.type === 'hit' && e.targetIds.length);
  if (state.action && release && impact && (p.element !== 'time' || release.data.replayCount > 0))
    result.payoff =
      'Released ' +
      impact.element +
      ' · ' +
      impact.damage.toFixed(2) +
      ' damage · ' +
      impact.shape.r +
      ' m · ' +
      Math.round(release.data.bankFraction * 100) +
      '% bank' +
      (release.data.replayCount ? ' · ' + release.data.replayCount + ' recorded strikes replayed' : '');
  return result;
}
