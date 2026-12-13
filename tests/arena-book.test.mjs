import test from 'node:test';
import assert from 'node:assert/strict';
import { arenaEntries, findEntries, playEntry } from '../packs/sandbox/src/ui/arenaCatalog.js';

test('standalone arena lists all 423 castables, 115 mechanics and five playable moves once', () => {
  assert.equal(new Set(arenaEntries.map(a => a.uid)).size, arenaEntries.length);
  assert.equal(arenaEntries.length, 543);
  assert.equal(findEntries('', 'move').length, 5);
  assert.equal(findEntries('', 'mechanic').length, 115);
  for (const family of ['weave', 'counter', 'stance', 'worldshape', 'convergence']) {
    assert.equal(findEntries('', family).length, 23);
    const sample = findEntries('', family)[0];
    assert.ok(findEntries(sample.uid.toUpperCase(), family).includes(sample));
    assert.ok(!findEntries(sample.uid, 'ability').includes(sample));
  }
});

test('every playable entry dispatches its real UID or action, with separate manual aiming', () => {
  const api = { stopAuto() {} };
  for (const method of ['cast', 'castMechanic', 'runAction', 'move', 'selectMechanic', 'arm']) {
    api[method] = (...args) => [method, ...args];
  }
  for (const entry of arenaEntries) {
    const result = playEntry(api, entry);
    if (entry.kind === 'move') assert.deepEqual(result, ['move', entry.move]);
    else if (entry.kind === 'buff') assert.deepEqual(result, ['runAction', entry.pack, entry.action]);
    else assert.deepEqual(result, [entry.kind === 'mechanic' ? 'castMechanic' : 'cast', entry.uid]);
    if (entry.kind === 'mechanic' || entry.kind === 'ability') {
      assert.deepEqual(playEntry(api, entry, true), [entry.kind === 'mechanic' ? 'selectMechanic' : 'arm', entry.uid]);
    }
  }
});

import { practiceEntries, selectPractice } from '../packs/sandbox/src/ui/practiceCatalog.js';

test('all 722 records, five moves and 23 signature domains are searchable and practice selections preserve registry IDs', () => {
  const all = [...arenaEntries, ...practiceEntries];
  assert.equal(new Set(all.map(e => e.uid)).size, 750);
  const lab = kind => ({ open() {}, loadScenario: id => [kind, id] });
  const app = { openFoundry: id => ['foundry', id], mutationLab: lab('mutation'), reactionLab: lab('reaction'),
    domainLab: { open() {}, load: id => ['domain', id] } };
  for (const [kind, count] of Object.entries({foundry:69, reaction:69, mutation:46, domain:23})) {
    const entries = findEntries('', kind, all);
    assert.equal(entries.length, count);
    for (const entry of entries) {
      assert.ok(findEntries(entry.label, kind, all).includes(entry));
      assert.ok(findEntries(entry.id, '', all).includes(entry));
      assert.deepEqual(selectPractice(app, entry), [kind, kind === 'mutation' ? 'probe:' + entry.id : entry.id]);
    }
  }
});
