// Render a combination of elements in the real sandbox and save frames you can look at.
//
//   node tools/capture-combo.mjs <out-dir> <step> [step ...] [--times=1,3,5,7,9] [--distance=14] [--spot=7] [--sheet]
//
// A step is `elements@seconds`: elements joined by `+`, shown in front of the
// caster at that second. Elements shown at the same spot upgrade the scene
// standing there, so the footage's sequence is
//
//   node tools/capture-combo.mjs /tmp/combo wind+earth@0 fire@4.5 --times=1,3,5,6,7,9,11,13 --sheet
//
// (a dust tornado, the fire arriving, the fire tornado, the collapse).
// `--times` are seconds of simulated time (a fixed 30 Hz clock, software WebGL).
// `--sheet` also writes one contact sheet with the frames side by side.
//
// Frames are evidence for a human or an image-reading agent; they do not by
// themselves certify quality.
import { createServer } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => {
  const body = a.slice(2);
  const at = body.indexOf('=');
  return at < 0 ? [body, true] : [body.slice(0, at), body.slice(at + 1)];
}));
const [outDir, ...steps] = args.filter((a) => !a.startsWith('--'));
if (!outDir || !steps.length) {
  console.error('usage: node tools/capture-combo.mjs <out-dir> <elements@seconds> [...] [--times=1,3,5,7] [--distance=14] [--spot=7] [--sheet]');
  process.exit(2);
}
const plan = steps.map((s) => {
  const [els, at = '0'] = s.split('@');
  return { elements: els.split('+').filter(Boolean), at: Number(at) };
}).sort((a, b) => a.at - b.at);
const times = String(flags.times ?? '1,3,5,7,9').split(',').map(Number).filter((n) => n >= 0).sort((a, b) => a - b);
const label = flags.label ?? plan.map((p) => `${p.elements.join('+')}@${p.at}`).join('_');
mkdirSync(outDir, { recursive: true });

const errors = [];
let server, browser;
try {
  server = await createServer({
    root: resolve('packs/sandbox'),
    cacheDir: mkdtempSync(`${tmpdir()}/capture-vite-`),
    server: { host: '127.0.0.1', port: Number(flags.port ?? 5600 + Math.floor(Math.random() * 300)), strictPort: false, hmr: false, watch: { ignored: ['**/*'] } },
    logLevel: 'error'
  });
  await server.listen();
  const url = server.resolvedUrls?.local?.[0];
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.75 });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  await page.goto(`${url}?hud=0`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.matrix && window.app && window.app.character?.root, null, { timeout: 180000 });
  await page.evaluate(async (distance) => {
    const { settings } = await import('/src/config/settings.js');
    settings.camera.distance = distance;
    settings.camera.zoomDamping = 1e-9;
    app.stop();
    app.time.tick = () => 1 / 30;
    app.environment.sun.shadow.mapSize.set(1024, 1024);
    app.environment.sun.shadow.map?.dispose();
    app.environment.sun.shadow.map = null;
    matrix.clear();
    try { app.duel?.stop?.(); } catch {}
    // No bodies in the way: the combination is the subject.
    Object.assign(settings.dummies, { count: 0 });
    app.dummies.reset?.();
    app.paused = false;
  }, Number(flags.distance ?? 15));

  const tick = (n) => page.evaluate((n) => {
    const render = app.post.render, shadow = app.contactShadows.render, layers = app.renderLayers;
    try { app.post.render = () => {}; app.contactShadows.render = () => {}; app.renderLayers = () => {}; for (let i = 0; i < n; i++) app.frame(); }
    finally { app.post.render = render; app.contactShadows.render = shadow; app.renderLayers = layers; }
    // The fast-forwarded frames skip rendering, and the particle engine only keeps the last frame's
    // changed ranges, so re-upload every particle before the one frame that is drawn.
    for (const system of app.particles.systems.values()) for (const attribute of Object.values(system.attributes)) { attribute.clearUpdateRanges?.(); attribute.needsUpdate = true; }
    app.contactShadows.render(app.scene); app.post.render(); app.renderLayers?.();
  }, n);

  if (flags.seed !== undefined) await page.evaluate((seed) => {
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
  }, Number(flags.seed));
  await tick(3);
  let spot = null;
  let now = 0;
  const files = [];
  const events = [...plan.map((p) => ({ t: p.at, kind: 'show', p })), ...times.map((t) => ({ t, kind: 'shot' }))].sort((a, b) => a.t - b.t || (a.kind === 'show' ? -1 : 1));
  for (const ev of events) {
    const frames = Math.round((ev.t - now) * 30);
    if (frames > 0) { await tick(frames); now = ev.t; }
    if (ev.kind === 'show') {
      spot = await page.evaluate(({ els, spot, dist }) => app.combat.api().show(els, { ...(spot ?? {}), distance: dist }), { els: ev.p.elements, spot, dist: Number(flags.spot ?? 7) });
      spot = { x: spot.x, z: spot.z };
    } else {
      if (flags.debug) console.log('t=', ev.t, JSON.stringify(await page.evaluate(() => ({ active: app.abilities.active.map((a) => a.constructor.name), runtimes: [...app.runtimes.values()].map((r) => r.active?.length ?? 0).filter(Boolean), auto: !!app.combat.mechanics?.auto?._session, scenes: app.combat.spectacle.scenes.map((s) => ({ el: [...s.elements], layers: s.layers.map((l) => l.form), age: +s.age.toFixed(2) })), particlesLive: app.particles.countLive(app.elapsed), systems: Object.fromEntries(Object.entries(app.combat.spectacle.systems).map(([k, v]) => [k, v.countLive?.(app.elapsed)])), duel: app.duel?.mode ?? null }))));
      if (flags.metrics) console.log('resources', ev.t, await page.evaluate(() => {
        const info = app.renderer.gl.info;
        return { ...info.memory, programs: info.programs.length, particles: app.particles.countLive(app.elapsed) };
      }));
      if (flags.eval) console.log('eval', JSON.stringify(await page.evaluate(flags.eval)));
      const file = `${label}-t${String(ev.t).replace('.', '_')}.png`;
      await page.screenshot({ path: `${outDir}/${file}`, timeout: 120000 });
      files.push({ file, t: ev.t });
    }
  }
  if (flags.sheet && files.length) {
    const sheet = await browser.newPage({ viewport: { width: 480 * Math.min(files.length, 4), height: 320 * Math.ceil(files.length / 4) } });
    const imgs = files.map((f) => `<figure><img src="data:image/png;base64,${readFileSync(`${outDir}/${f.file}`).toString('base64')}"><figcaption>${label} · ${f.t.toFixed(1)} s</figcaption></figure>`).join('');
    await sheet.setContent(`<style>body{margin:0;display:flex;flex-wrap:wrap;background:#111;font:12px sans-serif;color:#ddd}figure{margin:0;width:480px}img{width:480px;height:300px;object-fit:cover;display:block}figcaption{padding:3px 6px;height:14px}</style>${imgs}`);
    await sheet.screenshot({ path: `${outDir}/${label}-sheet.jpg`, type: 'jpeg', quality: 82 });
  }
  console.log(JSON.stringify({ out: outDir, label, shots: files.length, errors }, null, 1));
} catch (error) {
  errors.push(`setup: ${error?.stack ?? error}`);
  console.error(errors.join('\n'));
  process.exitCode = 1;
} finally {
  await browser?.close();
  await server?.close();
}
if (errors.length) process.exitCode = 1;
