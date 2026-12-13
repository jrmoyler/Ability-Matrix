import { mkdir, writeFile } from 'node:fs/promises';
const dir = 'docs/review58/foundry';
await mkdir(dir, { recursive: true });
import { createRequire } from 'node:module';
import { preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await preview({ root: 'packs/sandbox', build: { outDir: process.env.SANDBOX_DIST || 'dist' }, preview: { port: 5419 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 512, height: 320 } });
  page.on('pageerror', (e) => console.log(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 200));
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // Freeze the automatic rendering loop once the first combat frame exists.
  await page.addInitScript(() => {
    const freeze = () => {
      if (window.matrix?.territory && window.app?.elapsed > 0) app.stop();
      else requestAnimationFrame(freeze);
    };
    requestAnimationFrame(freeze);
  });
  await page.goto(server.resolvedUrls.local[0], { timeout: 120000 });
  await page.waitForFunction(() => window.app?.elapsed > 0 && window.matrix?.territory, null, { timeout: 120000 });
  console.log('Arena ready');
  const labs = page.locator('.hud-labs__toggle');
  if (await labs.isVisible()) await labs.click();
  await page.getByRole('button', { name: 'Live casts', exact: true }).click();
  await page.waitForSelector('#foundry-live');
  const out = [];
  await page.exposeFunction('record', async (shot, row) => {
    out.push(row);
    console.log(out.length, row.uid, row.tick);
    await writeFile(dir + '/' + out.length + '.webp', Buffer.from(shot.split(',')[1], 'base64'));
    await writeFile(dir + '/hits.json', JSON.stringify(out, null, 2) + '\n');
  });
  const results = await page.evaluate(async () => {
    const manager = app.combat.manager;
    const panel = document.querySelector('#foundry-live');
    const picker = panel.querySelector('select');
    const button = name => [...panel.querySelectorAll('button')].find(b => b.textContent === name);
    const ids = [...picker.options].map(o => o.value);
    const results = [];
    // Fixed target layout and reset between trials. The real manager, picker,
    // contact events and Three.js presentation update run for every cast.
    const caster = manager.entities.get('caster');
    const dummy = app.dummies.slots.find(s => !s.external && s.dummy.alive).dummy;
    const target = manager.entities.get(app.combat._dummyId(dummy));
    dummy.position.set(caster.position[0], 0, caster.position[2]-3);
    app.frame();
    for (const uid of ids) {
      for (const e of [caster, target]) {
        manager.setAlive(e.id, false);
        manager.setAlive(e.id, true);
      }
      manager.catalyst.reset();
      app.worldState.reset();
      manager.setPosition(target.id, caster.position[0], 0, caster.position[2] - 3);
      manager.mechanics.actor('caster').energy = 100;
      picker.value = uid;
      picker.dispatchEvent(new Event('change'));
      const healing = !button('Deploy ally').hidden;
      if (healing) button('Deploy ally').click();
      button('Cast').click();
      let captureTick = null;
      for (let i = 0; i < 140; i++) {
        manager.advance();
        app.foundryLive.update();
        manager.drain();
        if (captureTick == null) {
          const impact = app.foundryLive.trace().find(e => e.uid === uid && e.type === (healing ? 'heal' : 'damage') && e.amount > 0);
          if (impact) captureTick = impact.tick + 3;
        }
        if (manager.tick === captureTick) {
          app.post.render();
          await window.record(app.renderer.gl.domElement.toDataURL('image/webp', .92), {
            uid, name: picker.selectedOptions[0].textContent, tick: manager.tick,
          });
        }
      }
      const events = app.foundryLive.trace().filter(e => e.uid === uid);
      const hit = events.find(e => e.type === (healing ? 'heal' : 'damage') && e.amount > 0);
      results.push({ uid, hit: hit?.amount, issue: hit ? undefined : [panel.querySelector('[role=status]').textContent, events] });
      button('Cancel casts').click();
    }
    return results;
  });
  const failed = results.filter(r => !r.hit);
  console.log(JSON.stringify({ count: results.length, failed, errors }));
  if (new Set(out.map(r => r.uid)).size !== 69 || new Set(results.map(r => r.uid)).size !== 69 || failed.length || errors.length)
    throw Error('Incomplete Foundry picker coverage');
} finally {
  await browser.close();
  server.httpServer.close();
}
