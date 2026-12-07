import test from 'node:test';
import assert from 'node:assert/strict';
import { NormalBlending, AdditiveBlending } from 'three';
import mournhalo from '../packs/sandbox/src/config/codex/mournhalo.js';
import eclipseneedle from '../packs/sandbox/src/config/codex/eclipseneedle.js';
import umbral from '../packs/sandbox/src/config/codex/umbral.js';
import wraiths from '../packs/sandbox/src/config/codex/wraiths.js';
import { createMournHaloFlameMaterial } from '../packs/sandbox/src/materials/codex/MournHaloMaterials.js';
import { createWraithMaterial } from '../packs/sandbox/src/materials/codex/WraithHostMaterials.js';
import { DOMAIN_PALETTES } from '../packs/sandbox/src/combat/ucsm/mechanics/WorldDomainArt.js';
import { WEAVE_LOOK } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveLook.js';

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};
const hue = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

test('shadow casts read as darkness: no warm light, no white-hot cores', () => {
  const [r, , b] = hue(mournhalo.settings.colorFlameBody);
  assert.ok(b > r, 'mourn halo flames are cold violet, not candle orange');
  assert.ok(lum(mournhalo.settings.colorFlameTip) < 0.05, 'the flame body is ink');
  assert.ok(lum(mournhalo.settings.lightColor) < 0.5);
  for (const s of [eclipseneedle.settings, umbral.settings, wraiths.settings]) {
    assert.ok(lum(s.lightColor) < 0.5, 'the light riding the cast is a dim violet');
  }
  assert.ok(umbral.settings.edgeGlow <= 3, 'the guillotine is a dark blade with a rim, not a white crescent');
  assert.ok(eclipseneedle.settings.impactFlash <= 0.2, 'totality is a hole in the light, not a flash');
});

test('shadow bodies are drawn over the scene, not added to it', () => {
  const flame = createMournHaloFlameMaterial();
  const wraith = createWraithMaterial();
  assert.equal(flame.blending, NormalBlending);
  assert.equal(wraith.blending, NormalBlending);
  assert.notEqual(flame.blending, AdditiveBlending);
  flame.dispose();
  wraith.dispose();
});

test('shadow mechanics are inked: dark mass, violet rim', () => {
  const [lit, , metal, base] = DOMAIN_PALETTES['the-endless-dusk'];
  assert.ok(lum(metal) < 0.12 && lum(base) < 0.05 && lum(lit) < 0.7);
  assert.ok(lum(WEAVE_LOOK.shadowC) < 0.1, 'penumbra web body is near-black');
});
