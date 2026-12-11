// Project Genesis — Elemental World State Engine test suite:
// spatial grid, temperature/moisture/conductivity/contamination, propagation,
// saturation & decay, 69 environmental interactions, Biome Triad versioned
// adapter, existing castable bridge (no public ID changes), deterministic
// simulation & replay, storage persistence, and device profiles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const loadGenesis = () => import(pathToFileURL(path.join(root, 'packs/sandbox/src/world/genesis/index.js')).href);
const loadUCSM = (p) => import(pathToFileURL(path.join(root, 'packs/sandbox/src/combat/ucsm', p)).href);
const loadElements = () => import(pathToFileURL(path.join(root, 'packs/sandbox/src/config/elements.js')).href);

const G = await loadGenesis();
const { ELEMENT_IDS } = await loadUCSM('ontology.js');
const { CombatStateManager } = await loadUCSM('CombatStateManager.js');
const { ELEMENT_OF } = await loadElements();
const catalog = JSON.parse(readFileSync(path.join(root, 'presets/catalog.json'), 'utf8'));

test('69 environmental interactions cover all 23 elements with 3 distinct classes each', () => {
  assert.equal(G.ENVIRONMENTAL_INTERACTIONS.length, 69);
  assert.equal(G.INTERACTION_COUNT, 69);
  const ids = new Set(G.ENVIRONMENTAL_INTERACTIONS.map((d) => d.id));
  assert.equal(ids.size, 69, 'all 69 interaction IDs are unique');

  for (const el of ELEMENT_IDS) {
    const list = G.INTERACTIONS_BY_ELEMENT[el];
    assert.ok(list, `missing interactions for ${el}`);
    assert.equal(list.length, 3, `${el} has exactly 3 interactions`);
    assert.deepEqual(
      list.map((d) => d.category),
      ['imprint', 'catalyst', 'escalation'],
      `${el} ordered imprint -> catalyst -> escalation`
    );
    for (const def of list) {
      assert.equal(def.element, el);
      assert.equal(typeof def.matches, 'function');
      assert.equal(typeof def.apply, 'function');
      assert.ok(def.name && def.summary && def.visualCue);
    }
  }
});

test('every single one of the 69 environmental interactions can execute deterministically', () => {
  const triggered = new Set();
  for (const el of ELEMENT_IDS) {
    // 1. Fresh imprint on neutral ground.
    const e1 = G.createWorldStateEngine({ biomeId: 'arena', seed: 11 });
    e1.enqueue({ element: el, position: [0, 0, 0], radius: 2, intensity: 1.2 });
    e1.advance();
    for (const r of e1.drain()) for (const id of r.interactions) triggered.add(id);

    // 2. Catalyst condition: prime cell with rich cross-channel state so catalyst triggers.
    const e2 = G.createWorldStateEngine({ biomeId: 'arena', seed: 11 });
    const cell = e2.grid.get(0, 0, 0);
    cell.moisture = 0.65;
    cell.temperature = 110;
    cell.burn = 0.45;
    cell.charge = 0.55;
    cell.contamination = 0.55;
    cell.contaminationKind = 'toxin';
    cell.brittleness = 0.5;
    cell.ice = 0.45;
    cell.obscurity = 0.5;
    cell.luminance = 0.85;
    cell.growth = 0.5;
    cell.saturation = 0.45;
    cell.dominantElement = 'water';
    e2.grid.derive(cell);
    e2.enqueue({ element: el, position: [0, 0, 0], radius: 2, intensity: 1.2 });
    e2.advance();
    for (const r of e2.drain()) for (const id of r.interactions) triggered.add(id);

    // 3. Escalation condition: push saturation past threshold.
    const e3 = G.createWorldStateEngine({ biomeId: 'arena', seed: 11 });
    const satCell = e3.grid.get(0, 0, 0);
    satCell.saturation = 0.85;
    e3.grid.derive(satCell);
    e3.enqueue({ element: el, position: [0, 0, 0], radius: 2, intensity: 1.2 });
    e3.advance();
    for (const r of e3.drain()) for (const id of r.interactions) triggered.add(id);
  }
  assert.equal(triggered.size, 69, `triggered ${triggered.size}/69 interactions`);
});

test('persistent spatial state tracks temperature, moisture, conductivity and contamination without allocating untouched reads', () => {
  const engine = G.createWorldStateEngine({ biomeId: 'arena', cellSize: 2 });
  assert.equal(engine.cells.size, 0);
  const ambientSample = engine.sample(20, 20);
  assert.equal(engine.cells.size, 0, 'sampling untouched ground does not allocate');
  assert.equal(engine.peek(20, 20), null);
  assert.equal(ambientSample.temperature, 18);

  // Temperature: Fire raises temp and scorches.
  engine.enqueue({ element: 'fire', position: [0, 0, 0], radius: 2, intensity: 1.4 });
  engine.advance();
  const hot = engine.sample(0, 0);
  assert.ok(hot.temperature > 50, `expected temp > 50, got ${hot.temperature}`);
  assert.ok(hot.scorch > 0);

  // Moisture & Conductivity: Water raises moisture and conductivity; Storm raises charge.
  engine.enqueue({ element: 'water', position: [10, 0, 0], radius: 2.5, intensity: 1.2 });
  engine.advance();
  const wet = engine.sample(10, 0);
  assert.ok(wet.moisture > 0.5 && wet.wetness === wet.moisture);
  assert.ok(wet.conductivity > ambientSample.conductivity, 'moisture increases electrical conductivity');

  engine.enqueue({ element: 'storm', position: [10, 0, 0], radius: 2, intensity: 1.1 });
  engine.advance();
  const charged = engine.sample(10, 0);
  assert.ok(charged.charge > 0.5);
  assert.ok(charged.conductivity > wet.conductivity);

  // Contamination: Poison contaminates, Holy purifies.
  engine.enqueue({ element: 'poison', position: [-10, 0, 0], radius: 2, intensity: 1.2 });
  engine.advance();
  const toxic = engine.sample(-10, 0);
  assert.ok(toxic.contamination > 0.4);
  assert.equal(toxic.contaminationKind, 'toxin');

  engine.enqueue({ element: 'holy', position: [-10, 0, 0], radius: 2, intensity: 1.2 });
  engine.advance();
  const purified = engine.sample(-10, 0);
  assert.equal(purified.contamination, 0);
  assert.equal(purified.contaminationKind, 'none');
});

test('propagation spreads heat, moisture, electrical charge and contamination across neighboring cells', () => {
  // Thermal + wind-driven combustion spread in savanna vegetation.
  const fireSim = G.createWorldStateEngine({
    biomeId: 'savanna',
    cellSize: 2,
    tickRate: 10,
    weather: { temperature: 32, humidity: 0.15, wind: [10, 0] }
  });
  fireSim.enqueue({ element: 'fire', position: [0, 0, 0], radius: 2, intensity: 1.8 });
  for (let i = 0; i < 80; i++) fireSim.advance();
  let eastActive = 0;
  let westActive = 0;
  for (const c of fireSim.cells.values()) {
    if (c.temperature > 45 || c.burn > 0.05) {
      if (c.x > 0) eastActive++;
      else if (c.x < 0) westActive++;
    }
  }
  assert.ok(eastActive > westActive, `downwind fire spread east=${eastActive} > west=${westActive}`);

  // Electrical conductivity chain through a wet corridor.
  const elecSim = G.createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 10 });
  elecSim.enqueue({ element: 'water', position: [0, 0, 0], shape: { kind: 'capsule', ax: 0, az: 0, bx: 8, bz: 0, r: 1.8 }, intensity: 1.5 });
  elecSim.advance();
  elecSim.enqueue({ element: 'storm', position: [0, 0, 0], radius: 1.2, intensity: 1.8 });
  for (let i = 0; i < 15; i++) elecSim.advance();
  assert.ok(elecSim.sample(2.5, 0).charge > 0.05, 'charge propagated into adjacent wet cell');

  // Contamination spreads along wet terrain.
  const toxSim = G.createWorldStateEngine({ biomeId: 'marsh', cellSize: 2, tickRate: 10 });
  toxSim.enqueue({ element: 'water', position: [0, 0, 0], radius: 6, intensity: 1.4 });
  toxSim.advance();
  toxSim.enqueue({ element: 'poison', position: [0, 0, 0], radius: 1.5, intensity: 1.8 });
  for (let i = 0; i < 40; i++) toxSim.advance();
  assert.ok(toxSim.sample(3.0, 0).contamination > 0.02, 'contamination diffused into wet neighbor');
});

test('saturation applies diminishing returns, triggers escalations, and cells decay & prune back to ambient', () => {
  const engine = G.createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 10 });
  engine.enqueue({ element: 'water', position: [0, 0, 0], radius: 1.5, intensity: 1.2 });
  engine.advance();
  const s1 = engine.sample(0, 0).saturation;
  const m1 = engine.sample(0, 0).moisture;

  // Repeated same-element impacts accumulate saturation and cross escalation threshold.
  let escalated = false;
  for (let i = 0; i < 5; i++) {
    engine.enqueue({ element: 'water', position: [0, 0, 0], radius: 1.5, intensity: 1.2 });
    engine.advance();
    for (const r of engine.drain()) {
      if (r.interactions.includes('env:water:flood-basin')) escalated = true;
    }
  }
  const s2 = engine.sample(0, 0).saturation;
  assert.ok(s2 > s1, 'saturation increased with repeated exposure');
  assert.ok(m1 > 0 && escalated, 'escalation interaction triggered at saturation threshold');

  // Let a short-lived charge decay and prune completely back into ambient.
  const decaySim = G.createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 10, pruneEveryTicks: 10 });
  decaySim.enqueue({ element: 'storm', position: [0, 0, 0], radius: 1.5, intensity: 0.8 });
  decaySim.advance();
  assert.ok(decaySim.cells.size > 0);
  for (let i = 0; i < 400; i++) decaySim.advance();
  assert.equal(decaySim.cells.size, 0, 'settled cells pruned back into ambient field');
});

test('versioned Biome Triad adapter supports all 17 biomes, version negotiation, and biome-surface-state@1 roundtrip', () => {
  const biomeIds = [
    'amazon', 'sea', 'egypt', 'arctic', 'volcano', 'haven', 'forest', 'taiga',
    'savanna', 'canyon', 'alpine', 'marsh', 'underwater', 'caverns', 'village', 'ruins', 'urban'
  ];
  for (const id of biomeIds) {
    assert.ok(G.BIOME_PRESETS[id], `missing Biome Triad preset "${id}"`);
  }

  // Semver negotiation accepts compatible 1.0.0 and rejects incompatible major 2.0.0.
  const neg = G.negotiateBiomeTriadContract('1.0.0');
  assert.equal(neg.ok, true);
  assert.equal(neg.schema, G.BIOME_TRIAD_CONTRACT_SCHEMA);
  assert.throws(() => G.negotiateBiomeTriadContract('2.0.0'), G.AdapterVersionError);
  assert.throws(() => G.negotiateBiomeTriadContract('not-a-version'), G.AdapterVersionError);

  // Adapter matches Biome Triad createBiomeSurfaceLayer lifecycle.
  const adapter = G.createBiomeTriadAdapter('volcano', { cellSize: 3, tickRate: 10 });
  assert.equal(adapter.version, G.BIOME_TRIAD_ADAPTER_VERSION);
  adapter.impact({ element: 'water', position: [3, 0, 3], radius: 3, intensity: 1.2 });
  adapter.update(0.1, { weather: 'rain', temperature: 30, wind: [2, 1] });
  assert.ok(adapter.sample(3, 3).wetness > 0);

  // Export to biome-surface-state@1 and import back into a fresh adapter.
  const exported = adapter.exportSurfaceSnapshot();
  assert.equal(exported.schema, 'biome-surface-state@1');
  assert.equal(exported.biomeId, 'volcano');
  assert.ok(exported.cells.length > 0);
  assert.ok('wetness' in exported.cells[0] && 'light' in exported.cells[0]);

  const imported = G.createBiomeTriadAdapter('arena', { cellSize: 3, tickRate: 10 });
  imported.importSurfaceSnapshot(exported);
  assert.equal(imported.engine.biomeId, 'volcano');
  assert.equal(imported.sample(3, 3).moisture, adapter.sample(3, 3).moisture);
  assert.equal(imported.sample(3, 3).temperature, adapter.sample(3, 3).temperature);

  // Loop-safe UCSM bridge methods on Biome Triad adapter.
  const submitted = [];
  const sent = adapter.surfaceToUCSM({ submit: (e) => submitted.push(e) });
  assert.ok(sent.length > 0);
  assert.equal(submitted[0].type, 'terrain-impact');
  assert.ok(submitted[0].tags.includes('biome-surface'));
  assert.equal(adapter.ingestCombatImpact(submitted[0]), false, 'refuses loopback biome-surface event');
  assert.equal(adapter.ingestCombatImpact({ type: 'terrain-impact', element: 'fire', eventId: 'raw:1', position: [0, 0, 0] }), true);
});

test('existing castables connect through UCSM without changing any public IDs', () => {
  const live = catalog.abilities.filter((a) => a.status === 'live' && a.kind !== 'move');
  const profiles = G.allCastableWorldProfiles();
  const profileMap = new Map(profiles.map((p) => [p.uid, p]));

  assert.ok(live.length >= 230);
  for (const entry of live) {
    assert.ok(ELEMENT_OF[entry.uid], `catalog UID "${entry.uid}" still in ELEMENT_OF`);
    const p = profileMap.get(entry.uid);
    assert.ok(p, `castable "${entry.uid}" has a world-state profile`);
    assert.equal(p.uid, entry.uid, 'public UID unchanged');
    assert.equal(p.interactions.length, 3);
  }

  // Live UCSM -> CastableWorldBridge integration & loopback prevention.
  const ucsm = new CombatStateManager();
  ucsm.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0] });
  ucsm.upsertEntity({ id: 'd0', teamId: 'targets', position: [4, 0, 0] });

  const world = G.createWorldStateEngine({ biomeId: 'arena', cellSize: 2, tickRate: 30 });
  const bridge = new G.CastableWorldBridge({ engine: world, manager: ucsm });

  // Cast water then storm using real unmodified public UIDs.
  ucsm.submit({
    type: 'terrain-impact',
    element: 'water',
    abilityUid: 'codex/maelstrom',
    castId: 'c1',
    ownerId: 'caster',
    teamId: 'player',
    position: [4, 0, 0],
    shape: { kind: 'disc', x: 4, z: 0, r: 3 }
  });
  ucsm.advance();
  bridge.advance();
  assert.ok(world.sample(4, 0).moisture > 0.4);

  ucsm.submit({
    type: 'terrain-impact',
    element: 'storm',
    abilityUid: 'linear/thunder',
    castId: 'c2',
    ownerId: 'caster',
    teamId: 'player',
    position: [4, 0, 0],
    shape: { kind: 'capsule', ax: 0, az: 0, bx: 8, bz: 0, r: 1.5 }
  });
  ucsm.advance();
  const feedback = bridge.advance();
  assert.ok(world.sample(4, 0).charge > 0.5);
  assert.ok(feedback.length >= 1, 'environmental catalyst emitted bounded UCSM feedback');
  assert.ok(feedback[0].tags.includes('world-state'));

  // Stepping UCSM with the emitted feedback must NOT loop back into the world engine.
  const beforeIngested = bridge.summary().ingestedImpacts;
  ucsm.advance();
  assert.equal(bridge.summary().ingestedImpacts, beforeIngested, 'world-state feedback never loops back');
  assert.ok(bridge.summary().skippedLoopbacks >= 1);
  assert.equal(bridge.summary().uniqueCastablesSeen, 2);
  bridge.dispose();
});

test('deterministic simulation and replay produce bit-exact snapshots and checkpoint hashes', () => {
  const runScenario = (seed = 42) => {
    const engine = G.createWorldStateEngine({ biomeId: 'forest', cellSize: 2, tickRate: 30, seed });
    const recorder = new G.ReplayRecorder(engine, { checkpointInterval: 10 });
    recorder.start();

    engine.setWeather({ wind: [4.5, -1.5], precipitation: 0.1 });
    engine.enqueue({ element: 'water', position: [0, 0, 0], radius: 3, intensity: 1.2 });
    for (let i = 0; i < 15; i++) engine.advance();

    engine.enqueue({ element: 'frost', position: [1, 0, 1], radius: 3, intensity: 1.4 });
    for (let i = 0; i < 15; i++) engine.advance();

    engine.enqueue({ element: 'fire', position: [-3, 0, 2], radius: 3.5, intensity: 1.6 });
    for (let i = 0; i < 30; i++) engine.advance();

    engine.enqueue({ element: 'storm', position: [0, 0, 0], radius: 2.5, intensity: 1.5 });
    for (let i = 0; i < 20; i++) engine.advance();

    const recording = recorder.stop();
    return { engine, recording };
  };

  const a = runScenario(42);
  const b = runScenario(42);
  assert.equal(a.engine.stateHash(), b.engine.stateHash());
  assert.equal(JSON.stringify(a.engine.snapshot()), JSON.stringify(b.engine.snapshot()));
  assert.equal(a.recording.finalHash, b.recording.finalHash);

  // Independent replay verification checks every checkpoint and final hash.
  const verified = G.verifyReplay(a.recording);
  assert.equal(verified.ok, true, JSON.stringify(verified.mismatch));
  assert.equal(verified.actualHash, a.recording.finalHash);
  assert.ok(verified.verifiedCheckpoints >= 8);
  assert.equal(JSON.stringify(verified.engine.snapshot()), JSON.stringify(a.engine.snapshot()));

  // Intermediate seek-to-tick matches the recorded checkpoint hash.
  const midCp = a.recording.checkpoints[3];
  const scrubbed = G.replayToTick(a.recording, midCp.tick);
  assert.equal(scrubbed.ok, true);
  assert.equal(scrubbed.actualHash, midCp.stateHash);

  // Tampered checkpoint hash is caught cleanly.
  const tampered = structuredClone(a.recording);
  tampered.finalHash = 'deadbeef';
  const bad = G.verifyReplay(tampered);
  assert.equal(bad.ok, false);
  assert.equal(bad.mismatch.expectedHash, 'deadbeef');
});

test('snapshot storage persistence and device profile resolution work cleanly', () => {
  const store = new Map();
  const storage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v))
  };
  const engine = G.createWorldStateEngine({ biomeId: 'urban', cellSize: 2 });
  engine.enqueue({ element: 'poison', position: [2, 0, -2], radius: 2.5, intensity: 1.3 });
  engine.advance();

  assert.equal(G.saveWorldStateToStorage(storage, 'genesis:test', engine.snapshot()), true);
  const loaded = G.loadWorldStateFromStorage(storage, 'genesis:test');
  assert.ok(loaded && loaded.schema === G.WORLD_STATE_SCHEMA);

  const restored = G.createWorldStateEngine({ biomeId: 'arena', cellSize: 2 });
  restored.restore(loaded);
  assert.equal(restored.stateHash(), engine.stateHash());
  assert.equal(restored.biomeId, 'urban');

  // Physical-device profile selection.
  assert.equal(G.resolveDeviceProfile({ deviceMemory: 2, maxTouchPoints: 5 }).tier, 'mobile');
  assert.equal(G.resolveDeviceProfile({ deviceMemory: 4, maxTouchPoints: 5 }).tier, 'tablet');
  assert.equal(G.resolveDeviceProfile({ deviceMemory: 16, maxTouchPoints: 0 }).tier, 'desktop');
});
