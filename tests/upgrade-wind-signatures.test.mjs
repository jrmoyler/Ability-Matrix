import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';

// Wind has no solid mass: the wind signatures are streak ribbons and carried leaves only.
const g = { glow: 1, opacity: 1, shaderIntensity: 1 };

function meshes(signature) {
  const out = [];
  signature.mesh.traverse((m) => m.isMesh && out.push(m));
  return out;
}

test('RotorStackWind is a translucent, finite, disposable ribbon rig', async () => {
  const { createSignature } = await import('../packs/sandbox/src/assets/codex/signatures/RotorStackWind.js');
  const { default: spec } = await import('../packs/sandbox/src/config/codex/rotor.js');
  const c = { ...spec.settings };
  const cast = {
    age: 0.4,
    u: 0.5,
    length: 10,
    origin: new Vector3(1, 0, 2),
    direction: new Vector3(0, 0, 1),
    isActive: true
  };
  const st = { fade: 1, beat: 0, grow: 1, phrase: 0 };
  const sig = createSignature();
  sig.update(cast, st, c, g);
  assert.equal(sig.mesh.visible, true);
  for (const m of meshes(sig)) {
    assert.equal(m.material.transparent, true, 'wind surfaces are translucent');
    assert.equal(m.material.depthWrite, false);
    assert.ok(!m.isInstancedMesh);
    m.updateMatrix();
    assert.ok(m.matrix.elements.every(Number.isFinite));
  }
  st.beat = 1;
  st.phrase = 1;
  cast.age = 1.2;
  cast.u = 1;
  sig.update(cast, st, c, g);
  assert.equal(sig.mesh.visible, true);
  st.fade = 0;
  sig.update(cast, st, c, g);
  assert.equal(sig.mesh.visible, false);
  let disposed = 0;
  const res = [];
  for (const m of meshes(sig)) res.push(m.geometry, m.material);
  const uniq = [...new Set(res)];
  for (const r of uniq) r.addEventListener('dispose', () => disposed++);
  sig.dispose();
  assert.equal(disposed, uniq.length);
});

test('ShearWallWind lays alternating-flow streamline rows that part on the tear', async () => {
  const { createSignature } = await import('../packs/sandbox/src/assets/codex/signatures/ShearWallWind.js');
  const { default: spec } = await import('../packs/sandbox/src/config/codex/shearwall.js');
  const c = { ...spec.settings };
  const wall = {
    center: new Vector3(3, 0, 3),
    dir: new Vector3(0, 0, 1),
    side: new Vector3(-1, 0, 0),
    shift: 0.5,
    split: 0,
    grow: 1,
    flash: 0,
    lift: 0,
    fade: 1
  };
  const sig = createSignature();
  sig.update({}, wall, c, g, 0.3);
  assert.equal(sig.mesh.visible, true);
  const before = meshes(sig).map((m) => m.position.x);
  wall.split = 3.5;
  sig.update({}, wall, c, g, 0.6);
  const after = meshes(sig).map((m) => m.position.x);
  assert.notDeepEqual(before, after, 'halves separate');
  for (const m of meshes(sig)) {
    m.updateMatrix();
    assert.ok(m.matrix.elements.every(Number.isFinite));
  }
  wall.fade = 0;
  sig.update({}, wall, c, g, 0.9);
  assert.equal(sig.mesh.visible, false);
  sig.dispose();
});
