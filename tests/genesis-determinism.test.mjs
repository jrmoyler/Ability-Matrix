// Project Genesis — Determinism Upgrade regression suite (PR follow-up to #49).
//
// Covers the three P2 replay defects found in review of Project Genesis:
//   1. Resumable snapshots rounded to 3 decimals (SpatialStateGrid.snapshot)
//      -> false desync when a snapshot/recording is taken mid-gameplay.
//   2. Checkpoint hashes omitted weather and simulation-relevant cell fields
//      -> materially different environmental states passed verification.
//   3. ReplayRecorder never applied inputs recorded at the final tick before
//      checking the final hash.
//
// Scenarios: mid-combat recording, weather manipulation, biome transitions,
// environmental contamination, chained elemental reactions, checkpoint
// tampering, save-and-resume, and replay scrubbing.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createWorldStateEngine,
  ReplayRecorder,
  verifyReplay,
  replayToTick
} from '../packs/sandbox/src/world/genesis/index.js';

const advance = (engine, ticks) => {
  for (let i = 0; i < ticks; i++) engine.advance();
};

/** Deterministic scripted combat used by several scenarios. */
function scriptedCombat(engine, ticks, offset = 0) {
  const elements = ['water', 'storm', 'fire', 'frost', 'poison', 'holy'];
  for (let i = 0; i < ticks; i++) {
    if (i % 4 === 0) {
      engine.enqueue({
        element: elements[(i / 4 + offset) % elements.length],
        position: [(i % 5) - 2, 0, (i % 3) - 1],
        radius: 2.5,
        intensity: 1.3
      });
    }
    engine.advance();
  }
}

function recordedScenario({ biomeId = 'forest', ticks = 40, checkpointInterval = 5 } = {}) {
  const engine = createWorldStateEngine({ biomeId, cellSize: 2, tickRate: 30, seed: 7 });
  const recorder = new ReplayRecorder(engine, { checkpointInterval });
  recorder.start();
  scriptedCombat(engine, ticks);
  const recording = recorder.stop();
  return { engine, recording };
}

/* ------------------------------------------------------------------ */
/* 1. Full-precision resumable snapshots + save-and-resume             */
/* ------------------------------------------------------------------ */

test('save-and-resume: snapshots preserve full precision and resumed runs stay bit-exact', () => {
  const live = createWorldStateEngine({ biomeId: 'forest', cellSize: 2, tickRate: 30, seed: 3 });
  scriptedCombat(live, 18);

  // Every serialized cell value must be the exact live double, not a 1e-3 rounding.
  const snap = JSON.parse(JSON.stringify(live.snapshot()));
  const liveById = new Map([...live.grid.cells.values()].map((c) => [c.id, c]));
  assert.ok(snap.cells.length > 0);
  for (const raw of snap.cells) {
    const cell = liveById.get(raw.id);
    for (const field of ['temperature', 'moisture', 'charge', 'contamination', 'burn', 'ice', 'saturation']) {
      assert.equal(raw[field], cell[field], `${raw.id}.${field} must survive snapshot at full precision`);
    }
    assert.deepEqual(raw.elementSaturation, Object.fromEntries(Object.entries(cell.elementSaturation).filter(([, v]) => v !== 0).sort(([a], [b]) => (a < b ? -1 : 1))));
  }
  assert.equal(snap.stateHash, live.stateHash());

  const resumed = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30, seed: 99 });
  resumed.restore(snap);
  assert.equal(resumed.stateHash(), live.stateHash(), 'restored hash matches at the resume point');
  assert.equal(resumed.stateHash(), snap.stateHash);

  // Both engines now run the identical future; they must never diverge.
  scriptedCombat(live, 25, 1);
  scriptedCombat(resumed, 25, 1);
  assert.equal(resumed.stateHash(), live.stateHash());
  assert.equal(JSON.stringify(resumed.snapshot()), JSON.stringify(live.snapshot()));
});

test('save-and-resume: a snapshot taken between enqueue and advance keeps the queued impact', () => {
  const live = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30, seed: 5 });
  scriptedCombat(live, 6);
  live.enqueue({ element: 'fire', position: [0, 0, 0], radius: 3, intensity: 1.6 });

  const resumed = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30 });
  resumed.restore(JSON.parse(JSON.stringify(live.snapshot())));
  assert.equal(resumed.pending.length, 1, 'queued-but-unapplied impact is resumable state');

  advance(live, 12);
  advance(resumed, 12);
  assert.equal(resumed.stateHash(), live.stateHash());
});

/* ------------------------------------------------------------------ */
/* 2. Mid-combat recording (recording begins during gameplay)          */
/* ------------------------------------------------------------------ */

test('mid-combat recording: starting a recording mid-fight (with an impact still queued) replays exactly', () => {
  const engine = createWorldStateEngine({ biomeId: 'savanna', cellSize: 2, tickRate: 30, seed: 11 });
  // Unrecorded gameplay first — the recorder must capture this state faithfully.
  scriptedCombat(engine, 15);
  engine.enqueue({ element: 'storm', position: [2, 0, 0], radius: 2.5, intensity: 1.5 }); // still pending

  const recorder = new ReplayRecorder(engine, { checkpointInterval: 4 });
  recorder.start();
  scriptedCombat(engine, 24, 2);
  engine.setWeather({ precipitation: 0.3, wind: [6, 1] });
  scriptedCombat(engine, 10, 3);
  const recording = recorder.stop();

  const verified = verifyReplay(recording);
  assert.equal(verified.ok, true, JSON.stringify(verified.mismatch));
  assert.equal(verified.actualHash, recording.finalHash);
  assert.equal(verified.engine.stateHash(), engine.stateHash());
  assert.equal(JSON.stringify(verified.engine.snapshot()), JSON.stringify(engine.snapshot()));
});

/* ------------------------------------------------------------------ */
/* 3. Weather manipulation                                             */
/* ------------------------------------------------------------------ */

test('weather manipulation: recorded weather changes replay exactly and every weather field is hashed', () => {
  const engine = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30, seed: 13 });
  const recorder = new ReplayRecorder(engine, { checkpointInterval: 5 });
  recorder.start();
  scriptedCombat(engine, 8);
  engine.setWeather({ temperature: -12, precipitation: 0.8, humidity: 0.9 });
  scriptedCombat(engine, 12, 1);
  engine.setWeather({ temperature: 44, precipitation: 0, wind: [-7, 3], light: 0.4 });
  scriptedCombat(engine, 12, 2);
  const recording = recorder.stop();

  const verified = verifyReplay(recording);
  assert.equal(verified.ok, true, JSON.stringify(verified.mismatch));
  assert.deepEqual(verified.engine.weather, engine.weather);

  // Each weather field alone must move the checkpoint hash.
  const baseline = createWorldStateEngine({ biomeId: 'arena', cellSize: 2 });
  const baseHash = baseline.stateHash();
  for (const patch of [
    { temperature: 19 },
    { precipitation: 0.01 },
    { humidity: 0.46 },
    { wind: [0.501, 0] },
    { light: 0.851 }
  ]) {
    const variant = createWorldStateEngine({ biomeId: 'arena', cellSize: 2 });
    variant.setWeather(patch);
    assert.notEqual(variant.stateHash(), baseHash, `weather ${JSON.stringify(patch)} must affect the hash`);
  }
});

/* ------------------------------------------------------------------ */
/* 4. Biome transitions                                                */
/* ------------------------------------------------------------------ */

test('biome transitions: reset and preserve-cells biome changes replay exactly', () => {
  const engine = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30, seed: 17 });
  const recorder = new ReplayRecorder(engine, { checkpointInterval: 5 });
  recorder.start();
  scriptedCombat(engine, 10);
  engine.setBiome('marsh'); // resets cells, adopts marsh climate
  scriptedCombat(engine, 10, 1);
  engine.setBiome('arctic', { preserveCells: true }); // keeps cells, adopts arctic climate
  scriptedCombat(engine, 15, 2);
  const recording = recorder.stop();

  assert.equal(engine.biomeId, 'arctic');
  const verified = verifyReplay(recording);
  assert.equal(verified.ok, true, JSON.stringify(verified.mismatch));
  assert.equal(verified.engine.biomeId, 'arctic');
  assert.equal(verified.engine.stateHash(), engine.stateHash());
});

/* ------------------------------------------------------------------ */
/* 5. Environmental contamination                                      */
/* ------------------------------------------------------------------ */

test('environmental contamination: poison spread through wet terrain replays exactly', () => {
  const engine = createWorldStateEngine({ biomeId: 'marsh', cellSize: 2, tickRate: 10, seed: 19 });
  const recorder = new ReplayRecorder(engine, { checkpointInterval: 5 });
  recorder.start();
  engine.enqueue({ element: 'water', position: [0, 0, 0], radius: 6, intensity: 1.4 });
  advance(engine, 3);
  engine.enqueue({ element: 'poison', position: [0, 0, 0], radius: 1.5, intensity: 1.8 });
  advance(engine, 40);
  const recording = recorder.stop();

  assert.ok(engine.sample(3, 0).contamination > 0.02, 'contamination diffused into a wet neighbour');
  assert.equal(engine.sample(0, 0).contaminationKind, 'toxin');

  const verified = verifyReplay(recording);
  assert.equal(verified.ok, true, JSON.stringify(verified.mismatch));
  assert.equal(verified.engine.sample(3, 0).contamination, engine.sample(3, 0).contamination);
  assert.equal(verified.engine.stateHash(), engine.stateHash());
});

/* ------------------------------------------------------------------ */
/* 6. Chained elemental reactions                                      */
/* ------------------------------------------------------------------ */

test('chained elemental reactions: water->storm->fire->frost->poison->holy chain replays bit-exactly', () => {
  const engine = createWorldStateEngine({ biomeId: 'forest', cellSize: 2, tickRate: 30, seed: 23 });
  const recorder = new ReplayRecorder(engine, { checkpointInterval: 6 });
  recorder.start();
  const chain = ['water', 'storm', 'fire', 'frost', 'poison', 'holy', 'fire', 'storm', 'frost', 'water'];
  for (const element of chain) {
    engine.enqueue({ element, position: [0, 0, 0], radius: 3, intensity: 1.5 });
    advance(engine, 6);
  }
  const recording = recorder.stop();

  const liveInteractions = engine.outbox.flatMap((r) => r.interactions);
  assert.ok(new Set(liveInteractions).size >= 6, `chain triggered ${new Set(liveInteractions).size} distinct interactions`);

  const verified = verifyReplay(recording);
  assert.equal(verified.ok, true, JSON.stringify(verified.mismatch));
  assert.deepEqual(verified.engine.outbox.flatMap((r) => r.interactions), liveInteractions);
  assert.equal(verified.engine.stateHash(), engine.stateHash());
});

/* ------------------------------------------------------------------ */
/* 7. Checkpoint tampering                                             */
/* ------------------------------------------------------------------ */

test('checkpoint tampering: hash, input, weather, and snapshot tampering are all caught', () => {
  const { recording } = recordedScenario({});

  const byHash = structuredClone(recording);
  const cp = byHash.checkpoints[2];
  cp.stateHash = cp.stateHash === 'deadbeef' ? 'beefdead' : 'deadbeef';
  const badCp = verifyReplay(byHash);
  assert.equal(badCp.ok, false);
  assert.equal(badCp.mismatch.tick, cp.tick);

  const byFinal = structuredClone(recording);
  byFinal.finalHash = 'deadbeef';
  assert.equal(verifyReplay(byFinal).ok, false);

  const byWeather = structuredClone(recording);
  byWeather.checkpoints = byWeather.checkpoints; // unchanged checkpoints
  // Insert a weather input that never happened, at the first tick.
  byWeather.inputs.push({ tick: recording.startTick, seq: 9999, kind: 'weather', payload: { temperature: 99 } });
  assert.equal(verifyReplay(byWeather).ok, false, 'an unrecorded weather change must desync the replay');

  // Tampering with a previously-unhashed cell field must now be caught at the
  // initial checkpoint, even when it would not change the next tick's physics.
  const engine = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30, seed: 29 });
  engine.enqueue({ element: 'poison', position: [0, 0, 0], radius: 2, intensity: 1.2 });
  engine.advance();
  const rec2 = new ReplayRecorder(engine, { checkpointInterval: 5 });
  rec2.start();
  scriptedCombat(engine, 10);
  const recording2 = rec2.stop();
  assert.ok(recording2.initialSnapshot.cells.length > 0);
  const byCell = structuredClone(recording2);
  byCell.initialSnapshot.cells[0].purity = 0.987654321;
  assert.equal(verifyReplay(byCell).ok, false, 'purity was omitted from the old checkpoint hash');
  const bySnapshotWeather = structuredClone(recording2);
  bySnapshotWeather.initialSnapshot.weather.wind = [9, 9];
  assert.equal(verifyReplay(bySnapshotWeather).ok, false, 'weather was omitted from the old checkpoint hash');
});

test('canonical checkpoint hash: sub-thousandth and previously-omitted differences cannot collide', () => {
  const make = () => {
    const e = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, seed: 31 });
    const c = e.grid.get(0, 0, 0);
    c.temperature = 20;
    c.contamination = 0.5;
    c.contaminationKind = 'toxin';
    e.grid.derive(c);
    return e;
  };
  const base = make().grid.stateHash(0);
  const mutations = {
    'temperature +0.0004 (old hash rounded this away)': (c) => { c.temperature += 0.0004; },
    'purity (previously omitted)': (c) => { c.purity = 0.25; },
    'growth (previously omitted)': (c) => { c.growth = 0.25; },
    'obscurity (previously omitted)': (c) => { c.obscurity = 0.25; },
    'luminance (previously omitted)': (c) => { c.luminance = 0.123456; },
    'brittleness (previously omitted)': (c) => { c.brittleness = 0.25; },
    'contaminationKind at equal contamination': (c) => { c.contaminationKind = 'void'; },
    'elementSaturation +0.0004 (previously omitted)': (c) => { c.elementSaturation.poison = 0.0004; },
    'modifier strength (previously omitted)': (c) => { c.modifiers.push({ type: 'mire', expires: 99, strength: 1.5 }); },
    'modifier expiry (previously omitted)': (c) => { c.modifiers.push({ type: 'mire', expires: 42, strength: 1 }); },
    'material at equal channels': (c) => { c.material = 'metal'; c.base = { ...c.base, id: 'metal', conductivity: 0.97 }; }
  };
  for (const [name, mutate] of Object.entries(mutations)) {
    const e = make();
    mutate(e.grid.get(0, 0, 0));
    assert.notEqual(e.grid.stateHash(0), base, `${name} must change the checkpoint hash`);
  }
});

/* ------------------------------------------------------------------ */
/* 8. Final-tick input ordering (defect 3)                             */
/* ------------------------------------------------------------------ */

test('final-tick inputs: weather, biome and a queued impact at the final tick are applied before the final hash', () => {
  const engine = createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30, seed: 37 });
  const recorder = new ReplayRecorder(engine, { checkpointInterval: 5 });
  recorder.start();
  scriptedCombat(engine, 12);
  // All of these happen at the final tick, after the last advance:
  engine.enqueue({ element: 'fire', position: [0, 0, 0], radius: 3, intensity: 1.6 });
  engine.setWeather({ temperature: -20, precipitation: 0.6 });
  engine.setBiome('taiga', { preserveCells: true });
  const recording = recorder.stop();
  assert.equal(recording.finalTick, 12);

  const verified = verifyReplay(recording);
  assert.equal(verified.ok, true, JSON.stringify(verified.mismatch));
  assert.equal(verified.actualHash, recording.finalHash);
  assert.deepEqual(verified.engine.weather, engine.weather);
  assert.equal(verified.engine.biomeId, 'taiga');
  assert.equal(verified.engine.pending.length, 1, 'final-tick impact is queued, not dropped or pre-applied');

  // The queued final-tick impact must then evolve identically on both engines.
  advance(engine, 8);
  advance(verified.engine, 8);
  assert.equal(verified.engine.stateHash(), engine.stateHash());
});

/* ------------------------------------------------------------------ */
/* 9. Replay scrubbing                                                 */
/* ------------------------------------------------------------------ */

test('replay scrubbing: every checkpoint is a deterministic seek target', () => {
  const { engine, recording } = recordedScenario({ ticks: 40, checkpointInterval: 5 });
  assert.ok(recording.checkpoints.length >= 8);

  for (const cp of recording.checkpoints) {
    const scrubbed = replayToTick(recording, cp.tick);
    assert.equal(scrubbed.ok, true, `scrub to ${cp.tick}: ${JSON.stringify(scrubbed.mismatch)}`);
    assert.equal(scrubbed.endTick, cp.tick);
    assert.equal(scrubbed.actualHash, cp.stateHash);
    assert.equal(scrubbed.fullRun, cp.tick === recording.finalTick);
  }

  // Scrubbing between checkpoints is deterministic and reproducible.
  const a = replayToTick(recording, 17);
  const b = replayToTick(recording, 17);
  assert.equal(a.endTick, 17);
  assert.equal(a.ok, true);
  assert.equal(JSON.stringify(a.engine.snapshot()), JSON.stringify(b.engine.snapshot()));
  assert.notEqual(a.actualHash, recording.finalHash, 'an intermediate scrub is not the final state');

  // Scrubbing to the end is the full verification.
  const end = replayToTick(recording, recording.finalTick);
  assert.equal(end.ok, true);
  assert.equal(end.actualHash, engine.stateHash());
});
