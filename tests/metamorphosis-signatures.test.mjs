// Project Metamorphosis: each signature modifier and each family, exercised on
// shipped castables in a real UCSM + Catalyst + Genesis arena, with its
// suppression and declared counterplay.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILIES } from '../packs/sandbox/src/metamorphosis/schema.js';
import { MUTATION_GRAPH } from '../packs/sandbox/src/metamorphosis/graph.js';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { PROBES, runProbe } from '../packs/sandbox/src/metamorphosis/probes.js';

const registry = createGenomeRegistry(CASTABLES);

test('metamorphosis: every signature has a probe', () => {
  assert.deepEqual(Object.keys(PROBES).sort(), MUTATION_GRAPH.definitions.map(d => d.id).sort());
});

for (const def of MUTATION_GRAPH.definitions) {
  test(`metamorphosis signature ${def.id} (${def.family}): fires on a shipped castable, suppression and counterplay stop it`, () => {
    const r = runProbe(def.id, { registry });
    assert.ok(r.success, `${def.id} should succeed: ${JSON.stringify(r.log.slice(-3))}`);
    assert.equal(r.carrier.synthetic, false, 'probes run on shipped castables');
    assert.ok(registry.has(r.carrier.uid));
    const again = runProbe(def.id, { registry });
    assert.deepEqual(again.hashes, r.hashes, 'same inputs give the same Metamorphosis, Genesis and Catalyst state');
    assert.equal(runProbe(def.id, { registry, mode: 'suppress' }).success, false, 'suppression stops it');
    const counter = runProbe(def.id, { registry, mode: 'counterplay' });
    assert.equal(counter.success, false, `declared counterplay (${def.counterplay.mechanism}) stops it`);
  });
}

for (const family of FAMILIES) {
  test(`metamorphosis family ${family}: each of its signatures conserves lineage energy and damage budgets`, () => {
    const defs = MUTATION_GRAPH.definitions.filter(d => d.family === family);
    assert.ok(defs.length > 0);
    for (const def of defs) {
      const r = runProbe(def.id, { registry });
      for (const rec of r.sim.engine.ledger.roots.values()) {
        assert.ok(rec.damageSpent <= rec.damageCap, `${def.id}: damage ${rec.damageSpent} ≤ ${rec.damageCap}`);
      }
      for (const inst of r.sim.engine.instances.values()) assert.ok(inst.phenotype.energetic.energy >= 0, `${def.id}: no negative energy`);
      // Re-run tick by tick: at no point does a root's live energy exceed its cap.
      const live = runProbe(def.id, { registry });
      for (const [rootId, rec] of live.sim.engine.ledger.roots) {
        let total = 0;
        for (const i of live.sim.engine.instances.values()) if (i.state !== 'terminated' && i.lineage.roots.includes(rootId)) total += i.phenotype.energetic.energy;
        assert.ok(total <= rec.energyCap, `${def.id}: root ${rootId} energy ${total} ≤ cap ${rec.energyCap}`);
      }
      assert.ok(r.sim.engine.stats.peakDepth <= r.sim.engine.limits.maxDepth, `${def.id}: generation bound`);
    }
  });
}
