import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ root: 'packs/sandbox', server: { hmr: false } });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  page.on('pageerror', (e) => console.log(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 200));
  });
  const { mkdir, writeFile } = await import('node:fs/promises');
  const dir = 'docs/phase-ii/project-ascendant/seven/training';
  await mkdir(dir, { recursive: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(server.resolvedUrls.local[0] + '?foundryTraining=1');
  await page.waitForFunction(() => window.app?.foundryTraining && app.elapsed > 0, null, { timeout: 120000 });
  await page.evaluate(() => {
    app.stop();
    const target = app.dummies.slots.find(
      (s) => !s.external && s.dummy.alive && s.dummy.archetype !== 'runner',
    ).dummy;
    target.position.set(0, 0, -3);
    app.time.tick = () => 1 / 30;
    window.panel = document.querySelector('[aria-label="Foundry training"]');
    window.log = [];
    panel.addEventListener('trainingtick', ({ detail }) => {
      if (detail.events.length) log.push(detail);
    });
  });
  const results = [];
  for (const ids of [[0], [1], [2], [3], [4], [5], [6], [0, 2, 4], [1, 3, 5, 6]]) {
    const key = ids.join('-');
    const result = await page.evaluate((ids) => {
      const buttons = ids.map((i) => panel.querySelectorAll('button')[i]);
      log.length = 0;
      const captures = [],
        samples = [];
      const baseline = app.scene.children.length;
      const timings = [4, 11, 11, 47, 13, 3, 11];
      const end = Math.max(...ids.map((i) => timings[i]));
      for (let t = 0; t < 150; t++) {
        ids.forEach((id, i) => {
          if (t === end - timings[id]) {
            buttons[i].click();
            if (!buttons[i].disabled) throw Error(panel.innerText);
          }
        });
        const now = performance.now();
        app.frame();
        samples.push({ ms: performance.now() - now, calls: app.renderer.gl.info.render.calls });
        const done = buttons.every((b) => !b.disabled) && t >= end;
        if ([0, end - 1, end, end + 5, end + 12].includes(t) || done)
          captures.push({ t, image: app.renderer.gl.domElement.toDataURL('image/webp', 0.88) });
        if (done) break;
      }
      if (buttons.some((b) => b.disabled)) throw Error('cast still active');
      for (const b of buttons)
        if (!log.some((e) => e.name === b.textContent && e.events.some((x) => x.type === 'damage')))
          throw Error('No damage ' + b.textContent + JSON.stringify(log));
      return { captures, samples, log, sceneDelta: app.scene.children.length - baseline };
    }, ids);
    if (errors.length) throw Error(errors.join('\n'));
    for (const shot of result.captures) {
      shot.file = key + '-' + shot.t + '.webp';
      await writeFile(dir + '/' + shot.file, Buffer.from(shot.image.split(',')[1], 'base64'));
      delete shot.image;
    }
    results.push({ key, ...result });
    console.log(key, result.samples.length, result.sceneDelta);
    await writeFile(dir + '/runs.json', JSON.stringify(results, null, 2) + '\n');
  }
} finally {
  await browser.close();
  await server.close();
}
