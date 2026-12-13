import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderLib, Vector3 } from 'three';
import { createMirrorGlassMaterial } from '../packs/sandbox/src/materials/codex/MirrorHaloMaterials.js';
import { settings } from '../packs/sandbox/src/config/settings.js';
import mirror from '../packs/sandbox/src/config/codex/mirrorhalo.js';
import { volumeLayers, VOLUME_KIND, EVENT_RADIUS } from '../packs/sandbox/src/config/volumeProfiles.js';

test('Mirror Halo fades near glass only after deployment and resets on reuse', () => {
  settings.mirrorhalo ??= structuredClone(mirror.settings);
  const glass = createMirrorGlassMaterial();
  const shader = { ...ShaderLib.standard, uniforms: {} };
  glass.onBeforeCompile(shader);
  assert.equal(glass.transparent, true);
  assert.equal(glass.depthWrite, false);
  assert.match(shader.vertexShader, /cameraPosition.xz - uRingCenter.xz/);
  assert.match(shader.fragmentShader, /diffuseColor.a \*= .*vNearPane/);
  const focus = new Vector3(7, 0, 3);
  glass.userData.sync(1, focus);
  focus.setScalar(0);
  assert.deepEqual(shader.uniforms.uRingCenter.value.toArray(), [7, 0, 3]);
  assert.equal(shader.uniforms.uDeployed.value, 1);
  glass.userData.sync(0);
  assert.equal(shader.uniforms.uDeployed.value, 0);
  glass.dispose();
});

test('Motion launches keep the pressure wave below knee height', () => {
  const [wave] = volumeLayers('motion', 'cast');
  assert.equal(wave.kind, VOLUME_KIND.SHELL);
  assert.ok(wave.size[1] * EVENT_RADIUS.cast * (wave.lift + wave.grow) + wave.rise * wave.life < 0.45);
  assert.ok(wave.density < 0.5);
  assert.notEqual(wave.core, volumeLayers('motion', 'impact')[0].core);
});
