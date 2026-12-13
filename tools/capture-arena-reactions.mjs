// Build packs/sandbox first, then configure PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE.
import { preview } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = process.argv[2] || 'docs/review58/reactions';
mkdirSync(out, { recursive: true });
const server = await preview({
  root: 'packs/sandbox',
  build: { outDir: process.env.CAPTURE_DIST_DIR || 'dist' },
  preview: { host: '127.0.0.1', port: 0 },
});
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu-watchdog',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--js-flags=--expose-gc',
    ],
  });
  const page = await browser.newPage({ viewport: { width: 320, height: 200 } });
  await applyCaptureShadowBudget(page);
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text());
      console.error(m.text());
    }
  });
  await page.addInitScript(() => {
    function freeze() {
      if (window.app?.elapsed > 0 && window.app?.catalyst) app.stop();
      else requestAnimationFrame(freeze);
    }
    requestAnimationFrame(freeze);
  });
  await page.goto(server.resolvedUrls.local[0] + '?hud=0&warm=0&shotBackend=webgl2', {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForFunction(() => window.app?.elapsed > 0 && window.app?.catalyst, null, {
    timeout: 120000,
  });
  await page.evaluate(() => {
    app.stop();
    window.gc?.();
    app.paused = false;
    const m = app.combat.manager;
    m.mechanics.drill = false;
    const slot = app.dummies.slots.find((s) => !s.external && s.dummy.alive);
    const target = m.entities.get(app.combat._dummyId(slot.dummy));
    const caster = m.entities.get('caster');
    slot.dummy.place(0, -3.4, Math.PI);
    app.scene.updateMatrixWorld(true);
    app.camera.position.set(2.3, 4.1, 4.6);
    app.camera.lookAt(0, 0.95, -3.4);
    app.camera.updateMatrixWorld(true);
    app.renderer.gl.shadowMap.needsUpdate = true;
    app.contactShadows.render(app.scene);
    window.sampleReaction = ({ id, durationTicks }) => {
      app.catalyst.reset();
      app.worldState.reset();
      for (const e of [caster, target]) {
        m.setAlive(e.id, false);
        m.setAlive(e.id, true);
      }
      m.setPosition(target.id, 0, 0, -3.4);
      m.setPosition(caster.id, 0, 0, 0);
      const lab = document.querySelector('.catalyst-lab');
      lab.querySelector('[data-scenario]').value = id;
      lab.querySelector('[data-practice]').click();
      const event = app.catalyst.engine.pending[0];
      if (event?.targetId !== target.id)
        throw Error(id + ' missed: ' + lab.querySelector('.lab-status').textContent + ' ' + event?.targetId);
      const ticks = [1, Math.round(durationTicks * 0.38), Math.round(durationTicks * 0.78)];
      let elapsed = 0;
      for (const tick of ticks) {
        while (elapsed < tick) {
          m.advance();
          m.drain();
          elapsed++;
        }
        const slot = app.catalyst.presentation.active.get('body/' + target.id);
        if (slot?.mesh.name !== id || !slot.mesh.visible)
          throw Error(id + ' wrong mesh at ' + tick + ' ' + slot?.mesh.name);
        app.post.render();
        window.sheetCtx.drawImage(app.canvas, ticks.indexOf(tick) * 320, window.row * 225, 320, 200);
      }
      window.sheetCtx.fillText(id + '    ticks ' + ticks.join(' / '), 10, window.row * 225 + 217);
    };
  });
  console.log('Ready');
  for (let n = 0; n < SIGNATURE_REACTIONS.length; n += 6) {
    await page.evaluate(
      (rows) => {
        const sheet = document.createElement('canvas');
        sheet.width = 960;
        sheet.height = 225 * rows;
        window.sheetCtx = sheet.getContext('2d');
        sheetCtx.fillStyle = '#091423';
        sheetCtx.fillRect(0, 0, sheet.width, sheet.height);
        sheetCtx.fillStyle = '#eaf3ff';
        sheetCtx.font = '14px monospace';
      },
      Math.min(6, SIGNATURE_REACTIONS.length - n),
    );
    for (const [row, d] of SIGNATURE_REACTIONS.slice(n, n + 6).entries()) {
      await page.evaluate(
        ({ row, d }) => {
          window.row = row;
          window.sampleReaction(d);
        },
        { row, d },
      );
      console.log(d.id);
    }
    const jpeg = await page.evaluate(() => sheetCtx.canvas.toDataURL('image/jpeg', 0.9).split(',')[1]);
    writeFileSync(out + '/sheet-' + (1 + n / 6) + '.jpg', Buffer.from(jpeg, 'base64'));
  }
  if (errors.length) throw Error(errors.join('\n'));
} finally {
  await browser?.close();
  server.httpServer.close();
}
