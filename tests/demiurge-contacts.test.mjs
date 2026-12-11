import test from 'node:test';
import assert from 'node:assert/strict';
import { SpatialHash } from '../packs/sandbox/src/metamorphosis/spatial.js';
import { MutationEngine } from '../packs/sandbox/src/metamorphosis/engine.js';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { MUTATION_GRAPH } from '../packs/sandbox/src/metamorphosis/graph.js';

test('Demiurge: spatial sweep deduplicates multi-cell contacts and emits stable ordered pairs across bit boundaries', () => {
  const hash = new SpatialHash(2);
  const ids = Array.from({ length: 192 }, (_, i) => 's' + i).sort();
  const expected = [];
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) expected.push([ids[i], ids[j]]);
  }
  for (const order of [ids, [...ids].reverse()]) {
    hash.clear();
    // The same ID can appear in the same bucket multiple times when a
    // footprint crosses both axes. One physical pair must trigger once.
    for (const id of order) hash.insert(id, { kind: 'disc', x: 0, z: 0, r: 3 });
    hash.insert('distant', { kind: 'disc', x: 7, z: 7, r: 1 });
    assert.deepEqual(hash.pairs(), expected);
  }
});

test('Demiurge: the original 192-instance stress grid preserves the mutation count and exact replay after restore', () => {
  const registry = createGenomeRegistry(CASTABLES);
  const live = [...registry.values()].filter(g => g.runtime === 'live').sort((a, b) => a.uid < b.uid ? -1 : 1);
  const engine = new MutationEngine({ genomeOf: uid => registry.get(uid), seed: 5 });
  engine.arm('caster', MUTATION_GRAPH.definitions.map(d => d.id));
  for (let i = 0; i < 192; i++) {
    assert.ok(engine.spawn({ uid: live[i % live.length].uid, castId: 'e' + i, position: [(i % 16) - 8, 0, Math.floor(i / 16)] }));
  }
  const run = n => {
    for (let i = 0; i < n; i++) {
      engine.step();
      engine.drain();
    }
  };
  run(10);
  const checkpoint = engine.snapshot();
  run(110);
  const end = engine.snapshot();
  // Verified against the original broad phase with the revised Rime Dendrite definition.
  assert.equal(end.stats.mutations, 284);
  assert.equal(end.stats.peakInstances, 192);
  engine.restore(checkpoint);
  run(110);
  assert.deepEqual(engine.snapshot(), end);
});
