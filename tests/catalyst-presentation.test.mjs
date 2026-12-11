import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Group} from 'three';
import {SIGNATURE_REACTIONS} from '../packs/sandbox/src/catalyst/signatures.js';
import {ReactionPresentation} from '../packs/sandbox/src/catalyst/presentation.js';

const event = (def, key = 'region') => ({
  key,
  id: def.id,
  element: def.element,
  form: def.presentation.form,
  role: def.role,
  x: 1,
  z: 2,
  tick: 3,
  durationTicks: def.durationTicks,
  intensity: 0.8,
});

test('all 69 authored form names select a distinct finite rendered mesh', (t) => {
  const fx = new ReactionPresentation(new Group(), {capacity: 1, reducedMotion: () => false});
  t.after(() => fx.dispose());
  const shapes = new Set();
  for (const def of SIGNATURE_REACTIONS) {
    assert.equal(fx.accept(event(def)), true, def.id);
    const slot = fx.active.get('region'),
      geometry = slot.mesh.geometry;
    const {position, aLayer, aFront, aCenter} = geometry.attributes;
    assert.equal(aLayer.count, position.count);
    assert.equal(aCenter.count, position.count);
    assert.equal(aFront.count, position.count);
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(aLayer.array.some((value) => value > 0));
    shapes.add(createHash('sha256').update(position.array).digest('hex'));
    assert.ok(geometry.boundingSphere.radius > 0);
    fx.advance(3 + def.durationTicks);
    assert.equal(fx.active.size, 0);
  }
  assert.equal(shapes.size, 69);
});

test('retargeting a region immediately releases obsolete forms and retains pooled materials', () => {
  const fx = new ReactionPresentation(new Group(), {capacity: 1});
  try {
    fx.accept(event(SIGNATURE_REACTIONS[0]));
    fx.advance(8);
    const slot = fx.active.get('region'),
      material = slot.mesh.material;
    const oldGeometry = slot.mesh.geometry,
      oldColor = slot.u.uBody.value.clone();
    fx.accept({...event(SIGNATURE_REACTIONS[3]), tick: 9});
    assert.equal(fx.active.size, 1);
    assert.deepEqual(slot.u.uBody.value, oldColor);
    assert.notEqual(slot.mesh.geometry, oldGeometry);
    assert.equal(slot.mesh.material, material);
    fx.advance(14);
    assert.equal(slot.u.uBody.value.equals(oldColor), false);
    assert.equal(slot.u.uBody.value.equals(slot.target), true);
    fx.reset();
    assert.equal(slot.mesh.visible, false);
    assert.equal(slot.foot.visible, false);
  } finally {
    fx.dispose();
  }
});

test('reduced motion holds static material, does not change duration or consume simulation events', () => {
  let reduced = true;
  const fx = new ReactionPresentation(new Group(), {capacity: 2, reducedMotion: () => reduced});
  try {
    fx.accept(event(SIGNATURE_REACTIONS[0]));
    const slot = fx.active.get('region');
    const opacity = slot.u.uFade.value;
    fx.advance(27);
    assert.equal(slot.u.uStill.value, 1);
    assert.equal(slot.u.uFade.value, opacity);
    reduced = false;
    fx.advance(28);
    assert.equal(slot.u.uStill.value, 0);
    fx.accept(event(SIGNATURE_REACTIONS[1], 'B'));
    fx.accept(event(SIGNATURE_REACTIONS[2], 'C'));
    assert.equal(fx.evictions, 1);
    assert.equal(fx.active.size, 2);
    assert.equal(fx.active.has('B'), false);
    assert.equal(fx.accept({...event(SIGNATURE_REACTIONS[0]), tick: NaN}), false);
    assert.equal(fx.accept({...event(SIGNATURE_REACTIONS[0]), form: 'unregistered'}), false);
  } finally {
    fx.dispose();
  }
});

test('shared form resources survive another lab closing and release once on final disposal', () => {
  const scene = new Group();
  const a = new ReactionPresentation(scene),
    b = new ReactionPresentation(scene);
  a.accept(event(SIGNATURE_REACTIONS[0]));
  b.accept(event(SIGNATURE_REACTIONS[0]));
  const geom = a.active.get('region').mesh.geometry;
  assert.equal(geom, b.active.get('region').mesh.geometry);
  let disposals = 0,
    materialDisposals = 0;
  geom.addEventListener('dispose', () => disposals++);
  b.active.get('region').mesh.material.addEventListener('dispose', () => materialDisposals++);
  a.dispose();
  assert.equal(disposals, 0);
  b.dispose();
  b.dispose();
  assert.equal(disposals, 1);
  assert.equal(materialDisposals, 1);
  assert.equal(scene.children.length, 0);
  assert.equal(b.accept(event(SIGNATURE_REACTIONS[0])), false);
});

test('the declared per-signature instance limit is independent of the global pool', () => {
  const fx = new ReactionPresentation(new Group(), {capacity: 8});
  try {
    const definition = SIGNATURE_REACTIONS[0];
    for (let i = 0; i <= definition.policy.maxInstances; i++) {
      fx.accept({...event(definition, 'cell-' + i), tick: i});
    }
    assert.equal(fx.active.size, definition.policy.maxInstances);
    assert.equal(fx.active.has('cell-0'), false);
    assert.equal(fx.evictions, 1);
  } finally {
    fx.dispose();
  }
});

test('skipping intermediate visual frames preserves the sampled product and termination state', () => {
  const full = new ReactionPresentation(new Group(), {reducedMotion: () => false});
  const sparse = new ReactionPresentation(new Group(), {reducedMotion: () => false});
  try {
    const def = SIGNATURE_REACTIONS[6];
    full.accept(event(def));
    sparse.accept(event(def));
    for (let i = 3; i <= 20; i++) full.advance(i);
    sparse.advance(20);
    for (const field of ['uAge', 'uRole', 'uFade', 'uEnergy', 'uStill']) {
      assert.equal(full.active.get('region').u[field].value, sparse.active.get('region').u[field].value);
    }
    assert.equal(full.active.get('region').mesh.geometry, sparse.active.get('region').mesh.geometry);
    const expiry = 3 + def.durationTicks;
    for (let i = 21; i <= expiry; i++) full.advance(i);
    sparse.advance(expiry);
    assert.equal(full.active.size, 0);
    assert.equal(sparse.active.size, 0);
  } finally {
    full.dispose();
    sparse.dispose();
  }
});
