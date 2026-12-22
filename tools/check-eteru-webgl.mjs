// Run with Playwright, CHROMIUM_PATH and packs/sandbox dependencies installed.
// Default covers every renderer kind. Add --all for the full preset sweep.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = new URL('../packs/sandbox/', import.meta.url);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || process.env.CHROMIUM_EXECUTABLE,
  args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage();
  const errors = [];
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
  const result = await page.evaluate(async all => {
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
    const size = all ? 56 : 144;
    const side = all ? 4 : 1;
    const width = side * size;
    const step = side ** 2;
    renderer.setSize(width, width);
    renderer.setScissorTest(true);
    const gl = renderer.getContext();
    const pixels = new Uint8Array(width * width * 4);
    const kinds = new Set(), blank = [];
    const samples = new Set([1147, 1299, 4550, 4558, 4560, 4804, 4868, 4927, 4930]);
    const rows = [...byId.values()].filter(row => {
      const include = all || !kinds.has(row.kind) || samples.has(row.id);
      kinds.add(row.kind);
      return include;
    });
    // Group neighboring shader variants. The last batch stays warm until
    // the next has rendered, after which its geometry must be released.
    rows.sort((a, b) => a.kind.localeCompare(b.kind)
      || a.mods.join(',').localeCompare(b.mods.join(',')) || a.id - b.id);
    let last = [];
    for (let n = 0; n < rows.length; n += step) {
      if (all && n % 160 === 0) console.log(n, 'of', rows.length);
      const batch = [];
      for (const { id } of rows.slice(n, n + step)) {
        const effect = (await prepareEteru(id))();
        if (effect.alignSpan(6)) {
          effect.group.rotation.y = Math.PI / 2;
          effect.group.position.x = -3;
        }
        const x = (batch.length % side) * size;
        const y = Math.floor(batch.length / side) * size;
        batch.push({ id, effect, x, y, visible: false });
      }
      // A single readback for isolated tiles. Retry quiet phases such as
      // delayed impacts and effects with short initial bursts.
      for (const t of [.47, .71, .18, .88, .32, .57, .07, .79]) {
        for (const { effect, x, y, visible } of batch) {
          if (visible && all) continue;
          renderer.setViewport(x, y, size, size);
          renderer.setScissor(x, y, size, size);
          effect.update(t * effect.duration);
          scene.add(effect.group);
          renderer.render(scene, camera);
          effect.group.removeFromParent();
        }
        gl.readPixels(0, 0, width, width, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        const code = gl.getError();
        if (code || gl.isContextLost()) throw Error('WebGL error ' + code + ' on batch ' + n);
        for (const item of batch) {
          if (item.visible) continue;
          const { x, y } = item;
          tile: for (let j = y; j < y + size; j++) {
            for (let k = x; k < x + size; k++) {
              const p = 4 * (k + width * j);
              if (pixels[p] + pixels[p + 1] + pixels[p + 2] > 9) {
                item.visible = true;
                break tile;
              }
            }
          }
        }
        if ((all || t !== .47) && batch.every(item => item.visible)) break;
      }
      for (const item of batch) if (!item.visible) blank.push(item.id);
      for (const item of last) item.effect.dispose();
      last = batch;
    }
    for (const item of last) item.effect.dispose();
    const memory = { ...renderer.info.memory };
    renderer.dispose();
    return { presets: rows.length, kinds: kinds.size, blank, memory };
  }, process.argv.includes('--all'));
  console.log(result);
  assert.deepEqual(errors, []);
  assert.deepEqual(result.blank, []);
  assert.equal(result.memory.geometries, 0);
  assert.equal(result.kinds, 89);
  assert.equal(result.presets, process.argv.includes('--all') ? 4930 : 98);
} finally {
  await browser.close();
}
