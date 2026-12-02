import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';

const casts = {
  overtone: 'OvertoneHalo',
  penumbra: 'PenumbraSheet',
  plumbswing: 'PlumbSwing',
  presslance: 'PressLance',
  raster: 'RasterLance',
  reliclash: 'RelicLash',
  scarp: 'ScarpBreak'
};

for (const [id, name] of Object.entries(casts)) {
  test(`${name} has a finite, live pose on travel, impact and exit`, async () => {
    const { createSignature } = await import(`../packs/sandbox/src/assets/codex/signatures/${name}.js`);
    const { default: spec } = await import(`../packs/sandbox/src/config/codex/${id}.js`);
    const c = { ...spec.settings };
    const g = { glow: 1, opacity: 1, shaderIntensity: 1 };
    const cast = {
      age: 0.2,
      impactTime: 0.55,
      fadeTime: 0,
      u: 0.4,
      length: 11,
      origin: new Vector3(4, 0, -7),
      direction: new Vector3(1, 0, 0),
      isActive: true
    };
    const state = { fade: 1, radius: 3, beat: 0, phrase: 0 };
    const signature = createSignature();
    signature.update(cast, state, c, g);
    assert.equal(signature.mesh.visible, true);
    for (const key of ['roughness', 'metalness', 'emissiveIntensity'])
      assert.ok(Number.isFinite(signature.mesh.material[key]), `finite PBR uniform ${key}`);
    assert.ok(signature.mesh.position.equals(cast.origin));
    assert.equal(signature.mesh.rotation.y, Math.PI / 2);
    const matrix = new Matrix4();
    signature.mesh.getMatrixAt(0, matrix);
    const travel = matrix.clone();
    cast.age = 1.25;
    cast.u = 1;
    state.beat = 0.9;
    state.phrase = 1;
    signature.update(cast, state, c, g);
    for (let i = 0; i < signature.mesh.count; i++) {
      signature.mesh.getMatrixAt(i, matrix);
      assert.ok(matrix.elements.every(Number.isFinite));
      assert.ok(matrix.determinant() > 0);
    }
    signature.mesh.getMatrixAt(0, matrix);
    assert.ok(!matrix.equals(travel));
    state.fade = 0;
    signature.update(cast, state, c, g);
    assert.equal(signature.mesh.visible, false);
    let disposed = 0;
    const parts = [signature.mesh, ...signature.mesh.children];
    for (const part of parts)
      for (const resource of [part, part.geometry, part.material])
        resource.addEventListener('dispose', () => disposed++);
    signature.dispose();
    assert.equal(disposed, 3 * parts.length);
  });
}
