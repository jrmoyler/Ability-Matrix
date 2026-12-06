// Build packs/sandbox and run tools/extract-mechanics.mjs first.
// node tools/live-combat.mjs FAMILY [slug ... | pairs] [--invocations]
// --invocations captures the charge and the resolved family action from both controls.
// PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE can point to local installations.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(await readFile(resolve(root, 'presets/mechanics/catalog.json'))).abilities;
const invocation = process.argv.includes('--invocations');
const [family, ...filters] = process.argv.slice(2).filter(arg => arg !== '--invocations');
const moves = catalog.filter(m => m.family === family && (!filters.length || filters.includes(m.id))).map(m=>m.uid);
const duel = filters.find(key => ['duel', 'duel-counter'].includes(key));
const retention = filters.find(key => ['retention-base','retention-fixed'].includes(key));
const resetCycles = filters.includes('reset-cycles');
if (!moves.length && !filters.includes('pairs') && !retention && !duel && !resetCycles) throw Error('Expected family, optional move slugs or pairs');
const out = resolve(root, process.env.MECHANICS_EVIDENCE_DIR || 'docs/live-combat/evidence', family);
await mkdir(out,{recursive:true});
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
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-watchdog', invocation ? '--js-flags=--expose-gc' : '--renderer-process-limit=2', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({
    viewport: invocation ? { width: 1120, height: 720 } : { width: 1440, height: 900 },
    deviceScaleFactor: invocation ? 0.65 : 0.75,
    serviceWorkers: 'block'
  });
  const errors = [];
  page.on('crash', () => {
    console.error('Chromium renderer crashed');
    void browser.close();
  });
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
  await page.addInitScript(invocation => {
    if (!location.pathname.endsWith('/packs/sandbox/index.html')) return;
    const url = new URL(location.href);
    url.searchParams.set('warm', '0');
    if (invocation) url.searchParams.set('shotBackend', 'webgl2');
    history.replaceState(null, '', url);
  }, invocation);
  const location = duel ? '/?duel=1&cpu=codex/solarlash&difficulty=apprentice&encounter=aegis-backdraft' : '/#mechanics_worldshape_continental-uprising';
  await page.goto('http://127.0.0.1:' + server.address().port + location, {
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
  if (duel) {
    const encounter = duel === 'duel-counter' ? await import('./live/duel-counter.mjs') : await import('./live/duel.mjs');
    await encounter.run(page, frame, out);
  } else {
  await frame.evaluate(async invocation => {
    const { installArena } = await import('/tools/review-fixtures/arena.mjs');
    window.review = installArena(app, true, invocation);
  }, invocation);
  await page.evaluate(() => {
    window.replies = [];
    window.addEventListener('message', (e) => {
      if (e.source === document.getElementById('stage').contentWindow) replies.push(e.data);
    });
  });
  await page.locator('#selectOnly').check();
  if (invocation) await page.locator('#viewTable').click();
  let inputs=[];
  const ledger = () => frame.evaluate(()=>{
    const s=app.combat.mechanics.systems, m=s.m;
    const actor=s.actors.get('caster') ?? {energy:s.b.energy,cooldowns:{},recoveryUntil:0};
    return {
      tick:m.tick, energy:actor.energy, cooldowns:{...actor.cooldowns},
      recoveryUntil:actor.recoveryUntil,
      bodies:[...m.entities.values()].filter(e=>e.alive).map(e=>({id:e.id,health:e.health,shield:e.shields,at:e.position})),
      anchors:[...m.anchors.keys()], regions:[...m.regions.keys()],
      terrain:[...s.worldshape.regions.keys()], forms:[...s.stance.active.keys()],
      counterWindows:[...s.counter.windows.keys()], pending:s.pending.length
    };
  });
  const d = {
    page, frame, out,
    keyDown: key => { inputs.push({keyDown:key}); return page.keyboard.down(key); },
    keyUp: key => { inputs.push({keyUp:key}); return page.keyboard.up(key); },
    select: uid => { inputs.push({select:uid}); return page.locator('#list [data-uid="'+uid+'"]').click(); },
    clickCast: () => { inputs.push('Cast'); return page.locator('#castBtn').click(); },
    clickArm: async () => {
      inputs.push('Arm');
      const {uid,count} = await page.evaluate(()=>({uid:current.uid,count:replies.length}));
      if (!await page.locator('#armBtn').isVisible()) await page.locator('#dockMore').click();
      await page.locator('#armBtn').click();
      if (await page.locator('#dockClose').isVisible()) await page.locator('#dockClose').click();
      if(uid.startsWith('mechanics/')) {
        await page.waitForFunction(({uid,count})=>replies.slice(count).some(r=>r.matrix==='mechanicSelected' && r.uid===uid),{uid,count},{timeout:8000,polling:20});
      }
    },
    aim: async (x,z) => {
      inputs.push({arena:[x,z]});
      const position=await frame.evaluate(([x,z])=>review.aim(x,z),[x,z]);
      await frame.locator('#viewport').click({position,force:true});
    },
    advance: count => frame.evaluate(n=>review.advance(n),count),
    reset: (uid,mode) => frame.evaluate(args=>review.reset(...args),[uid,mode]),
    phases: () => frame.evaluate(()=>review.phases())
  };
  if (resetCycles) await (await import('./live/reset-cycles.mjs')).run(d);
  if (retention) await (await import('./live/retention.mjs')).run(d,retention);
  if (filters.includes('pairs')) await (await import('./live/'+family+'-pairs.mjs')).pairs(d);
  const familyModule=invocation ? await import('./review-fixtures/invocation.mjs') : await import('./live/'+family+'.mjs');
  const failures=[];
  let watchdog;
  function deadline(uid,mode) {
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>{
      console.error('Renderer failed to finish',uid,mode,'within 120 seconds');
      process.exitCode=1;
      void browser.close();
    },120000);
    watchdog.unref();
  }
  for (const uid of moves) {
    const slug=uid.split('/').at(-1);
    console.log('checking',uid);
    const frames = {}, routes={};
    for (const mode of ['cast','arm']) {
      try {
        deadline(uid,mode);
        inputs=[];
        if (invocation) await frame.evaluate(() => window.gc?.());
        await d.reset(uid,mode);
        const before=await ledger();
        await d.select(uid);
        if (familyModule.prepare) await familyModule.prepare(d,uid,mode);
        await page.evaluate(()=>{replies.length=0;});
        if(mode==='cast') await d.clickCast();
        else {
          await d.clickArm();
          await d.advance(3);
          if(familyModule.manual) await familyModule.manual(d,uid);
          else if(family==='weave') {
            for(const [x,z] of [[-1.5,-2.8],[1.4,-3],[0,-5.2]]) {
              await d.aim(x,z); await d.advance(32);
            }
          } else await d.aim(1,-3);
        }
        if (familyModule.exercise) await familyModule.exercise(d,uid,mode);
        let ok=false;
        for(let i=0;i<100;i++) {
          const status=await d.advance(6);
          if(status.release && mode==='arm') {
            await frame.evaluate(()=>review.consumeRelease()); await d.clickArm();
          }
          if(status.done && (mode==='arm' || await page.evaluate(id=>replies.some(r=>r.matrix==='cast'&&r.fired&&r.uid===id),uid))) {ok=true;break;}
        }
        if(!ok) throw Error(JSON.stringify(await frame.evaluate(()=>review.diagnostic())));
        frames[mode]=await d.phases();
        routes[mode]={inputs,before,after:await ledger()};
        console.log('verified',uid,mode);
      } catch(error) {
        failures.push({uid,mode,error:error.message});
        console.error('FAILED',uid,mode,error.message);
      } finally { clearTimeout(watchdog); }
    }
    if(!frames.cast || !frames.arm) continue;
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
    const build = await frame.evaluate(() => document.querySelector('script[type=module][src]')?.getAttribute('src'));
    await writeFile(resolve(out, slug + '.json'), JSON.stringify({ uid, build, fixture: invocation ? 'invocation' : 'live-combat', routes, ...frames }, null, 2) + '\n');
    console.log('verified', uid);
  }
  if (failures.length) throw Error(JSON.stringify(failures));
  }
  if (errors.length) throw Error(errors.join('\n'));
} finally {
  await browser?.close();
  server.close();
}
