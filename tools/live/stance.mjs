// Encounter setup places visible sparring partners. The probe reads committed
// simulation effects; attack, drill and release go through player controls.
export function stage({ app, s, m, p, state }) {
  if (!state.formationReady) {
    // Offset the third sparring partner from the aimed spell lane. Multi-hit
    // combos can eliminate the lead dummy while leaving a real release target.
    app.dummies.ownSlots[2].dummy.place(-1.25, 0.67, 0);
    state.drain = m.drain;
    m.drain = function (...args) {
      const result = state.drain.apply(this, args);
      state.effects = result.effects;
      return result;
    };
    state.formationReady = true;
  }
  // After a real combo creates its field, a visible enemy crosses the edge.
  // Only its walking trajectory is scripted; damage and consumption come
  // from the production region and ordinary target filtering.
  if (p.passive === 'ember') {
    const field = [...m.regions.values()].find((r) => r.sourceUid === p.uid && r.tag === 'ember-footprint');
    const runner = app.dummies.ownSlots[1].dummy;
    if (field && runner.alive) {
      const dx = field.shape.x - runner.position.x,
        dz = field.shape.z - runner.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.1) {
        runner.position.x += (dx / d) * 0.34;
        runner.position.z += (dz / d) * 0.34;
      }
    }
  }
  // An ally is a prerequisite for intercession. The third visible target acts
  // as a wounded teammate for this one isolated scenario; no shield is seeded.
  if (p.passive === 'intercession' && !state.allyId) {
    const ally = app.dummies.ownSlots[2].dummy;
    state.ally = ally;
    state.originalTeam = ally.ucsmTeam;
    ally.ucsmTeam = 'player';
    state.allyId = app.combat._dummyId(ally);
    const body = m.entities.get(state.allyId);
    body.health = body.maxHealth / 2;
    state.allyShield = body.shields;
  }
  state.vitals = Object.fromEntries([...m.entities].map(([id, e]) => [id, e.health + (e.shields ?? 0)]));
  state.firstTick ??= m.tick;
  state.energyBefore ??= s.actor('caster').energy;
}

export function observe({ app, m, s, p, state, items }) {
  const held = s.stance.active.get('caster');
  const result = {};
  if (held?.uid === p.uid) {
    // Snapshot the stance's authored state separately from its shared bank.
    // Missing signatures remain visible to the independent reviewer.
    state.signatures ??= new Set();
    const n = (v) => Number(v.toFixed(2));
    const owner = m.entities.get('caster');
    const grant = (name, value) => state.signatures.add(name + '=' + value);
    if (state.allyId) {
      const ally = m.entities.get(state.allyId);
      if (ally.shields > state.allyShield)
        grant('wounded ally shield', state.allyId + ' ' + n(state.allyShield) + '→' + n(ally.shields));
    }
    for (const r of m.regions.values()) {
      if (r.sourceUid === p.uid && r.tag === 'titan-uplift')
        grant('walkable upheaval', r.id + ' peak ' + n(s.worldshape.heightAt([r.shape.x, 0, r.shape.z])) + ' m');
      if (r.sourceUid === p.uid && r.tag === 'ember-footprint') grant('armed footprint', r.id);
      if (r.sourceUid === p.uid && r.tag === 'tidal-wake') grant('water wake', r.id);
    }
    for (const effect of state.effects ?? []) {
      if (effect.abilityUid !== p.uid || !effect.effectId?.includes(':detonate:')) continue;
      grant('entrant ' + effect.targetId, 'takes ' + n(effect.amount) + '; vitality remaining ' + n(effect.health));
    }
    const movement = m.cues?.findLast((c) => c.uid === p.uid && c.action === 'conduction-dash');
    if (movement)
      grant(
        'marked dash',
        (movement.from ?? held.position).map(n).join(',') + '→' + movement.position.map(n).join(','),
      );
    if (held.crystalAmmo?.length) grant('crystalline ammo', held.crystalAmmo.length);
    if (held.dodgeFrom) grant('liquid dodge', held.dodgeFrom.map(n).join(',') + '→' + held.dodgeTo.map(n).join(','));
    if (held.orbits) grant('orbit order', held.orbits.join(''));
    if (held.heavy !== undefined) grant('mass', held.heavy ? 'heavy' : 'light');
    if (held.echo) grant('delayed echo due at', held.echo.due);
    if (held.instability !== undefined) grant('instability', held.instability);
    if (held.bloodMode) grant('blood forge', held.bloodMode + '; precision repayments ' + (held.precisionHits ?? 0));
    if (held.runes) grant('rune sequence', held.runes.join('/'));
    if (held.decoyUntil) grant('decoy expiry tick', held.decoyUntil);
    if (held.recording) grant('recorded impacts', held.recording.length);
    if (held.chain) grant('vector chain', held.chain);
    if (held.armMode) grant('servo mode', held.armMode);
    if (held.facetStage) grant('facet stage', held.facetStage + '; shield ' + n(owner.shields));
    if (held.airStepUntil > m.tick) grant('air step until', held.airStepUntil);
    if (held.beats !== undefined) grant('cadence beats', held.beats);
    if (held.mutation) grant('venom mutation', held.mutation);
    if (held.sunTrail) grant('trail endpoint', held.sunTrail.end.map(n).join(','));
    for (const ev of m.recentEvents) {
      if (ev.abilityUid !== p.uid || !ev.castId?.startsWith(held.id + ':')) continue;
      const parts = ev.castId.slice(held.id.length + 1);
      if (/^(root|retort|combo|quake|arc|mutation|juggle|cross)[:]/.test(parts)) {
        grant(parts.split(':')[0], ev.type + ' ' + ev.targetIds.join(',') + ' ' + (ev.damage ?? 0));
      }
    }
    state.heldAt ??= m.tick;
    state.entered = true;
    state.bank = held.bank;
    if (held.bank > 0 && m.tick >= state.heldAt + 10)
      result.trigger =
        p.name +
        ' held; bank ' +
        held.bank.toFixed(3) +
        ' from absorbed damage; caster health ' +
        m.entities.get('caster').health.toFixed(3) +
        ', sovereignty ' +
        s.actor('caster').energy.toFixed(2);
  }
  if (!state.entered || held || !(state.bank > 0)) return result;
  const hit = m.recentEvents.findLast(
    (e) => e.type === 'hit' && e.abilityUid === p.uid && e.castId?.endsWith(':finish') && e.targetIds.length,
  );
  if (hit && !state.impact) {
    for (const id of hit.targetIds) {
      const foe = m.entities.get(id);
      if (!foe || !Number.isFinite(state.vitals[id])) continue;
      const after = foe.health + (foe.shields ?? 0),
        before = state.vitals[id];
      const effect = state.effects?.find((e) => e.effectId === 'damage:' + hit.eventId + ':' + id);
      if (effect && before > after) {
        state.impact = { id, before, after, tick: m.tick, cast: hit.castId, amount: effect.amount };
        break;
      }
    }
  }
  const impact = state.impact;
  if (impact && m.tick >= impact.tick + 3 && items.some((i) => i.kind === 'finisher' && i.data.id === impact.cast)) {
    const shard = m.recentEvents.findLast((e) => e.abilityUid === p.uid && e.tags.includes('crystalline-ammunition'));
    if (shard) state.signatures.add('released shard at ' + shard.targetIds.join(',') + ' for ' + shard.damage);
    result.payoff =
      p.name +
      ' released; ' +
      impact.id +
      ' health + shield ' +
      impact.before.toFixed(3) +
      ' → ' +
      impact.after.toFixed(3) +
      '; hit ' +
      impact.cast +
      ' (' +
      impact.amount.toFixed(3) +
      '); bank ' +
      state.bank.toFixed(3) +
      ' and held form consumed. Signature observations: ' +
      ([...state.signatures].slice(-12).join('; ') || 'no separate passive observed');
  }
  return result;
}

export function dispose({ m, state }) {
  if (state.drain) m.drain = state.drain;
  if (state.ally) {
    if (state.originalTeam === undefined) delete state.ally.ucsmTeam;
    else state.ally.ucsmTeam = state.originalTeam;
  }
}

export async function setDrill(d, want) {
  const details = d.frame.locator('details.mechanic-controls');
  const toggle = d.frame.locator('[data-drill="toggle"]');
  if (!(await toggle.count()))
    throw Error(
      'Missing incoming drill ' +
        JSON.stringify(
          await d.frame.evaluate(() => ({
            href: location.href,
            controls: app.combat.mechanics.controls?.root?.outerHTML?.slice(0, 200),
            connected: app.combat.mechanics.controls?.root?.isConnected,
            details: [...document.querySelectorAll('details')].map((e) => e.className),
            match: document.querySelector('[data-drill]')?.outerHTML,
          })),
        ),
    );

  if ((await toggle.textContent()).endsWith('on') === want) return;
  const summary = details.locator('summary');
  if (!(await details.evaluate((el) => el.open))) await summary.press('Enter');
  await toggle.press('Enter');
  await summary.press('Enter');
}

export async function manual(d, uid) {
  await d.aim(0.55, -2.5);
  await d.advance(22);
  await setDrill(d, true);
  // Bank an actual telegraphed attack before any offensive follow-up can
  // knock down the drill opponent. This is the player's intentional guard.
  for (let i = 0; i < 62; i++) {
    if (
      await d.frame.evaluate(() => {
        const s = app.combat.mechanics.systems,
          held = s.stance.active.get('caster');
        if (!held) return false;
        const passive = s.preset(held).passive;
        if (passive === 'quakes') return held.quakeSequence > 0;
        if (passive === 'facet') return held.facetStage === 3;
        return held.bank > 0;
      })
    )
      break;
    await d.advance(5);
  }
  await setDrill(d, false);
  const interactive = await d.frame.evaluate(
    (uid) =>
      ['orrery', 'mass', 'umbral', 'phase', 'sanguine', 'rune', 'double', 'replay', 'ricochet', 'servos'].includes(
        app.combat.mechanics.auto.presetOf(uid)?.passive,
      ),
    uid,
  );
  if (interactive) {
    await d.aim(0.55, -2.5);
    await d.advance(13);
    await d.aim(1.1, -4.8);
    await d.advance(13);
  }
  const passive = await d.frame.evaluate((id) => app.combat.mechanics.auto.presetOf(id).passive, uid);
  if (['ember', 'tide', 'cadence', 'venom', 'horizon', 'chain'].includes(passive)) {
    // Distinct standard casts go through player Arm + actual projected clicks.
    // For combo-only forms, aim long so their area burst is the only close hit.
    const attacks =
      passive === 'chain' ? ['collective/chain'] : ['collective/prism', 'collective/sonic', 'collective/chain'];
    for (let i = 0; i < Math.min(attacks.length, passive === 'tide' ? 2 : 3); i++) {
      const ability = attacks[i];
      await d.select(ability);
      await d.clickArm();
      await d.frame.waitForFunction((uid) => app.slot?.uid === uid && app.activeAim?.isArmed, ability, {
        timeout: 6000,
      });
      await d.aim(
        ...(['ember', 'tide'].includes(passive)
          ? [1, -6]
          : [
              [0.55, -2.5],
              [3.6, -5.4],
              [-3.7, -4.2],
            ][i]),
      );
      await d.advance(15);
    }
    await d.select(uid);
    // The held stance owns arena input after a standard aim is consumed.
    if (passive === 'chain') await d.aim(-1.25, 0.67);
    if (passive === 'tide') await d.aim(0.2, -1);
  }
  if (passive === 'slipstream') {
    await d.page.keyboard.down('KeyD');
    await d.advance(35);
    await d.page.keyboard.up('KeyD');
    await d.page.keyboard.down('KeyA');
    await d.advance(35);
    await d.page.keyboard.up('KeyA');
  }
  await d.advance(3);
  await d.clickArm();
}
