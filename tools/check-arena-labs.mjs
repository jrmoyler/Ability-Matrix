// Run after the sandbox build with Playwright installed and CHROMIUM_PATH set.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await preview({root: 'packs/sandbox', preview: {port: 5381}});
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({viewport:{width:640,height:440}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => !!window.app?.territory && app.elapsed > 0, null, {timeout:120000});
  const results = await page.evaluate(async () => {
    app.stop();
    const reaction = document.querySelector('.catalyst-lab [data-scenario]');
    const mutation = document.querySelector('dialog [data-equip]').closest('dialog');
    const signatures = [...reaction.options].filter(o => o.value);
    const probes = [...mutation.querySelector('[data-scenario]').options].filter(o=>o.value.startsWith('probe:'));
    app.reactionLab.open();
    app.reactionLab.loadScenario(signatures[0].value);
    document.querySelector('[data-practice]').click();
    const queued = app.catalyst.engine.pending.length;
    app.combat.manager.advance();
    const products = app.catalyst.engine.products().map(p=>p.id);
    const failures = [];
    for (const o of probes) {
      app.mutationLab.loadScenario(o.value, {ticks:0});
      const checked = mutation.querySelector('.ml-mods input:checked:enabled');
      if (checked?.value !== o.value.slice(6)) failures.push(o.value);
    }
    app.mutationLab.open();
    const uid = mutation.querySelector('[data-castable]').value;
    await mutation.querySelector('[data-equip]').onclick();
    return {signatures:signatures.length, probes:probes.length, queued, products, failures,
      uid, slot:app.slot.uid, armed:app.metamorphosis.state().armed, expected:probes.at(-1).value.slice(6)};
  });
  console.log(results);
  assert.equal(results.signatures,69);
  assert.equal(results.probes,46);
  assert.ok(results.queued && results.products.includes('kiln-rib'));
  assert.deepEqual(results.failures,[]);
  assert.equal(results.uid,results.slot);
  assert.deepEqual(results.armed,[results.expected]);
  assert.deepEqual(errors,[]);
} finally {
  await browser?.close();
  server.httpServer.close();
}
