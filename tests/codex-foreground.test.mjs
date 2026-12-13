import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { frame } from '../packs/sandbox/src/core/FrameUniforms.js';
import { createClotPlateMaterial } from '../packs/sandbox/src/materials/codex/ClotArmorMaterials.js';
import {
  createMindBeamMaterial,
  createMindNodeMaterial,
} from '../packs/sandbox/src/materials/codex/MindLatticeMaterials.js';
import { CosmicStars } from '../packs/sandbox/src/abilities/cosmic-identity/CosmicKit.js';

test('the opaque plate, lattice bar and node share the live receiver depth', () => {
  for (const create of [createClotPlateMaterial, createMindBeamMaterial, createMindNodeMaterial]) {
    const material = create();
    assert.equal(material.uniforms.uSceneDepth, frame.uSceneDepth);
    assert.ok(material.depthWrite);
    assert.match(material.fragmentShader, /if \(bodyBehind\(vWorld - cameraPosition\).*discard/);
    material.dispose();
  }
});

test('nebula depth feather is isolated from untreated clouds and stars', () => {
  const cloud = new CosmicStars({ kind: 'nebula' });
  const other = new CosmicStars({ kind: 'nebula' });
  const stars = new CosmicStars();
  try {
    for (const field of [cloud, stars]) field.softenGround(1.45);
    assert.equal(cloud.material.defines.SOFT_NEBULA, 1);
    assert.equal(cloud.material.uniforms.uSceneDepth, frame.uSceneDepth);
    assert.equal(cloud.material.uniforms.uSoftDepth.value, 1.45);
    assert.equal(other.material.defines.SOFT_NEBULA, undefined);
    assert.equal(stars.material.defines.SOFT_NEBULA, undefined);
  } finally {
    for (const field of [cloud, other, stars]) field.dispose();
  }
});

test('the censer, arches and organ pipes carry distinct marks and sparse foreground particles', async () => {
  const motifs = new Set();
  for (const [element, module] of [
    ['censers', 'CenserMarch'],
    ['vowcage', 'VowCage'],
    ['hymnwell', 'HymnWell'],
  ]) {
    const { createSignature } = await import(
      '../packs/sandbox/src/assets/codex/signatures/' + module + '.js'
    );
    const { default: spec } = await import('../packs/sandbox/src/config/codex/' + element + '.js');
    const signature = createSignature();
    try {
      signature.update(
        {
          element,
          age: 0.8,
          impactTime: 0.6,
          fadeTime: 0,
          isActive: true,
          u: 1,
          length: 8,
          origin: new Vector3(),
          direction: new Vector3(0, 0, 1),
        },
        { fade: 1, radius: 3, beat: 0.9, phrase: 1 },
        spec.settings,
        { glow: 1, opacity: 1, shaderIntensity: 1 },
      );
      let motes, seal;
      signature.mesh.traverse((part) => {
        if (part.material?.uniforms?.uDeep && part.geometry?.attributes.aCorner) motes = part;
        if (part.material?.uniforms?.uReveal && part.material?.uniforms?.uPulse) seal = part;
      });
      assert.ok(motes.visible && seal.visible);
      assert.ok(motes.geometry.attributes.aCorner.count <= 32 * 4);
      assert.ok(motes.material.uniforms.uSize.value < 0.09);
      assert.ok(seal.material.uniforms.uAmt.value < 0.4);
      motifs.add(seal.material.defines.HOLY_PATTERN);
    } finally {
      signature.dispose();
    }
  }
  assert.deepEqual(motifs, new Set([1, 2, 3]));
});
