import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classify, measure, scenes, summarize } from '../tools/performance/measure.js';
import catalog from '../presets/eteru/catalog.json' with { type: 'json' };

test('the staged benchmark uses actual Eteru lines, zones, self casts and an ultimate', () => {
  const stage = readFileSync(new URL('../tools/stage-site.sh', import.meta.url), 'utf8');
  assert.ok(stage.includes('cp -r "$ROOT/tools/performance" "$OUT/performance"'));
  const rows = scenes.flatMap(s => s.ids).map(id => catalog.abilities.find(r => r.uid === 'eteru/' + id));
  assert.ok(rows.every(Boolean));
  assert.deepEqual(new Set(rows.map(r => r.cast)), new Set(['self', 'line', 'zone']));
  assert.ok(rows.some(r => r.ultimate));
  assert.ok(scenes.some(scene => scene.ids.length >= 3));
});

test('software and automation override an operator declaration', () => {
  for (const gpu of ['ANGLE (SwiftShader Device)', 'Mesa llvmpipe', 'Microsoft Basic Render Driver']) {
    assert.equal(classify('hardware', 'phone', gpu, false), 'software');
  }
  assert.equal(classify('hardware', 'phone', 'WebKit', true), 'automated');
  assert.equal(classify('emulated', '', 'WebKit', true), 'emulated');
  assert.equal(classify('hardware', ' ', 'WebKit', false), 'unverified');
  assert.equal(classify('unknown', 'phone', 'Adreno', false), 'unverified');
  assert.equal(classify('hardware', 'phone', 'Adreno', false), 'operator-declared hardware');
});

test('timings use nearest rank, elapsed frame rate and retain long stalls', () => {
  const samples = Array.from({length:100}, (_,i) => ({
    ms: i === 0 ? 500 : i < 5 ? 40 : 16.7, calls: i + 1, triangles: 100, active: 2
  }));
  const result = summarize(samples, 60);
  assert.equal(result.medianMs, 16.7);
  assert.equal(result.p95Ms, 16.7);
  assert.equal(result.p99Ms, 40);
  assert.equal(result.maxMs, 500);
  assert.equal(result.overBudget, 5);
  assert.equal(result.over50Ms, 1);
  assert.equal(result.peakCalls, 100);
  assert.equal(result.fps, 44.51);
  assert.throws(() => summarize([], 60));
  assert.throws(() => summarize([{ ms: NaN }], 30));
});

function fixture() {
  let time = 0;
  const active = [];
  const manager = { tick: 0 };
  const info = { render: { calls: 12, triangles: 34, points: 56, lines: 78 }, memory: {}, programs: [] };
  const arena = {
    app: { abilities: { active }, combat: { manager }, renderer: { gl: { info } } },
    matrix: {
      clear() { active.length = 0; },
      async cast(uid) {
        active.push({ row: { uid }, fx: { group: { visible: true } } });
        return true;
      }
    },
    performance: { now: () => time }
  };
  const frame = async () => {
    manager.tick++;
    time += 20;
    return time;
  };
  return { arena, frame };
}

test('sustained overlap requires a live frame for each request and clear retires the effects', async () => {
  const { arena, frame } = fixture();
  const burst = scenes.at(-1);
  const result = await measure(burst, arena, frame, 30);
  assert.equal(result.receipts.length, burst.ids.length);
  assert.ok(result.receipts.every(r => r.frameMs >= r.readyMs));
  assert.equal(result.summary.peakActive, 3);
  assert.equal(result.cleared.active, 0);
  assert.ok(result.summary.elapsedMs >= 3000);
  assert.ok(result.samples.every(s => s.ticks === 1));
});

test('missing effects, rejected casts, interrupted rendering and failed cleanup invalidate a scene', async () => {
  for (const [patch, reason] of [
    [a => a.matrix.cast = async () => true, /No live effect/],
    [a => a.matrix.cast = async () => false, /Cast failed/],
    [a => a.app.renderer.contextLost = true, /rendering interrupted/],
    [a => a.matrix.clear = () => {}, /cleanup failed/]
  ]) {
    const { arena, frame } = fixture();
    patch(arena);
    await assert.rejects(measure(scenes[1], arena, frame, 30), reason);
  }
});

test('touch shadows use a quarter of the texels and preserve PCF softness and coverage', async () => {
  const { Environment } = await import('../packs/sandbox/src/world/Environment.js');
  const original = globalThis.matchMedia;
  const environments = [];
  try {
    for (const touch of [false, true]) {
      globalThis.matchMedia = query => ({ matches: query === '(pointer: coarse)' && touch });
      const env = new Environment({ gl: { shadowMap: {} } }, {});
      environments.push(env);
      env.update();
    }
    const [desktop, phone] = environments.map(env => env.sun.shadow);
    assert.deepEqual(desktop.mapSize.toArray(), [4096,4096]);
    assert.deepEqual(phone.mapSize.toArray(), [2048,2048]);
    assert.deepEqual(phone.camera.projectionMatrix.elements, desktop.camera.projectionMatrix.elements);
    assert.equal(phone.radius / phone.mapSize.x, desktop.radius / desktop.mapSize.x);
  } finally {
    for (const env of environments) env.dispose();
    if (original) globalThis.matchMedia = original;
    else delete globalThis.matchMedia;
  }
});

test('software evidence reproduces its summaries and reports the actual shadow allocation', () => {
  for (const [name, size] of [['pr60', 4096], ['touch', 2048]]) {
    const path = new URL('../docs/eteru-performance/' + name + '-software.json', import.meta.url);
    const { setup, target, runs } = JSON.parse(readFileSync(path, 'utf8'));
    assert.equal(setup.classification, 'software');
    assert.match(setup.gpu, /SwiftShader/);
    assert.deepEqual(setup.shadowMap, [size, size]);
    assert.deepEqual(runs[0].map(r => r.scene), scenes.map(s => s.name));
    for (const row of runs[0]) {
      assert.deepEqual(summarize(row.samples, target), row.summary);
      assert.equal(row.cleared.active, 0);
    }
  }
});

test('arena performance profile reports first use and replay without skipping slow draws', () => {
  const path = new URL('../docs/eteru-performance/arena-performance-mode.json', import.meta.url);
  const {setup, runs, target} = JSON.parse(readFileSync(path));
  assert.equal(setup.classification,'software');
  assert.equal(setup.quality,'performance');
  assert.equal(setup.shadows,false);
  assert.ok(setup.combat && setup.canvas[0]*setup.canvas[1] <= 68000);
  assert.equal(runs.length,2);
  assert.equal(target,30);
  for (const run of runs) {
    assert.deepEqual(run.map(r=>r.scene),scenes.map(s=>s.name));
    for (const [i,row] of run.entries()) {
      assert.deepEqual(row.summary,summarize(row.samples,target));
      assert.equal(row.cleared.active,0);
      assert.equal(row.summary.peakActive,scenes[i].ids.length);
      assert.ok(row.samples.every(s=>s.calls > 0 && s.triangles > 0));
    }
  }
});
