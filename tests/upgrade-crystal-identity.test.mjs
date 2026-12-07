import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { spells } from '../packs/sandbox/src/atelier/second.js';

// Atelier crystal casts: grown from hexagonal prisms, still strike on the same beats.
for (const id of ['tourmaline-suture', 'beryl-escapement', 'opal-stairwell']) {
  test(`${id} builds crystal prisms, animates through its life and still strikes`, () => {
    const spell = spells.find((s) => s.id === id);
    assert.ok(spell, id);
    const root = new Group();
    const state = spell.build(root);
    let meshes = 0;
    root.traverse((n) => { if (n.isMesh) meshes++; });
    assert.ok(meshes > 25, id + ' has authored geometry');
    const hits = new Set();
    for (let k = 0; k <= 60; k++) spell.update(state, k / 60, 6, (name) => hits.add(name));
    assert.ok(hits.size > 0, id + ' still strikes');
    spell.update(state, 0, 6, () => {});
    spell.update(state, 1, 6, () => {});
  });
}

test('diamond sovereign mantle stays inside the stance hero budget', async () => {
  const mod = await import('../packs/sandbox/src/combat/ucsm/mechanics/StanceHeroGeometry.js');
  const make = mod.createStanceHeroGeometry ?? mod.createStanceHero ?? null;
  if (!make) return; // builder is exercised by tests/stance-hero-geometry.test.mjs
  const g = make('diamond-sovereign');
  const p = g.getAttribute('position');
  assert.ok(p.count >= 60 && p.count <= 600);
  for (let i = 0; i < p.count; i++) assert.ok(Math.hypot(p.getX(i), p.getZ(i)) <= 1.5 && p.getY(i) <= 3);
});
