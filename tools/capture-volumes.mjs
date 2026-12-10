// Render the volumetric layers of elements (or of real casts) in the sandbox and save frames.
//
//   node tools/capture-volumes.mjs <out-dir> <element|uid> [...] [--times=0.4,1.2,2.4] [--event=impact] [--sheet]
//
// A bare element (fire, void …) plays that element's layers for one event
// (`--event`: cast | trail | hit | impact) six metres in front of the caster.
// A uid (linear/meteor, codex/brine …) is cast for real through the bridge, so
// the frames show the ability with the volumes the host adds to it.
// `--off` captures the same frames with the volumes switched off, for a before/after.
// `--times` are seconds after each start (a fixed 30 Hz clock, software WebGL).
import { createServer } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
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
const [outDir, ...subjects] = args.filter((a) => !a.startsWith('--'));
if (!outDir || !subjects.length) {
  console.error('usage: node tools/capture-volumes.mjs <out-dir> <element|uid> [...] [--times=0.4,1.2,2.4] [--event=impact] [--off] [--sheet]');
  process.exit(2);
}
const times = String(flags.times ?? '0.4,1.2,2.4').split(',').map(Number).filter((n) => n >= 0).sort((a, b) => a - b);
const event = flags.event ?? 'impact';
mkdirSync(outDir, { recursive: true });

const errors = [];
let server, browser;
try {
  server = await createServer({
    root: resolve('packs/sandbox'),
    cacheDir: mkdtempSync(`${tmpdir()}/capture-vite-`),
    server: { host: '127.0.0.1', port: Number(flags.port ?? 5900 + Math.floor(Math.random() * 300)), strictPort: false, hmr: false, watch: { ignored: ['**/*'] } },
    logLevel: 'error'
  });
  await server.listen();
  const url = server.resolvedUrls?.local?.[0];
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.75 });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  await page.goto(`${url}?hud=0&warm=0`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.matrix && window.app && window.app.character?.root && window.app.combat, null, { timeout: 240000 });
  await page.evaluate(async ({ distance, off }) => {
    const { settings } = await import('/src/config/settings.js');
    settings.camera.distance = distance;
    settings.camera.zoomDamping = 1e-9;
    app.stop();
    app.time.tick = () => 1 / 30;
    matrix.clear();
    try { app.duel?.stop?.(); } catch {}
    app.combat.volumes.enabled = !off;
    app.paused = false;
  }, { distance: Number(flags.distance ?? 13), off: !!flags.off });

  const tick = (n) => page.evaluate((n) => {
    const render = app.post.render, shadow = app.contactShadows.render, layers = app.renderLayers;
    try { app.post.render = () => {}; app.contactShadows.render = () => {}; app.renderLayers = () => {}; for (let i = 0; i < n; i++) app.frame(); }
    finally { app.post.render = render; app.contactShadows.render = shadow; app.renderLayers = layers; }
    for (const system of app.particles.systems.values()) for (const attribute of Object.values(system.attributes)) { attribute.clearUpdateRanges?.(); attribute.needsUpdate = true; }
    app.contactShadows.render(app.scene); app.post.render(); app.renderLayers?.();
  }, n);

  await tick(3);
  const files = [];
  for (const subject of subjects) {
    await page.evaluate(() => { matrix.clear(); app.dummies.reset?.(); });
    await tick(2);
    const started = await page.evaluate(async ({ subject, event }) => {
      if (subject.includes('/')) return { cast: await matrix.cast(subject, { distance: 8 }), volumes: app.combat.volumes.active };
      return app.combat.api().volume(subject, event, { distance: 6 });
    }, { subject, event });
    if (flags.debug) console.log(subject, JSON.stringify(started));
    let now = 0;
    for (const t of times) {
      const frames = Math.round((t - now) * 30);
      if (frames > 0) { await tick(frames); now = t; }
      const label = subject.replace('/', '__');
      const file = `${label}${flags.off ? '-off' : ''}-t${String(t).replace('.', '_')}.png`;
      await page.screenshot({ path: `${outDir}/${file}`, timeout: 120000 });
      files.push({ file, label: `${subject}${flags.off ? ' (off)' : ''}`, t });
    }
  }
  if (flags.sheet && files.length) {
    const cols = Math.min(times.length, 4);
    const sheet = await browser.newPage({ viewport: { width: 400 * cols, height: 266 * Math.ceil(files.length / cols) } });
    const imgs = files.map((f) => `<figure><img src="data:image/png;base64,${readFileSync(`${outDir}/${f.file}`).toString('base64')}"><figcaption>${f.label} · ${f.t.toFixed(1)} s</figcaption></figure>`).join('');
    await sheet.setContent(`<style>body{margin:0;display:flex;flex-wrap:wrap;background:#111;font:12px sans-serif;color:#ddd}figure{margin:0;width:400px}img{width:400px;height:250px;object-fit:cover;display:block}figcaption{padding:1px 6px;height:15px}</style>${imgs}`);
    await sheet.screenshot({ path: `${outDir}/volumes-sheet${flags.off ? '-off' : ''}.jpg`, type: 'jpeg', quality: 82 });
  }
  console.log(JSON.stringify({ out: outDir, shots: files.length, errors }, null, 1));
} catch (error) {
  errors.push(`setup: ${error?.stack ?? error}`);
  console.error(errors.join('\n'));
  process.exitCode = 1;
} finally {
  await browser?.close();
  await server?.close();
}
