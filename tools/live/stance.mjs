// Encounter setup places visible sparring partners. The probe reads committed
// simulation effects; attack, drill and release go through player controls.
export function stage({ app, s, m, p, state, mode }) {
  if (!state.formationReady) {
    // Offset the third sparring partner from the aimed spell lane. Multi-hit
    // combos can eliminate the lead dummy while leaving a real release target.
    app.dummies.ownSlots[2].dummy.place(-1.25, 0.67, 0);
    if (mode === 'arm' && ['cadence', 'venom', 'horizon', 'slipstream', 'chain', 'tide', 'ember'].includes(p.passive)) {
      state.originalCount = app._vendorHost.settings.dummies.count;
      app._vendorHost.settings.dummies.count += 1;
    }
    if (p.passive === 'horizon') {
      const forward = app.character.position.clone();
      app.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      for (const [i, [right, ahead]] of [
        [1.8, 3.8],
        [-1.8, 3.8],
        [0.9, 1.9],
      ].entries()) {
        app.dummies.ownSlots[i].dummy.place(
          -forward.z * right + forward.x * ahead,
          forward.x * right + forward.z * ahead,
          0,
        );
      }
    }
    if (['cadence', 'venom'].includes(p.passive) && mode === 'arm') {
      // Keep three opponents inside legal aim range, in different spell lanes.
      for (const [i, [x, z]] of [[2.8, -2.4], [0, -4], [-2.8, -2.4]].entries()) {
        app.dummies.ownSlots[i].dummy.place(x, z, 0);
      }
    }
    if (p.passive === 'quakes') {
      // The flank is outside the 3.5 m tremor but inside the 5.8 m release.
      app.dummies.ownSlots[1].dummy.place(1.6, -4.25, 0);
    }
    if (p.passive === 'chain' && mode === 'arm') {
      // A full-strength Synaptic Override needs two surviving marked opponents.
      // Shielded sparring partners can absorb its hit before the player dashes.
      for (const [i, at] of [[0, [0.55, -2.5]], [1, [1.2, -4.8]]]) {
        const dummy = app.dummies.ownSlots[i].dummy;
        dummy.place(...at, 0);
        m.entities.get(app.combat._dummyId(dummy)).shields = 1;
      }
    }
    if (p.passive === 'phase') {
      state.warded = app.dummies.ownSlots.map(({ dummy }) => m.entities.get(app.combat._dummyId(dummy)));
      for (const foe of state.warded) foe.shields = 0.6;
    }
    state.drain = m.drain;
    m.drain = function (...args) {
      const result = state.drain.apply(this, args);
      state.effects = result.effects;
      state.cues = result.cues;
      return result;
    };
    state.formationReady = true;
  }
  if (state.originalCount && !state.reinforcement && app.dummies.ownSlots.length > state.originalCount) {
    state.reinforcement = app.dummies.ownSlots[state.originalCount].dummy;
    state.reinforcement.place(-12, 8, 0);
  }
  if (p.passive === 'horizon' && mode === 'cast' && state.signatures &&
      [...state.signatures].some(observation => observation.startsWith('cross:'))) {
    // The sparring partner pursues the caster after their cross-trail dash.
    const rival = app.dummies.ownSlots[0].dummy;
    const dx = app.character.position.x - rival.position.x;
    const dz = app.character.position.z - rival.position.z;
    const distance = Math.hypot(dx, dz);
    if (rival.alive && distance > 2.6) {
      rival.position.x += 0.18 * dx / distance;
      rival.position.z += 0.18 * dz / distance;
    }
  }
  // After a real combo creates its field, a visible enemy crosses the edge.
  // Only its walking trajectory is scripted; damage and consumption come
  // from the production region and ordinary target filtering.
  if (p.passive === 'ember') {
    const field = [...m.regions.values()].find((r) => r.sourceUid === p.uid && r.tag === 'ember-footprint');
    // The combo can knock out the dummy originally earmarked for the
    // crossing. The manual drill already holds a fourth foe clear of it.
    const runner = state.reinforcement ?? app.dummies.ownSlots[1].dummy;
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
    const enemy = app.dummies.ownSlots[0].dummy;
    const enemyId = app.combat._dummyId(enemy);
    m.submit({
      type: 'hit',
      ownerId: enemyId,
      teamId: 'targets',
      targetIds: [state.allyId],
      abilityUid: 'sandbox/ally-sparring-hit',
      element: 'force',
      damage: body.health / 2,
      position: [enemy.position.x, 0, enemy.position.z],
      tags: ['pulse'],
    });
    state.allyOpeningHealth = body.health;
    state.allyShield = body.shields;
  }
  state.vitals = Object.fromEntries([...m.entities].map(([id, e]) => [id, e.health + (e.shields ?? 0)]));
  state.firstTick ??= m.tick;
  state.energyBefore ??= s.actor('caster').energy;
}

// The shared finisher and its VFX are not sufficient for the named forms.
const signatureEvidence = {
  ember: [/armed footprint=/, /entrant .*takes/],
  retaliate: [/crystalline ammo=/, /released shard at/],
  chain: [/marked dash=/],
  tide: [/liquid dodge=/, /water wake=/],
  quakes: [/walkable upheaval=/],
  facet: [/facet stage=3/, /shield 0\.[1-9]/],
  slipstream: [/air step until=/, /juggle:/],
  cadence: [/cadence beats=2/, /cadence beats=0/],
  regrowth: [/root=terrain-impact/],
  venom: [/venom mutation=3/, /mutation:/],
  horizon: [/trail endpoint=/, /cross:/],
  intercession: [/wounded ally shield=.*HP 1→0.5; shield 0→0\.[1-9]/],
  orrery: [/orbit order=120/, /orbit order=012/],
  mass: [/mass=heavy/, /mass=light/],
  umbral: [/delayed echo due at=/, /:echo:hit/],
  phase: [/instability=3/, /instability=0/, /shield absorbed 0\.[1-9]/],
  sanguine: [/blood forge=sabre/, /blood forge=lance/, /precision repayments [1-9]/],
  rune: [/rune sequence=.*ward/, /rune sequence=.*bolt/],
  double: [/decoy intercepted=/],
  replay: [/recorded impacts=/, /replayed /],
  ricochet: [/vector chain=2/],
  servos: [/servo mode=piston/, /servo mode=rail/],
};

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
        grant(
          'wounded ally shield',
          state.allyId +
            ' HP ' +
            n(state.allyOpeningHealth) +
            '→' +
            n(ally.health) +
            '; shield ' +
            n(state.allyShield) +
            '→' +
            n(ally.shields),
        );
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
    for (const effect of state.effects ?? []) {
      if (effect.abilityUid !== p.uid || !effect.effectId?.startsWith('damage:' + held.id + ':')) continue;
      const step = effect.effectId.slice(('damage:' + held.id + ':').length);
      if (!/^(stroke|arc|juggle|cross|mutation|quake)/.test(step)) continue;
      grant(
        step,
        n(effect.amount) +
          ' applied to ' +
          effect.targetId +
          '; HP ' +
          n(effect.health) +
          '; shield absorbed ' +
          n(effect.absorbed ?? 0) +
          ', remaining ' +
          n(m.entities.get(effect.targetId).shields),
      );
    }
    for (const cue of state.cues ?? []) {
      if (cue.uid === p.uid && cue.action === 'decoy-struck') grant('decoy intercepted', cue.tick);
    }
    const movement = state.cues?.findLast((c) => c.uid === p.uid && c.action === 'conduction-dash');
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
    if (['horizon', 'cadence', 'venom'].includes(p.passive)) {
      for (const e of m.recentEvents) {
        if (!e.abilityUid?.startsWith('matrix-expansion/') || !['cast-start', 'hit'].includes(e.type)) continue;
        grant(e.type + ' ' + e.abilityUid, e.tick + ' from ' + (e.position ?? []).map(n).join(',') +
          ' to ' + e.targetIds.join(',') + ' for ' + (e.damage ?? 0));
      }
    }
    if (held.sunTrail) {
      grant('trail endpoint', held.sunTrail.end.map(n).join(',') + ' from ' +
        held.sunTrail.start.map(n).join(',') + ' at tick ' + held.sunTrail.tick);
    }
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
        '; caster health ' +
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
      if (!foe || !app.dummies.ownSlots.some(({dummy})=>app.combat._dummyId(dummy)===id && dummy.root.visible) ||
        !Number.isFinite(state.vitals[id])) continue;
      const after = foe.health + (foe.shields ?? 0),
        before = state.vitals[id];
      const effect = state.effects?.find((e) => e.effectId === 'damage:' + hit.eventId + ':' + id);
      if (effect && before - after >= 0.001) {
        state.impact = { id, before, after, tick: m.tick, cast: hit.castId, amount: effect.amount };
        break;
      }
    }
  }
  const impact = state.impact;
  if (!impact) {
    state.releasedAt ??= m.tick;
    if (m.tick > state.releasedAt + 8) {
      const actors = app.dummies.ownSlots.map(({dummy}) => {
        const id = app.combat._dummyId(dummy), body = m.entities.get(id);
        return {id, position: body?.position, health: body?.health, visible: dummy.root.visible};
      });
      throw Error(p.name + ' released without measurable finisher contact: ' +
        JSON.stringify({actors, caster: m.entities.get('caster').position, hit, signatures: [...state.signatures]}));
    }
  }
  if (impact && m.tick >= impact.tick + 3 && items.some((i) => i.kind === 'finisher' && i.data.id === impact.cast)) {
    const shard = m.recentEvents.findLast((e) => e.abilityUid === p.uid && e.tags.includes('crystalline-ammunition'));
    if (shard) state.signatures.add('released shard at ' + shard.targetIds.join(',') + ' for ' + shard.damage);
    const replay = m.recentEvents.filter(
      (e) => e.abilityUid === p.uid && e.tags.includes('bounded-replay') && e.targetIds.length,
    );
    if (replay.length)
      state.signatures.add('replayed ' + replay.map((e) => e.targetIds.join('/') + ' for ' + e.damage).join(', '));
    const observations = [...state.signatures];
    const missing = (signatureEvidence[p.passive] ?? []).filter((test) => !observations.some((v) => test.test(v)));
    if (missing.length)
      throw Error(p.name + ' missing ' + missing.join(', ') + '; observed ' + observations.join('; '));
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
      (observations.join('; ') || 'baseline defensive form');
  }
  return result;
}

export function dispose({ app, m, state }) {
  if (state.originalCount) app._vendorHost.settings.dummies.count = state.originalCount;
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

async function aimStandard(d, x, z) {
  const position = await d.frame.evaluate(([x, z]) => review.aim(x, z), [x, z]);
  await d.frame.locator('#viewport').hover({ position, force: true });
  // Let the normal aim controller update the reticle before confirming.
  await d.advance(1);
  await d.aim(x, z);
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
    if (uid.endsWith('/the-thousand-faced-sovereign')) await setDrill(d, true);
    if (uid.endsWith('/the-unwritten-form')) {
      for (let i = 0; i < 4; i++) {
        const aim = await d.frame.evaluate(() => {
          const s = app.combat.mechanics.systems,
            body = [...s.m.entities.values()].find((e) => e.teamId === 'targets' && e.alive && e.shields > 0);
          return body ? [body.position[0], body.position[2]] : [0.55, -2.5];
        });
        await d.aim(...aim);
        await d.advance(13);
      }
    } else {
      await d.aim(0.55, -2.5);
      await d.advance(13);
      await d.aim(1.1, -4.8);
      await d.advance(13);
    }
  }
  if (uid.endsWith('/the-thousand-faced-sovereign')) {
    for (let i = 0; i < 42; i++) {
      if (
        await d.frame.evaluate(() => {
          const s = app.combat.mechanics.systems;
          return s.stance.active.get('caster')?.decoyUntil === 0;
        })
      )
        break;
      if (i % 10 === 0) await d.aim(1, -2.5);
      await d.advance(2);
    }
    await setDrill(d, false);
  }
  const passive = await d.frame.evaluate((id) => app.combat.mechanics.auto.presetOf(id).passive, uid);
  const timedCombo = ['cadence', 'venom'].includes(passive);
  const initialBank = passive === 'cadence' ? await d.frame.evaluate(
    () => app.combat.mechanics.systems.stance.active.get('caster').bank
  ) : null;
  if (['ember', 'tide', 'cadence', 'venom', 'horizon', 'chain'].includes(passive)) {
    // Distinct standard casts go through player Arm + actual projected clicks.
    // For combo-only forms, aim long so their area burst is the only close hit.
    const daybreak = 'matrix-expansion/daybreak-exposure';
    const weft = 'matrix-expansion/mass-weft';
    const vigil = 'matrix-expansion/vigil-of-embers';
    const timedAttacks = [daybreak, weft, vigil];
    const attacks = {
      chain: ['matrix-expansion/synaptic-override'],
      horizon: [daybreak, weft],
      cadence: timedAttacks,
      venom: timedAttacks,
    }[passive] ?? [weft, vigil, 'matrix-expansion/hollow-meridian'];
    for (let i = 0; i < Math.min(attacks.length, passive === 'tide' ? 2 : 3); i++) {
      const ability = attacks[i];
      await d.select(ability);
      await d.clickArm();
      await d.frame.waitForFunction((uid) => app.slot?.uid === uid && app.activeAim?.isArmed, ability, {
        timeout: 6000,
      });
      const targetPoint = await d.frame.evaluate((i) => {
        const p = app.dummies.ownSlots[i].dummy.position;
        return [p.x, p.z];
      }, i);
      const startTick = timedCombo
        ? await d.frame.evaluate(() => app.combat.mechanics.systems.m.tick)
        : null;
      await aimStandard(d, ...(['ember', 'tide'].includes(passive) ? [5, -3] : targetPoint));
      if (startTick !== null) {
        // Play to the actual impact. Different abilities have different windups,
        // and the beat window starts when an opponent is hit.
        let landed = false;
        for (let frame = 0; frame < 70 && !landed; frame++) {
          await d.advance(1);
          landed = await d.frame.evaluate(({ ability, startTick }) =>
            app.combat.mechanics.systems.m.recentEvents.some(event =>
              event.type === 'hit' && event.abilityUid === ability &&
              event.tick >= startTick && event.targetIds.length), { ability, startTick });
        }
        if (!landed) throw Error('Stance combo attack missed: ' + ability);
        await d.advance(10);
      } else {
        await d.advance(15);
      }
      if (passive === 'horizon' && i === 0) {
        // Cross the *resolved* first beam, then aim the second beam at the
        // opposite flank. Running before the first impact moves its origin.
        let trail;
        for (let n = 0; n < 90 && !trail; n++) {
          trail = await d.frame.evaluate(() => app.combat.mechanics.systems.stance.active.get('caster')?.sunTrail);
          if (!trail) await d.advance(1);
        }
        if (!trail) throw Error('First exposure did not land');
        const span = await d.frame.evaluate(() => {
          const targets = app.dummies.ownSlots;
          return targets[0].dummy.position.distanceTo(targets[1].dummy.position);
        });
        await d.frame.evaluate(() => window.focus());
        await d.keyDown('ShiftLeft');
        await d.keyDown('KeyD');
        for (let n = 0; n < 55; n++) {
          await d.advance(1);
          const moved = await d.frame.evaluate(start =>
            Math.hypot(app.character.position.x - start[0], app.character.position.z - start[2]), trail.start);
          if (moved >= span - 0.5) break;
        }
        await d.keyUp('KeyD');
        await d.keyUp('ShiftLeft');
      }
    }
    await d.select(uid);
    // The held stance owns arena input after a standard aim is consumed.
    if (passive === 'chain') {
      for (let i = 0; i < 120; i++) {
        const state = await d.frame.evaluate(() => {
          const s = app.combat.mechanics.systems, m = s.m;
          const owner = m.entities.get('caster');
          const near = (a, b) => Math.hypot(a.position[0] - b.position[0], a.position[2] - b.position[2]);
          const foes = [...m.entities.values()].filter(e => e.teamId !== owner.teamId && e.alive &&
            e.statuses.some(v => v.tag === 'charged' && v.expiresTick > m.tick));
          const targets = foes.filter(target => foes.some(other => other !== target && near(other, owner) <= 3 && near(other, target) <= 4));
          targets.sort((a,b) => near(owner,b) - near(owner,a));
          return {
            aim: targets.length ? [targets[0].position[0], targets[0].position[2]] : null,
            foes: [...m.entities.values()].filter(e=>e.teamId !== owner.teamId).map(e=>[e.id,e.health,e.shields,e.position,e.statuses.map(v=>v.tag)]),
            events: m.recentEvents.slice(-8).map(e=>[e.abilityUid,e.type,e.targetIds]),
            armed:app.activeAim?.isArmed, owner:owner.position
          };
        });
        if (state.aim) {
          await d.aim(...state.aim);
          break;
        }
        if (i === 119) throw Error('No legal conduction target after Synaptic Override: ' + JSON.stringify(state));
        await d.advance(1);
      }
    }
    if (passive === 'tide') await d.aim(0.2, -1);
  }
  if (passive === 'slipstream') {
    await d.select('matrix-expansion/mass-weft');
    await d.clickArm();
    await d.frame.waitForFunction(() => app.slot?.uid === 'matrix-expansion/mass-weft' && app.activeAim?.isArmed);
    await d.frame.evaluate(() => window.focus());
    await d.keyDown('KeyD');
    for (let i = 0; i < 60; i++) {
      await d.advance(1);
      if (
        await d.frame.evaluate(() => {
          const s = app.combat.mechanics.systems;
          return s.stance.active.get('caster').airStepUntil > s.m.tick;
        })
      )
        break;
    }
    await d.keyUp('KeyD');
    await aimStandard(d, 0.55, -2.5);
    await d.advance(15);
    await d.select(uid);
  }
  if (['ember', 'venom', 'horizon', 'cadence', 'tide', 'chain'].includes(passive)) {
    // Wait out the supporting abilities' longest visual lifetime. Keep the
    // unspent stance and its real accumulated power for a readable release.
    await d.advance(145);
  }
  if (initialBank !== null) {
    const finalBank = await d.frame.evaluate(() => app.combat.mechanics.systems.stance.active.get('caster').bank);
    if (Math.abs(finalBank - initialBank - 0.85) > 1e-6) {
      throw Error('Three confirmed casts must award cadence exactly once: ' + initialBank + ' → ' + finalBank);
    }
  }
  // A fourth opponent enters from the flank after the three standard strikes.
  // It starts upright outside the attack lane and walks the entire distance.
  await d.frame.evaluate(async () => {
    const backup = app.dummies.ownSlots[3]?.dummy;
    if (!backup?.alive) return;
    for (let i = 0; i < 60; i++) {
      const c = app.character.position,
        dx = c.x - backup.position.x,
        dz = c.z - backup.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance <= 2) break;
      backup.position.x += (0.31 * dx) / distance;
      backup.position.z += (0.31 * dz) / distance;
      await review.advance(1);
    }
  });
  await d.advance(3);
  await d.clickArm();
}
