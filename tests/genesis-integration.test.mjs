import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createWorldStateEngine,
  createBiomeTriadAdapter,
  CastableWorldBridge,
  ReplayRecorder,
  INTERACTION_COUNT,
  BIOME_IDS
} from '../packs/sandbox/src/world/genesis/index.js';
import { Ground } from '../packs/sandbox/src/world/Ground.js';
import { WorldStateOverlay, OVERLAY_MODES } from '../packs/sandbox/src/world/genesis/WorldStateOverlay.js';
import { installWorldStateBridge } from '../packs/sandbox/src/bridge/WorldStateBridge.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GENESIS_DIR = path.resolve(__dirname, '../packs/sandbox/src/world/genesis');

test('cross-engine compatibility: core genesis modules have zero Three.js or DOM imports', () => {
  const coreFiles = [
    'index.js',
    'materials.js',
    'SpatialStateGrid.js',
    'interactions.js',
    'ElementalWorldEngine.js',
    'BiomeTriadAdapter.js',
    'ReplayRecorder.js',
    'CastableWorldBridge.js'
  ];
  for (const file of coreFiles) {
    const src = fs.readFileSync(path.join(GENESIS_DIR, file), 'utf8');
    assert.equal(/\bfrom\s+['"]three['"]/.test(src), false, `${file} must not import three`);
    assert.equal(/\bdocument\./.test(src), false, `${file} must not reference document`);
    assert.equal(/\bwindow\./.test(src), false, `${file} must not reference window`);
  }
});

test('WorldStateOverlay packs spatial channels accurately and skips redundant uploads', () => {
  const engine = createWorldStateEngine({ biomeId: 'arena' });
  const overlay = new WorldStateOverlay(engine, {
    device: { hardwareConcurrency: 8, deviceMemory: 8, maxTouchPoints: 0 },
    textureSize: 32,
    worldExtent: 16
  });

  assert.equal(overlay.size, 32);
  assert.equal(overlay.sync(0, 0), true);
  assert.equal(overlay.uploads, 1);
  // Same revision and origin -> zero-cost no-op.
  assert.equal(overlay.sync(0, 0), false);
  assert.equal(overlay.uploads, 1);

  // Neutral center pixel has ambient temperature 128 and zero moisture/elec/contam.
  const centerIdx = ((16 * 32) + 16) * 4;
  assert.equal(overlay._stateBytes[centerIdx], 128);
  assert.equal(overlay._stateBytes[centerIdx + 1], 0);

  // Inject distinct elemental zones inside the window.
  engine.enqueue({ element: 'fire', position: [0, 0, 0], radius: 3, intensity: 1.0 });
  engine.enqueue({ element: 'water', position: [6, 0, 0], radius: 3, intensity: 1.0 });
  engine.enqueue({ element: 'storm', position: [6, 0, 0], radius: 3, intensity: 1.0 });
  engine.enqueue({ element: 'poison', position: [-6, 0, 0], radius: 3, intensity: 1.0 });
  engine.enqueue({ element: 'frost', position: [0, 0, 6], radius: 3, intensity: 1.0 });
  engine.step(0.1);

  assert.equal(overlay.sync(0, 0), true);
  assert.equal(overlay.uploads, 2);

  // Sample helper mapping world (wx, wz) -> pixel byte offset.
  const pxAt = (wx, wz) => {
    const px = Math.max(0, Math.min(31, Math.floor(((wx + 16) / 32) * 32)));
    const py = Math.max(0, Math.min(31, Math.floor(((wz + 16) / 32) * 32)));
    return (py * 32 + px) * 4;
  };

  // Fire at (0,0): elevated temperature (> 128) & burn/scorch in detail texture.
  const fOff = pxAt(0, 0);
  assert.ok(overlay._stateBytes[fOff] > 140, `expected hot red byte > 140, got ${overlay._stateBytes[fOff]}`);
  assert.ok(overlay._detailBytes[fOff] > 0 || overlay._detailBytes[fOff + 2] > 0);

  // Water+storm at (6,0): moisture (G) and electric surge (B) elevated.
  const wOff = pxAt(6, 0);
  assert.ok(overlay._stateBytes[wOff + 1] > 80);
  assert.ok(overlay._stateBytes[wOff + 2] > 50);

  // Poison at (-6,0): contamination (A) elevated.
  const pOff = pxAt(-6, 0);
  assert.ok(overlay._stateBytes[pOff + 3] > 60);

  // Frost at (0,6): temperature (< 128) and ice (detail G) elevated.
  const cOff = pxAt(0, 6);
  assert.ok(overlay._stateBytes[cOff] < 120);
  assert.ok(overlay._detailBytes[cOff + 1] > 40);

  // Overlay mode transitions.
  for (const mode of OVERLAY_MODES) {
    assert.equal(overlay.setMode(mode), mode);
  }
  assert.throws(() => overlay.setMode('invalid-mode'));

  overlay.dispose();
});

test('installWorldStateBridge exposes full JS API, replay verification, and Biome Triad adapter', () => {
  const combat = new CombatStateManager();
  const engine = createWorldStateEngine({ biomeId: 'arena' });
  const adapter = createBiomeTriadAdapter(engine);
  const bridge = new CastableWorldBridge({ manager: combat, engine });
  const recorder = new ReplayRecorder(engine);
  const overlay = new WorldStateOverlay(engine, { textureSize: 32, worldExtent: 16 });
  const fakeApp = { character: { position: { x: 0, y: 0, z: 0 } } };
  const fakeMatrix = {};

  const api = installWorldStateBridge(
    fakeApp,
    { engine, adapter, bridge, overlay, recorder, panel: null },
    { matrix: fakeMatrix }
  );

  assert.equal(fakeMatrix.worldState, api);
  assert.equal(api.interactions().length, INTERACTION_COUNT);
  assert.equal(api.biomes().length, BIOME_IDS.length);

  // Record a deterministic sequence through the bridge + UCSM.
  api.replay.start();
  api.setBiome('marsh');
  combat.submit({
    type: 'terrain-impact',
    ownerId: 'caster',
    abilityUid: 'collective/fireball',
    element: 'fire',
    position: [0, 0, 5],
    shape: { kind: 'disc', r: 3 }
  });
  combat.step(0.1);
  api.step(0.1);
  combat.submit({
    type: 'terrain-impact',
    ownerId: 'caster',
    abilityUid: 'collective/frost',
    element: 'frost',
    position: [3, 0, 5],
    shape: { kind: 'disc', r: 3 }
  });
  combat.step(0.1);
  api.step(0.1);
  const rec = api.replay.stop();

  const verified = api.replay.verify(rec);
  assert.equal(verified.ok, true);
  assert.equal(verified.actualHash, rec.finalHash);

  // Export/import Biome Triad surface-state@1 snapshot via bridge adapter.
  const surfSnap = api.adapter.exportSurfaceSnapshot();
  assert.equal(surfSnap.schema, 'biome-surface-state@1');
  assert.equal(surfSnap.biomeId, 'marsh');
  assert.ok(surfSnap.cells.length > 0);

  api.reset('arena');
  assert.equal(api.state().activeCells, 0);

  const imported = api.adapter.importSurfaceSnapshot(surfSnap);
  assert.equal(imported.biomeId, 'marsh');
  assert.ok(api.state().activeCells > 0);

  // Debug overlay control.
  assert.equal(api.debug.setOverlay('temperature'), 'temperature');
  assert.equal(api.debug.getOverlay(), 'temperature');

  bridge.dispose();
  overlay.dispose();
});

test('residue colors follow contamination type and clear between poison, void and blood casts', () => {
  const engine = createWorldStateEngine({ biomeId: 'arena' });
  const overlay = new WorldStateOverlay(engine, { textureSize: 32, worldExtent: 16 });
  const center = (16 * 32 + 16) * 4;
  const data = overlay.residueTexture.image.data;
  for (const [element, dominant] of [['poison', 1], ['void', 2], ['blood', 0]]) {
    engine.enqueue({ element, position: [0, 0, 0], radius: 3, intensity: 1.0 });
    engine.step(0.1);
    assert.ok(overlay.sync());
    const rgb = data.slice(center, center + 3);
    assert.ok(rgb[dominant] > 0 && rgb[dominant] === Math.max(...rgb), element);
    assert.ok(overlay._stateBytes[center + 3] > 0);
    if (element !== 'poison') assert.ok(rgb[dominant] > 3 * rgb[1], element);
    assert.equal(overlay.sync(), false);
    engine.reset();
    assert.ok(overlay.sync());
    assert.equal(data.some(Boolean), false, 'no residual tint after reset');
  }
  overlay.dispose();
});

test('ground binds the dose-weighted residue mirror across mixed cells and releases it on detach', () => {
  const engine = createWorldStateEngine({ biomeId: 'arena' });
  const overlay = new WorldStateOverlay(engine, { textureSize: 1, worldExtent: 1 });
  const ground = new Ground({ registerShadowCasterWithPatch() {} });
  const neutral = ground.uniforms.uWorldResidue.value;
  // The world origin samples equal parts of these two cells and two clean ones.
  Object.assign(engine.grid.getIndex(-1, 0), { contamination: 1, contaminationKind: 'blood' });
  Object.assign(engine.grid.getIndex(0, 0), { contamination: 0.5, contaminationKind: 'void' });
  ground.attachWorldState(overlay);
  ground.update(0);
  const tex = ground.uniforms.uWorldResidue.value;
  assert.equal(tex, overlay.residueTexture);
  assert.equal(overlay.stateTexture.image.data[3], Math.round(0.375 * 255));
  assert.deepEqual([...tex.image.data], [21, 2, 10, 13]);
  overlay.sync(engine.cellSize * 4, 0);
  assert.equal(tex.image.data.some(Boolean), false);
  ground.attachWorldState(null);
  assert.equal(ground.uniforms.uWorldResidue.value, neutral);
  overlay.dispose();
  ground.dispose();
});
