// Arm uses a Worldshaping input to create each ingredient. The finale target
// formation is a disclosed deterministic encounter input. It never supplies the
// player's cast, ingredient, reaction, or outgoing damage.
import { stage as stageFinal, observe as observeFinal } from '../review-fixtures/convergence.mjs';

const terrain = {
  fire: 'the-scorched-kingdom',
  frost: 'glaciers-dominion',
  storm: 'stormground',
  water: 'the-living-floodplain',
  earth: 'continental-uprising',
  crystal: 'the-glass-labyrinth',
  poison: 'blight-territory',
  holy: 'consecrated-ground',
  shadow: 'the-endless-dusk',
  arcane: 'leyline-dominion',
  illusion: 'unreliable-reality',
  time: 'epoch-overlap',
  motion: 'kinetic-landscape',
  tech: 'nanoforge-territory',
  force: 'bastion-geometry'
};

export async function manual(d, uid) {
  const element = await d.frame.evaluate(
    (id) => app.combat.mechanics.auto.presetOf(id).ingredientExample || 'water',
    uid
  );
  const producer = 'mechanics/worldshape/' + terrain[element];
  await d.select(producer);
  await d.clickArm();
  await d.advance(2);
  const points = await d.frame.evaluate((id) => {
    const h = app.combat.mechanics,
      c = app.character.position;
    const candidates = [
      [-4.5, -1],
      [-4, -3],
      [-3, -1],
      [-1, -4],
      [3, -3],
      [1, -5],
      [-2, -5],
      [3, -1],
      [4, -4],
      [-3, -5],
      [0, -4]
    ];
    return candidates.filter(([x, z]) => {
      const len = Math.hypot(x - c.x, z - c.z);
      const request = {
        ownerId: 'caster',
        uid: id,
        family: 'worldshape',
        position: [x, 0, z],
        direction: [(x - c.x) / len, 0, (z - c.z) / len]
      };
      const pos = review.aim(x, z),
        bounds = app.canvas.getBoundingClientRect();
      return (
        !h.systems.worldshape.placement(request).reason &&
        pos.x > 10 &&
        pos.y > 10 &&
        pos.x < bounds.width - 10 &&
        pos.y < bounds.height - 10
      );
    });
  }, producer);
  let live = false;
  for (const [x, z] of points) {
    await d.clickArm();
    await d.advance(2);
    await d.aim(x, z);
    await d.advance(38);
    live = await d.frame.evaluate(
      (id) => [...app.combat.manager.regions.values()].some((r) => r.sourceUid === id),
      producer
    );
    if (live) break;
  }
  if (!live)
    throw Error(
      'No ' +
        element +
        ' ingredient from ' +
        producer +
        '; eligible spots ' +
        JSON.stringify(points) +
        '; results ' +
        JSON.stringify(await d.frame.evaluate(() => app.combat.mechanics.systems.results.slice(-5)))
    );
  await d.select(uid);
  await d.clickArm();
  await d.advance(2);
  await d.aim(uid.endsWith('sacred-concordance') ? 0 : 1, uid.endsWith('sacred-concordance') ? -1.8 : -3);
}

export function stage(ctx) {
  const { app, m, p, state } = ctx;
  state.shieldBefore ??= m.entities.get('caster').shields || 0;
  if (!p.beats && !state.formation) {
    const charge = ctx.items.find((i) => i.kind === 'anticipation' && i.data.uid === p.uid);
    if (charge) {
      state.formation = true;
      const [x, , z] = charge.data.position,
        [dx, , dz] = charge.data.direction;
      // Two indexed strike witnesses and one explicitly outside the attack.
      const patterns = {
        nova: [
          [0.08, 0.04],
          [0, 2.5],
          [4.5, 0]
        ],
        crown: [
          [0.08, 0.04],
          [0, 3],
          [1.5, 2.598]
        ],
        wave: [
          [0.08, 0.04],
          [0, 3],
          [2, 0]
        ],
        eruption: [
          [0.08, 0.04],
          [0, 2.5],
          [2, 0]
        ],
        fan: [
          [0.08, 0.04],
          [1.848, 3.548],
          [0.95, 3.9]
        ],
        light: [
          [0.08, 0.04],
          [0, 3],
          [1.5, 0]
        ],
        sound: [
          [0.08, 0.04],
          [1.2, 2],
          [-1.2, 2]
        ],
        poison: [
          [0.08, 0.04],
          [-1.8, -1],
          [2.2, 0.55]
        ]
      };
      const marks = patterns[p.pattern] ?? [
        [0.08, 0.04],
        [0, 2.5],
        [1.2, 2]
      ];
      state.witnesses = [];
      app.dummies.ownSlots.forEach(({ dummy }, i) => {
        const [u, v] = marks[i % marks.length];
        dummy.place(x + u * dz + v * dx, z - u * dx + v * dz, 0);
        const id = app.combat._dummyId(dummy),
          body = m.entities.get(id);
        state.witnesses.push({
          id,
          role: i === 2 ? 'off-shape' : 'strike',
          x: x + u * dz + v * dx,
          z: z - u * dx + v * dz
        });
        if (body) {
          body.health = 10;
          body.maxHealth = 10;
        }
      });
    }
  }
  if (p.beats) stageFinal(ctx, false);
  else state.enemies ??= app.dummies.ownSlots.map(({ dummy }) => app.combat._dummyId(dummy));
}

export function observe(ctx) {
  const { p, s, m, items, state } = ctx;
  const element = p.ingredientExample || 'water';
  const phase = {};
  const charge = items.find((i) => i.kind === 'anticipation' && i.data.uid === p.uid);
  if (charge && m.tick - charge.start >= s.t(p.anticipation * 0.45)) {
    const r = s.convergence.ingredients(p, charge.data.position).find((r) => r.element === element);
    if (r) {
      state.source = { id: r.id, uid: r.sourceUid };
      phase.trigger = element + ' ingredient ' + r.id + ' from ' + r.sourceUid + ' in charge radius';
    }
  }
  const rig = items.find((i) => i.kind === 'convergence' && i.data.uid === p.uid);
  if (!rig || !state.source) return phase;
  const impact = m.recentEvents.findLast(
    (e) =>
      e.type === 'terrain-impact' &&
      e.abilityUid === p.uid &&
      e.castId === rig.data.id &&
      e.consumeRegions.includes(state.source.id)
  );
  if (!impact || m.regions.has(state.source.id)) return phase;
  const reaction = m.log.find((r) => r.sourceEventIds.includes(impact.eventId) && r.elements.includes(element));
  if (!reaction) return phase;
  const age = m.tick - rig.start;
  if (p.beats) {
    const final = observeFinal(ctx);
    if (final.payoff) {
      phase.payoff = final.payoff + '; consumed ' + state.source.id;
    }
    return phase;
  }
  if (age < s.t(0.27)) return phase;
  const hits = m.recentEvents.filter(
    (e) => e.type === 'hit' && e.abilityUid === p.uid && e.castId === impact.castId && e.targetIds.length
  );
  const summary = reaction.kind + ' consumed ' + state.source.id;
  if (!p.pattern) {
    phase.payoff = summary;
    return phase;
  }
  if (p.element === 'holy') {
    const shield = m.entities.get('caster').shields;
    if (shield > state.shieldBefore)
      phase.payoff = summary + '; caster shield ' + state.shieldBefore + ' → ' + shield;
    return phase;
  }
  if (!hits.length) return phase;
  const struck = hits.flatMap((e) => e.targetIds).join(', ');
  if (['nature', 'cosmic', 'wind'].includes(p.element)) {
    const echoes = m.recentEvents.filter(
      (e) =>
        e.type === 'terrain-impact' &&
        e.abilityUid === p.uid &&
        e.eventId.startsWith(impact.castId + ':response:') &&
        e.depth === 1 &&
        e.element === element
    );
    if (echoes.length === p.localShapes.length) {
      const path = echoes.map((e) => e.position.map((n) => Number(n.toFixed(2))).join(',')).join(' → ');
      phase.payoff =
        summary +
        '; ' +
        struck +
        ' hit; ' +
        element +
        ' traveled through ' +
        echoes.length +
        ' registered shapes: ' +
        path;
    }
  } else if (['sound', 'poison'].includes(p.element)) {
    const echoes = m.recentEvents.filter(
      (e) =>
        e.type === 'hit' &&
        e.abilityUid === p.uid &&
        e.castId.startsWith(impact.castId + ':response:') &&
        e.targetIds.length
    );
    if (echoes.length === p.localShapes.length) {
      phase.payoff =
        summary +
        '; ' +
        echoes.length +
        ' follow-up strikes of ' +
        echoes[0].damage +
        ' across ' +
        echoes.map((e) => e.targetIds.join(',')).join(' → ');
    }
  } else {
    const witnesses = state.witnesses;
    if (
      !witnesses ||
      !witnesses.slice(0, 2).every((w) => hits.filter((e) => e.targetIds.includes(w.id)).length === 1)
    )
      return phase;
    if (hits.some((e) => e.targetIds.includes(witnesses[2].id))) return phase;
    if (
      p.pattern === 'light' &&
      !witnesses.slice(0, 2).every((w) => m.entities.get(w.id).statuses.some((t) => t.tag === 'illuminated'))
    )
      return phase;
    phase.payoff =
      summary +
      '; ' +
      p.pattern +
      ' struck ' +
      struck +
      ' once each for ' +
      hits[0].damage +
      '; off-shape witness ' +
      witnesses[2].id +
      ' had zero hits';
  }
  return phase;
}
