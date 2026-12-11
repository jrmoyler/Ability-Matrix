// Measures the shipping scheduler, graph, family evaluation and queue admission together.
import { performance } from 'node:perf_hooks';
import { cpus } from 'node:os';
import { ReactionEngine } from '../packs/sandbox/src/catalyst/engine.js';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';

const percentile = (values, q) => [...values].sort((a, b) => a - b)[Math.ceil(q * values.length) - 1];
function run(arrivals, ticks = 300, networked = false) {
  const engine = new ReactionEngine({seed: 50});
  const samples = [], stepSamples = [];
  let accepted = 0, resolved = 0, signatures = 0, peakQueue = 0, peakProducts = 0, descendants = 0;
  const cpu = process.cpuUsage();
  const heapStart = process.memoryUsage().heapUsed;
  const start = performance.now();
  for (let tick = 0; tick < ticks; tick++) {
    const begin = performance.now();
    for (let n = 0; n < arrivals; n++) {
      const index = tick * arrivals + n;
      const def = networked ? arc : SIGNATURE_REACTIONS[index % SIGNATURE_REACTIONS.length];
      const regionId = 'cell/' + index % 32;
      const receipt = engine.submit({eventId: 'impact/' + index, regionId, targetId: regionId,
        elements: def.inputs, context: {mode: 'sequential', targetKind: 'environment', parameters: def.conditions},
        ...(networked && {network:{[regionId]:['left','right'],left:['junction'],right:['junction']},
          regions:{left:{elements:['water']},right:{elements:['water']},junction:{elements:['water']}}})});
      accepted += Number(receipt.accepted);
    }
    const beforeStep = performance.now();
    const events = engine.step();
    stepSamples.push(performance.now()-beforeStep);
    descendants += events.filter(e => e.depth > 0).length;
    samples.push(performance.now() - begin);
    resolved += events.length;
    signatures += events.filter(e => e.resolution?.definition).length;
    const stats = engine.metrics();
    peakQueue = Math.max(peakQueue, stats.queued);
    peakProducts = Math.max(peakProducts, stats.activeProducts);
  }
  const elapsedMs = performance.now() - start;
  return {arrivals, ticks, offered: arrivals * ticks, accepted, resolved, signatures, descendants, peakQueue, peakProducts,
    stepP95Ms: percentile(stepSamples,.95), p50Ms: percentile(samples, .50), p95Ms: percentile(samples, .95), p99Ms: percentile(samples, .99),
    recordsPerWallSecond: resolved * 1000 / elapsedMs, cpuMicroseconds: process.cpuUsage(cpu),
    heapDeltaBytes: process.memoryUsage().heapUsed - heapStart, final: engine.metrics()};
}
const arc = SIGNATURE_REACTIONS.find(d => d.id === 'catalyst:storm:stepping-arc');
run(4, 60);
console.log(JSON.stringify({cpu: cpus()[0].model, node: process.version, seed: 50,
  workloads: [1, 8, 32, 96].map(arrivals => run(arrivals)),
  conductiveNetwork: [1, 8, 32].map(arrivals => run(arrivals, 300, true))}, null, 2));
