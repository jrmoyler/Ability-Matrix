import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, PerspectiveCamera } from 'three';
import { VOID_RIGS } from '../packs/sandbox/src/abilities/void-identity/VoidRigs.js';
import { WhiteoutNeedleAbility } from '../packs/sandbox/src/abilities/codex/WhiteoutNeedleAbility.js';
import { AvalancheWakeAbility } from '../packs/sandbox/src/abilities/codex/AvalancheWakeAbility.js';
import {
  createWallMaterial,
  createFontMaterial,
} from '../packs/sandbox/src/materials/codex/AcidChoirMaterials.js';
import { frame } from '../packs/sandbox/src/core/FrameUniforms.js';
import { LAYER } from '../packs/sandbox/src/core/Layers.js';

function checkDepth(material) {
  for (const name of ['uSceneDepth', 'uResolution', 'uCameraNear', 'uCameraFar']) {
    assert.equal(material.uniforms[name], frame[name]);
  }
  assert.equal(material.fragmentShader.match(/#include <packing>/g)?.length, 1);
  assert.equal(material.fragmentShader.match(/bodyBehind\(/g)?.length, 2);
}

test('Whiteout and Avalanche shells cannot mask actors in the WORLD prepass', () => {
  const whiteout = { group: new Group() },
    avalanche = { group: new Group() };
  WhiteoutNeedleAbility.prototype.createShaders.call(whiteout);
  AvalancheWakeAbility.prototype.createShaders.call(avalanche);
  for (const mesh of [
    whiteout.cloud,
    whiteout.cloudTop,
    whiteout.drift,
    whiteout.blizzard,
    avalanche.shell,
  ]) {
    assert.equal(mesh.layers.mask, 1 << LAYER.VFX, mesh.name);
  }
  for (const mesh of [whiteout.icicles, avalanche.boulders]) {
    assert.equal(mesh.layers.mask, 1 << LAYER.SHAPED);
    assert.ok(mesh.castShadow);
  }
  for (const mesh of [whiteout.icicles, whiteout.blizzard, avalanche.boulders, avalanche.shell])
    checkDepth(mesh.material);
  for (const owner of [whiteout, avalanche])
    owner.group.traverse((mesh) => {
      mesh.material?.dispose();
      mesh.geometry?.dispose();
    });
});

test('Acid Choir protects actors in both the central font and the concentric waves', () => {
  for (const material of [createWallMaterial(), createFontMaterial()]) {
    checkDepth(material);
    material.dispose();
  }
});

test('Void Bloom retracts the nearest petals when the camera crosses the bloom', () => {
  const cast = { group: new Group(), pointAt: (_, p) => p.set(0, 0, 0) };
  const rig = new VOID_RIGS.bloom(cast);
  const state = { e: 0.6, L: 2, grow: 1, erase: 0, age: 1, cam: new PerspectiveCamera() };
  try {
    checkDepth(rig.mat);
    checkDepth(rig.bud.sphereMat);
    state.cam.position.set(8, 4, 0);
    rig.update(state, cast);
    const near = rig.outer[0].scale.x;
    assert.ok(near < rig.outer[4].scale.x);
    state.cam.position.set(-8, 4, 0);
    rig.update(state, cast);
    assert.ok(rig.outer[0].scale.x > rig.outer[4].scale.x);
    assert.ok(rig.outer[0].scale.x > near);
    assert.ok(rig.floorMat.uniforms.uOpacity.value < 1);
  } finally {
    rig.dispose();
  }
});
