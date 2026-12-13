// Run after building packs/sandbox. Optional positional arguments filter mutation IDs.
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { preview } from 'vite';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { PROBES, probeCarrier } from '../packs/sandbox/src/metamorphosis/probes.js';
import { MUTATION_GRAPH } from '../packs/sandbox/src/metamorphosis/graph.js';

const registry = createGenomeRegistry(CASTABLES);
const dir = resolve(process.env.MUTATION_OUT || 'docs/review58/mutations');
const report = resolve(dir, 'records.json');
const selected = process.argv.slice(2);
const ids = Object.keys(PROBES).filter((id) => !selected.length || selected.includes(id));
if (!ids.length) throw Error('No mutations matched');
const results = selected.length && existsSync(report) ? JSON.parse(readFileSync(report, 'utf8')) : {};
mkdirSync(dir, { recursive: true });

// Uses the arena's running systems, seeded with shipped genomes directly to
// isolate triggers from animation timing. No DOM events or fake mutations.
function run({ id, probe }) {
  const { combat, worldState, catalyst, metamorphosis: live } = app;
  const m = combat.manager,
    w = worldState.engine;
  live.disable();
  m.cancelEvents(() => true);
  m.clearTerrainEffects();
  catalyst.reset();
  w.reset();
  const positions = [
    [0, 0, 8],
    [3, 0, 6],
    [-3, 0, 6],
  ];
  for (const e of m.entities.values()) {
    if (e.kind !== 'prop') m.setAlive(e.id, false);
  }
  const targets = app.dummies.slots.filter((s) => !s.external && s.dummy.alive);
  for (const [i, slot] of targets.entries()) {
    const dummy = slot.dummy;
    dummy.root.visible = i < 3;
    if (i >= 3) continue;
    dummy.position.fromArray(positions[i]);
    m.upsertEntity({ id: combat._dummyId(dummy), teamId: 'opponents', position: positions[i], alive: true });
  }
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0], alive: true });
  m.upsertEntity({ id: 'ally', teamId: 'player', position: [0, 0, -3], alive: true });
  m.upsertEntity({ id: 'rival', teamId: 'opponents', position: [0, 0, 14], alive: true });
  for (const { element, position, radius = 2.5, intensity = 1.5 } of probe.world ?? []) {
    w.enqueue({ element, position, radius, intensity });
    w.advance();
    w.advance();
  }
  live.enable([id]);
  const engine = live.engine;
  function cast(p, ownerId, position) {
    const actor = m.entities.get(ownerId);
    const key = engine.spawn({
      range: id === 'frost/rime-dendrite' ? 7 : null,
      uid: p.uid,
      castId: id.replace('/', '-') + '-' + ownerId,
      ownerId,
      teamId: actor.teamId,
      position: p.position ?? position,
      direction: p.direction ?? [0, 1],
    });
    if (!key) throw Error('Rejected ' + p.uid);
    return key;
  }
  const carrier = cast(probe.carrier, 'caster', [0, 0, 0]);
  if (probe.other) cast(probe.other, probe.other.owner, [0.3, 0, 0.4]);
  let hit, focus, confirmedDamage, framing, termination;
  const targetId = combat._dummyId(targets[0].dummy);
  const frames = [];
  for (let t = 1; t <= probe.ticks + 10; t++) {
    // Direct pack-style damage events keep attribution and pass through UCSM
    // before mutation selection. No mutation, damage credit or outcome is forced.
    if (id.startsWith('blood/') && t === 8) {
      m.submit({
        type: 'hit',
        abilityUid: probe.carrier.uid,
        castId: engine.instances.get(carrier).castId,
        ownerId: 'caster',
        teamId: 'player',
        element: 'blood',
        damage: 0.55,
        targetIds: [targetId],
        position: positions[0],
        sourcePosition: [0, 0, 0],
      });
    }
    if (probe.reaction?.tick === t) {
      const { position, pair } = probe.reaction;
      pair.forEach((element, i) =>
        m.submit({
          type: 'terrain-impact',
          tick: m.tick + i,
          ownerId: 'caster',
          teamId: 'player',
          abilityUid: 'scenario/' + element,
          castId: id + '-' + element,
          element,
          position,
          shape: { kind: 'disc', x: position[0], z: position[2], r: 0.8 },
        }),
      );
    }
    m.advance();
    if (id.startsWith('blood/') && t === 8) {
      const damage = m.effects.find(
        (e) => e.kind === 'damage' && e.targetId === targetId && e.abilityUid === probe.carrier.uid,
      );
      if (!damage) throw Error('Unconfirmed damage for ' + id);
      confirmedDamage = damage.amount - (damage.absorbed ?? 0);
    }
    live.update(1 / 30);
    m.drain();
    if (!hit) {
      hit = engine.log.find((e) => e.mutationId === id && ['success', 'partial'].includes(e.status));
      if (!hit) continue;
      const subject = engine.instances.get(hit.instanceId) ?? engine.instances.get(carrier);
      focus = [...subject.position];
      let [x, , z] = focus;
      const ownership = id === 'holy/absolution';
      const orbit = id === 'cosmic/orbital-capture';
      const fast = id === 'motion/terminal-velocity';
      if (ownership || orbit || fast) {
        // Hold one side view across both samples. Fit the full transfer or
        // orbit span, including the carrier's eased return from maximum range.
        const owner = m.entities.get(subject.control.ownerId).position;
        const anchor = owner;
        const { dir, speed } = subject.phenotype.kinetic;
        const dx = x - anchor[0] + (fast ? (dir[0] * speed * 6) / 30 : 0);
        const dz = z - anchor[2] + (fast ? (dir[1] * speed * 6) / 30 : 0);
        const span = Math.hypot(dx, dz);
        if (!span) throw Error('Missing review span for ' + id);
        x = anchor[0] + dx / 2;
        z = anchor[2] + dz / 2;
        const pad = orbit ? 3.4 : ownership ? 4.5 : 2.6;
        const tan = Math.tan((app.camera.fov * Math.PI) / 360) / app.camera.zoom;
        const distance = Math.max(10, (span / 2 + pad) / (tan * app.camera.aspect) + 1.4);
        const horizontal = distance * Math.cos(0.47);
        app.camera.position.set(
          x + (dz / span) * horizontal,
          0.65 + distance * Math.sin(0.47),
          z - (dx / span) * horizontal,
        );
        framing = { center: [x, 0.65, z], camera: app.camera.position.toArray(), owner: [...owner] };
      } else {
        app.camera.position.set(x + 4.5, 5, z - 7.8);
      }
      app.camera.lookAt(x, 0.65, z);
      app.camera.updateMatrixWorld();
      worldState.overlay.sync(x, z, true);
      app.scene.updateMatrixWorld(true);
      app.renderer.gl.shadowMap.needsUpdate = true;
      app.contactShadows.render(app.scene);
    }
    const current = engine.instances.get(hit.instanceId);
    if (!termination && current?.state === 'terminated') {
      termination = {
        tick: engine.tick,
        reason: current.termination,
        targetId: current.phenotype.targeting.targetId,
      };
    }
    const delta = engine.tick - hit.tick;
    if (delta === 1 || delta === 6) {
      app.post.render();
      frames.push({ tick: engine.tick, data: app.renderer.gl.domElement.toDataURL('image/webp', 0.94) });
      if (delta === 6) break;
    }
  }
  return {
    authority: engine.authority,
    confirmedDamage,
    hit,
    focus,
    framing,
    termination,
    frames,
    refusals: engine.stats.refusals,
  };
}

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await preview({
  root: 'packs/sandbox',
  build: { outDir: process.env.CAPTURE_DIST_DIR || 'dist' },
  preview: { port: 5441, host: '127.0.0.1' },
});
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: [
      '--no-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--disable-gpu-sandbox',
      '--js-flags=--expose-gc',
      '--disable-gpu-watchdog',
    ],
  });
  const page = await browser.newPage({ viewport: { width: 384, height: 224 } });
  await applyCaptureShadowBudget(page);
  await page.addInitScript(() => {
    function pauseWhenReady() {
      if (window.app?.territory && app.elapsed > 0) app.stop();
      else requestAnimationFrame(pauseWhenReady);
    }
    requestAnimationFrame(pauseWhenReady);
  });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on('crash', () => {
    console.error('Arena browser crashed');
    void browser.close();
  });
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 400));
      console.error(m.text().slice(0, 400));
    }
  });
  await page.goto(server.resolvedUrls.local[0] + '?hud=0&warm=0&shotBackend=webgl2', {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForFunction(() => window.app?.territory && app.elapsed > 0, null, { timeout: 120000 });
  await page.evaluate(() => {
    app.stop();
    app.paused = false;
    window.gc?.();
  });
  console.log('Arena ready');
  for (const id of ids) {
    const probe = structuredClone(PROBES[id]);
    for (const p of [probe.carrier, probe.other].filter(Boolean)) {
      p.uid = probeCarrier(registry, p);
      if (!p.uid) throw Error('No shipped carrier for ' + id);
    }
    const result = await page.evaluate(run, { id, probe });
    const { frames, ...info } = result;
    if (errors.length) throw Error(errors.join('\n'));
    if (Object.keys(results).length % 6 === 0) await page.evaluate(() => window.gc?.());
    const files = frames.map(({ tick, data }) => {
      if (!data.startsWith('data:image/webp')) throw Error('Missing WebP support');
      const file = id.replace('/', '-') + '-' + tick + '.webp';
      writeFileSync(resolve(dir, file), Buffer.from(data.split(',')[1], 'base64'));
      return file;
    });
    results[id] = {
      carrier: probe.carrier.uid,
      other: probe.other?.uid,
      trigger: MUTATION_GRAPH.lookup(id).when.trigger,
      ...info,

      files,
    };
    console.log(id, info.authority, info.hit?.tick, files.length);
    writeFileSync(report, JSON.stringify(results, null, 2) + '\n');
  }
  if (ids.some((id) => results[id].files.length !== 2)) throw Error('Missing capture or trigger');
} finally {
  await browser?.close();
  await server.close();
}
