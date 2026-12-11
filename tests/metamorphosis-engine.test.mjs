// Project Metamorphosis: engine guarantees — isolation of unmutated casts,
// determinism and replay, lineage safety, combat authority, external contracts
// and the Spell Foundry handoff.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry, syntheticGenome } from '../packs/sandbox/src/metamorphosis/genome.js';
import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';
import { MutationEngine } from '../packs/sandbox/src/metamorphosis/engine.js';
import { LineageLedger, DEFAULT_LIMITS } from '../packs/sandbox/src/metamorphosis/lineage.js';
import { createInstance } from '../packs/sandbox/src/metamorphosis/instance.js';
import { SCENARIOS, runScenario } from '../packs/sandbox/src/metamorphosis/scenarios.js';
import { runProbe } from '../packs/sandbox/src/metamorphosis/probes.js';
import { METAMORPHOSIS_CONTRACTS, readMetamorphosisContract, biomeObservation, casterProfile, applyCasterProfile, collisionContact, encounterPolicy } from '../packs/sandbox/src/metamorphosis/contracts.js';
import { FOUNDRY_DRAFT_SCHEMA, compileFoundryDraft } from '../packs/sandbox/src/metamorphosis/foundry.js';
import { SNAPSHOT_VERSION } from '../packs/sandbox/src/metamorphosis/schema.js';

const registry = createGenomeRegistry(CASTABLES);
const FIRE_BOLT = [...registry.values()].find(g => g.element === 'fire' && g.delivery === 'projectile' && g.runtime === 'live').uid;
const combatState = sim => JSON.stringify([...sim.manager.entities.values()].map(e => [e.id, e.health, e.alive, e.statuses.map(s => s.id ?? s.kind ?? s)]));

test('metamorphosis: an unmutated cast under live authority changes nothing in UCSM, Genesis or Catalyst', () => {
  const withCast = createSimulation({ genomes: registry, authority: 'mutated' });
  const without = createSimulation({ genomes: registry, authority: 'mutated' });
  assert.ok(withCast.cast(FIRE_BOLT, { castId: 'plain', targetId: 'dummy-a' }));
  let hits = 0, deposits = 0, reactions = 0;
  for (let i = 0; i < 60; i++) {
    withCast.tick(); without.tick();
    hits += withCast.engine.stats.hits; deposits += withCast.engine.stats.deposits; reactions += withCast.engine.stats.reactionsSubmitted;
  }
  assert.equal(hits + deposits + reactions, 0);
  assert.equal(combatState(withCast), combatState(without));
  assert.equal(withCast.world.stateHash(), without.world.stateHash());
  assert.equal(withCast.catalyst.engine.stateHash(), without.catalyst.engine.stateHash());
});

test('metamorphosis: a mutated cast takes over authority and the host is told once', () => {
  const r = runProbe('fire/ignition-front', { registry });
  const transfers = [];
  const sim = createSimulation({ genomes: registry, authority: 'mutated' });
  sim.engine.arm('caster', ['fire/ignition-front']);
  const id = sim.cast(r.carrier.uid, { castId: 'hot' });
  for (let i = 0; i < 20; i++) {
    sim.tick();
    transfers.push(...sim.lastOutbox.presentation.filter(p => p.kind === 'transfer'));
    if (sim.engine.stats.mutations === 0) assert.equal(sim.engine.stats.hits, 0, 'no hits before the hand-over');
  }
  assert.ok(sim.engine.stats.mutations > 0, 'the front formed on dry ground');
  assert.ok(sim.engine.ledger.root(id).transferred, 'root marked transferred');
  assert.equal(transfers.length, 1, 'one transfer event per cast');
});

test('metamorphosis: duplicate spawns, duplicate reaction records and duplicate external contacts are refused', () => {
  const sim = createSimulation({ genomes: registry });
  assert.ok(sim.cast(FIRE_BOLT, { castId: 'x' }));
  assert.equal(sim.cast(FIRE_BOLT, { castId: 'x' }), null);
  assert.equal(sim.engine.stats.refusals['duplicate-event'], 1);
  const record = { eventId: 'r1', rootId: 'r1', tick: 1, position: [0, 0, 0], resolution: { definition: { id: 'wick', family: 'f', element: 'fire' }, products: [], consequence: { activated: true } } };
  sim.engine.observeReaction(record);
  sim.engine.observeReaction(record);
  assert.equal(sim.engine.inbox.length, 1);
  sim.cast(FIRE_BOLT, { castId: 'y', position: [1, 0, 0] });
  const c = { accepted: true, eventId: 'c1', a: 'm:x', b: 'm:y', relation: 'ally' };
  assert.equal(sim.engine.injectContact(c), true);
  assert.equal(sim.engine.injectContact(c), false);
});

test('metamorphosis: a cancelled cast is never resurrected and its pending charges are interrupted', () => {
  const sim = createSimulation({ genomes: registry });
  sim.cast(FIRE_BOLT, { castId: 'gone' });
  sim.tick();
  assert.equal(sim.engine.cancel('gone'), 1);
  assert.equal(sim.cast(FIRE_BOLT, { castId: 'gone' }), null, 'the same cast id cannot come back');
  sim.run(5);
  assert.equal(sim.engine.instances.has('m:gone'), false);
  assert.equal(sim.engine.cancel('gone'), 0);
});

test('metamorphosis: invulnerability and elemental immunity are never bypassed', () => {
  const r = runProbe('force/overpressure', { registry, mode: 'counterplay' });
  assert.equal(r.success, false);
  const sim = createSimulation({ genomes: registry });
  for (const e of sim.manager.entities.values()) if (e.teamId === 'opponents') e.invulnerable = true;
  const before = combatState(sim);
  sim.cast(FIRE_BOLT, { castId: 'shot', targetId: 'dummy-a' });
  sim.run(40);
  assert.equal(combatState(sim), before);
  assert.ok((sim.engine.stats.refusals['combat-protection'] ?? 0) > 0);
  const immune = createSimulation({ genomes: registry });
  immune.manager.entities.get('dummy-a').tags = ['immune:fire'];
  immune.cast(FIRE_BOLT, { castId: 'shot', targetId: 'dummy-a' });
  immune.run(40);
  assert.equal(immune.manager.entities.get('dummy-a').health, 5);
});

test('metamorphosis: kill credit is granted once per target per lineage', () => {
  const sim = createSimulation({ genomes: registry });
  const id = sim.cast(FIRE_BOLT, { castId: 'k' });
  assert.equal(sim.engine.confirmHit({ instanceId: id, targetId: 'dummy-a', killed: true }), true);
  assert.equal(sim.engine.confirmHit({ instanceId: id, targetId: 'dummy-a', killed: true }), false);
  assert.equal(sim.engine.stats.kills, 1);
});

test('metamorphosis: fusion loops, depth and descendant limits are enforced by the ledger', () => {
  const ledger = new LineageLedger(DEFAULT_LIMITS);
  const mk = id => createInstance(registry.get(FIRE_BOLT), { id, castId: id, casterId: 'c', ownerId: 'c', teamId: 'player', tick: 0, position: [0, 0, 0], direction: [0, 1] });
  const a = mk('a'), b = mk('b');
  ledger.addRoot(a, 0); ledger.addRoot(b, 0);
  const a1 = mk('a1'), a2 = mk('a2');
  ledger.addChild(a1, ['a'], 1); ledger.addChild(a2, ['a'], 1);
  assert.equal(ledger.admit(['a1', 'a2'], 2), 'fusion-loop', 'two branches of one lineage may not re-merge');
  assert.equal(ledger.admit(['a1', 'a'], 2), 'fusion-loop', 'a node may not fuse with its ancestor');
  assert.equal(ledger.admit(['a1', 'b'], 2), null, 'different lineages may fuse');
  assert.equal(ledger.admit(['a1'], DEFAULT_LIMITS.maxDepth + 1), 'max-lineage-depth');
  const tight = new LineageLedger({ ...DEFAULT_LIMITS, maxDescendantsPerRoot: 1 });
  tight.addRoot(mk('t'), 0); tight.addChild(mk('t1'), ['t'], 1);
  assert.equal(tight.admit(['t'], 1), 'max-descendants-per-root');
});

test('metamorphosis: snapshot and restore replay to the same state', () => {
  const scenario = SCENARIOS.find(s => s.id === 'fork-then-accrete');
  const full = runScenario(scenario, { registry });
  const sim = createSimulation({ genomes: registry });
  sim.engine.arm('caster', ['storm/leader-fork']);
  sim.cast(FIRE_BOLT, { castId: 'a' });
  sim.run(5);
  const snap = sim.engine.snapshot();
  assert.equal(snap.version, SNAPSHOT_VERSION);
  const hash = sim.engine.stateHash();
  sim.run(10);
  const after = sim.engine.stateHash();
  sim.engine.restore(snap);
  assert.equal(sim.engine.stateHash(), hash);
  const other = new MutationEngine({ genomeOf: uid => registry.get(uid), seed: 99 });
  assert.throws(() => other.restore(snap), /Incompatible/);
  assert.notEqual(after, hash);
  assert.ok(full.passed);
});

test('metamorphosis: the clock is frame-rate independent', () => {
  const run = (fps, seconds) => {
    const engine = new MutationEngine({ genomeOf: uid => registry.get(uid), seed: 3 });
    engine.spawn({ uid: FIRE_BOLT, castId: 'c' });
    for (let i = 0; i < fps * seconds; i++) engine.advance(1 / fps);
    return { tick: engine.tick, hash: engine.stateHash() };
  };
  const a = run(30, 1), b = run(60, 1), c = run(144, 1);
  assert.equal(a.tick, 30); assert.equal(b.tick, 30); assert.equal(c.tick, 30);
  assert.equal(a.hash, b.hash); assert.equal(b.hash, c.hash);
  const engine = new MutationEngine({ genomeOf: uid => registry.get(uid) });
  assert.equal(engine.advance(5), 8, 'a long hitch is capped at 8 steps');
  assert.throws(() => engine.advance(-1), RangeError);
});

test('metamorphosis: the cross-system causal chain is bounded', () => {
  const sim = createSimulation({ genomes: registry, limits: { maxCausalDepth: 1 } });
  sim.engine.causal.set('deep', 1);
  sim.engine.observeReaction({ eventId: 'deep-child', rootId: 'deep', tick: 1, position: [0, 0, 0], resolution: { definition: { id: 'x', family: 'f', element: 'fire' }, products: [], consequence: { activated: true } } });
  assert.equal(sim.engine.inbox[0].causalDepth, 1);
  // Every scenario keeps Catalyst records it caused within the limit.
  for (const s of SCENARIOS) {
    const r = runScenario(s, { registry });
    for (const depth of r.sim.engine.causal.values()) assert.ok(depth <= r.sim.engine.limits.maxCausalDepth, `${s.id}`);
  }
});

test('metamorphosis: external engine contracts are strict and versioned', () => {
  const biome = { schema: METAMORPHOSIS_CONTRACTS.biome, regionId: 'marsh', material: 'peat', element: 'water', temperature: 0.2, moisture: 0.9, conductivity: 0.4, saturation: 0.8, contamination: 0, stability: 0.6, volatility: 0.1 };
  assert.equal(biomeObservation(biome).parameters.moisture, 0.9);
  assert.throws(() => readMetamorphosisContract('biome', { ...biome, schema: 'biome-triad/metamorphosis@2' }), /version/);
  assert.throws(() => readMetamorphosisContract('biome', { ...biome, extra: 1 }), /Ambiguous/);
  assert.throws(() => readMetamorphosisContract('biome', { ...biome, moisture: 2 }), /Invalid/);
  assert.throws(() => readMetamorphosisContract('nope', {}), /Unknown/);
  const profile = casterProfile(
    { schema: METAMORPHOSIS_CONTRACTS.character, entityId: 'caster', mutationResistance: 0.3, modifiers: ['fire/ignition-front'], immuneElements: [] },
    [{ schema: METAMORPHOSIS_CONTRACTS.equipment, entityId: 'caster', itemId: 'ring', grantsModifiers: ['storm/leader-fork'], resistanceBonus: 0.2 }]);
  assert.deepEqual(profile.modifiers, ['fire/ignition-front', 'storm/leader-fork']);
  assert.throws(() => casterProfile(
    { schema: METAMORPHOSIS_CONTRACTS.character, entityId: 'caster', mutationResistance: 0, modifiers: [], immuneElements: [] },
    [{ schema: METAMORPHOSIS_CONTRACTS.equipment, entityId: 'rival', itemId: 'ring', grantsModifiers: [], resistanceBonus: 0 }]), /belongs to/);
  const sim = createSimulation({ genomes: registry });
  applyCasterProfile(sim.engine, profile);
  const id = sim.cast(FIRE_BOLT, { castId: 'p' });
  assert.equal(sim.engine.instances.get(id).phenotype.energetic.resistance >= 500, true);
  sim.cast(FIRE_BOLT, { castId: 'q', position: [2, 0, 0] });
  const contact = collisionContact(sim.engine, { schema: METAMORPHOSIS_CONTRACTS.collision, eventId: 'e1', instanceId: 'm:p', otherInstanceId: 'm:q', position: [1, 0, 0], tick: 1, allowed: true });
  assert.equal(contact.accepted, true);
  assert.equal(collisionContact(sim.engine, { schema: METAMORPHOSIS_CONTRACTS.collision, eventId: 'e2', instanceId: 'm:p', otherInstanceId: 'm:none', position: [1, 0, 0], tick: 1, allowed: true }).accepted, false);
  const policy = encounterPolicy({ schema: METAMORPHOSIS_CONTRACTS.encounter, encounterId: 'boss', tick: 0, enabled: true, allowedFamilies: ['bifurcation'], maxGeneration: 2 });
  assert.ok(policy.modifiers.length > 0 && policy.limits.maxDepth === 2);
  assert.throws(() => encounterPolicy({ schema: METAMORPHOSIS_CONTRACTS.encounter, encounterId: 'boss', tick: 0, enabled: true, allowedFamilies: [], maxGeneration: 9 }), /Invalid/);
});

test('metamorphosis: Spell Foundry drafts are validated and session-only', () => {
  const { genome, graph, modifiers } = compileFoundryDraft({ schema: FOUNDRY_DRAFT_SCHEMA, castable: { uid: 'foundry/ember-dart', element: 'fire', delivery: 'projectile' }, modifiers: ['fire/ignition-front'] });
  assert.equal(genome.uid, 'foundry/ember-dart');
  assert.ok(graph.lookup('fire/ignition-front'));
  assert.deepEqual(modifiers, ['fire/ignition-front']);
  assert.throws(() => compileFoundryDraft({ schema: FOUNDRY_DRAFT_SCHEMA, castable: { uid: 'casting/dragon', element: 'fire', delivery: 'projectile' } }));
  assert.throws(() => compileFoundryDraft({ schema: FOUNDRY_DRAFT_SCHEMA, castable: { uid: 'foundry/x', element: 'fire', delivery: 'projectile' }, modifiers: ['fire/nope'] }));
  assert.throws(() => compileFoundryDraft({ schema: 'x', castable: {} }));
  const sim = createSimulation({ genomes: registry });
  sim.register(genome);
  assert.ok(sim.cast('foundry/ember-dart', { castId: 'draft' }).startsWith('m:'));
  assert.equal(registry.has('foundry/ember-dart'), false, 'a draft never enters the shipped registry');
});

test('metamorphosis: synthetic genomes used by the Lab live outside shipped packs', () => {
  const g = syntheticGenome({});
  assert.equal(g.pack, 'lab');
  assert.equal(registry.has(g.uid), false);
});
