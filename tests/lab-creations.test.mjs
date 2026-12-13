// Every lab works the way the Foundry does: it makes something brand new,
// scores it out of 10, polishes it to the 8.5 bar, saves it to the one
// spellbook and casts it in the arena from there. Nothing below 8.5 is saved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { KINDS, list, saveCreation, creationUid } from '../packs/sandbox/src/foundry/creations.js';
import { QUALITY_BAR } from '../packs/sandbox/src/foundry/quality.js';
import * as R from '../packs/sandbox/src/catalyst/quality.js';
import * as M from '../packs/sandbox/src/metamorphosis/quality.js';
import * as D from '../packs/sandbox/src/sovereignty/quality.js';
import { REACTION_FAMILIES } from '../packs/sandbox/src/catalyst/families.js';
import { evaluateReaction, REACTION_GRAPH } from '../packs/sandbox/src/catalyst/graph.js';
import { ReactionEngine } from '../packs/sandbox/src/catalyst/engine.js';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';
import { MUTATION_GRAPH } from '../packs/sandbox/src/metamorphosis/graph.js';
import { runProbe } from '../packs/sandbox/src/metamorphosis/probes.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { DomainEngine } from '../packs/sandbox/src/sovereignty/engine.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { practiceEntries, creationEntries, castPractice, selectPractice, entryKind } from '../packs/sandbox/src/ui/practiceCatalog.js';

const memory = () => {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data };
};
let seed = 20261213;
const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = list => list[Math.floor(random() * list.length)];
const weights = criteria => criteria.reduce((n, c) => n + c.weight, 0);

test('every lab rubric is out of ten against the same 8.5 bar', () => {
  for (const Q of [R, M, D]) {
    assert.equal(Q.QUALITY_BAR, 8.5);
    assert.equal(weights(Q.CRITERIA), 10);
  }
  assert.equal(QUALITY_BAR, 8.5);
});

test('the spellbook store holds every kind in its own namespace and refuses anything below the bar', () => {
  const store = memory();
  assert.match(creationUid('reaction', 'Kiln Weld', 1), KINDS.reaction.pattern);
  assert.match(creationUid('mutation', 'Rime Fork', 1, 'frost'), KINDS.mutation.pattern);
  assert.match(creationUid('domain', 'Cinder Hearth', 1), KINDS.domain.pattern);
  assert.throws(() => saveCreation({ uid: 'catalyst:my-low', kind: 'reaction', score: 8.4, definition: {} }, { store }), /below the 8.5 bar/);
  assert.throws(() => saveCreation({ uid: 'catalyst:fire:kiln-rib', kind: 'reaction', score: 9, definition: {} }, { store }), /Not a spellbook creation/);
  // Tampered records (shipped ids, low scores) are skipped on read.
  store.setItem('ability-matrix/creations@1', JSON.stringify([
    { uid: 'domain/fire', kind: 'domain', score: 10, definition: {} },
    { uid: 'domain/my-low-1', kind: 'domain', score: 3, definition: {} },
    { uid: 'foundry/my-old-1', score: 9, graph: {} },
  ]));
  assert.deepEqual(list(store).map(r => [r.uid, r.kind]), [['foundry/my-old-1', 'spell']]);
});

test('Reaction Lab: every element and family makes a new reaction at or above the bar', () => {
  let lowest = 10;
  for (const element of ELEMENT_IDS) for (const family of REACTION_FAMILIES) {
    const card = R.refine(R.newReaction({ element, family, seed: 3 }));
    lowest = Math.min(lowest, card.score);
    assert.ok(card.score >= QUALITY_BAR, `${element}/${family} ${card.score} ${card.notes}`);
  }
  assert.ok(lowest >= QUALITY_BAR);
});

test('Reaction Lab: broken drafts are polished to the bar, never below it', () => {
  const edits = [
    d => { d.name = 'x'; }, d => { d.inputs = [d.element, d.element]; }, d => { d.combat.magnitude = 1; },
    d => { d.inhibitors = []; }, d => { d.durationTicks = 900; }, d => { d.presentation.form = 'nothing'; },
    d => { d.conditions = { moisture: 1 }; }, d => { d.environment.delta = 0; }, d => { d.products[0].id = 'kiln-rib'; },
    d => { delete d.combat; }, d => { d.family = 'nope'; },
  ];
  for (let i = 0; i < 120; i++) {
    const d = R.newReaction({ element: pick(ELEMENT_IDS), family: pick(REACTION_FAMILIES), seed: i });
    pick(edits)(d); pick(edits)(d);
    const out = R.refine(d, { seed: i });
    assert.ok(out.score >= QUALITY_BAR, `${i}: ${out.score} ${out.notes}`);
  }
  for (const junk of [null, {}, { element: 'void' }]) assert.ok(R.refine(junk).score >= QUALITY_BAR);
});

test('Reaction Lab: a saved reaction joins the live graph and really fires', () => {
  const store = memory();
  const draft = R.newReaction({ element: 'storm', family: 'cascade', seed: 5 });
  draft.name = 'x'; // below the bar until publish polishes it
  const { record, card } = R.publish(draft, { project: 'r1', store, now: 42 });
  assert.ok(card.score >= QUALITY_BAR);
  assert.match(record.uid, KINDS.reaction.pattern);
  assert.equal(R.publish(record.definition, { project: 'r1', store, now: 43 }).record.uid, record.uid, 'republishing replaces');
  assert.equal(list(store, 'reaction').length, 1);
  const loaded = R.load(record.uid, store);
  assert.ok(loaded);
  assert.equal(REACTION_GRAPH.lookup(record.uid)?.name, record.name);
  const result = evaluateReaction(record.definition.inputs.map(element => ({ element })), { targetKind: 'character' });
  assert.equal(result.reactionId, record.uid);
  // Engines built before the save see it too: evaluateReaction is stable.
  const engine = new ReactionEngine({ seed: 3 });
  engine.submit({ elements: record.definition.inputs, regionId: 'r', context: { targetKind: 'character' } });
  assert.ok(engine.step().some(r => r.resolution.reactionId === record.uid));
  // Shipped signatures are untouched by name and id.
  assert.equal(REACTION_GRAPH.lookup(SIGNATURE_REACTIONS[0].id).name, SIGNATURE_REACTIONS[0].name);
});

test('Mutation Lab: every element and family makes a new mutation at or above the bar', () => {
  for (const element of ELEMENT_IDS) for (const family of M.FAMILIES) {
    const made = M.newMutation({ element, family, seed: 2 });
    const card = M.refine(made.definition, made.probe);
    assert.ok(card.score >= QUALITY_BAR, `${element}/${family} ${card.score} ${card.notes}`);
  }
});

test('Mutation Lab: broken drafts are polished to the bar, never below it', () => {
  const edits = [
    d => { d.name = 'x'; }, d => { d.cost = { energy: 0.9, stability: 0.9 }; }, d => { d.params = { bogus: 1 }; },
    d => { d.deliveries = ['summon']; }, d => { d.visual = {}; }, d => { d.counterplay = { mechanism: 'pray', text: 'no' }; },
    d => { d.aftermath = { channel: 'moisture', delta: 0.9, every: 1 }; }, d => { d.when = { trigger: 'reaction', reaction: { product: ['nope'] } }; },
  ];
  for (let i = 0; i < 60; i++) {
    const made = M.newMutation({ element: pick(ELEMENT_IDS), family: pick(M.FAMILIES), seed: i });
    pick(edits)(made.definition);
    const out = M.refine(made.definition, made.probe, { seed: i });
    assert.ok(out.score >= QUALITY_BAR, `${i}: ${out.score} ${out.notes}`);
  }
  for (const junk of [null, {}, { element: 'void', family: 'fusion' }]) assert.ok(M.refine(junk, null).score >= QUALITY_BAR);
});

test('Mutation Lab: a saved mutation joins the live graph and triggers in its probe', () => {
  const store = memory();
  const made = M.newMutation({ element: 'frost', family: 'bifurcation', seed: 4 });
  const { record, card } = M.publish(made.definition, made.probe, { project: 'm1', store, now: 9 });
  assert.ok(card.score >= QUALITY_BAR);
  assert.match(record.uid, /^frost\/my-/);
  assert.ok(record.carrier, 'a real castable carries it in the arena');
  assert.ok(M.load(record.uid, store));
  assert.equal(MUTATION_GRAPH.lookup(record.uid)?.name, record.name);
  assert.ok(MUTATION_GRAPH.definitions.some(d => d.id === record.uid));
  assert.deepEqual(M.probeFor(record.uid), record.probe);
  const run = runProbe(record.uid, { registry: createGenomeRegistry(CASTABLES), probe: record.probe });
  assert.ok(run.success);
});

test('Domains: every element and family makes a new domain at or above the bar', () => {
  for (const element of ELEMENT_IDS) for (const family of D.FAMILIES) {
    const card = D.refine(D.newDomain({ element, family, seed: 2 }));
    assert.ok(card.score >= QUALITY_BAR, `${element}/${family} ${card.score} ${card.notes}`);
  }
});

test('Domains: broken drafts are polished to the bar, never below it', () => {
  const edits = [
    d => { d.rules = []; }, d => { d.cost = 5; }, d => { d.boundary = { kind: 'cylinder', r: 30 }; }, d => { d.contestable = false; },
    d => { d.rules = [d.rules[0]]; }, d => { d.name = 'x'; }, d => { d.duration = 5000; }, d => { d.rules = d.rules.map(r => ({ ...r, element: 'void' })); },
  ];
  for (let i = 0; i < 120; i++) {
    const d = D.newDomain({ element: pick(ELEMENT_IDS), family: pick(D.FAMILIES), seed: i });
    pick(edits)(d); pick(edits)(d);
    const out = D.refine(d, { seed: i });
    assert.ok(out.score >= QUALITY_BAR, `${i}: ${out.score} ${out.notes}`);
  }
  for (const junk of [null, {}, { element: 'void' }]) assert.ok(D.refine(junk).score >= QUALITY_BAR);
});

test('Domains: a saved domain is admitted and forms on the arena engine', () => {
  const store = memory();
  const { record, card } = D.publish(D.newDomain({ element: 'gravity', family: 'sovereign', seed: 1 }), { project: 'd1', store, now: 5 });
  assert.ok(card.score >= QUALITY_BAR);
  const loaded = D.load(record.uid, store);
  assert.equal(loaded.definition.id, record.uid);
  const engine = new DomainEngine({ seed: 1 });
  assert.ok(engine.create(loaded.definition, { ownerId: 'p', teamId: 'a', castId: 'c', origin: [0, 0, 0] }).ok);
  for (let i = 0; i < loaded.definition.formation + 2; i++) engine.step({ p: [0, 0, 0] });
  assert.ok(engine.instances.some(x => x.state === 'ACTIVE'));
});

test('one spellbook: signature domains are listed, every kind of creation casts from it', async () => {
  assert.equal(practiceEntries.filter(e => e.kind === 'domain').length, DOMAINS.length);
  const store = memory();
  const reaction = R.publish(R.newReaction({ element: 'fire', family: 'synthesis' }), { store, now: 1 }).record;
  const made = M.newMutation({ element: 'storm', family: 'fusion', seed: 1 });
  const mutation = M.publish(made.definition, made.probe, { store, now: 2 }).record;
  const domain = D.publish(D.newDomain({ element: 'holy', family: 'sanctuary' }), { store, now: 3 }).record;
  const entries = creationEntries(store);
  assert.deepEqual(entries.map(entryKind).sort(), ['domain', 'mutation', 'reaction']);
  for (const e of entries) assert.ok(e.score >= QUALITY_BAR);
  // The localStorage the page reads is the default store.
  globalThis.localStorage = store;
  try {
    const calls = [];
    const app = {
      combat: { enabled: false },
      mutationLab: { open() {}, loadCreation: id => calls.push(['open-mutation', id]), equip: id => (calls.push(['equip', id]), { ok: true }) },
      reactionLab: { open() {}, loadScenario: id => calls.push(['open-reaction', id]) },
      domainLab: { open() {}, load: id => calls.push(['open-domain', id]) },
      territory: { deploy: def => (calls.push(['deploy', def.id]), { ok: true }) },
    };
    const byKind = kind => entries.find(e => entryKind(e) === kind);
    // Reactions are queued on the live arena; with combat off the arena refuses with a reason.
    const r = await castPractice(app, byKind('reaction'));
    assert.equal(r.ok, false);
    assert.match(r.reason, /combat enabled/);
    assert.deepEqual(await castPractice(app, byKind('mutation')), { ok: true });
    assert.deepEqual(await castPractice(app, byKind('domain')), { ok: true });
    assert.deepEqual(await castPractice(app, practiceEntries.find(e => e.kind === 'domain')), { ok: true });
    selectPractice(app, byKind('reaction'));
    selectPractice(app, byKind('mutation'));
    selectPractice(app, byKind('domain'));
    assert.deepEqual(calls, [
      ['equip', mutation.uid], ['deploy', domain.uid], ['deploy', DOMAINS[0].id],
      ['open-reaction', reaction.uid], ['open-mutation', mutation.uid], ['open-domain', domain.uid],
    ]);
  } finally {
    delete globalThis.localStorage;
  }
});

test('every lab has a create, polish and save flow, and the page casts every lab entry', () => {
  const read = path => readFileSync(new URL('../packs/sandbox/src/' + path, import.meta.url), 'utf8');
  for (const [path, button] of [['catalyst/ReactionLab.js', 'New reaction'], ['metamorphosis/lab.js', 'New mutation'], ['sovereignty/lab.js', 'New domain']]) {
    const source = read(path);
    assert.ok(source.includes(button), path);
    assert.ok(source.includes('Add to spellbook'), path);
    assert.ok(source.includes('Polish to the bar'), path);
    assert.ok(source.includes("new CustomEvent('matrix:creations'"), path);
  }
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<option value="domain">Domains<\/option>/);
  assert.match(html, /send\(\{ matrix: 'openLab', uid: a\.uid, cast: true \}\)/);
  assert.match(html, /mutation: \{ pattern: \/\^\[a-z\]\+\\\/my-\[a-z0-9-\]\+\$\//);
});
