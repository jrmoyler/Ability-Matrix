// Run from the repository root with Playwright available on NODE_PATH.
// CHROMIUM_PATH selects a matching Chromium build. Each frame comes from the
// actual laboratory stage after the selected scenario has advanced fixed ticks.
import {createServer} from 'vite';
import {createRequire} from 'node:module';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {SIGNATURE_REACTIONS} from '../packs/sandbox/src/catalyst/signatures.js';

const {chromium} = createRequire(import.meta.url)('playwright');
const out = resolve(process.argv[2] ?? 'docs/phase-ii/project-catalyst/evidence/signatures');
await mkdir(out, {recursive: true});
const server = await createServer({
  root: resolve('packs/sandbox'),
  server: {host: '127.0.0.1', hmr: false},
  logLevel: 'error',
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH,
    args: [
      '--no-sandbox',
      '--disable-features=LocalNetworkAccessChecks',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });
  const page = await browser.newPage({viewport: {width: 1000, height: 800}});
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  // Isolate the public lab entry from the arena animation loop.
  await page.route('**/capture-host', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><meta charset=utf-8><title>Lab capture</title>',
    }),
  );
  await page.goto(server.resolvedUrls.local[0] + 'capture-host');
  await page.evaluate(async () => {
    const {installReactionLab} = await import('/src/catalyst/ReactionLab.js');
    window.lab = installReactionLab();
    window.lab.open();
  });
  const manifest = [];
  for (const def of SIGNATURE_REACTIONS) {
    const {image, ...report} = await page.evaluate((d) => {
      const lab = window.lab;
      lab.loadScenario(d.id);
      if (d.secondary) {
        document.querySelector('[data-network]').value = 'linked';
        lab.reset();
        lab.inject();
      }
      const tiles = [
        ['Activation', 1],
        ['Transform', 1 + Math.floor(d.durationTicks * 0.24)],
        ['Peak', 1 + Math.floor(d.durationTicks * 0.52)],
        ['Decay', 1 + Math.floor(d.durationTicks * 0.88)],
        [d.secondary ? 'Origin ended' : 'Ended', 1 + d.durationTicks],
      ];
      if (d.secondary) {
        tiles.splice(1, 0, ['Front', 1 + d.propagation.delayTicks]);
        // Public product expiry is the authoritative end of the full network.
        lab.step(1 + d.propagation.delayTicks);
        const end = Math.max(...lab.state().products.map((p) => p.expiresTick), 1 + d.durationTicks) + 1;
        tiles.push(['All ended', end]);
        lab.loadScenario(d.id);
        document.querySelector('[data-network]').value = 'linked';
        lab.reset();
        lab.inject();
      }
      const canvas = document.querySelector('[data-catalyst-stage]');
      if (!canvas) throw Error('WebGL stage unavailable');
      const output = document.createElement('canvas');
      const w = 320,
        h = 196;
      output.width = w * tiles.length;
      output.height = h + 28;
      const ctx = output.getContext('2d');
      ctx.fillStyle = '#111923';
      ctx.fillRect(0, 0, output.width, output.height);
      const frames = [];
      for (const [index, [phase, tick]] of tiles.entries()) {
        lab.step(tick - lab.state().tick);
        const state = lab.state();
        if (!state.trace.some((r) => r.resolution?.reactionId === d.id && r.resolution?.consequence?.activated))
          throw Error(d.id + ' was not activated');
        frames.push({
          phase,
          tick,
          activeProducts: state.products.length,
          hash: state.hash,
          secondaryEvents: state.trace.filter((r) => r.depth > 0).length,
          visibleSecondaryProducts: state.trace.filter((r) => r.depth > 0 && r.resolution?.products?.length)
            .length,
        });
        // Preserve aspect ratio and trim horizontally for the isolated subject.
        const sh = canvas.height,
          sw = Math.min(canvas.width, (sh * w) / h);
        ctx.drawImage(canvas, (canvas.width - sw) / 2, 0, sw, sh, index * w, 0, w, h);
        ctx.fillStyle = '#d5e6ec';
        ctx.font = '13px monospace';
        ctx.fillText(phase + '   T' + tick, index * w + 12, h + 18);
      }
      return {image: output.toDataURL('image/webp', 0.89), id: d.id, form: d.presentation.form, frames};
    }, def);
    const name = def.element + '-' + def.product + '.webp';
    await writeFile(resolve(out, name), Buffer.from(image.split(',')[1], 'base64'));
    manifest.push({...report, file: name});
    if (errors.length) throw Error(errors.join('\n'));
  }
  await writeFile(
    resolve(out, 'captures.json'),
    JSON.stringify(
      {
        version: 1,
        renderer: 'Chromium software WebGL / SwiftShader',
        stage: 'Reaction Laboratory',
        simulationRate: 30,
        scenarios: manifest,
      },
      null,
      2,
    ) + '\n',
  );
  console.log('Captured ' + manifest.length + ' signatures');
} finally {
  await browser?.close();
  await server.close();
}
