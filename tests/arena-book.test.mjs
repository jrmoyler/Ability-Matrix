import test from 'node:test';
import assert from 'node:assert/strict';
import { arenaEntries, findEntries, playEntry } from '../packs/sandbox/src/ui/arenaCatalog.js';

test('standalone arena lists 423 core and 4930 Eteru casts, 115 mechanics and five playable moves once', () => {
  assert.equal(new Set(arenaEntries.map(a => a.uid)).size, arenaEntries.length);
  assert.equal(arenaEntries.length, 543 + 4930);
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

test('all 722 core records, 4930 Eteru casts, five moves and 23 signature domains are searchable and practice selections preserve registry IDs', () => {
  const all = [...arenaEntries, ...practiceEntries];
  assert.equal(new Set(all.map(e => e.uid)).size, 750 + 4930);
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

test('Eteru search keeps preset numbers exact and combines category, role, element and keyword filters', () => {
  const entries = findEntries('', 'eteru');
  assert.equal(entries.length, 4930);
  assert.deepEqual(findEntries('#1', '').map(e => e.uid), ['eteru/1']);
  assert.deepEqual(findEntries('ETERU/1', 'ability').map(e => e.uid), ['eteru/1']);
  assert.deepEqual(findEntries('#4930', 'eteru').map(e => e.uid), ['eteru/4930']);
  assert.deepEqual(findEntries('#eteru_4767', '').map(e => e.uid), ['eteru/4767']);
  assert.equal(findEntries('#4931', '').length, 0);
  assert.equal(findEntries('#1', 'mechanic').length, 0);
  assert.ok(findEntries('protective shield', 'role:defense').length);
  assert.deepEqual(findEntries('tide koi', 'category:Water Choreography', entries, 'water').map(e => e.uid), ['eteru/4767']);
  assert.equal(findEntries('tide koi', 'category:Water Choreography', entries, 'earth').length, 0);
  assert.deepEqual(findEntries('', 'eteru-ultimate'), entries.filter(e => e.ultimate));
  assert.ok(findEntries('#4926', 'eteru-ultimate').length);
  for (const key of ['category', 'role']) {
    const result = [...new Set(entries.map(row => row[key]))]
      .flatMap(value => findEntries('', key + ':' + value));
    assert.equal(result.length, entries.length);
    assert.deepEqual(new Set(result), new Set(entries));
  }
});
