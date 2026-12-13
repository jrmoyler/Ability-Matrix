import assert from 'node:assert/strict';
import test from 'node:test';
import { ShaderLib } from 'three';
import { frame } from '../packs/sandbox/src/core/FrameUniforms.js';
import { CONFIG as wind } from '../packs/sandbox/src/abilities/expansion-2026/wind/PressureInversion.js';
import chart from '../packs/sandbox/src/abilities/expansion-2026/cosmic/celestial-cartography.config.js';
import { CONFIG as frost } from '../packs/sandbox/src/abilities/expansion-2026/frost/AbsoluteZeroThreadConfig.js';
import { createSpineMaterial } from '../packs/sandbox/src/abilities/expansion-2026/frost/AbsoluteZeroThreadMaterials.js';
import {
  createWeftFieldMaterial, createGravityLensMaterial, createWeftFloorMaterial
} from '../packs/sandbox/src/abilities/expansion-2026/gravity/MassWeftMaterials.js';

test('Mass Weft floor, light and refraction share a rounded caster edge', () => {
  for (const make of [createWeftFieldMaterial, createGravityLensMaterial, createWeftFloorMaterial]) {
    const material = make();
    assert.match(material.fragmentShader, /float lip = [\d.]+ \* x \* x/);
    assert.match(material.fragmentShader, /float (ends|along) = weftEnds\(vUv\)/);
    material.dispose();
  }
});

test('ice spine reveals actors using the live stage depth and lower vapour density', () => {
  const material = createSpineMaterial();
  const shader = { ...ShaderLib.standard, uniforms: {} };
  material.onBeforeCompile(shader);
  for (const key of ['uCameraNear', 'uCameraFar', 'uResolution', 'uSceneDepth']) {
    assert.equal(shader.uniforms[key], frame[key]);
  }
  assert.match(shader.fragmentShader, /if \(bodyBehind\(-vViewPosition .* discard;/);
  assert.ok(frost.settings.vapourCount * frost.settings.vapourOpacity < 1.5);
  material.dispose();
});

test('default overhead shapes fit the arena without shrinking the gameplay zone', () => {
  const { zoneRadius, chartHeight, chartTilt, meridianScale } = chart.settings;
  assert.equal(zoneRadius, 4.2);
  assert.ok(chartHeight + zoneRadius * Math.sin(chartTilt) < 3.5);
  assert.ok(chartHeight + 1.15 * zoneRadius * meridianScale < 4.3);
  assert.ok(wind.settings.columnHeight > wind.settings.wellHeight && wind.settings.columnHeight < 3.6);
});
