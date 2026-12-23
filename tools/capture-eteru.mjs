// Capture three chronological frames per effect. Usage: node tools/capture-eteru.mjs output-directory 1001 4930
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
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
  const [dir, first = '1', last = '4930'] = process.argv.slice(2);
  const ids = Array.from({length: Number(last) - Number(first) + 1}, (_, i) => i + Number(first));
  assert(ids.length > 0 && ids[0] >= 1 && ids.at(-1) <= 4930);
  await mkdir(dir, { recursive: true });
  await page.exposeFunction('saveBatch', async (ids, images) => {
    const base = join(dir, String(ids[0]));
    await Promise.all(images.map((data, i) =>
      writeFile(base + '-' + i + '.png', Buffer.from(data.split(',')[1], 'base64'))));
    await writeFile(base + '.json', JSON.stringify(ids));
  });
  const result = await page.evaluate(async ids => {
    const { prepareEteru } = await import('/src/eteru/EteruVisual.js');
    const { byId } = await import('/src/vendor/eteru/renderer.js');
    const T = await import('three');
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(52, 1, .05, 100);
    camera.layers.enableAll();
    camera.position.set(2.5, 5.8, 10);
    camera.lookAt(0, 1.25, 0);
    scene.add(new T.AmbientLight(0xffffff, 1.4));
    const key = new T.DirectionalLight(0xfff2dd, 1.8);
    key.position.set(-3, 6, 4);
    scene.add(key);
    const renderer = new T.WebGLRenderer({preserveDrawingBuffer: true});
    const size = 96, side = 5, step = side ** 2;
    renderer.setClearColor(0x091324);
    renderer.setSize(side * size, side * size);
    renderer.setScissorTest(true);
    const gl = renderer.getContext();
    ids.sort((a,b) => byId.get(a).kind.localeCompare(byId.get(b).kind)
      || byId.get(a).mods.join(',').localeCompare(byId.get(b).mods.join(',')) || a - b);
    let previous = [];
    for (let n = 0; n < ids.length; n += step) {
      const batch = ids.slice(n,n + step);
      const effects = [];
      for (const id of batch) {
        const effect = (await prepareEteru(id))();
        if (effect.alignSpan(6)) {
          effect.group.rotation.y = Math.PI / 2;
          effect.group.position.x = -3;
        }
        effects.push(effect);
      }
      const images = [];
      for (const t of [.17, .47, .79]) {
        for (const [i, effect] of effects.entries()) {
          const x = i % side * size, y = (side - 1 - Math.floor(i / side)) * size;
          renderer.setViewport(x, y, size, size);
          renderer.setScissor(x, y, size, size);
          effect.update(t * effect.duration);
          scene.add(effect.group);
          renderer.render(scene, camera);
          effect.group.removeFromParent();
        }
        images.push(renderer.domElement.toDataURL());
        if (gl.getError() || gl.isContextLost()) throw Error('WebGL error in batch ' + n);
      }
      for (const effect of previous) effect.dispose();
      previous = effects;
      await window.saveBatch(batch, images);
      if (n % 100 === 0) console.log(new Date().toISOString(), n + batch.length, ids.length);
    }
    for (const effect of previous) effect.dispose();
    const memory = {...renderer.info.memory};
    renderer.dispose();
    return memory;
  }, ids);
  console.log('Complete', ids.length, result);
  assert.deepEqual(errors, []);
  assert.equal(result.geometries, 0);
} finally {
  await browser.close();
}
