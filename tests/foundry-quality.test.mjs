import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLUEPRINTS, PRESETS, ROLES, generate, variant } from '../packs/sandbox/src/foundry/content.js';
import { compile, makeGraph } from '../packs/sandbox/src/foundry/compiler.js';
import { CRITERIA, QUALITY_BAR, refine, score } from '../packs/sandbox/src/foundry/quality.js';
import { KEY, list, load, publish, remove } from '../packs/sandbox/src/foundry/creations.js';
import { attachFoundry, registerCreation, liveSlots } from '../packs/sandbox/src/foundry/live.js';
import { creationEntries, practiceEntries, selectPractice } from '../packs/sandbox/src/ui/practiceCatalog.js';
import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';
import { TerritoryHost } from '../packs/sandbox/src/sovereignty/host.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';

const memory = () => {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data };
};
const blank = () => makeGraph({ uid: 'foundry/spell-1', damage: 0.5 });

test('the rubric is out of ten and the bar is 8.5', () => {
  assert.equal(QUALITY_BAR, 8.5);
  assert.equal(CRITERIA.reduce((n, c) => n + c.weight, 0), 10);
  const card = score(BLUEPRINTS[0]);
  assert.ok(card.score >= 0 && card.score <= 10);
  assert.equal(card.criteria.length, CRITERIA.length);
  for (const c of card.criteria) assert.ok(c.points >= 0 && c.points <= c.weight, c.key);
});

test('a graph that does not compile scores zero and is never refined into the spellbook', () => {
  const broken = blank();
  broken.nodes = broken.nodes.filter(n => n.type !== 'output');
  const card = score(broken);
  assert.equal(card.score, 0);
  assert.equal(card.pass, false);
  const store = memory();
  assert.throws(() => publish(broken, { store }), /below the 8.5 bar/);
  assert.deepEqual(list(store), []);
});

test('a blank graph starts below the bar and is refined above it', () => {
  assert.ok(score(blank()).score < QUALITY_BAR);
  const r = refine(blank());
  assert.ok(r.score >= QUALITY_BAR, String(r.score));
  assert.ok(r.changes.length > 0);
  compile(r.graph);
});

test('every shipped blueprint and template refines to at least 8.5 and still compiles', () => {
  for (const graph of [...BLUEPRINTS, ...PRESETS]) {
    const r = refine(graph);
    assert.ok(r.score >= QUALITY_BAR, compile(graph).definition.uid + ' ' + r.score);
    assert.ok(compile(r.graph).hash);
  }
});

test('generated drafts for every element and role refine to at least 8.5', () => {
  const complexities = ['simple', 'standard', 'advanced'];
  let i = 0;
  const cases = [
    ...ELEMENT_IDS.map(element => ({ element, role: ROLES[i++ % ROLES.length], complexity: complexities[i % 3] })),
    ...ROLES.map(role => ({ element: ELEMENT_IDS[i++ % ELEMENT_IDS.length], role, complexity: complexities[i % 3] })),
  ];
  for (const options of cases) {
    const draft = generate({ seed: options.element + options.role, ...options });
    const r = refine(draft);
    assert.ok(r.score >= QUALITY_BAR, JSON.stringify(options) + ' ' + r.score + ' ' + r.notes.join('; '));
    const again = refine(variant(r.graph, { seed: 3 }));
    assert.ok(again.score >= QUALITY_BAR, 'variant of ' + JSON.stringify(options));
  }
});

test('refinement repairs casts that never land: event triggers, slow clocks and reservations', () => {
  const base = { uid: 'foundry/probe', name: 'Probe', damage: 0.4, delivery: 'tether', target: 'enemy' };
  for (const extra of [{ activation: 'event' }, { duration: 60, interval: 120, repeat: 3, activation: 'channel', channelCost: 1 }, { reserve: 80, energy: 20 }]) {
    const graph = makeGraph({ ...base, ...extra });
    const r = refine(graph);
    assert.ok(r.score >= QUALITY_BAR, JSON.stringify(extra) + ' ' + r.score + ' ' + r.notes.join('; '));
    assert.equal(r.criteria.find(c => c.key === 'impact').points, 1.5, JSON.stringify(extra));
  }
});

test('publish saves only at or above the bar, in its own namespace, and republishing replaces', () => {
  const store = memory();
  const { record, card } = publish(BLUEPRINTS[0], { project: 'p1', store, now: 1000 });
  assert.ok(card.score >= QUALITY_BAR && record.score >= QUALITY_BAR);
  assert.match(record.uid, /^foundry\/my-[a-z0-9-]+$/);
  assert.notEqual(record.uid, compile(BLUEPRINTS[0]).definition.uid);
  assert.equal(compile(record.graph).definition.uid, record.uid);
  assert.equal(list(store).length, 1);
  const again = publish(BLUEPRINTS[1], { project: 'p1', store, now: 2000 });
  assert.equal(again.record.uid, record.uid);
  assert.equal(list(store).length, 1);
  publish(blank(), { project: 'p2', store, now: 3000 });
  assert.equal(list(store).length, 2);
  assert.equal(list(store)[0].project, 'p2');
  // A tampered, below-bar or foreign record is never listed or loaded.
  const raw = JSON.parse(store.getItem(KEY));
  raw.push({ ...raw[0], uid: 'foundry/my-cheap', score: 6 }, { ...raw[0], uid: 'linear/meteor' });
  store.setItem(KEY, JSON.stringify(raw));
  assert.equal(list(store).length, 2);
  assert.equal(load('foundry/my-cheap', store), null);
  assert.ok(load(record.uid, store).compiled.hash);
  remove(record.uid, store);
  assert.equal(list(store).length, 1);
});

function arena() {
  const { manager: m, world } = createSimulation({ genomes: new Map() });
  new TerritoryHost(m, world);
  new MechanicSystems(m);
  m.setPosition('dummy-a', 0, 0, 3);
  return { m, live: attachFoundry(m, { slots: liveSlots }) };
}

test('a saved creation casts in the live arena lane; foreign IDs cannot register', () => {
  const store = memory();
  const { record } = publish(PRESETS[0], { project: 'live', store, now: 42 });
  const { m, live } = arena();
  assert.equal(live.cast(record.uid).reason, 'ineligible');
  registerCreation(load(record.uid, store).compiled);
  const result = live.cast(record.uid);
  assert.ok(result.ok, result.reason);
  for (let i = 0; i < 250; i++) m.advance();
  assert.ok(m.effects.some(f => f.abilityUid === record.uid && f.amount > 0));
  assert.throws(() => registerCreation(compile(BLUEPRINTS[0])), /Not a spellbook creation/);
  live.dispose();
});

test('the spellbook lists creations beside lab studies and opens them through the live lane', () => {
  const store = memory();
  const { record } = publish(BLUEPRINTS[2], { project: 'book', store, now: 7 });
  const entries = creationEntries(store);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].uid, 'creation:' + record.uid);
  assert.ok(entries[0].score >= QUALITY_BAR);
  assert.ok(!practiceEntries.some(e => e.kind === 'creation'));
  const app = { openFoundry: id => ['foundry', id] };
  assert.deepEqual(selectPractice(app, entries[0]), ['foundry', record.uid]);
});

test('inside the Matrix page there is one spellbook and the Labs row only creates', () => {
  const main = readFileSync(new URL('../packs/sandbox/src/main.js', import.meta.url), 'utf8');
  assert.match(main, /if \(embedded\) \(await import\('\.\/ui\/labBridge\.js'\)\)\.installLabBridge\(app\);\s*else installArenaBook\(app, window\.matrix\);/);
  assert.match(main, /if \(!embedded\) labDock\(\)\.append\(launcher\);/);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const value of ['creation', 'foundry', 'reaction', 'mutation']) assert.match(html, new RegExp(`<option value="${value}">`));
  assert.match(html, /matrix: 'openLab', uid: a\.uid/);
  // All messages now share a single source and origin guard.
  const receive = html.slice(html.indexOf("window.addEventListener('message', (e) => {"));
  assert.match(receive, /if \(e\.origin !== location\.origin \|\| e\.source !== frame\.contentWindow\) return;[\s\S]*?if \(d\.matrix === 'labCatalog'\)/);
  assert.match(html, /const CREATIONS_KEY = 'ability-matrix\/creations@1';/);
  assert.equal(KEY, 'ability-matrix/creations@1');
  const editor = readFileSync(new URL('../packs/sandbox/src/foundry/editor.js', import.meta.url), 'utf8');
  assert.match(editor, /data-a="publish"[^>]*>Add to spellbook</);
  for (const call of ['generate(opts())', 'variant(state.graph', 'regenerate(state.graph', 'PRESETS[preset.selectedIndex-1]'])
    assert.ok(editor.includes('fine(' + call), 'generated result is polished: ' + call);
});
