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
