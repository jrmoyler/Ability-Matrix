// Project Metamorphosis: schema, graph, genomes and the compatibility matrix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { FAMILIES, CHANNELS, SchemaError } from '../packs/sandbox/src/metamorphosis/schema.js';
import { MUTATION_GRAPH, createMutationGraph, validateMutation, requiredChannels } from '../packs/sandbox/src/metamorphosis/graph.js';
import { SIGNATURE_MUTATIONS } from '../packs/sandbox/src/metamorphosis/signatures.js';
import { FAMILY_DEFINITIONS, validateFamilyParams } from '../packs/sandbox/src/metamorphosis/families.js';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry, syntheticGenome, validateGenome } from '../packs/sandbox/src/metamorphosis/genome.js';
import { createInstance } from '../packs/sandbox/src/metamorphosis/instance.js';
import { compatibilityMatrix } from '../packs/sandbox/src/metamorphosis/compatibility.js';

const registry = createGenomeRegistry(CASTABLES);
const ROOT = new URL('..', import.meta.url);

test('metamorphosis: 46 signature modifiers, one intrinsic and one reactive per element', () => {
  assert.equal(ELEMENT_IDS.length, 23);
  assert.equal(MUTATION_GRAPH.definitions.length, 46);
  for (const element of ELEMENT_IDS) {
    const mine = MUTATION_GRAPH.definitions.filter(d => d.element === element);
    assert.deepEqual(mine.map(d => d.kind).sort(), ['intrinsic', 'reactive'], element);
  }
});

test('metamorphosis: all fifteen families are used and every definition stays inside its family channels', () => {
  assert.equal(FAMILIES.length, 15);
  const used = new Set(MUTATION_GRAPH.definitions.map(d => d.family));
  for (const f of FAMILIES) {
    assert.ok(FAMILY_DEFINITIONS[f], `family ${f} is implemented`);
    assert.ok(used.has(f), `family ${f} is used by a signature`);
  }
  for (const d of MUTATION_GRAPH.definitions) {
    for (const c of d.channels) assert.ok(CHANNELS.includes(c), `${d.id} channel ${c}`);
    for (const c of requiredChannels(d)) assert.ok(d.channels.includes(c), `${d.id} declares ${c}`);
    assert.ok(d.counterplay.text.length > 20, `${d.id} counterplay text`);
    assert.ok(d.visual?.motif, `${d.id} visual motif`);
  }
});

test('metamorphosis: definitions are frozen and malformed ones are refused', () => {
  const def = MUTATION_GRAPH.lookup(SIGNATURE_MUTATIONS[0].id);
  assert.ok(Object.isFrozen(def) && Object.isFrozen(def.params));
  assert.throws(() => validateMutation({ ...structuredClone(SIGNATURE_MUTATIONS[0]), family: 'teleportation' }), SchemaError);
  // Channels are derived from the family and its parameters; a
  // parameter it does not read (or one writing a channel it does not own) is refused.
  const absorb = structuredClone(SIGNATURE_MUTATIONS.find(d => d.family === 'absorption'));
  assert.throws(() => validateMutation({ ...absorb, params: { ...absorb.params, lifeTicks: 30 } }), /no parameter lifeTicks|may not write channel temporal/);
  assert.throws(() => createMutationGraph([...SIGNATURE_MUTATIONS, SIGNATURE_MUTATIONS[0]]), /duplicate/);
  for (const f of FAMILIES) assert.throws(() => validateFamilyParams(f, { bogus: true }, f), `${f} refuses empty params`);
});

test('metamorphosis: genomes come from the shipped presets and are never mutated by instances', () => {
  assert.equal(registry.size, 423);
  for (const g of registry.values()) {
    validateGenome(g);
    assert.ok(Object.isFrozen(g), g.uid);
    assert.ok(ELEMENT_IDS.includes(g.element), g.uid);
  }
  const g = registry.get('atlas/chakram');
  const before = JSON.stringify(g);
  const inst = createInstance(g, { id: 'm:t', castId: 't', casterId: 'c', ownerId: 'c', teamId: 'player', tick: 0, position: [0, 0, 0], direction: [0, 1] });
  inst.phenotype.energetic.energy = 1;
  inst.phenotype.kinetic.speed = 999;
  assert.equal(JSON.stringify(g), before);
  assert.notEqual(inst.genomeUid, undefined);
  assert.throws(() => validateGenome({ ...syntheticGenome({}), element: 'plasma' }));
});

test('metamorphosis: the committed compatibility matrix is what the runtime registry computes', () => {
  const committed = JSON.parse(readFileSync(new URL('docs/phase-ii/project-metamorphosis/data/compatibility.json', ROOT), 'utf8'));
  const live = compatibilityMatrix(registry, CASTABLES);
  assert.deepEqual(committed.summary, live.summary);
  assert.deepEqual(committed.modifiers, live.modifiers);
  assert.equal(committed.rows.length, live.rows.length);
  for (let i = 0; i < live.rows.length; i++) assert.equal(committed.rows[i].codes, live.rows[i].codes, live.rows[i].uid);
  const t = live.summary.totals;
  assert.equal(t.supported + t.conditional + t.unsupported + t['not-validated'], 423 * 46);
  assert.ok(t.supported > 0 && t.conditional > 0 && t.unsupported > 0);
  execFileSync(process.execPath, ['tools/build-metamorphosis.mjs', '--check'], { cwd: new URL('.', ROOT) });
});

test('metamorphosis: cinematic castables are reported not-validated, never supported', () => {
  for (const g of registry.values()) {
    if (g.runtime !== 'cinematic') continue;
    for (const d of MUTATION_GRAPH.definitions) assert.notEqual(MUTATION_GRAPH.staticEligibility(d, g).status, 'supported', `${g.uid} × ${d.id}`);
  }
});
