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
  const dir = 'docs/phase-ii/foundry-live';
  await mkdir(dir, { recursive: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(server.resolvedUrls.local[0] + '?foundryLive=1');
  await page.waitForFunction(() => window.app?.foundryLive && app.elapsed > 0, null, {
    timeout: 120000,
  });
  const result = await page.evaluate(() => {
    app.stop();
    app.time.tick = () => 1 / 30;
    const dummy = app.dummies.slots.find(
      (s) => !s.external && s.dummy.alive && s.dummy.archetype !== 'runner',
    ).dummy;
    dummy.position.set(0, 0, -3);
    app.frame();
    const m = app.combat.manager;
    app.time.wallDelta = 1 / 30;
    m._acc = 0;
    const buttons = document.querySelectorAll('[aria-label="Foundry live"] details button');
    const images = [],
      samples = [];
    for (let i = 0; i < 55; i++) {
      if (i === 0) buttons[3].click();
      if (i === 43) buttons[0].click();
      app.frame();
      samples.push([
        m.tick,
        m.mechanics.actor('caster').energy,
        m.entities.get(app.combat._dummyId(dummy)).health,
      ]);
      if ([8, 45, 47, 52].includes(i))
        images.push(app.renderer.gl.domElement.toDataURL('image/webp', 0.9));
    }
    return {
      images,
      samples,
      commands: app.foundryLive.commands(),
      events: app.foundryLive.trace(),
      status: document.querySelector('[aria-label="Foundry live"]').innerText,
    };
  });
  const { images, ...data } = result;
  console.log(JSON.stringify({ ...data, samples: data.samples.at(-1) }), errors);
  if (
    errors.length ||
    !data.events.some((e) => e.contributors?.length === 2) ||
    data.commands.length !== 2 ||
    data.events.some((e) => e.type === 'end') ||
    data.events.filter((e) => e.type === 'damage').length < 2
  )
    throw Error('Missing shared combat');
  await writeFile(dir + '/arena.json', JSON.stringify(data, null, 2) + '\n');
  for (const [i, image] of images.entries())
    await writeFile(dir + '/arena-' + i + '.webp', Buffer.from(image.split(',')[1], 'base64'));
} finally {
  await browser.close();
  await server.close();
}
