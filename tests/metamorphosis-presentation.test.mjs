import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { MetamorphosisPresentation } from '../packs/sandbox/src/metamorphosis/presentation.js';
import { PROBES, runProbe } from '../packs/sandbox/src/metamorphosis/probes.js';

import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';

const registry = createGenomeRegistry(CASTABLES);

test('Lab camera bounds include the actual lock target and both focused beam ends', () => {
  const view = new MetamorphosisPresentation(new Scene());
  try {
    for (const id of ['tech/smart-seeker', 'light/sightline-lock', 'light/lens-focus']) {
      const { carrier, successes } = runProbe(id, { registry });
      const sim = createSimulation({ genomes: registry, seed: 7 });
      sim.engine.arm('caster', [id]);
      const uid = sim.cast(carrier.uid, { castId: 'probe', direction: PROBES[id].carrier.direction ?? [0, 1] });
      sim.run(successes[0].tick);
      view.reset();
      view.sync(sim.engine, 1 / 30);
      const rec = view.records.get(uid);
      const points = view.focus();
      const includes = (x, z) => points.some(([px, pz]) => Math.hypot(px - x, pz - z) < .001);
      if (id === 'light/lens-focus') {
        const [x, , z] = rec.inst.origin;
        assert.ok(rec.len > 0 && includes(x, z));
        assert.ok(includes(x + rec.dir.x * rec.len, z + rec.dir.z * rec.len));
      } else {
        const target = view.positionOf(rec.morphInfo.detail.targetId);
        assert.ok(includes(target.x, target.z), id);
      }
    }
  } finally {
    view.dispose();
  }
});

test('Mutation presentation preserves probe hashes and finite bounds in both motion modes', () => {
  const view = new MetamorphosisPresentation(new Scene());
  try {
    for (const id of Object.keys(PROBES)) {
      const { sim, hashes } = runProbe(id, { registry });
      for (const still of [false, true]) {
        view.reset();
        view.reducedMotion = () => still;
        view.accept(sim.lastOutbox.presentation, { reactions: sim.records });
        view.sync(sim.engine, 1 / 30);
        for (const point of view.focus()) assert.ok(point.every(Number.isFinite), id);
        assert.deepEqual(sim.hashes(), hashes, id);
      }
    }
  } finally {
    view.dispose();
  }
});
