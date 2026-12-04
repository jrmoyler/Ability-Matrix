import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, FrontSide, Group, Mesh, MeshBasicMaterial, Scene, Texture, Vector3 } from 'three';
import { createRuntime } from '../packs/sandbox/src/sandbox/createRuntime.js';

test('hosted bursts reuse a single outward surface and swapped frame textures keep their GPU identity', () => {
  class System {
    group = new Group();
    object3D = new Group();
    spawn(mode, position, options) { return options; }
    update() {}
    dispose() {}
  }
  const texture = new Texture();
  const shared = { texture: { value: texture }, direction: { value: new Vector3(1, 2, 3) } };
  const own = { texture: { value: null }, direction: { value: new Vector3() } };
  const runtime = createRuntime({
    pack: 'linear', host: { scene: new Scene(), settings: {}, frame: shared },
    config: { settings: {}, ELEMENTS: [] }, frame: own, ParticleEngine: System,
    DecalSystem: System, BurstSystem: System, AbilityManager: System, AimController: System
  });
  const rig = { group: new Group() };
  let acquisitions = 0;
  runtime.manager.pools = new Map([['meteor', {
    acquire() { acquisitions++; return rig; },
    release(item) { assert.equal(item, rig); }
  }]]);
  assert.equal(runtime.prewarm('meteor'), rig);
  assert.equal(acquisitions, 1);
  assert.equal(runtime.prewarm('missing'), null);
  const shell = new Mesh(undefined, new MeshBasicMaterial());
  shell.material.side = DoubleSide;
  runtime.ctx.bursts.group.add(shell);
  assert.equal(shell.material.side, FrontSide);
  const largeImpact = runtime.ctx.bursts.spawn(0, new Vector3(), { endRadius: 4, opacity: 1 });
  assert.ok(largeImpact.endRadius < 3);
  assert.ok(largeImpact.opacity < 0.4);
  const airPulse = runtime.ctx.bursts.spawn(2, new Vector3(), { endRadius: 2, opacity: 0.8, fresnel: 2 });
  assert.ok(airPulse.endRadius < 2 && airPulse.opacity < 0.3 && airPulse.fresnel > 2);
  runtime.update(1 / 30);
  runtime.update(1 / 30);
  assert.equal(own.texture.value, texture);
  assert.equal(texture.version, 0);
  assert.deepEqual(own.direction.value.toArray(), [1, 2, 3]);
  assert.notEqual(own.direction.value, shared.direction.value);
  shared.texture.value = new Texture();
  runtime.update(1 / 30);
  assert.equal(own.texture.value, shared.texture.value);
  assert.equal(texture.version, 0);
  runtime.dispose();
});

test('presentation tuning follows live dials without accumulating on pooled materials', async () => {
  const { shapeSerpent, shapeTowerDust } = await import('../packs/sandbox/src/sandbox/vendorPresentation.js');
  const uniforms = (...keys) => Object.fromEntries(keys.map((key) => [key, { value: 0 }]));
  const dust = { uniforms: uniforms('uOpacity', 'uSizeScale') };
  const settings = {
    global: { particleSize: 1, opacity: 0.8 }, earth: { dustSize: 1, dustAmount: 1 },
    cyber: { wireSolid: 0.3, facetFill: 0.02, wireHaloGain: 0.25, ghostOpacity: 0.2, trailOpacity: 0.7 }
  };
  const wire = { defines: { PASS: 0 }, uniforms: uniforms('uWireSolid', 'uFacetFill', 'uWireHaloGain') };
  const wake = { defines: { PASS: 3 }, uniforms: uniforms('uOpacity') };
  const serpent = { element: 'cyber', bodyMaterials: [wire, wake], trailMaterial: { uniforms: uniforms('uOpacity') } };
  const particles = { systems: new Map([['earth.dust', dust]]) };
  for (let i = 0; i < 3; i++) {
    shapeTowerDust(particles, settings);
    shapeSerpent([serpent], settings);
  }
  assert.equal(dust.uniforms.uSizeScale.value, 0.74);
  assert.equal(wire.uniforms.uFacetFill.value, settings.cyber.facetFill * 2.2);
  assert.ok(wake.uniforms.uOpacity.value > 0);
  settings.global.opacity = 0;
  shapeTowerDust(particles, settings);
  shapeSerpent([serpent], settings);
  assert.equal(dust.uniforms.uOpacity.value, 0);
  assert.equal(wake.uniforms.uOpacity.value, 0);
  assert.equal(serpent.trailMaterial.uniforms.uOpacity.value, 0);
});

test('Djinn debris spin accepts both recorded rotations and native Three Euler angles', async () => {
  const { Euler, Quaternion: Original } = await import('three');
  const { Quaternion } = await import('../packs/sandbox/src/sandbox/shots/djinnRotations.js');
  const angles = new Euler(0.7, -0.4, 1.3, 'XYZ');
  const spin = new Original().setFromEuler(angles);
  assert.deepEqual(new Quaternion().setFromEuler({ x: 0.7, y: -0.4, z: 1.3, order: 'XYZ' }).toArray(), spin.toArray());
  assert.deepEqual(new Quaternion().setFromEuler(angles).toArray(), spin.toArray());
});
