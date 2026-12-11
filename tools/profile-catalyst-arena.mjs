// Run against a local sandbox checkout, including one from the untouched base commit.
import { createRequire } from 'node:module';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { resolve } from 'node:path';
import { cpus, tmpdir } from 'node:os';

const [checkout, output, frames = '30'] = process.argv.slice(2);
if (!checkout || !output || !Number.isSafeInteger(+frames) || +frames < 1)
  throw new Error('Usage: node tools/profile-catalyst-arena.mjs CHECKOUT OUTPUT [frames]');
const { chromium } = createRequire(import.meta.url)('playwright');
const cacheDir = await mkdtemp(resolve(tmpdir(),'catalyst-profile-'));
const server = await createServer({cacheDir,root: resolve(checkout, 'packs/sandbox'), server: {host:'127.0.0.1', hmr:false}, logLevel:'error'});
await server.listen();
const url = server.resolvedUrls.local[0] + '?hud=0';
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1 });
  page.on('requestfailed', r => console.error(r.failure()?.errorText, r.url()));
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.app?.character?.root && window.matrix?.combat, null, { timeout: 180000 });
  const sample = await page.evaluate(async (frames) => {
    const { app } = window;
    app.stop();
    app.time.tick = () => 1 / 30;
    app.paused = false;
    const renderer = app.renderer.gl;
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const oldAuto = renderer.info.autoReset;
    renderer.info.autoReset = false;
    const observations = [];
    try {
      app.combat.api().show(['water', 'earth'], {distance: 7});
      // Synchronized samples include GPU completion and deliberately exclude RAF pacing.
      for (let i = -5; i < frames; ++i) {
        renderer.info.reset();
        const start = performance.now();
        app.frame();
        gl.finish();
        if (i >= 0) observations.push({frameMs: performance.now() - start,
          drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
          particles: app.particles.countLive(app.elapsed), geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures, programs: renderer.info.programs.length});
      }
    } finally { renderer.info.autoReset = oldAuto; }
    return { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight], observations };
  }, +frames);
  await writeFile(output, JSON.stringify({ browser: browser.version(), cpu: cpus()[0].model, ...sample }, null, 2) + '\n');
} finally { await browser.close(); await server.close(); await rm(cacheDir,{recursive:true,force:true}); }
