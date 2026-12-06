// Visual regression for the family-specific invocation, triggered from the
// spellbook. The full combat fixtures independently check passive side effects.
export function observe({ m, s, p, items }) {
  const result = {};
  const active = items.filter((item) => item.data.uid === p.uid);
  const charge = active.find((item) => item.kind === 'anticipation' && item.invocation?.age >= 0.28);
  if (charge)
    result.trigger =
      p.name +
      ' at ' +
      (100 * charge.invocation.age).toFixed(0) +
      '% charge, ' +
      charge.invocation.mesh.geometry.name;
  const event = active.find((item) => {
    const beat = {
      weave: 'anchor',
      stance: 'finisher',
      counter: 'reversal',
      worldshape: 'worldshape',
      convergence: 'convergence'
    }[p.family];
    return item.kind === beat && item.invocation?.age >= 0.34 && item.invocation.age < 0.86;
  });
  if (!event) return result;
  const actor = 'caster',
    at = event.data.position.map((v) => v.toFixed(2)).join(', ');
  if (p.family === 'weave') {
    const anchors = [...s.weave.anchors.values()].filter((a) => a.uid === p.uid);
    const edges = s.weave.links.filter((a) => a.uid === p.uid);
    if (anchors.length === 3 && edges.length === 3)
      result.payoff = 'Final anchor at ' + at + ' closed all three live links';
  }
  if (p.family === 'stance') {
    const hit = m.recentEvents.find(
      (e) => e.castId === event.data.id && e.type === 'hit' && e.targetIds.length
    );
    if (hit && !s.stance.active.has(actor))
      result.payoff =
        'Spent the form; finisher hit ' +
        hit.targetIds.join(', ') +
        ' inside ' +
        event.data.visualRadius +
        ' m';
  }
  if (p.family === 'counter') {
    const hit = m.recentEvents.find(
      (e) =>
        e.abilityUid === p.uid &&
        e.castId === event.data.id &&
        e.type === 'hit' &&
        e.tags?.includes('counter-return') &&
        e.targetIds.length
    );
    if (hit && !s.counter.windows.has(actor)) {
      result.payoff = 'Consumed guard; return hit ' + hit.targetIds.join(', ') + ' at ' + at;
      if (p.uid === 'mechanics/counter/facet-reprisal') {
        const outcome = event.data.facetReturn;
        const wearer = m.entities.get(outcome?.defenderId);
        if (!hit.targetIds.includes(outcome?.recipientId) || !event.g.userData.facetArmour?.panel.visible ||
            !outcome.restored || wearer.shields <= outcome.shieldBefore) return { trigger: result.trigger };
        result.payoff += '; beveled plate on ' + wearer.id + ' as shield rose ' +
          outcome.shieldBefore.toFixed(2) + ' → ' + wearer.shields.toFixed(2);
      }
    }
  }
  if (p.family === 'worldshape' && s.worldshape.regions.has(event.id))
    result.payoff =
      'Active ' + p.element + ' terrain ' + event.id + ' at ' + at + ', radius ' + p.radius + ' m';
  if (p.family === 'convergence' && event.data.ingredients?.length) {
    const ingredients = event.data.ingredients;
    const impact = m.recentEvents.find(
      (e) => e.castId === event.data.id && e.type === 'terrain-impact' &&
        ingredients.every((i) => e.consumeRegions.includes(i.id) && !m.regions.has(i.id))
    );
    if (impact)
      result.payoff =
        'Consumed ' + ingredients.map((i) => i.element + ' (' + i.id + ')').join(', ') +
        ' into ' + p.element + ' at ' + at;
  }
  return result;
}

// The practice foe and the compatible imprint are prerequisites only. No cue
// or completed mechanic is fabricated here: the player still arms, aims and
// releases using the same visible buttons and pointer events.
export function stage({ app, s, m, p, state, mode }) {
  if (mode !== 'arm') return;
  if (p.family === 'stance' && !state.incoming && s.stance.active.get('caster')) {
    state.incoming = true;
    const foe = app.dummies.ownSlots[0].dummy;
    const ownerId = app.combat._dummyId(foe),
      pos = m.entities.get(ownerId).position;
    m.submit({
      type: 'hit',
      ownerId,
      teamId: 'targets',
      targetIds: ['caster'],
      abilityUid: 'practice/stance-strike',
      element: 'fire',
      damage: 0.32,
      position: [...pos],
      sourcePosition: [...pos],
      tags: ['pulse']
    });
  }
}

export async function manual(d, uid) {
  const family = uid.split('/')[1];
  if (family === 'counter') return (await import('../live/counter.mjs')).manual(d);
  if (family === 'convergence') return (await import('../live/convergence.mjs')).manual(d, uid);
  if (family === 'weave') {
    for (const point of [
      [-1.5, -2.8],
      [1.4, -3],
      [0, -5.2]
    ]) {
      await d.aim(...point);
      await d.advance(32);
    }
    return;
  }
  if (family === 'stance') {
    await d.aim(0.5, -2.5);
    await d.advance(35);
    await d.clickArm();
    return;
  }
  const point = await d.frame.evaluate((id) => {
    const host = app.combat.mechanics,
      origin = app.character.position;
    for (const [x, z] of [
      [1, -3],
      [-1, -3],
      [0, -3.5],
      [0, -2.4],
      [-2, -3.5],
      [2, -4],
      [0, -5],
      [3, -4]
    ]) {
      const len = Math.hypot(x - origin.x, z - origin.z);
      const { reason } = host.systems.worldshape.placement({
        family: 'worldshape',
        uid: id,
        ownerId: 'caster',
        position: [x, 0, z],
        direction: [(x - origin.x) / len, 0, (z - origin.z) / len]
      });
      const pos = review.aim(x, z),
        rect = app.canvas.getBoundingClientRect();
      if (!reason && pos.x > 0 && pos.x < rect.width && pos.y > 0 && pos.y < rect.height) return [x, z];
    }
    throw Error('No visible legal terrain placement');
  }, uid);
  await d.aim(...point);
}
