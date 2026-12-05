// Compare two complete staged sites. Browser frame intervals retain real
// scheduling, rendering, input, simulation and shader compilation costs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { cpus, totalmem, platform, arch } from 'node:os';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [baseURL, headURL, output] = process.argv.slice(2);
if (!(baseURL && headURL && output)) throw Error('Expected base site URL, head site URL and output JSON path');

const opening = 'mechanics/worldshape/continental-uprising';
const moves = [
  'mechanics/worldshape/the-living-floodplain',
  'mechanics/convergence/storm-catalyst',
  'mechanics/weave/infernal-circuit'
];
const viewport = { width: 900, height: 660 };
const timeout = 6 * 60 * 1000;
const softwareProfile = process.env.BENCH_SOFTWARE === '1';
const devicePixelRatio = softwareProfile ? 0.5 : 1;

function stats(samples) {
  assert.ok(samples.length, 'timed interval has presented frames');
  const times = samples.map((r) => r.ms).sort((a, b) => a - b);
  const quantile = (p) => Number(times[Math.max(0, Math.ceil(times.length * p) - 1)].toFixed(2));
  return {
    frames: times.length,
    spanMs: Number(times.reduce((a, b) => a + b, 0).toFixed(2)),
    medianMs: quantile(0.5),
    p95Ms: quantile(0.95),
    maxMs: quantile(1),
    maxTriangles: Math.max(...samples.map((r) => r.triangles)),
    maxDrawCalls: Math.max(...samples.map((r) => r.calls))
  };
}

// Select the contiguous frame window with the most mean drawn triangles.
// Each window contains actual samples from one encounter and one revision.
function busiest(samples) {
  const width = Math.min(12, samples.length);
  let best = 0,
    index = 0;
  for (let i = 0; i + width <= samples.length; i++) {
    const sum = samples.slice(i, i + width).reduce((n, f) => n + f.triangles, 0);
    if (sum > best) {
      best = sum;
      index = i;
    }
  }
  return {
    startFrame: index,
    endFrame: index + width - 1,
    meanTriangles: Math.round(best / width),
    ...stats(samples.slice(index, index + width))
  };
}

const report = {
  schema: 2,
  encounter: moves,
  viewport,
  devicePixelRatio,
  rendering: softwareProfile
    ? 'Production Three.js pipeline, native animation clock, 512px sun shadow map, background catalog warm-up disabled'
    : 'Production Three.js renderer; native requestAnimationFrame; no timing or render overrides',
  system: {
    os: platform(),
    arch: arch(),
    cpu: cpus()[0]?.model,
    logicalCpus: cpus().length,
    memoryGiB: Number((totalmem() / 2 ** 30).toFixed(2))
  },
  runs: []
};

for (const [revision, url, sha] of [
  ['base', baseURL, process.env.BENCH_BASE_SHA],
  ['candidate', headURL, process.env.BENCH_HEAD_SHA]
]) {
  const start = new URL(url);
  start.hash = opening.replaceAll('/', '_');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu-watchdog',
      '--renderer-process-limit=2',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader'
    ]
  });
  try {
    const page = await browser.newPage({ viewport, deviceScaleFactor: devicePixelRatio, serviceWorkers: 'block' });
    page.setDefaultTimeout(timeout);
    // Listen before boot. Each manual card activation and its response must
    // refer to the same uid. Use epoch-relative monotonic timestamps so shell
    // input and iframe animation timings share one clock.
    await page.addInitScript((software) => {
      if (window !== top) {
        if (software) {
          const url = new URL(location.href);
          url.searchParams.set('warm', '0');
          history.replaceState(null, '', url);
        }
        return;
      }
      window.benchInput = [];
      window.benchReplies = [];
      document.addEventListener(
        'click',
        (e) => {
          const uid = e.target.closest?.('#list [data-uid]')?.dataset.uid;
          if (uid) benchInput.push({ uid, t: performance.timeOrigin + performance.now() });
        },
        true
      );
      window.addEventListener('message', (e) => {
        if (e.source === document.querySelector('#stage')?.contentWindow && e.data?.matrix === 'cast')
          benchReplies.push({
            uid: e.data.uid,
            fired: e.data.fired,
            reason: e.data.reason ?? null,
            t: performance.timeOrigin + performance.now()
          });
      });
    }, softwareProfile);
    console.log('Starting', revision, url);
    await page.goto(start.toString(), { waitUntil: 'domcontentloaded' });
    const frame = await (await page.locator('#stage').elementHandle()).contentFrame();
    await frame.waitForFunction(() => window.app?.combat?.mechanics && window.matrix?.clear, null, { timeout });
    if (softwareProfile) {
      await frame.evaluate(() => {
        const shadow = app.environment.sun.shadow;
        shadow.map?.dispose();
        shadow.map = null;
        shadow.mapSize.set(512, 512);
        shadow.needsUpdate = true;
      });
    }
    await page.waitForFunction((id) => benchReplies.some((r) => r.uid === id), opening, { timeout });
    await page.locator('#clearBtn').click();
    const nextFrames = (n) =>
      frame.evaluate(
        (n) =>
          new Promise((resolve) => {
            function step() {
              if (--n <= 0) resolve();
              else requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
          }),
        n
      );
    await nextFrames(5);

    await frame.evaluate(([terrainUid, stormUid, weaveUid]) => {
      const h = app.combat.mechanics,
        s = h.systems,
        m = s.m,
        r = app.renderer.gl;
      const bench = (window.bench = {
        frames: [],
        proof: { terrain: null, fusion: null, circuit: null },
        recording: true
      });
      bench.state = () => ({
        tick: m.tick,
        anchors: m.anchors.size,
        links: s.weave.links.length,
        terrain: s.worldshape.regions.size,
        imprints: [...m.regions.values()].map((x) => ({ uid: x.sourceUid, expiry: x.expiresTick })),
        responses: s.convergence.responses.size,
        stances: s.stance.active.size,
        guards: s.counter.windows.size,
        visuals: h.presentation.items.size,
        mechanicActors: s.actors.size,
        pending: s.pending.length,
        aliveBodies: [...m.entities.values()].filter((e) => e.alive).map((e) => e.id),
        geometries: r.info.memory.geometries,
        textures: r.info.memory.textures
      });
      let previous;
      function sample(now) {
        if (!bench.recording) return;
        const t = performance.timeOrigin + now;
        if (previous !== undefined)
          bench.frames.push({
            t,
            ms: t - previous,
            tick: m.tick,
            calls: r.info.render.calls,
            triangles: r.info.render.triangles,
            anchors: m.anchors.size,
            links: s.weave.links.length,
            terrain: s.worldshape.regions.size,
            imprints: m.regions.size,
            visuals: h.presentation.items.size
          });
        previous = t;
        if (!bench.proof.terrain) {
          const terrain = [...s.worldshape.regions.values()].find(
            (x) => x.uid === terrainUid && x.ownerId === 'caster'
          );
          if (terrain) bench.proof.terrain = { tick: m.tick, id: terrain.id, colliders: terrain.ridges.length };
        }
        if (!bench.proof.fusion) {
          const hit = m.recentEvents.findLast(
            (e) => e.abilityUid === stormUid && e.type === 'terrain-impact' && e.consumeRegions.length
          );
          const rx = hit && m.log.find((row) => row.sourceEventIds.includes(hit.eventId));
          if (rx && hit.consumeRegions.every((id) => !m.regions.has(id)))
            bench.proof.fusion = {
              tick: m.tick,
              event: hit.eventId,
              consumed: hit.consumeRegions,
              reaction: rx.kind
            };
        }
        if (!bench.proof.circuit) {
          const anchors = [...m.anchors.values()].filter((a) => a.uid === weaveUid);
          const links = s.weave.links.filter((l) => l.uid === weaveUid);
          const burn = m.recentEvents.findLast((e) => e.abilityUid === weaveUid && e.type === 'terrain-impact');
          if (anchors.length === 3 && links.length && burn)
            bench.proof.circuit = {
              tick: m.tick,
              anchors: anchors.map((a) => a.id),
              links: links.length,
              pulse: burn.eventId
            };
        }
        requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }, moves);
    const state = () => frame.evaluate(() => bench.state());
    const before = await state();
    const setup = await frame.evaluate(() => {
      const canvas = app.canvas,
        gl = app.renderer.gl.getContext(),
        ext = gl.getExtension('WEBGL_debug_renderer_info');
      return {
        gpu: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
        webgl: gl.getParameter(gl.VERSION),
        canvas: [canvas.width, canvas.height],
        shadowMap: app.environment.sun.shadow.mapSize.toArray(),
        browserDPR: window.devicePixelRatio,
        rendererDPR: app.renderer.gl.getPixelRatio(),
        entryURL: document.querySelector('script[type="module"][src]')?.src
      };
    });
    const entry = await page.request.get(setup.entryURL);
    assert.ok(entry.ok(), 'production entry bundle retrievable');
    setup.entrySha256 = createHash('sha256')
      .update(await entry.body())
      .digest('hex');
    const segments = [];
    for (const [index, uid] of moves.entries()) {
      console.log(revision, 'casting', uid);
      await page.locator('#list [data-uid="' + uid + '"]').click();
      await page.waitForFunction((id) => benchReplies.some((r) => r.uid === id), uid, { timeout });
      const receipt = await page.evaluate(
        (id) => ({
          input: benchInput.findLast((r) => r.uid === id),
          reply: benchReplies.findLast((r) => r.uid === id)
        }),
        uid
      );
      assert.ok(receipt.input && receipt.reply.fired, JSON.stringify(receipt));
      const proofKey = ['terrain', 'fusion', 'circuit'][index];
      await frame.waitForFunction((key) => !!bench.proof[key], proofKey, { timeout });
      console.log(revision, 'observed', proofKey);
      segments.push({ uid, ...receipt, proof: await frame.evaluate((key) => bench.proof[key], proofKey) });
    }
    await nextFrames(12);
    const active = await state();
    const raw = await frame.evaluate(() => {
      bench.recording = false;
      return bench.frames;
    });
    const samples = raw.filter((f) => f.t - f.ms >= segments[0].input.t);
    assert.ok(samples.length >= 12, 'complete live rendering window');
    for (const [i, segment] of segments.entries()) {
      const until = segments[i + 1]?.input.t ?? Infinity;
      segment.timings = stats(samples.filter((f) => f.t > segment.input.t && f.t <= until));
    }
    const end = await frame.evaluate(() => performance.timeOrigin + performance.now());
    const run = {
      revision,
      declaredSha: sha ?? null,
      url: start.origin + start.pathname,
      browser: browser.version(),
      ...setup,
      before,
      segments,
      active,
      cleanup: null,
      fullEncounter: stats(samples),
      busiestWindow: busiest(samples),
      frameSeries: samples.map((f) => ({
        ...f,
        t: Number((f.t - segments[0].input.t).toFixed(2)),
        ms: Number(f.ms.toFixed(2))
      })),
      recordedThroughMs: Number((end - segments[0].input.t).toFixed(2))
    };
    report.runs.push(run);
    // Keep measured frames if the post-clear observation times out on a software GPU.
    await writeFile(output, JSON.stringify(report, null, 2) + '\n');
    await page.locator('#clearBtn').click();
    await nextFrames(2);
    const afterClear = await state();
    console.log(revision, 'checking cleanup at tick', afterClear.tick);
    const settleTick = afterClear.tick + 120;
    await frame.waitForFunction((t) => app.combat.manager.tick >= t, settleTick, { timeout });
    const settled = await state();
    run.cleanup = {
      afterClear,
      afterFourSimulationSeconds: settled,
      residualTransientState: [
        'anchors',
        'links',
        'terrain',
        'responses',
        'stances',
        'guards',
        'visuals',
        'pending'
      ].filter((k) => settled[k] > before[k]),
      residualImprints: settled.imprints.length,
      extraLivingBodies: settled.aliveBodies.filter((id) => !before.aliveBodies.includes(id))
    };
    await writeFile(output, JSON.stringify(report, null, 2) + '\n');
    console.log('Measured', revision, report.runs.at(-1).fullEncounter);
  } finally {
    await browser.close();
  }
}
const [base, head] = report.runs;
assert.deepEqual(base.canvas, head.canvas, 'matching real framebuffer sizes');
assert.equal(base.gpu, head.gpu);
assert.equal(base.browser, head.browser);
assert.equal(base.rendererDPR, head.rendererDPR);
assert.deepEqual(base.shadowMap, head.shadowMap);
// The base is allowed to reproduce the defect. A candidate that still leaks
// an imprint, active mechanic or temporary body fails the cleanup check.
assert.deepEqual(head.cleanup.residualTransientState, [], 'candidate transient state after Clear');
assert.equal(head.cleanup.residualImprints, 0, 'candidate imprints after Clear');
assert.deepEqual(head.cleanup.extraLivingBodies, [], 'candidate temporary combatants after Clear');
