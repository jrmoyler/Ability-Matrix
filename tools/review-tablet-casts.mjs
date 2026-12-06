// Run after npm run build. Tap each spellbook card in the staged production
// shell, save its impact at the normal camera distance, and sample only the
// pixels belonging to the recovered actor. Touch Chromium emulates a tablet.
import { preview } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';

const [output, ...options] = process.argv.slice(2);
const film = options.find(option => option.startsWith('--film='))?.slice(7);
const filter = options.filter(option => !option.startsWith('--'));
if (!output) throw Error('Usage: node tools/review-tablet-casts.mjs OUTPUT [uid ...]');
const rows = JSON.parse(await readFile('presets/atelier/catalog.json')).abilities;
const selected = filter.length ? rows.filter(row => filter.includes(row.uid)) : rows;
if (!selected.length) throw Error('No matching Atelier spell');
const moves = [];
for (const move of selected) {
  if (options.includes('--resume')) {
    try {
      const previous = JSON.parse(await readFile(join(output, move.id + '.json')));
      if (previous.uid === move.uid && previous.changedTorsoPixels >= 8 && previous.upperQuartile >= 24) continue;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  moves.push(move);
}
if (!moves.length) process.exit(0);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
await mkdir(output, { recursive: true });
const server = await preview({
  configFile: false, logLevel: 'error', build: { outDir: resolve('site') },
  preview: { host: '127.0.0.1', port: 0 }
});
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-watchdog', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({
    viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 0.75, serviceWorkers: 'block'
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && /shader error|validate_status|context lost/i.test(message.text())) errors.push(message.text());
  });
  // WebKit on the reported tablet omits deviceMemory. Exercise that warm-up
  // branch even though this Chromium build reports a desktop RAM budget.
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => undefined }));
  // The fault replay uses normal startup. A long catalogue sweep can skip
  // preloading unrelated packs to reduce memory on software WebGL runners.
  if (options.includes('--skip-warm')) await page.addInitScript(() => {
    if (!location.pathname.endsWith('/packs/sandbox/index.html')) return;
    const url = new URL(location.href);
    url.searchParams.set('warm', '0');
    url.searchParams.set('shotBackend', 'webgl2');
    history.replaceState(null, '', url);
  });
  await applyCaptureShadowBudget(page);
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  const stage = await (await page.locator('#stage').elementHandle()).contentFrame();
  await stage.waitForFunction(() => window.matrix?.combat && window.app?.character?.root, null, { timeout: 150000 });
  await page.evaluate(() => {
    window.lastCast = null;
    addEventListener('message', event => {
      if (event.source === document.querySelector('#stage').contentWindow && event.data?.matrix === 'cast') window.lastCast = event.data;
    });
  });
  await stage.evaluate(() => {
    app.stop();
    const post = app.post.render.bind(app.post);
    const shadow = app.contactShadows.render.bind(app.contactShadows);
    app.post.render = app.contactShadows.render = app.renderLayers = () => {};
    app.time.tick = () => 1 / 30;
    window.advance = n => { for (let i = 0; i < n; i++) app.frame(); };
    const buffer = document.createElement('canvas');
    const ctx = buffer.getContext('2d', { willReadFrequently: true });
    window.draw = async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        await new Promise(requestAnimationFrame);
        app.renderer.gl.shadowMap.needsUpdate = true;
        shadow(app.scene);
        post();
        if (buffer.width !== app.canvas.width || buffer.height !== app.canvas.height) {
          buffer.width = app.canvas.width;
          buffer.height = app.canvas.height;
        }
        ctx.drawImage(app.canvas, 0, 0);
        const pixels = ctx.getImageData(0, 0, buffer.width, buffer.height).data;
        for (let i = 0; i < pixels.length; i += 4 * 97) {
          if (Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) > 30)
            return buffer.toDataURL('image/jpeg', 0.82).split(',')[1];
        }
      }
      throw Error('Empty stage during playback ' + JSON.stringify({
        uid: app.slot.uid, camera: app.camera.position.toArray(), target: app.rig.controls.target.toArray(),
        glError: app.renderer.gl.getContext().getError(), contextLost: app.renderer.contextLost,
        active: app.abilities.active.map(effect => [effect.element, effect.age]),
        exposure: app.renderer.gl.toneMappingExposure, size: [buffer.width, buffer.height]
      }));
    };
    window.measureActor = () => {
      // Compare the exact same camera, lighting and pose twice. The narrow
      // torso band excludes the contact shadow, ground plane and most VFX.
      const project = height => {
        const p = app.character.position.clone();
        p.y += height; p.project(app.camera);
        return [(p.x + 1) * buffer.width / 2, (1 - p.y) * buffer.height / 2];
      };
      const top = project(1.55), bottom = project(0.6);
      const width = Math.max(2, Math.round((bottom[1] - top[1]) * 0.5));
      const box = [Math.round((top[0] + bottom[0]) / 2 - width / 2),
        Math.round(top[1]), width, Math.max(1, Math.round(bottom[1] - top[1]))];
      const shown = ctx.getImageData(...box).data;
      const root = app.character.root, wasVisible = root.visible;
      try {
        root.visible = false;
        post();
        ctx.drawImage(app.canvas, 0, 0);
      } finally { root.visible = wasVisible; }
      const hidden = ctx.getImageData(...box).data;
      const levels = [];
      for (let i = 0; i < shown.length; i += 4) {
        if (Math.max(...[0, 1, 2].map(c => Math.abs(shown[i + c] - hidden[i + c]))) < 6) continue;
        levels.push(Math.max(shown[i], shown[i + 1], shown[i + 2]));
      }
      levels.sort((a, b) => a - b);
      return { changedTorsoPixels: levels.length, upperQuartile: levels[Math.floor(0.75 * levels.length)] ?? 0 };
    };
    advance(120);
  });
  for (const move of moves) {
    await page.locator('[data-uid="' + move.uid + '"]').first().tap();
    await page.waitForFunction(uid => window.lastCast?.uid === uid && lastCast.fired, move.uid, { timeout: 30000 });
    const sample = await stage.evaluate(async ({ uid, film }) => {
      const effect = app.abilities.active.find(a => a.element === app.slot.id);
      if (!effect || app.slot.uid !== uid) throw Error('Wrong active spell ' + uid);
      const peakFrame = Math.round(effect.duration * 0.52 * 30);
      const motion = [];
      let frame = 0;
      async function advanceTo(target) {
        if (film) {
          for (let tick = frame + (3 - frame % 3); tick <= target; tick += 3) {
            advance(tick - frame);
            frame = tick;
            motion.push(await draw());
          }
        }
        advance(target - frame);
        frame = target;
      }
      await advanceTo(peakFrame);
      const impact = await draw();
      const { calls, triangles } = app.renderer.gl.info.render;
      await advanceTo(Math.ceil(effect.duration * 30));
      advance(90);
      if (app.abilities.active.includes(effect)) throw Error('Spell failed to retire ' + uid);
      const recovery = await draw();
      return { impact, recovery, motion, peakFrame, calls, triangles, ...measureActor() };
    }, { uid: move.uid, film: film === move.id });
    const { impact, recovery, motion, ...measurements } = sample;
    if (motion.length) {
      const directory = join(output, move.id + '-motion');
      await mkdir(directory, { recursive: true });
      for (const [i, image] of motion.entries())
        await writeFile(join(directory, String(i).padStart(3, '0') + '.jpg'), Buffer.from(image, 'base64'));
    }
    await writeFile(join(output, move.id + '.jpg'), Buffer.from(impact, 'base64'));
    if (move.id === 'missing-carriage') await writeFile(join(output, 'caster-recovered.jpg'), Buffer.from(recovery, 'base64'));
    await writeFile(join(output, move.id + '.json'), JSON.stringify({ uid: move.uid, ...measurements }) + '\n');
    if (measurements.changedTorsoPixels < 8 || measurements.upperQuartile < 24) throw Error('Dark or missing actor after ' + move.uid + ' ' + JSON.stringify(measurements));
    if (errors.length) throw Error(errors.join('\n'));
    console.log('OK', move.uid, measurements.upperQuartile);
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}
