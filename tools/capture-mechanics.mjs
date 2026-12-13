// From the repository root after npm ci at root and in packs/sandbox:
//   node tools/capture-mechanics.mjs [output-directory] [family-or-slug ...] [--crowd]
// --audio-only verifies the offline Web Audio cues without capturing moves.
// --picker-only runs the phone layout checks in a fresh arena without capturing moves.
// --dist serves the built sandbox (CAPTURE_DIST_DIR can override packs/sandbox/dist).
// --crowd repeats each command with six rigged practice targets and an opposing
// orbit, writing a separate -crowd image so the primary review stays intact.
// Install Playwright and Chromium. PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE
// optionally select a local installation. Keep one software renderer active.
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
import { createServer, preview } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { stageWeaveCrowd } from './weave-crowd-fixture.mjs';
import { resolve, join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const args = process.argv.slice(2);
const pickerOnly = args.includes('--picker-only');
const audioOnly = args.includes('--audio-only');
if (pickerOnly && audioOnly) throw Error('Choose one isolated check');
const crowded = args.includes('--crowd');
const dist = args.includes('--dist');
const [directory = 'evidence/mechanics/quality-review', ...filter] = args.filter((arg) => !arg.startsWith('--'));
const catalog = JSON.parse(readFileSync('presets/mechanics/catalog.json')).abilities;
const moves = catalog.filter((row) => !filter.length || filter.includes(row.family) || filter.includes(row.id));
const unknown = filter.filter((key) => !moves.some((row) => row.id === key || row.family === key));
if (unknown.length || !moves.length) throw Error('Unknown mechanic or family: ' + unknown.join(', '));
mkdirSync(directory, { recursive: true });
// Family reviewers can use independent Vite workers without racing the dependency cache.
const cacheDir = mkdtempSync(join(tmpdir(), 'matrix-mechanics-vite-'));
const server = dist ? await preview({
  root: resolve('packs/sandbox'), logLevel: 'error',
  build: {outDir: process.env.CAPTURE_DIST_DIR || 'dist'},
  preview: {host: '127.0.0.1', port: 0}
}) : await createServer({
  cacheDir,
  plugins: [{
    name: 'capture-shadow-budget',
    transform(code, id) {
      if (id.endsWith('/world/Environment.js')) return code.replace('mapSize.set(4096, 4096)', 'mapSize.set(512, 512)');
    }
  }],
  root: resolve('packs/sandbox'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/*'] } }
});
let browser;
try {
  if (!dist) await server.listen();
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({ viewport: { width: 832, height: 520 } });
  if (dist) await applyCaptureShadowBudget(page);
  // This fixture executes in the sandbox and uses its registered opponents and live combat manager.
  await page.addInitScript({ content: 'window.stageWeaveCrowd = ' + stageWeaveCrowd.toString() });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(server.resolvedUrls.local[0] + '?hud=0', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.matrix?.selectMechanic && window.app?.duel, null, { timeout: 120000 });
  await page.evaluate(async (crowded) => {
    app.stop();
    const { settings } = app._vendorHost;
    settings.camera.distance = crowded ? 10.5 : 8;
    settings.camera.zoomDamping = 1e-9;
    settings.dummies.enabled = crowded;
    if (crowded) {
      // Opposite shoulder, elevated enough to expose crossing lanes.
      app.camera.position.copy(app.rig.controls.target).add(app.character.position.clone().set(5.7, 4, 4));
      app.rig.controls.update();
      Object.assign(settings.dummies, {
        count: 6, formation: 'line', mix: { standard: 2, armored: 2, caster: 2, runner: 0, giant: 0 }
      });
    }
    app.dummies.reset();
    app.environment.sun.shadow.mapSize.set(512, 512);
    app.environment.sun.shadow.map?.dispose();
    app.environment.sun.shadow.map = null;
    app.time.tick = () => 1 / 30;
    window.captureSteps = (frames) => {
      const post = app.post.render, shadow = app.contactShadows.render, layers = app.renderLayers;
      try {
        app.post.render = app.contactShadows.render = app.renderLayers = () => {};
        for (let i = 0; i < frames; i++) app.frame();
        // A queued command may still fail admission on the simulation tick.
        if (window.captureCommand) {
          const result = app.combat.mechanics.systems.results.find(r => r.id === window.captureCommand);
          if (result) {
            window.captureCommand = null;
            if (!result.ok) throw Error(result.uid + ' failed at tick ' + result.tick + ': ' + result.reason);
          }
        }
      } finally {
        app.post.render = post;
        app.contactShadows.render = shadow;
        app.renderLayers = layers;
      }
    };
    window.captureCast = (uid, x, z) => {
      matrix.selectMechanic(uid);
      const point = app.character.position.clone().set(x, 0, z).project(app.camera);
      const box = app.canvas.getBoundingClientRect();
      const issued = app.combat.mechanics.castAt(
        box.left + (point.x + 1) * box.width / 2, box.top + (1 - point.y) * box.height / 2
      );
      if (!issued?.ok) throw Error(uid + ' rejected: ' + (issued?.reason ?? 'invalid aim'));
      window.captureCommand = issued.id;
    };
    window.captureAim = (uid, x, z) => {
      matrix.selectMechanic(uid);
      const point = app.character.position.clone().set(x, 0, z).project(app.camera);
      app.combat.mechanics.pointer.set(point.x, point.y);
      captureSteps(2);
    };
    window.captureKinds = () => [...app.combat.mechanics.presentation.items.values()].map((i) => i.kind);
    captureSteps(5);
    window.setCrowd = (family) => {
      // Set up six normal arena opponents before the command. Terrain captures
      // keep actors out of the ridge placements so the cast is legally possible.
      const positions = family === 'worldshape'
        ? [[-2.8, 1.1], [-4.6, -1.3], [-3.5, -6.6], [0.4, -8.4], [4.8, -6.8], [4.5, 0.9]]
        : [[-2.1, 0.4], [-3.9, -2.4], [-1.4, -5.8], [1.7, -4.1], [3.8, -2.7], [2.3, 1.1]];
      app.dummies.reset();
      const slots = app.dummies.ownSlots;
      if (slots.length !== positions.length) throw Error('Practice field did not create six opponents');
      slots.forEach(({ dummy }, i) => {
        const [x, z] = positions[i];
        dummy.place(x, z, Math.atan2(-x, -z));
      });
      captureSteps(2);
    };
  }, crowded);
  const frame = async (slug, kind, phase = '') => {
    // Run every gameplay assertion in both scenarios. Save the same active frame in both views
    // and the stance release or convergence decay when it changes the occupied space.
    const save = !crowded || ['', 'release', 'decay', 'contact', 'aftershock'].includes(phase);
    const data = await page.evaluate(({ kind, crowded, save }) => {
      const h = app.combat.mechanics;
      const preview = (kind === 'terrain-aim' && h.worldshapePreview?.visible && !h.terrainPlacementReason)
        || (kind === 'weave-aim' && h.weavePreview.visible && !h.weavePlacement.reason && h.weavePlacement.links.length === 1)
        || (kind === 'ingredient-aim' && h.convergencePreview.visible && h.convergenceIngredientCount === 1);
      if (!preview && !captureKinds().includes(kind)) throw Error('Missing ' + kind + ': ' + JSON.stringify(app.combat.mechanics.systems.results));
      if (!save) return null;
      if (crowded) {
        const nearScreen = app.dummies.ownSlots.filter(({ dummy }) => {
          const point = dummy.position.clone();
          point.y += 0.9;
          point.project(app.camera);
          return dummy.root.visible && Math.abs(point.x) < 1 && Math.abs(point.y) < 1 && Math.abs(point.z) < 1;
        });
        if (nearScreen.length < 3) throw Error('Fewer than three arena opponents in the camera frustum');
      }
      app.renderer.gl.shadowMap.needsUpdate = true;
      app.contactShadows.render(app.scene);
      app.post.render();
      return app.canvas.toDataURL('image/jpeg', 0.89).split(',')[1];
    }, { kind, crowded, save });
    if (save) {
      const suffix = (crowded ? '-crowd' : '') + (phase ? '-' + phase : '');
      writeFileSync(join(directory, slug + suffix + '.jpg'), Buffer.from(data, 'base64'));
    }
  };
  // Render the actual Web Audio graph offline. This verifies signal, headroom
  // and distinct material cues without enabling sound during visual capture.
  await page.evaluate(async (moves) => {
    const host = app.combat.mechanics;
    host.setSound(true);
    const MechanicSound = host.synth.constructor;
    host.setSound(false);
    const phase = { weave: 'anchor', stance: 'finisher', counter: 'reversal', worldshape: 'worldshape', convergence: 'convergence' };
    const signatures = new Set();
    for (const move of moves) {
      const ctx = new OfflineAudioContext(1, 22050, 44100);
      new MechanicSound(ctx).play(phase[move.family], move);
      const pcm = (await ctx.startRendering()).getChannelData(0);
      const peak = pcm.reduce((p, sample) => Math.max(p, Math.abs(sample)), 0);
      if (!(peak > 0.01 && peak < 0.2)) throw Error('Out-of-range cue for ' + move.uid);
      const digest = await crypto.subtle.digest('SHA-256', pcm.buffer);
      const key = new Uint8Array(digest).join('.');
      if (signatures.has(key)) throw Error('Duplicate audio cue for ' + move.uid);
      signatures.add(key);
    }
  }, pickerOnly ? [] : moves);
  if (!pickerOnly) console.log(moves.length, 'distinct audio cues in range');
  for (const { uid, family, id, element } of (pickerOnly || audioOnly ? [] : moves)) {
    await page.evaluate(() => {
      matrix.clear();
      app.combat.manager.setAlive('practice-attacker', false);
      app.paused = false;
      captureSteps(180); // Retire UCSM reaction footprints, strike feedback and pooled lights.
      matrix.clear();
      captureSteps(3);
      if (captureKinds().length) throw Error('Previous mechanic survived cleanup');
    });
    if (crowded) await page.evaluate((family) => setCrowd(family), family);
    if (family === 'weave') {
      await page.evaluate((uid) => {
        captureCast(uid, -1.5, -2.8); captureSteps(33);
        captureAim(uid, 1.4, -3);
      }, uid);
      await frame(id, 'weave-aim', 'aim');
      await page.evaluate((uid) => {
        captureCast(uid, 1.4, -3); captureSteps(34);
      }, uid);
      await frame(id, 'link', 'edge');
      await page.evaluate((uid) => {
        captureCast(uid, 0, -5.2); captureSteps(31);
        const {weave, m, results} = app.combat.mechanics.systems;
        if (weave.links.length !== 3) throw Error('Incomplete weave ' + uid + ': ' + JSON.stringify({
          tick: m.tick, links: weave.links.length, results,
          anchors: [...weave.anchors.values()].map(({position, health}) => ({position, health}))
        }));
      }, uid);
      await frame(id, 'link');
      if (crowded) {
        await page.evaluate((uid) => {
          const h = app.combat.mechanics, m = h.systems.m;
          const p = h.systems.preset({ uid, family: 'weave' });
          const [front, adjacent] = app.dummies.ownSlots;
          const [anchor] = m.anchors.values();
          const [x, , z] = anchor.position;
          const start = m.tick;
          const staged = stageWeaveCrowd(p, uid, x, z);
          if (!staged && p.behavior === 'shatter') {
            front.dummy.place(x + 0.4, z, 0);
            captureSteps(1);
            m.submit({ type: 'terrain-impact', ownerId: app.combat._dummyId(front.dummy), teamId: 'targets',
              abilityUid: 'practice/anchor-breaker', element: 'earth', position: [x, 0, z],
              shape: { kind: 'disc', x, z, r: 0.5 }, intensity: 2 });
          } else if (!staged) {
            // Place a live opponent across the lane; swept intersection, chain,
            // quake and enclosed triangle resolution run through ordinary UCSM ticks.
            front.dummy.place(0, p.behavior === 'flood' ? -3.65 : -2.9, 0);
            adjacent.dummy.place(0.4, -1.5, 0);
          }
          for (let i = 0; i < 60; i++) {
            captureSteps(1);
            const hit = m.recentEvents.some((e) => e.abilityUid === uid && e.type === 'hit' && e.tick >= start);
            const burst = [...h.presentation.items.values()].some((item) => item.kind === 'weave-burst' && item.data.weaveEffect === p.behavior);
            if (p.behavior ? burst : hit) { captureSteps(3); return; }
          }
          throw Error('Missing crowd interaction for ' + uid);
        }, uid);
        await frame(id, 'link', 'contact');
      }
    } else {
      if (family === 'worldshape') {
        await page.evaluate((uid) => captureAim(uid, 1, -3), uid);
        await frame(id, 'terrain-aim', 'aim');
      }
      if (family === 'convergence') {
        await page.evaluate(({ uid, element }) => {
          const manager = app.combat.manager;
          const preset = app.combat.mechanics.systems.preset({ uid, family: 'convergence' });
          const ingredient = preset.ingredientExample ?? (element === 'storm' ? 'water' : undefined);
          if (!ingredient) throw Error('Missing compatible ingredient example for ' + uid);
          manager.submit({ eventId: 'sample:' + uid, type: 'terrain-impact', ownerId: 'caster', teamId: 'player',
            abilityUid: 'practice/ingredient', element: ingredient, position: [1, 0, -3], shape: { kind: 'disc', x: 1, z: -3, r: 1 } });
          captureSteps(2);
          captureAim(uid, 1, -3);
        }, { uid, element });
        await frame(id, 'ingredient-aim', 'aim');
      }
      await page.evaluate(({ uid, family }) => {
        const manager = app.combat.manager;
        captureCast(uid, 1, -3);
        if (family === 'counter') {
          for (let tick = 0; tick < 12 && !manager.counterWindows.has('caster'); tick++) captureSteps(1);
        } else {
          captureSteps({ stance: 38, worldshape: 46, convergence: 8 }[family]);
        }
      }, { uid, family });
      if (family === 'convergence') {
        await frame(id, 'anticipation', 'charge');
        await page.evaluate(() => captureSteps(23));
      }
      if (family === 'counter') {
        await frame(id, family, 'opening');
        await page.evaluate(() => captureSteps(5));
        await frame(id, family);
        // Repeat from idle so the guard can also intercept at its earliest perfect tick.
        await page.evaluate((uid) => {
          matrix.clear();
          captureSteps(3);
          captureCast(uid, 1, -3);
          for (let tick = 0; tick < 12 && !app.combat.manager.counterWindows.has('caster'); tick++) captureSteps(1);
        }, uid);
      } else {
        await frame(id, family);
      }
      if (family === 'worldshape' && !crowded) {
        // A delayed view exposes revolving light, moving air and formation-specific motion.
        await page.evaluate(() => captureSteps(33));
        await frame(id, family, 'sustained');
      }
      if (family === 'counter' || family === 'stance') {
        await page.evaluate(({ uid, family, crowded }) => {
          const s = app.combat.mechanics.systems, m = s.m;
          // In the crowd the counter returns to a rendered, registered arena opponent.
          // Solo captures seed a practice owner at a matched point.
          let attacker = 'practice-attacker';
          if (crowded && family === 'counter') {
            attacker = app.combat._dummyId(app.dummies.ownSlots[3].dummy);
            if (!m.entities.get(attacker)?.alive) throw Error('Counter attacker unavailable');
          } else {
            m.upsertEntity({ id: attacker, teamId: 'targets', position: [1, 0, -3], health: 50, alive: true });
          }
          const held = s.stance.active.get('caster'), preset = held && s.preset(held);
          if (family === 'stance') m.entities.get('caster').shields = 50;
          const slug = uid.split('/').at(-1);
          const threat = slug === 'vacuum-riposte' ? 'melee' : slug === 'stellar-return' ? 'projectile' : 'pulse';
          // Match the held stance so the practice hits measure its bank.
          // A cross-element reaction can kill the caster through the shield.
          const element = preset?.element ?? (slug === 'antivenom-paradox' ? 'poison' : 'fire');
          const count = family === 'stance' ? 3 : 1;
          for (let i = 0; i < count; i++) {
            m.submit({ type: 'hit', ownerId: attacker, teamId: 'targets', targetIds: ['caster'],
              damage: preset ? Math.min(10, preset.bankCap / preset.reduction / 3 + 0.02) : 0.4,
              abilityUid: 'practice/strike', element, tags: [threat], sourcePosition: m.entities.get(attacker).position });
            captureSteps(3);
          }
          if (held) {
            captureSteps(40);
            if (held.bank < preset.bankCap - 0.001) throw Error('Incomplete stance bank ' + held.bank);
          }
        }, { uid, family, crowded });
        if (family === 'stance') {
          await frame(id, 'stance', 'charged');
          await page.evaluate((uid) => { matrix.selectMechanic(uid); captureSteps(6); }, uid);
          await frame(id, 'finisher', 'release');
        } else {
          await frame(id, 'reversal', 'return');
          await page.evaluate(() => captureSteps(4));
          await frame(id, 'reversal', 'aftershock');
        }
      }
      if (family === 'convergence') {
        await page.evaluate(() => captureSteps(29));
        await frame(id, 'convergence', 'decay');
      }
    }
    console.log(uid);
  }
  if (!audioOnly) {
    page.setDefaultTimeout(90000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.mechanic-controls summary').click();
    const selector = page.locator('.mechanic-controls select');
    if (!await selector.count()) {
      throw Error('Missing mobile family picker: ' + await page.locator('.mechanic-controls').innerHTML());
    }
    const counts = new Map();
    for (const {family} of catalog) counts.set(family, (counts.get(family) ?? 0) + 1);
    for (const [family, count] of counts) {
      await selector.selectOption(family);
      const sections = page.locator('.mechanic-controls fieldset:visible');
      const visible = await sections.count(), buttons = await sections.locator('button').count();
      if (visible !== 1 || buttons !== count)
        throw Error(`Family ${family} rendered ${visible} sections and ${buttons} buttons; expected one section and ${count} buttons.`);
      // The expanded lists exceed the phone-height panel. Check that normal
      // scrolling exposes the first and final controls to an actual tap.
      const choices = sections.locator('button');
      for (const button of [choices.first(), choices.last()]) {
        await button.scrollIntoViewIfNeeded();
        const tappable = await button.evaluate((element) => {
          const r = element.getBoundingClientRect();
          return element.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        });
        if (!tappable) throw Error('Mechanic control is occluded: ' + await button.textContent());
      }
      const bounds = await page.locator('.mechanic-controls').boundingBox();
      if (!bounds || bounds.x < 0 || bounds.y < 0 || bounds.x + bounds.width > 391 || bounds.y + bounds.height > 845)
        throw Error('Mobile controls outside viewport: ' + JSON.stringify(bounds));
    }
    await selector.selectOption('');
    await page.locator('.mechanic-controls summary').click();
    console.log(`390x844: all ${catalog.length} move buttons reachable through the ${counts.size} family filters.`);
  }
  if (errors.length) throw Error(errors.join('\n'));
} finally {
  await browser?.close();
  await (dist ? new Promise((resolve) => server.httpServer.close(resolve)) : server.close());
  rmSync(cacheDir, { recursive: true, force: true });
}
