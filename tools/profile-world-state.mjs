/**
 * Physical-device tier & runtime profiling benchmark for Project Genesis.
 *
 * Compares:
 *   1. Baseline UCSM-only simulation (600 ticks @ 30 Hz = 20 seconds of combat)
 *   2. UCSM + Project Genesis ElementalWorldEngine + CastableWorldBridge +
 *      WorldStateOverlay GPU buffer packing across all 3 device profiles
 *      (`desktop`, `tablet`, `mobile`).
 *
 * Usage: node tools/profile-world-state.mjs
 */
import os from 'node:os';
import { performance } from 'node:perf_hooks';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import {
  createWorldStateEngine,
  CastableWorldBridge,
  DEVICE_PROFILES
} from '../packs/sandbox/src/world/genesis/index.js';
import { WorldStateOverlay } from '../packs/sandbox/src/world/genesis/WorldStateOverlay.js';

const ELEMENTS = ['fire', 'water', 'storm', 'frost', 'poison', 'earth', 'nature', 'void', 'light', 'wind'];
const TICKS = 600;
const DT = 1 / 30;

function stats(samples) {
  const s = [...samples].sort((a, b) => a - b);
  const at = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))];
  const sum = s.reduce((a, b) => a + b, 0);
  return {
    meanMs: Number((sum / s.length).toFixed(4)),
    medianMs: Number(at(0.5).toFixed(4)),
    p95Ms: Number(at(0.95).toFixed(4)),
    p99Ms: Number(at(0.99).toFixed(4)),
    maxMs: Number(s[s.length - 1].toFixed(4))
  };
}

function runBaseline() {
  const csm = new CombatStateManager();
  const times = [];
  const mem0 = process.memoryUsage().heapUsed;
  for (let i = 0; i < TICKS; i++) {
    const t0 = performance.now();
    if (i % 6 === 0) {
      const element = ELEMENTS[i % ELEMENTS.length];
      csm.submit({
        type: 'terrain-impact',
        ownerId: 'caster',
        abilityUid: `collective/${element}`,
        element,
        position: [(i % 9) * 2 - 8, 0, ((i * 3) % 9) * 2 - 8],
        shape: { kind: 'disc', r: 3 }
      });
    }
    csm.advance();
    times.push(performance.now() - t0);
  }
  const heapDeltaKB = Number(((process.memoryUsage().heapUsed - mem0) / 1024).toFixed(1));
  return { label: 'baseline-ucsm-only', ticks: TICKS, ...stats(times), heapDeltaKB };
}

function runGenesisProfile(tier) {
  const prof = DEVICE_PROFILES[tier];
  const csm = new CombatStateManager();
  const engine = createWorldStateEngine({ biomeId: 'arena', maxCells: prof.maxCells });
  const bridge = new CastableWorldBridge({ manager: csm, engine });
  const overlay = new WorldStateOverlay(engine, {
    textureSize: prof.textureSize,
    worldExtent: prof.worldExtent
  });

  const tickTimes = [];
  const uploadTimes = [];
  const mem0 = process.memoryUsage().heapUsed;
  let peakCells = 0;

  for (let i = 0; i < TICKS; i++) {
    const t0 = performance.now();
    if (i % 6 === 0) {
      const element = ELEMENTS[i % ELEMENTS.length];
      csm.submit({
        type: 'terrain-impact',
        ownerId: 'caster',
        abilityUid: `collective/${element}`,
        element,
        position: [(i % 9) * 2 - 8, 0, ((i * 3) % 9) * 2 - 8],
        shape: { kind: 'disc', r: 3 }
      });
    }
    csm.advance();
    bridge.step(DT);
    tickTimes.push(performance.now() - t0);

    const u0 = performance.now();
    overlay.sync(0, 0);
    uploadTimes.push(performance.now() - u0);

    if (engine.cells.size > peakCells) peakCells = engine.cells.size;
  }

  const heapDeltaKB = Number(((process.memoryUsage().heapUsed - mem0) / 1024).toFixed(1));
  const m = engine.metrics();
  bridge.dispose();
  overlay.dispose();

  return {
    label: `genesis-${tier}`,
    profile: prof,
    ticks: TICKS,
    simTick: stats(tickTimes),
    texturePack: stats(uploadTimes),
    peakCells,
    finalCells: m.activeCells,
    evictions: m.evictions,
    totalInteractions: m.totalInteractions,
    stateHash: m.stateHash,
    heapDeltaKB
  };
}

const report = {
  host: {
    node: process.version,
    platform: `${os.platform()} ${os.arch()}`,
    cpus: os.cpus().length,
    cpuModel: os.cpus()[0]?.model ?? 'unknown',
    totalMemGiB: Number((os.totalmem() / 1024 ** 3).toFixed(2))
  },
  baseline: runBaseline(),
  profiles: {
    desktop: runGenesisProfile('desktop'),
    tablet: runGenesisProfile('tablet'),
    mobile: runGenesisProfile('mobile')
  }
};

console.log(JSON.stringify(report, null, 2));
