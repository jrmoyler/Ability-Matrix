// Project Metamorphosis: emergent gameplay scenarios through UCSM, Catalyst and Genesis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { SCENARIOS, runScenario } from '../packs/sandbox/src/metamorphosis/scenarios.js';

const registry = createGenomeRegistry(CASTABLES);

test('metamorphosis scenarios: the required coverage exists', () => {
  const count = c => SCENARIOS.filter(s => s.categories.includes(c)).length;
  assert.ok(SCENARIOS.length >= 29, `${SCENARIOS.length} scenarios`);
  assert.ok(count('world') >= 12, 'world (Genesis + Catalyst) scenarios');
  assert.ok(count('ability') >= 10, 'ability × ability scenarios');
  assert.ok(count('lineage') >= 5, 'multi-generation lineage scenarios');
  assert.equal(new Set(SCENARIOS.map(s => s.id)).size, SCENARIOS.length);
});

test('metamorphosis scenarios: at least five reach three generations (root → child → grandchild)', () => {
  const deep = SCENARIOS.filter(s => s.categories.includes('lineage')).map(s => [s.id, runScenario(s, { registry }).maxGeneration]).filter(([, g]) => g >= 2);
  assert.ok(deep.length >= 5, `scenarios reaching generation 2 or deeper: ${JSON.stringify(deep)}`);
});

for (const scenario of SCENARIOS) {
  test(`metamorphosis scenario ${scenario.id}: ${scenario.title}`, () => {
    const r = runScenario(scenario, { registry });
    for (const c of r.checks) assert.ok(c.pass, `${c.label}: ${JSON.stringify(c.value)}`);
    if (scenario.expects === 'refusal') assert.equal(r.mutations.length, 0, 'a refusal scenario changes nothing');
    else assert.ok(r.mutations.length > 0, 'at least one mutation happened');
    if (scenario.categories.includes('lineage')) assert.ok(r.maxGeneration >= 1, 'a descendant generation exists');
    const replay = runScenario(scenario, { registry });
    assert.deepEqual(replay.hashes, r.hashes, 'replays to identical Metamorphosis, Genesis and Catalyst state');
    for (const rec of r.sim.engine.ledger.roots.values()) assert.ok(rec.damageSpent <= rec.damageCap, `${rec.rootId} damage bound`);
    assert.ok(r.stats.peakDepth <= r.sim.engine.limits.maxDepth);
  });
}
