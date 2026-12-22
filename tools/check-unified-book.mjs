// Run after npm run build with Playwright and CHROMIUM_PATH available.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ build: { outDir: 'site' }, preview: { host: '127.0.0.1', port: 5396 } });
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const embedded of [false, true]) {
    const page = await browser.newPage({ viewport: embedded ? { width: 880, height: 540 } : { width: 390, height: 560 } });
    const errors = [];
    await page.addInitScript(() => {
      function freeze() {
        if (window.app?.territory) window.app.stop();
        else requestAnimationFrame(freeze);
      }
      requestAnimationFrame(freeze);
    });
    page.on('console', m => { if (m.type() === 'error') console.error(m.location().url, m.text().slice(0,160)); });
    page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
    console.log('Loading', embedded ? 'Matrix' : 'standalone');
    await page.goto(server.resolvedUrls.local[0] + (embedded ? '' : 'packs/sandbox/?intro=0&warm=0'), { waitUntil: 'domcontentloaded', timeout: 120000 });
    if (embedded) {
      // Embedded arenas intentionally have only the outer spellbook.
      await page.waitForFunction(() => !!document.querySelector('#stage').contentWindow.app?.territory, null, { timeout: 120000 });
      console.log('Embedded stage ready');
      await page.selectOption('#scope', 'originals');
      assert.equal(await page.textContent('#count'), '423 found');
      await page.selectOption('#scope', 'eteru');
      assert.equal(await page.textContent('#count'), '4930 found');
      await page.locator('#elementChips [data-v="water"]').click();
      await page.locator('#filtersToggle').click();
      await page.selectOption('#bookCategory', 'Water Choreography');
      await page.fill('#q', '#4767');
      await page.locator('[data-star="eteru/4767"]').click();
      await page.locator('#starred').click();
      await page.fill('#q', '');
      assert.equal(await page.textContent('#count'), '1 found');
      const name = await page.textContent('#nowName');
      await page.locator('#drawSpell').click();
      assert.equal(await page.locator('#list .discovery').getAttribute('data-uid'), 'eteru/4767');
      assert.equal(await page.textContent('#nowName'), name, 'Discover must not cast or select');
      await page.locator('#starred').click();
      await page.selectOption('#bookCategory', '');
      await page.locator('#filtersToggle').click();
      const range = page.locator('#list select');
      await range.selectOption('1');
      await page.locator('#viewTable').click();
      await range.selectOption('1');
      await page.locator('#selectOnly').check();
      await page.locator('#list tr[data-uid]').last().press('Enter');
      await page.locator('#nextBtn').click();
      assert.equal(await range.inputValue(), '2');
      assert.equal(await page.locator('#list .sel').count(), 1);
      await page.locator('#selectOnly').uncheck();
      await page.locator('#viewCards').click();
      await page.fill('#q', '#4767');
      await page.locator('#list [data-uid="eteru/4767"]').click();
      await page.locator('#list .sel .dot.done').waitFor();
      assert.equal(await page.textContent('#nowName'), 'Heart of the Tide');
      assert.equal(new URL(page.url()).hash, '#eteru_4767');
      console.log('Embedded Eteru cards, table, stepping, search and cast passed');
      // Placement must be independent of animation, including when paused.
      assert.ok(await page.evaluate(() => {
        const doc = document.querySelector('#stage').contentDocument;
        return doc.querySelector('.duel-dock').getBoundingClientRect().top >
          doc.querySelector('.mechanic-controls').getBoundingClientRect().bottom;
      }));
      const duel = page.frameLocator('#stage').locator('.duel-panel').first();
      await duel.locator('summary').click();
      await duel.getByRole('button', { name: 'Custom', exact: true }).click();
      const filter = duel.getByLabel('Filter castables');
      await filter.fill('#952');
      const attack = duel.locator('input[value="eteru/952"]');
      await attack.check();
      await filter.fill('#1');
      assert.ok(await duel.locator('input[value="eteru/1"]').isDisabled());
      await filter.fill('');
      await duel.getByLabel('Custom loadout results').selectOption('72');
      await filter.fill('#952');
      assert.ok(await attack.isChecked());
      console.log('Custom duel loadout selection, paging and CPU exclusions passed');
    } else {
      const launch = page.locator('.hud-labs__menu button').filter({ hasText: 'Spellbook' });
      const labs = page.locator('.hud-labs__toggle');
      const book = page.locator('.arena-book');
      const collection = book.getByLabel('Collection');
      const open = async () => {
        if (await labs.isVisible()) await labs.click();
        await launch.click();
        await book.waitFor();
      };
      await launch.waitFor({ state: 'attached', timeout: 120000 });
      console.log('Standalone launcher ready');
      await open();
      console.log('Book opened');
      assert.equal(await book.locator('output').textContent(), '5680 found');
      assert.equal(await book.locator('li').count(), 72);
      await collection.selectOption('eteru');
      assert.equal(await book.locator('output').textContent(), '4930 found');
      await book.getByLabel('Result range').selectOption('72');
      assert.equal(await book.locator('li').count(), 72);
      await collection.selectOption('originals');
      assert.equal(await book.locator('output').textContent(), '423 found');
      await collection.selectOption('eteru-ultimate');
      await book.locator('input').fill('#4926');
      const selected = book.locator('[data-uid="eteru/4926"]');
      await selected.locator('summary').click();
      assert.match(await selected.locator('p').textContent(), /cooldown/);
      await selected.locator('.bookmark').click();
      await book.getByLabel('Favorites only').click();
      await book.locator('input').fill('');
      assert.equal(await book.locator('output').textContent(), '1 found');
      assert.ok(await book.evaluate(node => node.scrollWidth <= node.clientWidth));
      await book.getByLabel('Favorites only').click();
      await book.locator('input').fill('#4926');
      await book.locator('[data-uid="eteru/4926"] button').filter({ hasText: 'Arm' }).click();
      await page.waitForFunction(() => window.app.slot?.uid === 'eteru/4926' && window.app.activeAim.isArmed);
      console.log('Standalone mobile Eteru paging, ultimate search and manual aiming passed');
      for (const [kind, count] of [['reaction',69],['mutation',46],['foundry',69]]) {
        await open();
        await book.locator('input').fill('');
        await collection.selectOption(kind);
        const rows = book.locator('li');
        assert.equal(await rows.count(), count);
        const row = rows.last();
        const id = (await row.getAttribute('data-uid')).slice(kind.length + 1);
        await row.locator('button').filter({ hasText: 'Open' }).click();
        const picker = page.locator(kind === 'foundry' ? '#foundry-live select' : 'dialog[open] [data-scenario]');
        await picker.waitFor({ state: 'attached' });
        assert.equal(await picker.inputValue(), kind === 'mutation' ? 'probe:' + id : id);
        if (kind !== 'foundry') await page.evaluate(k => window.app[k+'Lab'].close(),kind);
        console.log('mobile', kind, id);
      }
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
