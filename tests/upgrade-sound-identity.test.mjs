import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPipeMouthGeometry,
  createPipeFootGeometry,
  createSirenHornGeometry
} from '../packs/sandbox/src/assets/codex/SoundSignatureGeometry.js';
import sonic from '../packs/sandbox/src/config/collective/sonic.js';
import sirennote from '../packs/sandbox/src/config/codex/sirennote.js';

function bounds(g) {
  g.computeBoundingBox();
  return g.boundingBox;
}

test('sound signature solids are hollow brass bells of the right proportions', () => {
  const mouth = bounds(createPipeMouthGeometry());
  assert.ok(mouth.max.x > 2.2 && mouth.max.y > 1.6, 'pipe mouth flares to more than twice the pipe radius');
  const foot = bounds(createPipeFootGeometry());
  assert.ok(foot.max.x > 2 && foot.max.y > 1.8 && foot.min.y >= 0, 'pipe foot stands on the floor');
  const horn = createSirenHornGeometry();
  const hb = bounds(horn);
  assert.ok(hb.max.z > 0.95 && hb.max.x > 0.5, 'siren horn lies along +Z and opens to its mouth');
  assert.ok(hb.min.z > -0.05, 'throat sits at the origin');
  for (const g of [horn]) {
    const n = g.attributes.normal.array;
    assert.ok(n.every(Number.isFinite));
  }
});

test('Resonance Pulse reads as pressure, not dirt', () => {
  const c = sonic.settings;
  assert.ok(c.ringShellOpacity >= 0.5, 'concentric pressure rings are drawn');
  assert.ok(c.craterLump <= 0.1, 'the plate rim is a smooth vibrating lip, not heaved earth');
  assert.equal(c.craterPuffs, 0, 'no dirt leaks off the rim');
  for (const key of ['colorHull', 'colorCrater', 'colorDustA', 'colorDustB', 'colorBurstA']) {
    const hex = c[key];
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    assert.ok(b >= r && b > g * 0.95, `${key} ${hex} is cool (lilac/violet), not brown`);
  }
});

test('Siren Note exposes its brass horn as a live setting', () => {
  assert.ok(sirennote.settings.hornSize > 0);
});
