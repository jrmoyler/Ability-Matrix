// Usage: CHROMIUM_PATH=... node tools/render-eteru-classic.mjs out [1 2 ...]
// Show each original composition at 19%, 47%, and 74% of its playback.
// Aligned projectiles travel left to right, and all tiles share a fixed camera.
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = new URL('../packs/sandbox/', import.meta.url);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || process.env.CHROMIUM_EXECUTABLE,
  args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const output = process.argv[2] || 'classic-gallery';
await mkdir(output, { recursive: true });
try {
  const page = await browser.newPage();
  const errors = [];
  await page.exposeFunction('saveSheet', async (name, png) => {
    await writeFile(output + '/' + name + '.png', Buffer.from(png.split(',')[1], 'base64'));
    console.log('Saved', name);
  });
  page.on('console', message => {
    if (message.type() === 'log') console.log(message.text());
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', e => errors.push(e.message));

  // Only the renderer, adapter, and host Three modules are needed. Keep this
  // test independent of site builds and avoid opening a file server.
  await page.route('**/*', async route => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== 'http://localhost') return route.abort();
    if (pathname === '/') return route.fulfill({
      contentType: 'text/html',
      body: `<!DOCTYPE html><meta charset="utf-8"><link rel="icon" href="data:,">
      <script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>`
    });
    if (!/^\/(src|node_modules\/three\/build)\/[\w.\/-]+\.js$/.test(pathname)) return route.abort();
    return route.fulfill({
      contentType: 'text/javascript',
      body: await readFile(new URL(pathname.slice(1), root))
    });
  });
  await page.goto('http://localhost/');
  await page.evaluate(async selected => {
    const { prepareEteru } = await import('/src/eteru/EteruVisual.js');
    const { byId } = await import('/src/vendor/eteru/renderer.js');
    const T = await import('three');
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(55, 1, .05, 100);
    camera.layers.enableAll();
    camera.position.set(2.5, 4, 10);
    camera.lookAt(0, 1.5, 0);
    scene.add(new T.AmbientLight(0xffffff, 1.4));
    const renderer = new T.WebGLRenderer();
    renderer.setClearColor(0x050b18);
    const size = 100;
    const times = [.19, .47, .74];
    const columns = 5, rows = 10, band = size + 18;
    const sheet = document.createElement('canvas');
    sheet.width = columns * size * times.length;
    sheet.height = rows * band;
    const ctx = sheet.getContext('2d');
    ctx.font = '13px monospace';
    renderer.setSize(size * times.length, size);
    renderer.setScissorTest(true);
    const ids = selected.length ? selected : Array.from({ length: 1000 }, (_, i) => i + 1);
    const warm = new Map();
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], row = byId.get(id);
      const effect = (await prepareEteru(id))();
      if (effect.alignSpan(6)) {
        effect.group.rotation.y = Math.PI / 2;
        effect.group.position.x = -3;
      }
      const k = i % (columns * rows), w = size * times.length;
      const x = k % columns * w, y = Math.floor(k / columns) * band;
      if (!k) {
        ctx.fillStyle = '#111b2b';
        ctx.fillRect(0, 0, sheet.width, sheet.height);
      }
      ctx.fillStyle = '#f3f3ed';
      ctx.fillText(id + ' ' + row.short + ' · ' + row.kind, x + 3, y + 14, w - 6);
      scene.add(effect.group);
      for (const [j, time] of times.entries()) {
        renderer.setViewport(j * size, 0, size, size);
        renderer.setScissor(j * size, 0, size, size);
        effect.update(time * effect.duration);
        renderer.render(scene, camera);
      }
      ctx.drawImage(renderer.domElement, x, y + 18);
      if (renderer.getContext().isContextLost()) throw Error('Lost WebGL at ' + id);
      effect.group.removeFromParent();
      // Keep one instance per kind until the next shares its GL programs.
      warm.get(row.kind)?.dispose();
      warm.set(row.kind, effect);
      if (k === columns * rows - 1 || i + 1 === ids.length) {
        await window.saveSheet(ids[i - k] + '-' + id, sheet.toDataURL());
      }
    }
    for (const effect of warm.values()) effect.dispose();
    renderer.dispose();
  }, process.argv.slice(3).map(Number));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
