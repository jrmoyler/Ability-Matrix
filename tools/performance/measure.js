// Separate from the production loop. Read counters after the arena's own RAF,
// without replacing its clock, render passes, resolution or simulation.
export const scenes = [
  { name: 'Idle', ids: [] },
  { name: 'Volley', ids: [1083] },
  { name: 'Ultimate', ids: [4926] },
  { name: 'Tide', ids: [4767] },
  { name: 'Overlap', ids: [199, 952, 4804] }
];

export const round = n => Math.round(n * 100) / 100;

export function summarize(samples, target) {
  const times = samples.map(s => s.ms).sort((a, b) => a - b);
  if (!times.length || times.some(t => !Number.isFinite(t) || t <= 0)) throw Error('Invalid frame interval');
  const percentile = p => times[Math.ceil(p * times.length) - 1];
  const elapsedMs = times.reduce((a, b) => a + b, 0);
  const peak = key => samples.reduce((n, s) => Math.max(n, s[key]), 0);
  return {
    frames: times.length, elapsedMs: round(elapsedMs), fps: round(1000 * times.length / elapsedMs),
    medianMs: percentile(.5), p95Ms: percentile(.95), p99Ms: percentile(.99), maxMs: percentile(1),
    // Leave half a millisecond for quantized 16.7 / 33.3 ms browser timestamps.
    overBudget: times.filter(t => t > 1000 / target + .5).length,
    over50Ms: times.filter(t => t > 50).length,
    peakCalls: peak('calls'), peakTriangles: peak('triangles'), peakActive: peak('active')
  };
}

export function classify(environment, model, gpu, automation) {
  if (/swiftshader|llvmpipe|software rasterizer|softpipe|microsoft basic render/i.test(gpu)) return 'software';
  if (environment === 'emulated') return 'emulated';
  if (automation) return 'automated';
  return environment === 'hardware' && model.trim() ? 'operator-declared hardware' : 'unverified';
}

export function resources(app) {
  const { memory, programs } = app.renderer.gl.info;
  return { ...memory, programs: programs.length, active: app.abilities.active.length };
}

export async function measure(scene, arena, frame, target) {
  const { app, matrix } = arena;
  const samples = [];
  const uids = scene.ids.map(id => 'eteru/' + id);
  matrix.clear();
  await frame();
  const before = resources(app);
  if (before.active) throw Error('Previous scene still active');
  let previous = await frame();
  let tick = app.combat.manager.tick;
  const receipts = [];
  const start = arena.performance.now();
  // Keep collecting RAF intervals during lazy renderer imports. The bridge
  // serializes selection, so issue the next request only after the previous one.
  let failed;
  const fire = async () => {
    for (const uid of uids) {
      const requested = arena.performance.now();
      if (!await matrix.cast(uid)) throw Error('Cast failed for ' + uid);
      receipts.push({ uid, requestedMs: round(requested - start), readyMs: round(arena.performance.now() - start) });
    }
  };
  fire().catch(error => { failed = error; });
  let lastCast;
  do {
    const now = await frame();
    if (failed) throw failed;
    const { calls, triangles, points, lines } = app.renderer.gl.info.render;
    const current = app.combat.manager.tick;
    if (!calls || app.paused || app.renderer.contextLost) throw Error('Arena rendering interrupted');
    const active = app.abilities.active;
    for (const receipt of receipts) {
      if (receipt.frameMs != null) continue;
      if (!active.some(a => a.row?.uid === receipt.uid && a.fx?.group.visible)) {
        throw Error('No live effect for ' + receipt.uid);
      }
      receipt.frameMs = round(arena.performance.now() - start);
    }
    samples.push({ ms: round(now - previous), calls, triangles, points, lines, ticks: current - tick, active: active.length });
    previous = now;
    tick = current;
    if (receipts.length === uids.length) lastCast ??= now;
    if (!lastCast && arena.performance.now() - start > 60000) throw Error('Cast timed out');
  } while (lastCast == null || previous - lastCast < 3000 || samples.length < 5);
  const summary = summarize(samples, target);
  if (summary.peakActive < uids.length) throw Error('Expected simultaneous effects were absent');
  const end = resources(app);
  matrix.clear();
  await frame();
  const cleared = resources(app);
  if (cleared.active) throw Error('Effect cleanup failed');
  return { scene: scene.name, receipts, summary, before, end, cleared, samples };
}
