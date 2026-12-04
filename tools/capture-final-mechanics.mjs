// Build packs/sandbox and run tools/extract-mechanics.mjs first.
// node tools/capture-final-mechanics.mjs [family | slug ...]
// PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE can point to local installations.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const roster = JSON.parse(await readFile(resolve(root, 'tools/review-fixtures/roster.json')));
const filters = process.argv.slice(2);
const moves = roster.filter((uid) => !filters.length || filters.some((f) => uid.split('/').includes(f)));
if (!moves.length) throw Error('No matching mechanics');
// Set MECHANICS_EVIDENCE_DIR to repeat verification without replacing the reviewed images.
const out = resolve(root, process.env.MECHANICS_EVIDENCE_DIR || 'docs/castables/handoff/final-48');
await mkdir(out, { recursive: true });
const mime = {
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const sandbox = path.startsWith('/packs/sandbox/') && !path.startsWith('/packs/sandbox/src/');
  const base = sandbox ? resolve(root, 'packs/sandbox', process.env.CAPTURE_DIST_DIR || 'dist') : root;
  const file = resolve(
    base,
    sandbox ? path.slice('/packs/sandbox/'.length) : '.' + (path === '/' ? '/index.html' : path)
  );
  if (!file.startsWith(base + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const info = await stat(file);
    if (!info.isFile()) throw Error();
    res.writeHead(200, {
      'Content-Type': mime[extname(file)] ?? 'application/octet-stream',
      'Content-Length': info.size
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.stack);
  });
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    if (/\[boot\]|Shader Error|VALIDATE_STATUS|context lost/i.test(msg.text())) {
      errors.push(msg.text());
      console.error(msg.text());
    }
  });
  await applyCaptureShadowBudget(page);
  await page.addInitScript(() => {
    if (!location.pathname.endsWith('/packs/sandbox/index.html')) return;
    const url = new URL(location.href);
    url.searchParams.set('warm', '0');
    history.replaceState(null, '', url);
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/#mechanics_worldshape_continental-uprising', {
    waitUntil: 'domcontentloaded'
  });
  const frame = await page
    .locator('#stage')
    .elementHandle()
    .then((el) => el.contentFrame());
  await frame.waitForURL('**/packs/sandbox/index.html?*', { waitUntil: 'domcontentloaded', timeout: 90000 });
  try {
    await frame.waitForFunction(() => window.app?.duel && window.matrix?.castMechanic, null, {
      polling: 250,
      timeout: 160000
    });
  } catch (error) {
    console.error('Sandbox startup', frame.url(), await frame.locator('body').innerText({ timeout: 5000 }));
    throw error;
  }
  await frame.evaluate(async () => {
    const { installArena } = await import('/tools/review-fixtures/arena.mjs');
    window.review = installArena(app);
  });
  await page.evaluate(() => {
    window.replies = [];
    window.addEventListener('message', (e) => {
      if (e.source === document.getElementById('stage').contentWindow) replies.push(e.data);
    });
  });
  for (const uid of moves) {
    const [, family, slug] = uid.split('/');
    await page.evaluate((uid) => select(catalog.abilities.find((row) => row.uid === uid)), uid);
    await frame.waitForFunction((uid) => app.combat.mechanics.selectedUid === uid, uid, {
      timeout: 5000,
      polling: 25
    });
    const frames = {};
    console.log('checking', uid);
    for (const mode of ['cast', 'arm']) {
      await frame.evaluate(([uid, mode]) => review.reset(uid, mode), [uid, mode]);
      await page.evaluate(() => {
        replies.length = 0;
      });
      await page.locator(mode === 'cast' ? '#castBtn' : '#armBtn').click();
      const ack = mode === 'arm' ? 'mechanicSelected' : 'cast';
      if (mode === 'arm') {
        await page.waitForFunction(
          (uid) => replies.some((r) => r.matrix === 'mechanicSelected' && r.uid === uid),
          uid,
          { polling: 15 }
        );
        await frame.evaluate(() => review.advance(3));
        const points =
          family === 'weave'
            ? [
                [-1.5, -2.8],
                [1.4, -3],
                [0, -5.2]
              ]
            : [[1, -3]];
        for (const [i, point] of points.entries()) {
          const pos = await frame.evaluate(([x, z]) => review.aim(x, z), point);
          await frame.locator('#viewport').click({ position: pos, force: true });
          if (i < points.length - 1) await frame.evaluate(() => review.advance(32));
        }
      }
      let ok = false;
      for (let i = 0; i < 55; i++) {
        const status = await frame.evaluate(() => review.advance(6));
        if (status.release && mode === 'arm') {
          await frame.evaluate(() => review.consumeRelease());
          await page.locator('#armBtn').click();
        }
        if (
          status.done &&
          (await page.evaluate(
            ([type, uid]) =>
              replies.some((r) => r.matrix === type && r.uid === uid && (type !== 'cast' || r.fired)),
            [ack, uid]
          ))
        ) {
          ok = true;
          break;
        }
      }
      if (!ok)
        throw Error(
          uid +
            ' ' +
            mode +
            ' ' +
            JSON.stringify(await frame.evaluate(() => review.diagnostic())) +
            ' messages ' +
            JSON.stringify(await page.evaluate(() => replies.slice(-4)))
        );
      frames[mode] = await frame.evaluate(() => review.phases());
    }
    const sheet = await page.evaluate(
      async ({ frames, slug }) => {
        const canvas = document.createElement('canvas'),
          g = canvas.getContext('2d');
        const cells = [
          ['cast', 'trigger'],
          ['cast', 'payoff'],
          ['arm', 'trigger'],
          ['arm', 'payoff']
        ];
        const images = await Promise.all(
          cells.map(async ([mode, key]) => {
            const img = new Image();
            img.src = frames[mode][key].image;
            await img.decode();
            return img;
          })
        );
        const width = 680,
          height = Math.round((width * images[0].height) / images[0].width),
          bar = 32;
        canvas.width = width * 2;
        canvas.height = 2 * (height + bar);
        for (let i = 0; i < cells.length; i++) {
          const [mode, key] = cells[i],
            x = (i % 2) * width,
            y = Math.floor(i / 2) * (height + bar);
          g.fillStyle = '#101b28';
          g.fillRect(x, y, width, bar);
          g.fillStyle = '#f4f7fa';
          g.font = '16px sans-serif';
          g.fillText(
            slug.replaceAll('-', ' ') + '   /   ' + (mode === 'cast' ? 'Cast' : 'Manual Arm') + '   /   ' + key,
            x + 10,
            y + 22
          );
          g.drawImage(images[i], x, y + bar, width, height);
        }
        return canvas.toDataURL('image/jpeg', 0.91).split(',')[1];
      },
      { frames, slug }
    );
    await writeFile(resolve(out, slug + '.jpg'), Buffer.from(sheet, 'base64'));
    for (const pair of Object.values(frames)) for (const f of Object.values(pair)) delete f.image;
    await writeFile(resolve(out, slug + '.json'), JSON.stringify({ uid, ...frames }, null, 2) + '\n');
    console.log('verified', uid);
  }
  if (errors.length) throw Error(errors.join('\n'));
} finally {
  await browser?.close();
  server.close();
}
