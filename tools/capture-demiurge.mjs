// NODE_PATH=<directory containing playwright> CHROMIUM_PATH=<binary> node tools/capture-demiurge.mjs
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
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
  for (const section of process.argv.length > 2 ? process.argv.slice(2) : ['foundry', 'mutation']) {
    if (!['foundry', 'mutation'].includes(section)) throw Error('Expected foundry or mutation');
    const dest = resolve('docs/phase-ii/project-demiurge/evidence', section);
    await mkdir(dest, { recursive: true });
    const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.route('**/replay-host', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><div id="stage" style="width:420px;height:260px"></div>',
      }),
    );
    await page.goto(server.resolvedUrls.local[0] + 'replay-host');
    const ids = await page.evaluate(async (mode) => {
      const host = document.querySelector('#stage');
      const sheet = document.createElement('canvas'),
        ctx = sheet.getContext('2d');
      const w = 340,
        h = 210;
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
            r = simulate(c, { scenario: 'stationary', seed: 7 });
          const active = r.frames.filter((f) => f.instances.length);
          const start = active[0].tick;
          const impact = r.events.find((e) => e.type === 'impact')?.tick;
          const sampleTicks = [
            0,
            start,
            active[Math.min(5, active.length - 1)].tick,
            impact,
            active.at(-1).tick,
            r.ticks,
          ];
          for (const e of ['mutation', 'child', 'reaction']) {
            const at = r.events.find((x) => x.type === e);
            if (at) sampleTicks.push(at.tick + 3);
          }
          const ticks = [...new Set(sampleTicks.filter((t) => t >= 0 && t <= r.ticks))].sort((a, b) => a - b);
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
        return BLUEPRINTS.map((_, i) => i);
      }
      const { installMetamorphosisLab } = await import('/src/metamorphosis/lab.js');
      const { createMutationStage } = await import('/src/metamorphosis/labStage.js');
      const { PROBES } = await import('/src/metamorphosis/probes.js');
      const lab = installMetamorphosisLab();
      const stage = createMutationStage(host);
      window.capture = (id) => {
        const p = PROBES[id];
        lab.loadScenario('probe:' + id, { ticks: p.ticks });
        const activation = lab.simulation.engine.log.find(
          (e) => e.mutationId === id && ['success', 'partial'].includes(e.status),
        )?.tick;
        if (!Number.isInteger(activation)) throw Error('No transformation for ' + id);
        lab.loadScenario('probe:' + id, { ticks: 0 });
        const sim = lab.simulation;
        stage.reset();
        const ticks = [
          ...new Set([Math.max(0, activation - 2), activation, activation + 4, activation + 12, activation + 28]),
        ];
        prepare(ticks.length);
        const frames = [];
        let lastDraw;
        for (let t = 0; t <= ticks.at(-1); t++) {
          if (t) {
            const rx = p.reaction;
            if (rx && rx.tick === t) sim.react(...rx.pair, rx.position);
            sim.tick();
            stage.accept(sim.lastOutbox.presentation, { reactions: sim.records.filter((r) => r?.position) });
          }
          if (ticks.includes(t) || t % 4 === 0) (stage.draw(sim, (t - (lastDraw ?? -1)) / 30), (lastDraw = t));
          if (ticks.includes(t)) {
            sample(
              frames.length,
              t,
              t < activation ? 'Approach' : t === activation ? 'Mutation' : 'After mutation',
            );
            frames.push({ tick: t, draws: stage.info().calls, live: sim.engine.live().length });
          }
        }
        if (
          !sim.engine.log.some(
            (e) => e.mutationId === id && e.tick === activation && ['success', 'partial'].includes(e.status),
          )
        )
          throw Error('Probe diverged ' + id);
        return { image: save(), id, activation, frames };
      };
      return Object.keys(PROBES);
    }, section);
    // CAPTURE_INDEX is for retaking one known Foundry entry after a correction.
    const selected =
      section === 'foundry' && process.env.CAPTURE_INDEX !== undefined ? Number(process.env.CAPTURE_INDEX) : null;
    if (selected !== null && !ids.includes(selected)) throw Error('Invalid blueprint index');
    const entries =
      selected === null ? [] : JSON.parse(await readFile(resolve(dest, 'captures.json'), 'utf8')).entries;
    for (const key of ids) {
      if (selected !== null && key !== selected) continue;
      const { image, ...entry } = await page.evaluate((k) => window.capture(k), key);
      if (errors.length) throw Error(errors.join('\n'));
      const file = entry.id.replaceAll('/', '-') + '.webp';
      await writeFile(resolve(dest, file), Buffer.from(image.split(',')[1], 'base64'));
      if (selected === null) entries.push({ ...entry, file });
      else entries[key] = { ...entry, file };
    }
    await writeFile(
      resolve(dest, 'captures.json'),
      JSON.stringify({ section, seed: 7, rate: 30, renderer: 'Chromium SwiftShader', entries }, null, 2) + '\n',
    );
    await page.close();
    console.log(section, selected === null ? entries.length : 1);
  }
} finally {
  await browser?.close();
  await server.close();
}
