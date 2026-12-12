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
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => !!window.app, null, { timeout: 90000 });
  await page.waitForFunction(() => app.elapsed > 0, null, { timeout: 120000 });
  const captures = await page.evaluate(async () => {
    const { createContact } = await import('/src/foundry/contact.js');
    app.stop();
    const target = app.dummies.group.children[0];
    target.position.set(0, 0, -3);
    const position = target.position.toArray(),
      caster = app.character.position.toArray();
    const ids = [
      'copper-tap',
      'switchyard-rain',
      'lenticular-fault',
      'proof-mark',
      'sunken-clock',
      'vector-slip',
      'spindle-rush',
    ];
    const draws = ids.map((id) => createContact(app.scene, 'foundry/' + id));
    function sample(indices) {
      draws.forEach((draw, i) =>
        draw({
          position,
          caster,
          camera: app.camera.position,
          age: indices.includes(i) ? 5 : -1,
          still: false,
          opacity: 1,
        }),
      );
      app.post.render();
      return app.renderer.gl.domElement.toDataURL('image/webp', 0.9);
    }
    return Object.fromEntries([
      ['control', sample([])],
      ...ids.map((id, i) => [id, sample([i])]),
      ['overlap-a', sample([0, 2, 4])],
      ['overlap-b', sample([1, 3, 5, 6])],
    ]);
  });
  const { mkdir, writeFile } = await import('node:fs/promises');
  const dir = 'docs/phase-ii/project-ascendant/seven/revision-stage';
  await mkdir(dir, { recursive: true });
  for (const [id, data] of Object.entries(captures))
    await writeFile(dir + '/' + id + '.webp', Buffer.from(data.split(',')[1], 'base64'));
} finally {
  await browser.close();
  await server.close();
}
