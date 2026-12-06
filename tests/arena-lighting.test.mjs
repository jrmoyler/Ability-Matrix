import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, Scene, Vector3 } from 'three';
import { LightPool } from '../packs/sandbox/src/effects/LightPool.js';

const dt = 1 / 30;
const point = new Vector3(3, 2, 4);
const tint = new Color(0xffbd76);

function assertExtinguished(entry) {
  assert.equal(entry.light.intensity, 0);
  assert.equal(entry.target, 0);
  assert.ok(entry.light.distance > 0);
  assert.ok(entry.light.position.toArray().every(Number.isFinite));
  assert.ok(entry.light.color.toArray().every(Number.isFinite));
}

test('a bad cast light retires cleanly and the same slot can light the next cast', () => {
  const pool = new LightPool(new Scene());
  const handle = pool.acquire();
  pool.set(handle, point, tint, NaN, 5, dt);
  pool.release(handle);
  pool.update(dt);
  assertExtinguished(handle);

  assert.equal(pool.acquire(), handle);
  pool.set(handle, point, tint, 12, 7, dt);
  pool.update(dt);
  assert.ok(handle.light.intensity > 0);
  assert.equal(handle.light.distance, 7);
  assert.ok(handle.light.color.equals(tint));
  assert.ok(handle.light.position.equals(point));
});

test('an invalid direct or mirrored write affects only its light, even if its intensity is zero', () => {
  const pool = new LightPool(new Scene());
  const other = pool.acquire();
  pool.set(other, point, tint, 10, 8, dt);
  for (const invalidate of [
    light => { light.position.z = NaN; },
    light => { light.color.b = Infinity; },
    light => { light.distance = NaN; },
  ]) {
    const entry = pool.acquire();
    invalidate(entry.light);
    pool.update(0);
    assertExtinguished(entry);
    assert.equal(entry.inUse, true);
    assert.ok(other.light.intensity > 0);
    pool.release(entry);
  }
});

test('clear restores finite positions and colors before an idle frame draws', () => {
  const pool = new LightPool(new Scene());
  const entry = pool.acquire();
  entry.light.position.x = NaN;
  entry.light.color.r = NaN;
  pool.reset();
  assertExtinguished(entry);
  assert.equal(pool.acquire(), entry);
});

test('environment lighting retains the source HDR for rebaking after a lost GL context', async () => {
  const { DataTexture, EquirectangularReflectionMapping } = await import('three');
  const { Environment } = await import('../packs/sandbox/src/world/Environment.js');
  const environment = { scene: new Scene() };
  const source = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  Environment.prototype.loadEnvironment.call(environment, source);
  assert.equal(environment.scene.environment, source);
  assert.equal(environment.equirect, source);
  assert.equal(source.mapping, EquirectangularReflectionMapping);
  assert.ok(source.image.data.byteLength);
});

test('the soldier keeps its painted albedo and buff shader when shadow detail is protected', async () => {
  const { Mesh, MeshStandardMaterial, ShaderLib, Texture } = await import('three');
  const { Environment } = await import('../packs/sandbox/src/world/Environment.js');
  const { SandboxCharacter } = await import('../packs/sandbox/src/sandbox/SandboxCharacter.js');
  const originalMap = new Texture();
  const material = new MeshStandardMaterial({ map: originalMap });
  const mesh = new Mesh(undefined, material);
  const caster = { _patched: new Set(), environment: Environment.prototype };
  SandboxCharacter.prototype._prepareSoldier.call(caster, mesh);
  const shader = { ...ShaderLib.standard, uniforms: {} };
  material.onBeforeCompile(shader);
  assert.equal(material.map, originalMap);
  assert.ok(shader.uniforms.uAuraStrength);
  assert.match(shader.fragmentShader, /armorFill = diffuseColor\.rgb/);
  assert.match(shader.fragmentShader, /max\(outgoingLight, armorFill\)/);
  assert.equal((shader.fragmentShader.match(/#include <opaque_fragment>/g) ?? []).length, 1);
});
