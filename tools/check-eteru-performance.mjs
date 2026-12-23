// Browser smoke test for the report path. Software WebGL cannot verify a phone.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { scenes } from './performance/measure.js';

const [site, output] = process.argv.slice(2);
if (!site || !output) throw Error('Expected a staged site URL and output JSON path');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: ['--disable-gpu-compositing', '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({
    viewport: { width: 412, height: 760 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1
  });
  page.on('pageerror', err => console.error(err.message));
  await page.goto(new URL('performance/', site).href);
  await page.selectOption('#environment', 'emulated');
  const replay = process.argv.includes('--replay');
  await page.selectOption('#duration', replay ? 'replay' : 'single');
  await page.uncheck('#warm');
  await page.fill('#model', 'Playwright touch emulation · headless Chromium');
  await page.click('form button');
  await page.waitForFunction(() => document.querySelector('#status').textContent || !document.querySelector('#results').hidden,
    null, { timeout: 600000 });
  assert.equal(await page.textContent('#status'), '');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
  await download.saveAs(output);
  const report = JSON.parse(await readFile(output, 'utf8'));
  const { setup, runs } = report;
  assert.equal(setup.classification, 'software');
  assert.ok(setup.combat && setup.coarsePointer && setup.catalogCount === 4930);
  assert.equal(setup.quality, 'performance');
  assert.equal(setup.shadows, false);
  assert.equal(runs.length, replay ? 2 : 1);
  for (const run of runs) {
    assert.deepEqual(run.map(r => r.receipts.map(s => s.uid)), scenes.map(s => s.ids.map(id => 'eteru/' + id)));
    for (const { samples, summary, cleared } of run) {
      assert.ok(samples.length >= 5 && samples.every(s => s.calls && s.triangles));
      assert.ok(summary.elapsedMs >= 2999);
      assert.equal(cleared.active, 0);
    }
    console.log(setup, run.map(({ scene, summary }) => ({ scene, ...summary })));
  }
} finally {
  await browser.close();
}
