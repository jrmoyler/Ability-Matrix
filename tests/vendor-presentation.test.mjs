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
  const shell = new Mesh(undefined, new MeshBasicMaterial());
  shell.material.side = DoubleSide;
  runtime.ctx.bursts.group.add(shell);
  assert.equal(shell.material.side, FrontSide);
  const largeImpact = runtime.ctx.bursts.spawn(0, new Vector3(), { endRadius: 4, opacity: 1 });
  assert.ok(largeImpact.endRadius < 3);
  assert.ok(largeImpact.opacity < 0.4);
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
