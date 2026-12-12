// Run after npm ci with Playwright installed. Captures are for review only.
import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = resolve(process.argv[2] || 'evidence/mutation-probes');
mkdirSync(out, { recursive: true });
const server = await createServer({ root: 'packs/sandbox', server: { host: '127.0.0.1' },
  plugins: [{ name: 'probe-host', configureServer(dev) {
    dev.middlewares.use('/probe.html', (_, res) => {
      res.setHeader('Content-Type', 'text/html');
      res.end('<!doctype html><body></body>');
    });
  } }] });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({ viewport: { width: 1120, height: 768 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // Mount the real lab without booting the unrelated arena renderer.
  await page.goto(server.resolvedUrls.local[0] + 'probe.html');
  const ids = await page.evaluate(async () => {
    const { installMetamorphosisLab } = await import('/src/metamorphosis/lab.js');
    const { PROBES } = await import('/src/metamorphosis/probes.js');
    window.lab = installMetamorphosisLab();
    lab.open();
    return Object.keys(PROBES);
  });
  const records = [];
  for (const id of ids) {
    const { data, tick, mutations } = await page.evaluate(async id => {
      const { PROBES } = await import('/src/metamorphosis/probes.js');
      // Inspect the first successful mutation before short-lived children expire.
      lab.loadScenario('probe:' + id, { ticks: PROBES[id].ticks });
      const hit = lab.simulation.engine.log.find(e => e.mutationId === id && ['success','partial'].includes(e.status));
      if (!hit) throw Error('Mutation did not trigger: ' + id);
      let ticks = Math.min(PROBES[id].ticks, hit.tick + 2);
      do {
        lab.loadScenario('probe:' + id, { ticks });
        if (lab.simulation.engine.live().length || ticks === hit.tick) break;
        ticks--;
      } while (ticks >= hit.tick);
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      const canvas = document.querySelector('[data-metamorphosis-stage]');
      return { data: canvas.toDataURL('image/jpeg', .94), tick: lab.state().tick, mutations: lab.state().stats.mutations };
    }, id);
    if (errors.length) throw Error(errors.join('\n'));
    writeFileSync(resolve(out, id.replaceAll('/', '-') + '.jpg'), Buffer.from(data.split(',')[1], 'base64'));
    records.push({ id, tick, mutations });
    console.log(id, tick, mutations);
  }
  writeFileSync(resolve(out, 'frames.json'), JSON.stringify(records, null, 2));
} finally {
  await browser?.close();
  await server.close();
}
