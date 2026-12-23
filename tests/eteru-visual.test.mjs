import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Vector3 } from 'three';
import { prepareEteru, getEteruFactory } from '../packs/sandbox/src/eteru/EteruVisual.js';
import { LAYER } from '../packs/sandbox/src/core/Layers.js';
import catalog from '../presets/eteru/catalog.json' with { type: 'json' };

test('only selection loads an Eteru renderer and parallel requests share a factory', async () => {
  for (const invalid of [0, '1', 1.5, 4931]) await assert.rejects(prepareEteru(invalid), RangeError);
  assert.equal(getEteruFactory(4767), undefined);
  const [make, replay] = await Promise.all([prepareEteru(4767), prepareEteru(4767)]);
  assert.equal(make, replay);
  assert.equal(make, getEteruFactory(4767));
  assert.equal(getEteruFactory(4768), undefined);
  const { isKindLoaded } = await import('../packs/sandbox/src/vendor/eteru/renderer.js');
  assert.equal(isKindLoaded('current'), true);
  assert.equal(isKindLoaded('grove'), false);
});

test('volleys align to aimed length, isolate buffers and retain the first hit clock', async () => {
  const make = await prepareEteru(1001);
  const left = make(), right = make({ reducedMotion: true, mobile: true });
  const scene = new Group();
  scene.add(left.group, right.group);
  const renders = new Map();
  for (const [effect, length] of [[left, 13], [right, 7]]) {
    assert.equal(effect.alignSpan(length), true);
    assert.ok(Math.abs(effect.impactFraction - .699) < 1e-5);
    effect.group.updateMatrixWorld();
    let mesh;
    effect.group.traverse(node => { if (node.geometry?.attributes.actorTarget) mesh = node; });
    renders.set(effect, mesh);
    const point = new Vector3();
    for (const [field, z] of [['actorOrigin', 0], ['actorTarget', length]]) {
      point.fromBufferAttribute(mesh.geometry.attributes[field], 0).applyMatrix4(mesh.matrixWorld);
      assert.ok(Math.abs(point.z - z) < 1e-5);
    }
  }
  const stillClock = renders.get(right).material.uniforms.clock;
  const stillPose = stillClock.value;
  left.update(0.2);
  right.update(0.8);
  assert.notEqual(renders.get(left).material.uniforms.clock, stillClock);
  assert.equal(stillClock.value, stillPose);
  let released = 0;
  renders.get(left).geometry.addEventListener('dispose', () => released++);
  left.dispose();
  left.dispose();
  left.update(0.3);
  assert.equal(released, 1);
  assert.equal(scene.children.length, 1);
  right.update(right.duration);
  assert.equal(right.group.visible, false);
  right.dispose();
  assert.equal(scene.children.length, 0);
});

// CPU traversal exercises actual geometry, shaders and callbacks. The browser
// check in tools/check-eteru-webgl.mjs covers compilation and rasterization.
test('every Eteru catalog ID builds, plays and releases its authored Three tree', async () => {
  const { byId, keyOfId } = await import('../packs/sandbox/src/vendor/eteru/renderer.js');
  assert.equal(byId.size, 4930);
  assert.equal(new Set(catalog.abilities.map(row => row.uid)).size, byId.size);
  const holder = new Group();
  let spans = 0;
  for (const row of catalog.abilities) {
    const id = +row.id;
    assert.equal(keyOfId(id), row.sourceKey, row.uid);
    assert.equal(byId.get(id).kind, row.sourceKind, row.uid);
    const make = await prepareEteru(id);
    const effect = make();
    try {
      assert.ok(Number.isFinite(effect.duration) && effect.duration > 0, row.uid);
      holder.add(effect.group);
      if (effect.alignSpan(8)) {
        assert.equal(row.cast, 'line', row.uid);
        assert.ok(effect.impactFraction > 0 && effect.impactFraction < 1, row.uid);
        spans++;
      }
      for (const t of [.22, .6, .98]) effect.update(t * effect.duration);
      let draws = 0;
      effect.group.traverse(node => {
        if (!node.geometry || !node.material) return;
        assert.ok(node.layers.isEnabled(LAYER.VFX) || node.layers.isEnabled(LAYER.SHAPED), row.uid);
        draws++;
      });
      assert.ok(draws > 0, row.uid);
      effect.update(effect.duration);
      assert.equal(effect.group.visible, false, row.uid);
    } finally {
      effect.dispose();
    }
    assert.equal(holder.children.length, 0, row.uid);
  }
  assert.equal(spans, 353);
});
