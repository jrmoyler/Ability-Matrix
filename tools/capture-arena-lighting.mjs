// Run against a served sandbox on main and again on the PR with different
// output directories. The same simulation clock and camera drive both runs.
// node tools/capture-arena-lighting.mjs http://localhost:5173/ ./lighting-frames
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [, , url, out] = process.argv;
if (!url || !out) throw new Error('Supply the sandbox URL and an output directory');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
  .catch(() => createRequire(import.meta.url)('playwright'));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
  await mkdir(out, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 480, height: 300 } });
  const target = new URL(url);
  for (const [k, v] of Object.entries({ hud: '0', intro: '0', warm: '0' })) target.searchParams.set(k, v);
  await page.goto(target.href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.app?.character?.model && window.matrix, null, { timeout: 180000 });
  await page.evaluate(() => {
    app.stop();
    app.time.tick = () => 1 / 30;
    const shadow = app.environment.sun.shadow;
    shadow.mapSize.set(512, 512);
    shadow.map?.dispose();
    shadow.map = null;
  });
  const advance = async n => page.evaluate(count => {
    const draw = app.post.render, shadows = app.contactShadows.render, layers = app.renderLayers;
    app.post.render = app.contactShadows.render = app.renderLayers = () => {};
    try {
      for (let i = 0; i < count; i++) app.frame();
    } finally {
      app.post.render = draw;
      app.contactShadows.render = shadows;
      app.renderLayers = layers;
    }
    app.contactShadows.render(app.scene);
    app.post.render();
    app.renderLayers();
  }, n);
  async function cast(uid) {
    const fired = await page.evaluate(async id => {
      let on = true;
      const tick = () => {
        if (!on) return;
        app.frame();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      try { return await matrix.cast(id); }
      finally { on = false; }
    }, uid);
    if (!fired) throw new Error('Cast failed: ' + uid);
  }
  const stats = {};
  async function capture(name) {
    const { png, ...sample } = await page.evaluate(() => {
      app.post.render();
      const canvas = app.renderer.gl.domElement;
      const p = app.character.position.clone();
      p.y += 1.05;
      p.project(app.camera);
      return {
        png: canvas.toDataURL('image/png').split(',')[1],
        chest: [Math.round((p.x + 1) * canvas.width / 2), Math.round((1 - p.y) * canvas.height / 2)],
        finiteLights: app.lights.lights.every(({ light }) =>
          [light.intensity, light.distance, ...light.position.toArray(), ...light.color.toArray()].every(Number.isFinite))
      };
    });
    await writeFile(join(out, name + '.png'), Buffer.from(png, 'base64'));
    stats[name] = sample;
  }
  await advance(3);
  await capture('idle');
  const env = await page.evaluateHandle(() => {
    const e = app.environment;
    const lights = [e.ambient, e.hemi, e.sun, e.rim];
    const intensities = lights.map(light => light.intensity);
    for (const light of lights) light.intensity = 0;
    const probe = app.scene.environment;
    app.scene.environment = null;
    return { lights, intensities, probe };
  });
  await capture('no-stage-light');
  await env.evaluate(({ lights, intensities, probe }) => {
    lights.forEach((light, i) => { light.intensity = intensities[i]; });
    app.scene.environment = probe;
  });
  for (const id of ['brimminggrail', 'livingrubric', 'missing-carriage']) {
    await cast('matrix-atelier/' + id);
    await advance(100);
  }
  await advance(120);
  await capture('sequence');
  // Check the public import and independently inject a malformed producer
  // into the pool. The latter must recover even with preset validation.
  stats.invalidPresetAccepted = await page.evaluate(async () => {
    const uid = 'matrix-atelier/missing-carriage';
    const applied = await matrix.applyPreset(uid, { lightIntensity: 'dim' });
    await matrix.resetPreset(uid);
    const entry = app.lights.acquire();
    if (!entry) throw new Error('No available point light');
    app.lights.set(entry, app.character.position, entry.light.color, NaN, 5, 1 / 30);
    app.lights.release(entry);
    app.lights.update(1 / 30);
    return applied;
  });
  await capture('released-light');
  await page.evaluate(() => app.renderer.gl.forceContextLoss());
  await page.waitForFunction(() => app.renderer.contextLost);
  await page.waitForFunction(() => !app.renderer.contextLost);
  await advance(2);
  await capture('context-restored');
  await writeFile(join(out, 'frames.json'), JSON.stringify(stats, null, 2) + '\n');
} finally {
  await browser.close();
}
