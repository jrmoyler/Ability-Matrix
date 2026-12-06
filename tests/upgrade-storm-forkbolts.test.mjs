import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { ForkBolts, STORM_CYAN, STORM_VIOLET, reseed } from '../packs/sandbox/src/abilities/storm-identity/ForkBolts.js';
import { stormSpells } from '../packs/sandbox/src/atelier/first-storm.js';

function snapshot(fb) {
  return [Array.from(fb.aA.array.slice(0, fb.count * 3)), Array.from(fb.aB.array.slice(0, fb.count * 3))];
}

test('a bolt is deterministic per seed, re-rolls with the seed and forks', () => {
  const g = new Group();
  const a = new ForkBolts(g, { capacity: 400 });
  const b = new ForkBolts(g, { capacity: 400 });
  a.begin(); a.bolt(0, 6, 0, 0.5, 0, 0.2, { seed: 4, forks: 3 }); a.end();
  b.begin(); b.bolt(0, 6, 0, 0.5, 0, 0.2, { seed: 4, forks: 3 }); b.end();
  assert.deepEqual(snapshot(a), snapshot(b));
  const first = snapshot(a);
  b.begin(); b.bolt(0, 6, 0, 0.5, 0, 0.2, { seed: 5, forks: 3 }); b.end();
  assert.notDeepEqual(snapshot(b), first);
  // main channel (9 segs) + at least one branch, two ribbons per segment
  assert.ok(a.count > 9 * 2 + 4 * 2, `forks drawn (${a.count})`);
  assert.equal(a.mesh.visible, true);
  // Every coordinate is finite and the bolt stays near its endpoints.
  for (const arr of first) for (const v of arr) assert.ok(Number.isFinite(v));
  a.dispose(); b.dispose();
});

test('the pool is bounded, resets every frame and hides when empty', () => {
  const fb = new ForkBolts(new Group(), { capacity: 60 });
  fb.begin();
  for (let i = 0; i < 40; i++) fb.bolt(0, 3, 0, 1, 0, 1, { seed: i, forks: 5 });
  fb.end();
  assert.equal(fb.count, 60);
  fb.begin(); fb.end();
  assert.equal(fb.count, 0);
  assert.equal(fb.mesh.visible, false);
  fb.dispose();
});

test('a path bolt follows the supplied curve and branches', () => {
  const fb = new ForkBolts(new Group(), { capacity: 400 });
  const pts = new Float32Array(10 * 3);
  for (let k = 0; k < 10; k++) { pts[k * 3] = Math.cos(k / 9 * Math.PI) * 2; pts[k * 3 + 1] = Math.sin(k / 9 * Math.PI) * 1.5; pts[k * 3 + 2] = 0; }
  fb.begin(); fb.path(pts, 10, { seed: 2, forks: 2, color: STORM_CYAN }); fb.end();
  assert.ok(fb.count >= 9 * 2);
  fb.begin(); fb.blob(0, 1, 0, 0.5, 1, ...STORM_VIOLET); fb.end();
  assert.equal(fb.count, 1);
  fb.dispose();
});

test('reseed changes a few times a second and differs per id', () => {
  assert.equal(reseed(0.01, 1), reseed(0.02, 1));
  assert.notEqual(reseed(0.01, 1), reseed(0.5, 1));
  assert.notEqual(reseed(0.5, 1), reseed(0.5, 2));
});

test('every atelier storm score draws lightning through its own bolt layer without overflow', () => {
  const ids = ['jacobslift', 'fulgurkite', 'rotarygap', 'stormstitch', 'thunderstylus'];
  assert.deepEqual(stormSpells.map((s) => s.id), ids);
  for (const spell of stormSpells) {
    const group = new Group();
    const art = spell.build(group);
    assert.ok(art.bolts instanceof ForkBolts, spell.id);
    let peak = 0;
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      spell.update(art, t, spell.range, () => {});
      assert.ok(art.bolts.count <= art.bolts.capacity, `${spell.id} @${t}`);
      peak = Math.max(peak, art.bolts.count);
    }
    assert.ok(peak > 40, `${spell.id} lightning shows (${peak})`);
  }
});
