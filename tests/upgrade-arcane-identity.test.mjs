// The arcane element's shared noun: a filled rune circle with floating glyph bands
// (assets/arcane/ArcaneSeal.js), worn by casts that previously read as generic solids.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Group } from 'three';
import { createArcaneSeal } from '../packs/sandbox/src/assets/arcane/ArcaneSeal.js';
import { withArcaneSeal } from '../packs/sandbox/src/assets/arcane/atelierSeal.js';
import { spells } from '../packs/sandbox/src/atelier/roster.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (file) => readFileSync(path.join(root, 'packs/sandbox/src', file), 'utf8');

test('the seal draws a floor circle and bands, shows only while visible, and disposes', () => {
  const seal = createArcaneSeal({ rings: 2 });
  assert.equal(seal.group.children.length, 3);
  seal.update({ x: 1, y: 0, z: 2, radius: 3, alpha: 1, grow: 1, spin: 0.3, time: 1 });
  assert.equal(seal.group.visible, true);
  const [floor, a, b] = seal.group.children;
  assert.deepEqual(floor.position.toArray().map((n) => +n.toFixed(3)), [1, 0.025, 2]);
  assert.equal(floor.scale.x, 3);
  assert.ok(a.scale.y > 0 && b.scale.y > 0);
  seal.update({ x: 0, y: 0, z: 0, radius: 3, alpha: 0 });
  assert.equal(seal.group.visible, false);
  seal.update({ x: 0, y: 0, z: 0, radius: 3, alpha: 1, grow: 0.5, rings: 1 });
  assert.equal(b.visible, false);
  seal.dispose();
});

test('the five arcane Atelier casts stand on a seal drawn in their local frame and never fire hits', () => {
  const ids = ['royal-imprimatur', 'meridian-divider', 'casting-bones', 'quill-of-erasure', 'folio-falcon'];
  for (const id of ids) {
    const spell = spells.find((s) => s.id === id);
    assert.ok(spell, id);
    const group = new Group();
    const art = spell.build(group);
    const seal = group.getObjectByName('ArcaneSeal');
    assert.ok(seal, id);
    for (const t of [0, 0.2, 0.5, 0.75, 0.95, 1]) spell.update(art, t, 12, () => {});
    assert.equal(seal.visible, false, id + ' is gone at t = 1');
    spell.update(art, 0.6, 12, () => {});
    assert.equal(seal.visible, true, id + ' is up mid-cast');
  }
});

test('withArcaneSeal passes the wrapped spell through unchanged', () => {
  const calls = [];
  const spell = withArcaneSeal(
    { id: 'x', duration: 2, build: () => ({ marker: 1 }), update: (art, t) => calls.push(t) },
    { radius: 2 }
  );
  const art = spell.build(new Group());
  assert.equal(art.marker, 1);
  spell.update(art, 0.4, 8, () => {});
  assert.deepEqual(calls, [0.4]);
});

test('the arcane casts that were generic solids wear the seal', () => {
  for (const file of ['abilities/codex/BindRuneAbility.js', 'abilities/codex/ManaWellAbility.js', 'abilities/codex/SigilVolleyAbility.js'])
    assert.match(src(file), /wearSeal\(createSignature\(\)/, file);
  for (const file of [
    'abilities/codex/LeyWhipAbility.js',
    'abilities/codex/GlyphBarrageAbility.js',
    'abilities/matrix-new/AetherbladeCascadeAbility.js'
  ])
    assert.match(src(file), /createArcaneSeal\(/, file);
  assert.match(src('combat/ucsm/mechanics/ConvergenceCounterStanceVfx.js'), /ARCANE: 'PATTERN_ARCANE'/);
});
