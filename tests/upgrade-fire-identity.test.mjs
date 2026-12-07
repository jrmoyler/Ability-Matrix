import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Fire element-identity pass: the heated coil streams flame licks (live sliders),
// and two Atelier fire scenes carry flame fields on their hero bodies.
const root = new URL('../packs/sandbox/src/', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

test('combustion-debt: flame lick settings exist with editor sliders', () => {
  const cfg = read('abilities/expansion-2026/combustion-debt/config.js');
  const idx = read('abilities/expansion-2026/combustion-debt/index.js');
  for (const k of ['flameRate', 'flameSize', 'flameLife', 'flameRise', 'flameGlow']) {
    assert.match(cfg, new RegExp(`${k}:`));
    assert.match(idx, new RegExp(`'${k}'`));
  }
});

test('atelier fire: swift and brand carry flame mantles', () => {
  const src = read('atelier/first-fire.js');
  assert.match(src, /The whole swift is alight/);
  assert.match(src, /The white-hot iron burns as it flies/);
});
