// Deterministic replay of normal sandbox frames. The game clock and render
// cadence are separated so the browser can save the precise contact frame.
export function installArena(app, live = false, invocation = false) {
  const h = app.combat.mechanics,
    s = h.systems,
    m = s.m;
  app.stop();
  const settings = app._vendorHost.settings;
  settings.camera.distance = 8;
  settings.camera.zoomDamping = 1e-9;
  Object.assign(settings.dummies, {
    enabled: true,
    count: 3,
    formation: 'line',
    mix: { standard: 1, armored: 0, runner: 0, caster: 0, giant: 0 }
  });
  app.time.tick = () => 1 / 30;
  const post = app.post.render.bind(app.post),
    shadow = app.contactShadows.render.bind(app.contactShadows);
  app.contactShadows.render = app.post.render = app.renderLayers = () => {};
  // Advance only the recipe's clock; leave browser input/painting on native RAF.
  let waiters = [];
  h.auto._frames = (n) => new Promise((resolve) => waiters.push({ n, resolve }));
  let ctx, fixture, phases;
  async function step() {
    if (ctx) {
      ctx.tick = m.tick;
      fixture.stage?.(ctx);
    }
    app.frame();
    const ready = waiters.filter((w) => --w.n <= 0);
    waiters = waiters.filter((w) => w.n > 0);
    for (const w of ready) w.resolve();
    // Promise continuations in the live one-click recipe schedule the next RAF.
    for (let i = 0; i < 8; i++) await Promise.resolve();
    if (!ctx) return;
    ctx.tick = m.tick;
    ctx.elapsed = app.elapsed - ctx.started;
    ctx.items = [...h.presentation.items.values()];
    const seen = fixture.observe(ctx) ?? {};
    for (const key of ['trigger', 'payoff']) {
      if (!seen[key] || phases[key] || (key === 'payoff' && (!phases.trigger || phases.trigger.tick >= m.tick)))
        continue;
      shadow(app.scene);
      post();
      phases[key] = { tick: m.tick, description: seen[key], image: app.canvas.toDataURL('image/jpeg', 0.92) };
    }
  }
  return {
    async reset(uid, mode) {
      if (ctx) fixture?.dispose?.(ctx);
      ctx = null;
      h.auto.cancel();
      matrix.clear();
      // A new encounter starts after all legacy reaction footprints expire.
      for (let i = 0; i < 180; i++) {
        if (invocation && i >= 6 && !waiters.length && !m.queue.length && !m.regions.size && !s.pending.length)
          break;
        await step();
      }
      matrix.clear();
      app.character.position.set(0, 0, 0);
      app.dummies.reset();
      if (live) {
        // Clear removes effects; a fresh route also needs pristine body vitals.
        // Observers must never match a previous route's event or reaction.
        m.recentEvents.length = 0;
        m.log.length = 0;
        for (const body of m.entities.values()) {
          if (body.id !== 'caster' && !body.id.startsWith('dummy')) continue;
          body.statuses.length = 0;
          body.shields = 0;
          body.health = body.maxHealth;
          body.pendingKill = false;
          m.setAlive(body.id, true);
        }
      }
      const positions = [
        [0.55, -2.5],
        [3.6, -5.4],
        [-3.7, -4.2]
      ];
      app.dummies.ownSlots.forEach(({ dummy }, i) => dummy.place(...positions[i], 0));
      for (let i = 0; i < 5; i++) await step();
      const p = h.auto.presetOf(uid);
      if (!p) throw Error('Unregistered ' + uid);
      fixture = invocation ? await import('/tools/review-fixtures/invocation.mjs') : mode === 'pair' ? {observe: () => ({})} : await import((live ? '/tools/live/' : '/tools/review-fixtures/') + p.family + '.mjs');
      phases = {};
      ctx = { app, h, s, m, p, mode, started: app.elapsed, elapsed: 0, tick: m.tick, state: {}, items: [] };
    },
    async advance(count) {
      for (let i = 0; i < count; i++) await step();
      return { done: !!phases?.payoff, release: !!ctx?.state.release, tick: m.tick };
    },
    consumeRelease() {
      ctx.state.release = false;
    },
    aim(x, z) {
      const point = app.character.position.clone().set(x, 0, z).project(app.camera);
      const r = app.canvas.getBoundingClientRect();
      return { x: ((point.x + 1) * r.width) / 2, y: ((1 - point.y) * r.height) / 2 };
    },
    snapshot() { shadow(app.scene); post(); return app.canvas.toDataURL('image/jpeg', 0.86); },
    phases: () => phases,
    diagnostic: () => ({
      kinds: ctx.items.map((i) => i.kind),
      captured: Object.keys(phases),
      results: s.results.slice(-4),
      tick: m.tick,
      elapsed: ctx.elapsed,
      selected: h.selected,
      events: m.recentEvents.slice(-4).map((e) => [e.type, e.abilityUid]),
      stateKeys: Object.keys(ctx.state)
    })
  };
}
