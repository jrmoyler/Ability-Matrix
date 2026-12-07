import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../packs/sandbox/src/combat/ucsm/mechanics/', import.meta.url);
const formations = readFileSync(new URL('WorldshapeFormations.js', dir), 'utf8');

test("Glacier's Dominion reads as blue-white ice, not teal crystal", () => {
  const ramp = /glacier: \[(0x[0-9a-f]+), (0x[0-9a-f]+), (0x[0-9a-f]+), (0x[0-9a-f]+)\]/.exec(formations);
  assert.ok(ramp, 'glacier palette present');
  const [r, g, b] = [Number(ramp[4]) >> 16 & 255, Number(ramp[4]) >> 8 & 255, Number(ramp[4]) & 255];
  assert.ok(r > 200 && g > 220 && b > 240, 'top stop is a rime-white cap');
  const deep = Number(ramp[1]);
  assert.ok((deep & 255) > ((deep >> 8) & 255), 'deep tone is blue, not green-teal');
});

test("Glacier's Dominion grows frost spires on its pressure plates", () => {
  assert.match(formations, /Frost spires/);
});
