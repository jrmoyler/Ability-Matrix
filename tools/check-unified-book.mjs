// Run after npm run build with Playwright and CHROMIUM_PATH available.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({build:{outDir:'site'}, preview:{port:5396}});
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const embedded of [false, true]) {
    const page = await browser.newPage({viewport:embedded ? {width:880,height:540} : {width:390,height:560}});
    const errors = [];
    await page.addInitScript(() => {
      function freeze() {
        if (window.app?.elapsed > 0 && window.app.territory) window.app.stop();
        else requestAnimationFrame(freeze);
      }
      requestAnimationFrame(freeze);
    });
    page.on("console", m => { if (m.type() === "error") console.error(m.text().slice(0,160)); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(server.resolvedUrls.local[0] + (embedded ? '' : 'packs/sandbox/'), {timeout:120000});
    const arena = embedded ? page.frameLocator('#stage') : page;
    const launch = arena.locator('.hud-labs__menu button').filter({hasText:'Spellbook'});
    console.log("Loaded", embedded);
    await launch.waitFor({state:'attached', timeout:120000});
    const labs = arena.locator('.hud-labs__toggle');
    const book = arena.locator('.arena-book');
    for (const [kind, count] of [['reaction',69],['mutation',46],['foundry',69]]) {
      if (await labs.isVisible()) await labs.click();
      await launch.click();
      await book.waitFor();
      if (kind === 'reaction') assert.equal(await book.locator('li').count(),727);
      await book.locator('select').selectOption(kind);
      const rows = book.locator('li');
      assert.equal(await rows.count(),count);
      const row = rows.last();
      const id = (await row.getAttribute('data-uid')).slice(kind.length+1);
      await row.locator('button').click();
      const picker = arena.locator(kind === 'foundry' ? '#foundry-live select' : 'dialog[open] [data-scenario]');
      await picker.waitFor({state:'attached'});
      assert.equal(await picker.inputValue(),kind === 'mutation' ? 'probe:'+id : id);
      if (kind !== 'foundry') await launch.evaluate((el,k) => el.ownerDocument.defaultView.app[k+'Lab'].close(),kind);
      console.log(embedded ? 'embedded' : 'mobile',kind,id);
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
