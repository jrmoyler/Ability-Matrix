// From repository root. NODE_PATH can point at a shared Playwright installation.
// CHROMIUM_PATH selects a browser. With a staged build available, STAGED_URL also
// checks both normal player entry points against that running build.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({
  root: resolve('packs/sandbox'),
  server: { host: '127.0.0.1', hmr: false },
  logLevel: 'error'
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH, headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--num-raster-threads=1',
      '--renderer-process-limit=2', '--disable-features=LocalNetworkAccessChecks',
      '--enable-unsafe-swiftshader', '--use-angle=swiftshader']
  });
  const page = await browser.newPage({ viewport: { width: 1152, height: 800 } });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route('**/lab-check', route => route.fulfill({
    contentType:'text/html', body:'<!doctype html><meta charset=utf-8><title>Lab check</title>'
  }));
  await page.goto(server.resolvedUrls.local[0]+'lab-check');
  await page.evaluate(async () => {
    const { installReactionLab } = await import('/src/catalyst/ReactionLab.js');
    window.lab = installReactionLab();
  });
  const open = page.getByRole('button', { name:'Reaction Lab', exact:true });
  await open.click();
  const ids = SIGNATURE_REACTIONS.map(d => d.id);
  assert.equal(await page.locator('[data-scenario] option').count(), ids.length+1);
  for (const id of ids) {
    const activated = await page.evaluate(id => {
      lab.loadScenario(id);
      lab.step();
      const { resolution } = lab.state().trace[0];
      return resolution.consequence?.activated && resolution.reactionId;
    }, id);
    assert.equal(activated, id);
  }
  await page.getByRole('button', { name:'Pair matrix' }).click();
  assert.equal(await page.locator('.lab-pairs button').count(), 23);
  await page.locator('.lab-pairs button').nth(5).click();
  assert.equal(await page.locator('[data-view="graph"]').getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name:'Timeline' }).click();
  await page.locator('[data-scenario]').selectOption('catalyst:fire:wick-bridge');
  await page.locator('[data-network]').selectOption('linked');
  await page.locator('[data-reset]').click();
  await page.locator('[data-inject]').click();
  await page.evaluate(() => lab.step(10));
  assert.equal(await page.evaluate(() => lab.state().metrics.peakDepth), 1);
  assert.equal(await page.locator('.lab-tree > li > ul > li').count(), 2);
  const hash = await page.evaluate(() => lab.state().hash);
  await page.locator('[data-replay]').click();
  assert.equal(await page.evaluate(() => lab.state().hash), hash);
  await page.locator('[data-scenario]').selectOption(ids[0]);
  await page.evaluate(() => lab.step(13));
  const evidence = process.env.CATALYST_EVIDENCE;
  if (evidence) {
    await mkdir(evidence, {recursive:true});
    await page.screenshot({path:resolve(evidence,'lab-desktop.jpg'),quality:82});
  }
  await page.setViewportSize({width:390,height:844});
  assert(await page.locator('dialog').evaluate(el => el.scrollWidth<=el.clientWidth));
  if (evidence) await page.screenshot({path:resolve(evidence,'lab-mobile-layout.jpg'),quality:82});
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog').isVisible(), false);
  await open.click();
  assert(await page.locator('canvas[data-catalyst-stage]').isVisible());
  await page.evaluate(() => lab.dispose());
  assert.equal(await page.locator('.catalyst-launch').count(), 0);
  assert.deepEqual(errors, []);
  await page.close();

  if (process.env.STAGED_URL) {
    const base = new URL(process.env.STAGED_URL);
    for (const embedded of [false,true]) {
      const page = await browser.newPage({viewport:{width:800,height:600}});
      // Isolate interaction timing from software rendering the arena. The
      // published mount, hit testing, focus, click and lab scene stay active.
      await applyCaptureShadowBudget(page);
      await page.addInitScript(() => {
        if (!location.pathname.includes('/packs/sandbox/')) return;
        const url=new URL(location.href);
        url.searchParams.set('warm','0');
        history.replaceState(null,'',url);
        Object.defineProperty(window,'app',{
          configurable:true,
          set(app){
            Object.defineProperty(window,'app',{value:app,writable:true,configurable:true});
            app.stop();
          }
        });
      });
      await page.goto(new URL(embedded?'./':'packs/sandbox/index.html?bin=wasm',base).href,{waitUntil:'domcontentloaded'});
      const scope = embedded ? page.frameLocator('#stage') : page;
      const opener = scope.getByRole('button', {name:'Reaction Lab',exact:true});
      await opener.click({timeout:180000});
      await scope.getByRole('button', {name:'Step',exact:true}).click();
      assert(await scope.getByRole('dialog').isVisible());
      console.log('Staged launcher passed: '+(embedded?'embedded shell':'standalone sandbox'));
      await page.close();
    }
  }
  console.log('Validated '+ids.length+' lab scenarios, navigation, branching, replay, responsive layout and lifecycle.');
} finally {
  await browser?.close();
  await server.close();
}
