// NODE_PATH=<directory containing playwright> CHROMIUM_PATH=<binary> node tools/capture-seven.mjs
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({
  root: resolve('packs/sandbox'),
  logLevel: 'error',
  server: { host: '127.0.0.1', hmr: false },
  optimizeDeps: { entries: ['src/foundry/preview.js', 'src/metamorphosis/lab.js'] },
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
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });
  for (const scenario of process.env.PASS === 'reduced' ? ['stationary'] : ['stationary', 'concurrent']) {
    const section = 'foundry';
    if (!['before', 'after', 'revision', 'reduced'].includes(process.env.PASS))
      throw Error('Use PASS=before, after, revision or reduced');
    const dest = resolve('docs/phase-ii/project-ascendant/seven', process.env.PASS, scenario);
    await mkdir(dest, { recursive: true });
    const reducedMotion = process.env.PASS === 'reduced' ? 'reduce' : 'no-preference';
    const page = await browser.newPage({ reducedMotion, viewport: { width: 800, height: 500 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.route('**/replay-host', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><div id="stage" style="width:640px;height:400px"></div>',
      }),
    );
    await page.goto(server.resolvedUrls.local[0] + 'replay-host');
    const ids = await page.evaluate(
      async ([mode, scenario]) => {
        const host = document.querySelector('#stage');
        const sheet = document.createElement('canvas'),
          ctx = sheet.getContext('2d');
        const w = 480,
          h = 300;
        function prepare(n) {
          sheet.width = w * n;
          sheet.height = h + 26;
          ctx.fillStyle = '#050a18';
          ctx.fillRect(0, 0, sheet.width, sheet.height);
        }
        function sample(index, tick, label) {
          ctx.drawImage(host.querySelector('canvas'), index * w, 0, w, h);
          ctx.fillStyle = '#e8eeff';
          ctx.font = '14px monospace';
          ctx.fillText('T' + tick + '  ' + label, index * w + 8, h + 18);
        }
        const save = () => sheet.toDataURL('image/webp', 0.88);
        if (mode === 'foundry') {
          const { mountPreview } = await import('/src/foundry/preview.js');
          const { BLUEPRINTS } = await import('/src/foundry/content.js');
          const { compile } = await import('/src/foundry/compiler.js');
          const { simulate } = await import('/src/foundry/runtime.js');
          window.capture = (index) => {
            const c = compile(BLUEPRINTS[index]),
              r = simulate(c, { scenario, seed: 7 });
            const active = r.frames.filter((f) => f.instances.length);
            const start = active[0].tick;
            const impact = r.events.find((e) => e.type === 'impact')?.tick;
            const sampleTicks = [
              0,
              start,
              active[Math.min(5, active.length - 1)].tick,
              impact,
              impact + 4,
              impact + 9,
              active.at(-1).tick,
              r.ticks,
            ];
            for (const e of r.events.filter((e) => e.type === 'impact' && e.tick !== impact))
              sampleTicks.push(e.tick, e.tick + 4);
            for (const e of ['mutation', 'child', 'reaction']) {
              const at = r.events.find((x) => x.type === e);
              if (at) sampleTicks.push(at.tick + 3);
            }
            const ticks = [...new Set(sampleTicks.filter((t) => t >= 0 && t <= r.ticks))].sort(
              (a, b) => a - b,
            );
            const view = mountPreview(host, c, r);
            prepare(ticks.length);
            const frames = ticks.map((t, i) => {
              view.seek(t);
              const events = r.events.filter((e) => e.tick === t).map((e) => e.type);
              sample(i, t, events.join(' · ').slice(0, 31));
              return { tick: t, events, draws: view.stats().calls, particles: view.stats().particles };
            });
            view.dispose();
            return {
              image: save(),
              id: c.definition.uid,
              hash: c.hash,
              damage: r.damage,
              healing: r.healing,
              frames,
            };
          };
          return [
            'copper-tap',
            'switchyard-rain',
            'lenticular-fault',
            'proof-mark',
            'sunken-clock',
            'vector-slip',
            'spindle-rush',
          ].map((id) => BLUEPRINTS.findIndex((b) => compile(b).definition.uid === 'foundry/' + id));
        }
      },
      [section, scenario],
    );
    const entries = [];
    for (const key of ids) {
      const { image, ...entry } = await page.evaluate((k) => window.capture(k), key);
      if (errors.length) throw Error(errors.join('\n'));
      const file = entry.id.replaceAll('/', '-') + '.webp';
      await writeFile(resolve(dest, file), Buffer.from(image.split(',')[1], 'base64'));
      entries.push({ ...entry, file });
    }
    await writeFile(
      resolve(dest, 'captures.json'),
      JSON.stringify(
        { section, scenario, reducedMotion, seed: 7, rate: 30, renderer: 'Chromium SwiftShader', entries },
        null,
        2,
      ) + '\n',
    );
    await page.close();
    console.log(section, entries.length);
  }
} finally {
  await browser?.close();
  await server.close();
}
