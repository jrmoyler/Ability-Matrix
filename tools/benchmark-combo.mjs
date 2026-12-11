// CPU simulation only. Run from the repository root with node tools/benchmark-combo.mjs.
import { Group, Vector3 } from 'three';
import { ComboSpectacle } from '../packs/sandbox/src/effects/ComboSpectacle.js';
import { ParticleEngine } from '../packs/sandbox/src/particles/ParticleEngine.js';
import { DecalSystem } from '../packs/sandbox/src/effects/GroundDecals.js';
import { BurstSystem } from '../packs/sandbox/src/effects/BurstSphere.js';
import { LightPool } from '../packs/sandbox/src/effects/LightPool.js';

const scene = new Group();
const app = {
  scene, elapsed: 0, camera: { position: new Vector3(0, 6, 12) },
  particles: new ParticleEngine(scene), decals: new DecalSystem(scene),
  bursts: new BurstSystem(scene), lights: new LightPool(scene), shake: { add() {} }
};
const fx = new ComboSpectacle(app);
const sequences = [
  [['earth', 'water'], ['fire']],
  [['earth', 'frost'], ['fire']],
  [['water', 'earth'], ['poison'], ['storm']],
  [['wind', 'earth'], ['fire'], ['storm']]
];
const updates = [], arrivals = [];
for (let run = 0; run < 60; run++) {
  fx.clear();
  app.decals.clear();
  app.bursts.clear();
  app.lights.reset();
  app.particles.reset();
  // Repeat the same four simultaneous scenes; discard ten warm-up runs.
  let seed = 45;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (let frame = 0; frame < 240; frame++) {
    if (frame % 60 === 0) {
      for (const [i, sequence] of sequences.entries()) {
        const elements = sequence[frame / 60];
        if (!elements) continue;
        const start = performance.now();
        fx.show(elements, { x: i * 20 });
        if (run >= 10 && frame > 0) arrivals.push(performance.now() - start);
      }
    }
    const start = performance.now();
    const dt = 1 / 60;
    app.elapsed += dt;
    fx.update(dt);
    app.decals.update(dt);
    app.bursts.update(dt);
    app.lights.update(dt);
    app.particles.flush();
    if (run >= 10) updates.push(performance.now() - start);
  }
}
function stats(times) {
  times.sort((a, b) => a - b);
  const quantile = p => +times[Math.floor(times.length * p)].toFixed(4);
  return { samples: times.length, medianMs: quantile(0.5), p95Ms: quantile(0.95) };
}
console.log(JSON.stringify({ updates: stats(updates), arrivals: stats(arrivals) }));
fx.dispose();
for (const system of [app.decals, app.bursts, app.lights, app.particles]) system.dispose();
