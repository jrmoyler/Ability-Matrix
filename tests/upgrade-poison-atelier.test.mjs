import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { spells } from '../packs/sandbox/src/atelier/second.js';

const poisonIds = ['gall-retort', 'adder-fan', 'vesper-pomander', 'bitter-capsule'];

test('upgraded poison atelier casts build, animate through their whole life and reuse cleanly', () => {
  for (const id of poisonIds) {
    const spell = spells.find((s) => s.id === id);
    assert.ok(spell, id);
    const root = new Group();
    const state = spell.build(root);
    let meshes = 0;
    root.traverse((n) => { if (n.isMesh) meshes++; });
    assert.ok(meshes > 30, id + ' has authored geometry');
    const hits = new Set();
    for (let k = 0; k <= 60; k++) spell.update(state, k / 60, 6, (name) => hits.add(name));
    assert.ok(hits.size > 0, id + ' still strikes');
    spell.update(state, 0, 6, () => {});
    spell.update(state, 1, 6, () => {});
  }
});
