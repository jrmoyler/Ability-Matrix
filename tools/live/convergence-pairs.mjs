import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const scenarios = [
  {
    id: 'weave-convergence',
    source: 'mechanics/weave/infernal-circuit',
    fusion: 'mechanics/convergence/hydrodynamic-synthesis',
    moves: ['Infernal Circuit', 'Hydrodynamic Synthesis'],
    element: 'fire',
    partial: 'one brazier',
    enabled: 'second anchor completes a fire lane'
  },
  {
    id: 'stance-convergence',
    source: 'mechanics/stance/aegis-exemplar',
    fusion: 'mechanics/convergence/cybernetic-integration',
    moves: ['Aegis Exemplar', 'Cybernetic Integration'],
    element: 'force',
    partial: 'held stance',
    enabled: 'releasing Aegis leaves its force footprint'
  }
];

async function arm(d, uid) {
  await d.select(uid);
  await d.clickArm();
  await d.advance(2);
}
async function capture(d, id, stage) {
  await d.frame.evaluate(() => review.snapshot());
  const file = id + '-' + stage + '.jpg';
  await d.page.locator('#stage').screenshot({ path: join(d.out, file), type: 'jpeg', quality: 88 });
  return file;
}
async function inspect(d, row) {
  return d.frame.evaluate(({ source, fusion }) => {
    const h = app.combat.mechanics,
      m = h.systems.m,
      s = h.systems;
    return {
      tick: m.tick,
      energy: s.actor('caster').energy,
      held: s.stance.active.get('caster')?.uid ?? null,
      anchors: [...m.anchors.keys()],
      results: s.results.filter((r) => r.uid === source || r.uid === fusion),
      regions: [...m.regions.values()].map((r) => ({
        id: r.id,
        uid: r.sourceUid,
        element: r.element,
        expiry: r.expiresTick
      })),
      impacts: m.recentEvents
        .filter((e) => e.abilityUid === fusion && e.type === 'terrain-impact' && e.consumeRegions.length)
        .map((e) => ({ id: e.eventId, consumed: e.consumeRegions })),
      reactions: m.log.map((r) => ({ sources: r.sourceEventIds, kind: r.kind, elements: r.elements }))
    };
  }, row);
}
export async function pairs(d) {
  for (const row of scenarios) {
    await d.reset(row.fusion, 'pair');
    const weave = row.id.startsWith('weave'),
      steps = [];
    async function play(uid, x, z, ticks) {
      await arm(d, uid);
      steps.push(uid + ' → Arm → arena (' + x + ', ' + z + ')');
      await d.aim(x, z);
      await d.advance(ticks);
    }
    await play(row.source, weave ? -1 : 0, weave ? -3 : -2, 38);
    const started = await inspect(d, row);
    assert.ok(weave ? started.anchors.length === 1 : started.held === row.source, 'producer partially active');
    await arm(d, row.fusion);
    await d.aim(1, -3);
    steps.push(row.fusion + ' → Arm → arena (1, -3)');
    await d.advance(7);
    const charged = await inspect(d, row);
    const deniedBefore = await capture(d, row.id, 'contested-trigger');
    await d.advance(12);
    const denied = await inspect(d, row);
    assert.ok(
      denied.results.some((r) => r.uid === row.fusion && !r.ok && r.reason.includes('compatible')),
      'early convergence refused'
    );
    assert.equal(denied.impacts.length, 0, 'no early ingredient consumed');
    const deniedAfter = await capture(d, row.id, 'contested-payoff'),
      deniedSteps = steps.slice();
    // A refused fusion refunds cost but its cast recovery still runs.
    await d.advance(20);
    if (weave) await play(row.source, 2, -3, 52);
    else {
      const panel = d.frame.locator('details.mechanic-controls');
      if (!(await panel.evaluate((el) => el.open))) await panel.locator('summary').press('Enter');
      await panel.locator('button[data-mechanic="stance"]').press('Enter');
      await panel.locator('summary').press('Enter');
      steps.push('Arena Combat mechanics → Aegis Exemplar again to release the held finisher');
      await d.advance(13);
    }
    if (weave) {
      // The charge commits 15 ticks later. Aim mid-pulse so the next imprint
      // has actually entered the manager before the convergence commits.
      const { tick, period } = await d.frame.evaluate((uid) => {
        const h = app.combat.mechanics;
        return { tick: h.systems.m.tick, period: h.systems.t(h.auto.presetOf(uid).pulse) };
      }, row.source);
      await d.advance((Math.floor(period / 2) - (tick % period) + period) % period);
    }
    const primed = await inspect(d, row);
    const ingredients = primed.regions.filter((r) => r.element === row.element && r.uid === row.source);
    assert.ok(ingredients.length, 'live ingredient from named source ' + JSON.stringify(primed));
    const successBefore = await capture(d, row.id, 'successful-trigger');
    await arm(d, row.fusion);
    await d.aim(1, -3);
    steps.push(row.fusion + ' → Arm → arena (1, -3)');
    // A pulsing circuit can replace the footprint while the fusion charges.
    // Record each live source ID so attribution survives a pulse boundary.
    let charging;
    for (let n = 0; n < 25; n++) {
      await d.advance(1);
      charging = await inspect(d, row);
      ingredients.push(...charging.regions.filter((r) => r.element === row.element && r.uid === row.source));
      if (charging.impacts.length) break;
    }
    await d.advance(8);
    const payoff = await inspect(d, row);
    const impact = payoff.impacts.find((e) => e.consumed.some((id) => ingredients.some((r) => r.id === id)));
    assert.ok(impact, 'named producer imprint consumed: ' + JSON.stringify({ ingredients, charging, payoff }));
    const reaction = payoff.reactions.find(
      (r) => r.sources.includes(impact.id) && r.elements.includes(row.element)
    );
    assert.ok(reaction, 'typed reaction committed');
    assert.ok(
      impact.consumed.every((id) => !payoff.regions.some((r) => r.id === id)),
      'consumption persisted'
    );
    const successAfter = await capture(d, row.id, 'successful-payoff');
    const chain = {
      id: row.id,
      names: row.moves,
      setup: 'Standard visible practice bodies; simulation clock fixed at 30 Hz.',
      scenarios: [
        {
          kind: 'contested',
          input: deniedSteps,
          expected: 'Fusion before the ingredient is available must refuse and refund.',
          observed: denied.results.at(-1),
          frames: [deniedBefore, deniedAfter],
          before: started,
          chargeLedger: charged,
          after: denied
        },
        {
          kind: 'successful',
          input: steps.slice(deniedSteps.length),
          expected:
            row.enabled + '. The fusion consumes the live compatible imprint and resolves a typed reaction.',
          observed: { impact, reaction },
          frames: [successBefore, successAfter],
          before: primed,
          after: payoff
        }
      ]
    };
    await writeFile(join(d.out, row.id + '.json'), JSON.stringify(chain, null, 2) + '\n');
    console.log('verified', row.id);
  }
}
