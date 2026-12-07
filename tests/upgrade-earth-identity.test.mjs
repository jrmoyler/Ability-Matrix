import test from 'node:test';
import assert from 'node:assert/strict';
import faultchoir from '../packs/sandbox/src/config/codex/faultchoir.js';
import obsidian from '../packs/sandbox/src/config/matrix-new/obsidianwall.js';

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};
const warm = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (n >> 16) >= (n & 255);
};

test('fault choir reads as dark rock with molten seams, not gold light', () => {
  const s = faultchoir.settings;
  assert.equal(faultchoir.meta.element, 'earth');
  assert.ok(lum(s.colorStoneA) < 0.15, 'stone deep tone is dark');
  assert.ok(lum(s.colorStoneB) < 0.5, 'stone body is not pale gold');
  assert.ok(s.tipGlow <= 1, 'no glowing gold tips');
  assert.ok(s.ringGlow <= 1.5, 'sound rings are not bright halos');
  assert.ok(parseInt(s.colorVein.slice(3, 5), 16) < 0x90, 'veins are molten red-orange');
});

test('obsidian wall is dark basalt/glass with cool grey fractures, not orange lava or violet crystal', () => {
  const s = obsidian.settings;
  const sat = (hex) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; const m = Math.max(r, g, b); return m ? (m - Math.min(r, g, b)) / m : 0; };
  for (const k of ['colorCrack', 'colorDeep', 'colorFissureGlow', 'colorRim']) {
    assert.ok(sat(s[k]) < 0.45, `${k} is a muted basalt/glass tone`);
  }
  assert.ok(s.slabThickness >= 0.9, 'thick slabs, not thin crystal blades');
  assert.ok(s.slabTaper <= 0.25, 'blunt tops');
});
