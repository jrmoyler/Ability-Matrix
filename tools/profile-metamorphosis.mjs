#!/usr/bin/env node
/**
 * Project Metamorphosis performance measurement (headless, Node).
 *
 * Measures, on this machine:
 *   1. every gameplay scenario: wall time and per-tick engine step time;
 *   2. a stress arena: N simultaneous casts with every compatible modifier
 *      armed, stepped through UCSM + Catalyst + Genesis for T ticks;
 *   3. the engine alone (null ports) at the instance budget.
 * Writes docs/phase-ii/project-metamorphosis/data/performance.json.
 *
 * These are CPU timings of the simulation in Node; GPU/frame timings of the
 * presentation are not measured here and physical-device targets are not
 * verified by this tool.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { SCENARIOS, runScenario } from '../packs/sandbox/src/metamorphosis/scenarios.js';
import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';
import { MutationEngine } from '../packs/sandbox/src/metamorphosis/engine.js';
import { MUTATION_GRAPH } from '../packs/sandbox/src/metamorphosis/graph.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const registry = createGenomeRegistry(CASTABLES);
const live = [...registry.values()].filter(g => g.runtime === 'live').sort((a, b) => (a.uid < b.uid ? -1 : 1));
const stats = xs => {
  const s = [...xs].sort((a, b) => a - b);
  const q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return { samples: s.length, mean: +(s.reduce((a, b) => a + b, 0) / s.length).toFixed(4), p50: +q(0.5).toFixed(4), p95: +q(0.95).toFixed(4), p99: +q(0.99).toFixed(4), max: +s[s.length - 1].toFixed(4) };
};

function scenarios() {
  for (const s of SCENARIOS) runScenario(s, { registry }); // warm-up
  return SCENARIOS.map(s => {
    const r = runScenario(s, { registry });
    const m = r.sim.engine.metrics;
    return { id: s.id, ticks: r.sim.engine.tick, wallMs: +r.ms.toFixed(3), engineMsPerTick: +(m.totalMs / Math.max(1, m.steps)).toFixed(4), maxStepMs: +m.maxStepMs.toFixed(4), mutations: r.stats.mutations, peakInstances: r.stats.peakInstances };
  });
}

function stress(casts, ticks) {
  const sim = createSimulation({ genomes: registry, seed: 11 });
  sim.engine.arm('caster', MUTATION_GRAPH.definitions.map(d => d.id));
  sim.engine.arm('rival', MUTATION_GRAPH.definitions.map(d => d.id));
  for (let i = 0; i < 4; i++) sim.seedWorld(['water', 'fire', 'storm', 'nature'][i], [-6 + i * 4, 0, 6], { radius: 3 });
  const engineMs = [], tickMs = [];
  let heapBefore = process.memoryUsage().heapUsed;
  for (let t = 0; t < ticks; t++) {
    if (t % 6 === 0) {
      for (let k = 0; k < Math.ceil(casts / 10); k++) {
        const g = live[(t * 7 + k * 13) % live.length];
        const rival = k % 3 === 2;
        sim.cast(g.uid, { castId: `s${t}-${k}`, ownerId: rival ? 'rival' : 'caster', position: rival ? [k % 5 - 2, 0, 14] : [k % 5 - 2, 0, 0], direction: rival ? [0, -1] : [0, 1] });
      }
    }
    if (t % 15 === 7) sim.react(['fire', 'water', 'wind', 'cosmic'][t % 4], ['nature', 'light', 'poison', 'gravity'][t % 4], [0, 0, 6]);
    const t0 = performance.now();
    sim.tick();
    tickMs.push(performance.now() - t0);
    engineMs.push(sim.engine.metrics.lastStepMs);
  }
  const heapAfter = process.memoryUsage().heapUsed;
  return {
    casts, ticks, engineStepMs: stats(engineMs), fullTickMs: stats(tickMs), peakInstances: sim.engine.stats.peakInstances, mutations: sim.engine.stats.mutations,
    peakGeneration: sim.engine.stats.peakDepth, refusals: sim.engine.stats.refusals, heapDeltaMB: +((heapAfter - heapBefore) / 1048576).toFixed(2)
  };
}

function engineOnly(count, ticks, coincident = false) {
  const engine = new MutationEngine({ genomeOf: uid => registry.get(uid), seed: 5, limits: { maxInstances: count } });
  engine.arm('caster', MUTATION_GRAPH.definitions.map(d => d.id));
  for (let i = 0; i < count; i++) {
    const g = live[i % live.length];
    engine.spawn({ uid: g.uid, castId: 'e' + i, position: coincident ? [0, 0, 0] : [(i % 16) - 8, 0, Math.floor(i / 16)], direction: [0, 1] });
  }
  const ms = [];
  for (let t = 0; t < ticks; t++) { engine.step(); engine.drain(); ms.push(engine.metrics.lastStepMs); }
  return { requestedInstances: count, spawned: engine.stats.spawned, ticks, stepMs: stats(ms), peakInstances: engine.stats.peakInstances, mutations: engine.stats.mutations };
}

const report = {
  schema: 'metamorphosis-performance@1',
  measured: new Date().toISOString(),
  machine: { node: process.version, platform: `${os.platform()} ${os.arch()}`, cpus: os.cpus().length, cpu: os.cpus()[0]?.model ?? 'unknown' },
  note: 'CPU timings of the headless simulation in Node on the machine above. Browser GPU/frame cost and physical-device targets are not measured here.',
  scenarios: scenarios(),
  stress: [stress(30, 300), stress(90, 300)],
  engineOnly: [engineOnly(64, 120), engineOnly(192, 120)]
};
if (process.argv.includes('--demiurge')) {
  report.coincident = engineOnly(192, 120, true);
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = 0;
} else {
const out = join(ROOT, 'docs/phase-ii/project-metamorphosis/data/performance.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ stress: report.stress.map(s => ({ casts: s.casts, engine: s.engineStepMs, tick: s.fullTickMs, peak: s.peakInstances, mutations: s.mutations })), engineOnly: report.engineOnly.map(e => ({ n: e.spawned, step: e.stepMs })) }, null, 1));
}
