import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshStandardMaterial, ShaderLib } from 'three';
import { finishSurface } from '../packs/sandbox/src/materials/SurfaceFinish.js';

test('engraved props share a program by finish and preserve physical shading', () => {
  const keys = new Set();
  for (const kind of ['alloy', 'stone', 'gem', 'stone']) {
    const material = new MeshStandardMaterial();
    finishSurface(material, kind);
    keys.add(material.customProgramCacheKey());
    const shader = { ...ShaderLib.standard };
    material.onBeforeCompile(shader);
    assert.match(shader.vertexShader, /vCutPos = position/);
    assert.match(shader.fragmentShader, /roughnessmap_fragment/);
    assert.match(shader.fragmentShader, /fwidth\(phase\)/);
    assert.doesNotMatch(shader.fragmentShader, /undefined/);
    assert.equal(material.transparent, false);
    material.dispose();
  }
  assert.equal(keys.size, 3);
});
