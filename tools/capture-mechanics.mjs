// From the repository root after npm ci at root and in packs/sandbox:
//   node tools/capture-mechanics.mjs [output-directory] [family-or-slug ...]
// Install Playwright and Chromium. PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE
// optionally select a local installation. Keep one software renderer active.
import { createServer } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [directory = 'evidence/mechanics/quality-review', ...filter] = process.argv.slice(2);
const moves = JSON.parse(readFileSync('presets/mechanics/catalog.json')).abilities
  .filter((row) => !filter.length || filter.includes(row.family) || filter.includes(row.id));
if (!moves.length) throw Error('No registered mechanic matched the filter');
mkdirSync(directory, { recursive: true });
const server = await createServer({
  root: resolve('packs/sandbox'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/*'] } }
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({ viewport: { width: 832, height: 520 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(server.resolvedUrls.local[0] + '?hud=0', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.matrix?.selectMechanic && window.app?.duel, null, { timeout: 180000 });
  await page.evaluate(async () => {
    app.stop();
    const { settings } = await import('/src/config/settings.js');
    settings.camera.distance = 8;
    settings.camera.zoomDamping = 1e-9;
    settings.dummies.enabled = false;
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
      if (!app.combat.mechanics.castAt(box.left + (point.x + 1) * box.width / 2, box.top + (1 - point.y) * box.height / 2))
        throw Error('Sandbox rejected aim');
    };
    window.captureAim = (uid, x, z) => {
      matrix.selectMechanic(uid);
      const point = app.character.position.clone().set(x, 0, z).project(app.camera);
      app.combat.mechanics.pointer.set(point.x, point.y);
      captureSteps(2);
    };
    window.captureKinds = () => [...app.combat.mechanics.presentation.items.values()].map((i) => i.kind);
    captureSteps(5);
  });
  const frame = async (slug, kind, phase = '') => {
    const data = await page.evaluate((kind) => {
      const h = app.combat.mechanics;
      const preview = (kind === 'terrain-aim' && h.worldshapePreview?.visible && !h.terrainPlacementReason)
        || (kind === 'weave-aim' && h.weavePreview.visible && !h.weavePlacement.reason && h.weavePlacement.links.length === 1)
        || (kind === 'ingredient-aim' && h.convergencePreview.visible && h.convergenceIngredientCount === 1);
      if (!preview && !captureKinds().includes(kind)) throw Error('Missing ' + kind + ': ' + JSON.stringify(app.combat.mechanics.systems.results));
      app.contactShadows.render(app.scene);
      app.post.render();
      return app.canvas.toDataURL('image/jpeg', 0.89).split(',')[1];
    }, kind);
    writeFileSync(join(directory, slug + (phase ? '-' + phase : '') + '.jpg'), Buffer.from(data, 'base64'));
  };
  for (const { uid, family, id, element } of moves) {
    await page.evaluate(() => {
      matrix.clear();
      app.combat.manager.setAlive('practice-attacker', false);
      app.paused = false;
      captureSteps(180); // Retire UCSM reaction footprints, strike feedback and pooled lights.
      matrix.clear();
      captureSteps(3);
      if (captureKinds().length) throw Error('Previous mechanic survived cleanup');
    });
    if (family === 'weave') {
      await page.evaluate((uid) => {
        captureCast(uid, -1.5, -2.8); captureSteps(33);
        captureAim(uid, 1.4, -3);
      }, uid);
      await frame(id, 'weave-aim', 'aim');
      await page.evaluate((uid) => {
        captureCast(uid, 1.4, -3); captureSteps(34);
        captureCast(uid, 0, -5.2); captureSteps(31);
        if (app.combat.mechanics.systems.weave.links.length !== 3) throw Error('Incomplete weave');
      }, uid);
      await frame(id, 'link');
    } else {
      if (family === 'worldshape') {
        await page.evaluate((uid) => captureAim(uid, 1, -3), uid);
        await frame(id, 'terrain-aim', 'aim');
      }
      if (family === 'convergence') {
        await page.evaluate(({ uid, element }) => {
          const manager = app.combat.manager;
          const ingredient = { fire: 'water', frost: 'water', storm: 'water', water: 'fire', earth: 'frost', crystal: 'storm' }[element];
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
          captureSteps({ stance: 38, worldshape: 46, convergence: 31 }[family]);
        }
      }, { uid, family });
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
      if (family === 'counter' || family === 'stance') {
        await page.evaluate((family) => {
          const s = app.combat.mechanics.systems, m = s.m;
          // A staged hostile hit enters through UCSM and runs normal interception, banking and recoil.
          m.upsertEntity({ id: 'practice-attacker', teamId: 'targets', position: [1, 0, -3], health: 50, alive: true });
          const held = s.stance.active.get('caster'), preset = held && s.preset(held);
          if (family === 'stance') m.entities.get('caster').shields = 50;
          const count = family === 'stance' ? 3 : 1;
          for (let i = 0; i < count; i++) {
            m.submit({ type: 'hit', ownerId: 'practice-attacker', teamId: 'targets', targetIds: ['caster'],
              damage: preset ? Math.min(10, preset.bankCap / preset.reduction / 3 + 0.02) : 0.4,
              abilityUid: 'practice/strike', element: 'fire' });
            captureSteps(3);
          }
          if (held) {
            captureSteps(40);
            if (held.bank < preset.bankCap - 0.001) throw Error('Incomplete stance bank ' + held.bank);
          }
        }, family);
        if (family === 'stance') {
          await frame(id, 'stance', 'charged');
          await page.evaluate((uid) => { matrix.selectMechanic(uid); captureSteps(6); }, uid);
          await frame(id, 'finisher', 'release');
        } else {
          await frame(id, 'reversal', 'return');
        }
      }
      if (family === 'convergence') {
        await page.evaluate(() => captureSteps(29));
        await frame(id, 'convergence', 'decay');
      }
    }
    console.log(uid);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.mechanic-controls summary').click();
  const selector = page.locator('.mechanic-controls select');
  if (!await selector.count()) {
    throw Error('Missing mobile family picker: ' + await page.locator('.mechanic-controls').innerHTML());
  }
  for (const [family, count] of Object.entries({ weave: 7, stance: 6, counter: 6, worldshape: 6, convergence: 6 })) {
    await selector.selectOption(family);
    const sections = page.locator('.mechanic-controls fieldset:visible');
    if (await sections.count() !== 1 || await sections.locator('button').count() !== count)
      throw Error('Wrong visible moves for ' + family);
    const bounds = await page.locator('.mechanic-controls').boundingBox();
    if (!bounds || bounds.x < 0 || bounds.y < 0 || bounds.x + bounds.width > 391 || bounds.y + bounds.height > 845)
      throw Error('Mobile controls outside viewport: ' + JSON.stringify(bounds));
  }
  await selector.selectOption('');
  await page.locator('.mechanic-controls summary').click();
  console.log('390x844: all 31 move buttons reachable through the five family filters.');
  if (errors.length) throw Error(errors.join('\n'));
} finally {
  await browser?.close();
  await server.close();
}
