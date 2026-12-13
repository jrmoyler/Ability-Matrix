// From repository root after installing root and sandbox dependencies.
// node tools/capture-standard-catalog.mjs output [pack-or-uid ...] [--frames=8,24,48] [--resume] [--dist]
// --simulate exercises selection and casts without drawing frames. Writes separate simulation records.
// --dist serves a built sandbox. CAPTURE_DIST_DIR overrides packs/sandbox/dist.
// --resume reuses successful matching samples. Omit it after changing a move.
// Optional PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE select locally installed tools.
// Each process owns its Vite server; separate workers may write distinct UIDs.
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
import {createServer, preview} from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const args = process.argv.slice(2);
// Smaller software-rendered runs still draw the complete arena and stacked layers.
const compact = args.includes('--compact');
const [out, ...filter] = args.filter((arg) => !arg.startsWith('--'));
if (!out) throw Error('Supply an output directory');
const frameOption = args.find((arg) => arg.startsWith('--frames='));
const requestedFrames = frameOption?.slice(9).split(',').map(Number);
if (requestedFrames?.some((f, i) => !Number.isInteger(f) || f < 1 || f <= (requestedFrames[i - 1] ?? 0)))
  throw Error('Expected ascending positive frame numbers');
const simulate = args.includes('--simulate');
if (simulate && (args.includes('--resume') || args.includes('--field-contact')))
  throw Error('Simulation requires a fresh run without field-contact captures');
const fieldContact = args.includes('--field-contact');
const contactFields = ['matrix-expansion/antiphase', 'matrix-expansion/lagrange-trap'];
if (fieldContact && (!filter.length || filter.some((uid) => !contactFields.includes(uid))))
  throw Error('--field-contact supports Antiphase and Lagrange Trap only');
const catalog = ['presets/catalog.json', 'presets/expansion/catalog.json', 'presets/atelier/catalog.json']
  .filter(existsSync)
  .flatMap((file) => JSON.parse(readFileSync(file)).abilities)
  .filter((row) => row.status === 'live' && ['ability', 'buff', 'summon'].includes(row.kind));
const moves = catalog.filter(
  (row) => !filter.length || filter.includes(row.uid) || filter.includes(row.pack)
);
if (!moves.length) throw Error('No matching live castable');
if (filter.length) {
  const position = (row) => filter.findIndex((key) => key === row.uid || key === row.pack);
  moves.sort((a, b) => position(a) - position(b));
}
mkdirSync(out, {recursive: true});
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const cacheDir = mkdtempSync(join(tmpdir(), 'matrix-catalog-vite-'));
// Preview mode serves a freshly built sandbox without a per-worker transform cache.
const dist = args.includes('--dist');
const server = dist
  ? await preview({
      root: resolve('packs/sandbox'),
      logLevel: 'error',
      build: {outDir: process.env.CAPTURE_DIST_DIR || 'dist'},
      preview: {host: '127.0.0.1', port: 0}
    })
  : await createServer({
      root: resolve('packs/sandbox'),
      cacheDir,
      logLevel: 'error',
      plugins: [
        {
          name: 'catalog-capture-shadow-budget',
          transform(code, id) {
            // Match the sampled 512 px shadows from the first scene render onward.
            if (id.endsWith('/world/Environment.js'))
              return code.replace('mapSize.set(4096, 4096)', 'mapSize.set(512, 512)');
          }
        }
      ],
      server: {host: '127.0.0.1', port: 0, hmr: false, watch: {ignored: ['**/*']}}
    });
let browser,
  page,
  rendererCrash,
  errors = [],
  count = 0,
  failures = 0,
  pack;
async function openPage() {
  await page?.close().catch(() => {});
  // A single-process browser can remain "connected" briefly after losing its last page.
  if (compact && browser) {
    await browser.close().catch(() => {});
    browser = null;
  }
  if (!browser?.isConnected())
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
      args: [
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu-watchdog',
        '--js-flags=--expose-gc',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader'
      ]
    });
  page = await browser.newPage({viewport: compact ? {width: 352, height: 220} : {width: 480, height: 300}});
  if (dist) await applyCaptureShadowBudget(page);
  errors = [];
  await page.exposeFunction('captureLayeredViewport', async () => {
    const pixels = await page.screenshot({type: 'png', timeout: 60000});
    return pixels.toString('base64');
  });
  if (process.env.CAPTURE_TRACE)
    page.on('console', (m) => {
      if (m.type() === 'error' || m.text().startsWith('capture:')) console.log(m.text());
    });
  rendererCrash = new Promise((_, reject) => {
    page.once('crash', () => reject(Error('Browser renderer crashed')));
  });
  // A crash between the boot check and the cast must still be recorded on retry.
  rendererCrash.catch(() => {});
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('encountered an unknown order')) {
      // Some malformed rotations are emitted once per debris particle per frame.
      if (!errors.includes(m.text())) errors.push(m.text());
    }
  });
  if (process.env.CAPTURE_TRACE) console.log('Loading game');
  await page.goto(server.resolvedUrls.local[0] + '?hud=0&warm=0&shotBackend=webgl2', {
    waitUntil: 'domcontentloaded'
  });
  await Promise.race([
    rendererCrash,
    page.waitForFunction(() => window.matrix?.combat && window.app?.duel, null, {timeout: 120000})
  ]);
  // The capture should contain the game's actual canvases and no editor chrome.
  await page.addStyleTag({content: 'body > :not(canvas) { visibility: hidden !important }'});
  await page.evaluate(async () => {
    app.stop();
    // FBX parsing creates short-lived arrays. Reclaim them before the GPU
    // layer compiles its first pipelines on memory-constrained review hosts.
    window.gc?.();
    const {settings} = app._vendorHost;
    settings.camera.distance = 8;
    settings.camera.zoomDamping = 1e-9;
    Object.assign(settings.dummies, {count: 3, formation: 'line', minRadius: 4, radius: 6});
    app.time.tick = () => 1 / 30;
    app.environment.sun.shadow.mapSize.set(512, 512);
    app.environment.sun.shadow.map?.dispose();
    app.environment.sun.shadow.map = null;
    const post = app.post.render.bind(app.post),
      shadow = app.contactShadows.render.bind(app.contactShadows);
    const layers = app.renderLayers.bind(app);
    // Keep all simulation, animation and gameplay on the normal frame path.
    app.post.render = app.contactShadows.render = app.renderLayers = () => {};
    window.stepCatalog = (n) => {
      for (let i = 0; i < n; i++) app.frame();
    };
    window.drawCatalog = (surface, offset, layered) => {
      app.renderer.gl.shadowMap.needsUpdate = true;
      shadow(app.scene);
      post();
      layers();
      // Layered shots are read from the browser compositor below.
      if (!layered) surface.getContext('2d').drawImage(app.canvas, offset, 0, 480, 300);
    };
    stepCatalog(3);
  });
  if (errors.length) throw Error(errors.join('\n'));
  count = 0;
  if (process.env.CAPTURE_TRACE) console.log('Game ready');
}
async function capture(move, frames) {
  return await page.evaluate(
    async ({move, frames, fieldContact, simulate, compact}) => {
      const {settings} = app._vendorHost;
      matrix.clear();
      if (!simulate) window.gc?.();
      app.input.keys.delete('Space');
      app.paused = false;
      app.cooldowns.clear();
      app.character.position.set(0, 0, 0);
      app.rig.focusWeight = 0;
      app.rig.controls.target.set(0, settings.camera.targetHeight, 0);
      app.camera.position.set(-6.5, 6, 9.5);
      app.rig.controls.update();
      stepCatalog(simulate ? 6 : compact ? 45 : 180);
      matrix.clear();
      app.dummies.reset();
      stepCatalog(2);
      const heading = app.character.position.clone().set(0.36, 0, -1).normalize();
      // The paired dippers discharge on the two banks around the marker.
      if (fieldContact) {
        app.combat.mechanics.drill = false;
        app.combat.mechanics.nextThreat = Infinity;
      }
      const banks = move.uid === 'matrix-atelier/scooptide';
      const positions = banks ? [[0, 5.4], [-3, 5.4], [3, 5.4]] : [[0, 3], [-0.55, 4.8], [0.72, 5.7]];
      // The first live dummy operates the incoming drill. Put it beyond
      // the field; ordinary near-target casts begin with a body inside it.
      if (fieldContact) positions[0] = [0, 10];
      const side = banks ? heading.clone().set(-heading.z, 0, heading.x) : heading.clone().set(1, 0, 0);
      for (const [i, slot] of app.dummies.ownSlots.entries()) {
        const [right, forward] = positions[i];
        const at = heading.clone().multiplyScalar(forward);
        const facing = Math.atan2(-at.x, -at.z);
        at.addScaledVector(side, right);
        slot.dummy.place(at.x, at.z, banks ? Math.atan2(-at.x, -at.z) : facing);
      }
      stepCatalog(2);
      if (move.kind === 'buff') {
        if (!(await matrix.runAction(move.pack, move.action || move.id))) throw Error('Buff was rejected');
      } else {
        await app.select(move.uid, {prepare: false});
        if (!(await app.arm(move.uid))) throw Error('Arm rejected');
        if (move.kind !== 'summon') {
          const config = (app.slot.runtime?.settings || settings)[app.slot.id] || {};
          const range = Math.max(config.minRange ?? 0.5, Math.min(config.range ?? 6, 5.4));
          const aim = app.activeAim;
          for (let i = 0; i < 3; i++) {
            const point = app.character.position
              .clone()
              .addScaledVector(heading, range)
              .setY(0)
              .project(app.camera);
            aim.point(point);
            stepCatalog(1);
          }
          if (!aim.confirm()) throw Error('Ground confirmation rejected');
        } else {
          if (!app.slot.runtime?.summonOut?.()) throw Error('Summon failed to deploy');
          // The ordinary on-station controls fire the summoned weapon.
          app.input.keys.add('Space');
        }
      }
      const sheet = document.createElement('canvas');
      sheet.width = 480 * frames.length;
      sheet.height = 325;
      const states = [];
      let tick = 0;
      for (const [i, f] of frames.entries()) {
        if (fieldContact && tick < 15 && f >= 15) {
          stepCatalog(15 - tick);
          tick = 15;
          app.combat.mechanics.nextThreat = app.combat.manager.tick;
          document.querySelector('[data-drill="toggle"]').click();
        }
        stepCatalog(f - tick);
        tick = f;
        if (!simulate) {
          // Three's WebGPU node frame advances on animation frames, including on
          // its WebGL fallback. Let its postprocessing passes see a fresh frame.
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const layered = move.pack.startsWith('vfx-shots');
          drawCatalog(sheet, i * 480, layered);
          if (move.pack === 'matrix-atelier') {
            const context = sheet.getContext('2d');
            const hasScene = () => {
              const pixels = context.getImageData(i * 480, 0, 480, 300).data;
              for (let pixel = 0; pixel < pixels.length; pixel += 4 * 97) {
                if (Math.max(pixels[pixel], pixels[pixel + 1], pixels[pixel + 2]) > 24) return true;
              }
              return false;
            };
            for (let retry = 0; retry < 2 && !hasScene(); retry++) {
              await new Promise((resolve) => requestAnimationFrame(resolve));
              drawCatalog(sheet, i * 480, false);
            }
            if (!hasScene()) throw Error('Empty gameplay panel at frame ' + f);
          }
          if (layered) {
            console.debug('capture: reading ' + move.uid + ' f' + f);
            // The browser compositor presents the stacked canvases, including
            // additive light over clear pixels that a 2D canvas can discard.
            const image = new Image();
            image.src = 'data:image/png;base64,' + (await window.captureLayeredViewport());
            await image.decode();
            sheet.getContext('2d').drawImage(image, i * 480, 0, 480, 300);
          }
        }
        const active = app.slot?.runtime?.active ?? app.abilities.active;
        const phase = active?.[0]?.phase;
        const state = {frame: f, phase: typeof phase === 'string' ? phase : null, active: active?.length ?? 0};
        if (move.pack === 'matrix-atelier') {
          const ability = active?.find((item) => item.element === app.slot.id);
          if (ability) {
            state.elapsed = Number(ability.age.toFixed(3));
            state.duration = Number(ability.duration.toFixed(3));
            state.struckBodies = new Set([...ability.struck.values()].flatMap((bodies) => [...bodies])).size;
          }
        }
        if (fieldContact) {
          const field = app.abilities.active.find((cast) => cast.uid === move.uid);
          state.intercepted = field?.interceptions || field?.captures.length || 0;
          state.cancelling = field?.response.material.uniforms.contact.value ?? 0;
          state.dartInstances = field?.returnedShots?.count ?? 0;
          state.returned = field?.captures.filter((shot) => shot.spent).length ?? 0;
        }
        states.push(state);
        if (simulate) continue;
        const ctx = sheet.getContext('2d');
        ctx.fillStyle = '#142331';
        ctx.fillRect(i * 480, 300, 480, 25);
        ctx.fillStyle = '#f1f5fa';
        ctx.font = '14px sans-serif';
        ctx.fillText(
          move.label + '  ·  f' + f + (typeof phase === 'string' ? '  ·  ' + phase : ''),
          i * 480 + 8,
          318
        );
      }
      if (move.pack === 'matrix-atelier') {
        if (!states.some((state) => state.elapsed > 0)) throw Error('Cast never became active');
        stepCatalog(Math.ceil((states.find((state) => state.duration).duration + 0.5) * 30));
        if (app.abilities.active.some((ability) => ability.element === app.slot.id))
          throw Error('Cast failed to finish within its configured lifetime');
      }
      if (fieldContact) {
        const seen = (key) => states.some((state) => state[key] > 0);
        if (!(move.id === 'antiphase' ? seen('cancelling') : seen('dartInstances') && seen('returned')))
          throw Error('No visible interception and payoff in the requested frames: ' + JSON.stringify(states));
        app.combat.mechanics.drill = false;
      }
      if (simulate) return {states};
      return {jpeg: sheet.toDataURL('image/jpeg', 0.87).split(',')[1], states};
    },
    {move, frames, fieldContact, simulate, compact}
  );
}
try {
  if (!dist) await server.listen();
  for (const move of moves) {
    const longPerformance =
      ['collective', 'casting', 'handcast', 'linear-extended'].includes(move.pack) ||
      ['linear-ext/portal', 'linear-ext/aether'].includes(move.uid);
    const atelierDuration = move.pack === 'matrix-atelier' ? move.duration ??
      JSON.parse(readFileSync('presets/atelier/' + move.id + '.json')).settings?.lifetime : null;
    const choreography = Number.isFinite(atelierDuration)
      ? [0.1, 0.33, 0.55, 0.79, 0.94].map((fraction) => Math.max(1, Math.round(atelierDuration * fraction * 30)))
      : null;
    const frames =
      requestedFrames ?? (fieldContact ? [8, 20, 28, 36, 54] : null) ?? choreography ??
      (move.pack.startsWith('vfx-shots')
        ? [18, 60, 98, 142]
        : longPerformance
          ? [8, 24, 60, 108]
          : [8, 24, 48]);
    const base = join(out, move.uid.replace('/', '__')),
      record = base + (simulate ? '.simulation.json' : '.json');
    if (args.includes('--resume') && existsSync(base + '.jpg') && existsSync(record)) {
      const previous = JSON.parse(readFileSync(record));
      if (
        previous.ok && Boolean(previous.compact) === compact && Boolean(previous.fieldContact) === fieldContact &&
        previous.frames.map((item) => item.frame).join(',') === frames.join(',') &&
        (!move.pack.startsWith('vfx-shots') || previous.pipelineVersion === 3)
      )
        continue;
    }
    if (process.env.CAPTURE_TRACE) console.log('Starting ' + move.uid);
    let issue, states;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        if (!page || (simulate ? count >= 155 : count >= (move.pack === 'matrix-atelier' ? 24 : compact ? 16 : 7) || pack !== move.pack)) await openPage();
        pack = move.pack;
        count++;
        errors.length = 0;
        let timeout;
        let result;
        try {
          result = await Promise.race([
            rendererCrash,
            capture(move, frames),
            new Promise((_, reject) => {
              timeout = setTimeout(() => reject(Error('Cast capture exceeded 120 seconds')), 120000);
            })
          ]);
        } finally {
          clearTimeout(timeout);
        }
        if (errors.length) throw Error(errors.join('\n'));
        if (!simulate) {
          writeFileSync(base + '.part', Buffer.from(result.jpeg, 'base64'));
          renameSync(base + '.part', base + '.jpg');
        }
        states = result.states;
        issue = null;
        break;
      } catch (error) {
        issue = String(error?.message ?? error);
        console.error('Attempt ' + (attempt + 1) + ' failed for ' + move.uid + ': ' + issue);
        await page?.close().catch(() => {});
        page = null;
      }
    }
    writeFileSync(
      record + '.part',
      JSON.stringify(
        {...(simulate ? {mode: 'simulation'} : {pipelineVersion: 3, compact}), uid: move.uid, ok: !issue, ...(fieldContact ? {fieldContact: true} : {}), frames: states ?? [], ...(issue ? {issue} : {})},
        null,
        2
      ) + '\n'
    );
    renameSync(record + '.part', record);
    if (issue) {
      failures++;
      console.error('FAIL ' + move.uid + ' ' + issue);
    } else console.log('OK ' + move.uid);
  }
} finally {
  await browser?.close();
  await (dist ? new Promise((resolve) => server.httpServer.close(resolve)) : server.close());
  rmSync(cacheDir, {recursive: true, force: true});
}
if (failures) process.exitCode = 1;
