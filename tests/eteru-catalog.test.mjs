import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ELEMENT_GROUPS } from '../packs/sandbox/src/config/elements.js';
import { byId, keyOfId } from '../packs/sandbox/src/vendor/eteru/renderer.js';

const catalog = JSON.parse(readFileSync(new URL('../presets/eteru/catalog.json', import.meta.url)));
const rows = catalog.abilities;
const lookup = id => rows[id - 1];

test('the full catalog preserves each ID, public key and renderer, including variants with repeated names', () => {
  assert.equal(catalog.format, 'collective-eteru-catalog@1');
  assert.equal(catalog.revision, '3b8ed653adbe334631e3e8b8bbf98122016b8641');
  assert.equal(rows.length, 4930);
  assert.equal(rows.length, byId.size);
  assert.equal(new Set(rows.map(a => a.sourceKey)).size, rows.length);
  assert.equal(new Set(rows.map(a => a.category)).size, 65);
  assert.equal(new Set(rows.map(a => a.school)).size, 14);
  for (const [i, row] of rows.entries()) {
    const id = i + 1;
    const recipe = byId.get(id);
    assert.equal(row.id, String(id));
    assert.equal(row.uid, 'eteru/' + id);
    assert.equal(row.pack, 'eteru');
    assert.equal(row.status, 'live');
    assert.equal(row.sourceKey, keyOfId(id));
    assert.equal(row.label, recipe.short);
    assert.equal(row.hint, recipe.name);
    assert.equal(row.school, recipe.element);
    assert.equal(row.sourceKind, recipe.kind);
    assert.equal(row.scale, recipe.scaleTag);
    assert.equal(row.playback, recipe.shieldMode === 'still' ? 'still' : recipe.loop ? 'loop' : 'once');
    assert.equal(row.duration, Math.round(recipe.duration * 100) / 100);
    assert.match(row.accent, /^#[a-f\d]{6}$/i);
  }
  assert.equal(lookup(58).label, lookup(459).label);
  assert.notEqual(lookup(58).sourceKey, lookup(459).sourceKey);
});

test('v2026.12.1 identities are preserved before the 126 additions', () => {
  // Fingerprint of the original release, commit 2d48fbc957e80fcfdcd3cc6bee2fe02dc7370bec.
  // Descriptions and rendering can improve without renaming any of those IDs.
  const initial = rows.slice(0, 4804).map(a => [a.id, a.label, a.sourceKind, a.school, a.category]);
  assert.equal(createHash('sha256').update(JSON.stringify(initial)).digest('hex'),
    'de19e10a5ecf4c1e4eaac8bad337390323afb51fb1fe22bc49999cdbb62e6b33');
  assert.equal(lookup(4804).label, 'Plasma cyclone');
  assert.equal(lookup(4805).label, 'Undertow Well');
  assert.equal(lookup(4930).label, 'Watercolor Bush');
});

test('all 23 elements are represented, including distinctions absent in the 14 source schools', () => {
  assert.deepEqual(new Set(rows.map(a => a.element)), new Set(ELEMENT_GROUPS.map(group => group.id)));
  const examples = {
    earth: 1, motion: 42, water: 648, frost: 451, nature: 4930, fire: 401, blood: 614,
    poison: 625, wind: 101, shadow: 751, force: 251, storm: 4804, light: 4927, cosmic: 663,
    illusion: 680, arcane: 651, crystal: 1984, tech: 230, sound: 690, holy: 4926,
    gravity: 965, time: 4814, void: 763,
  };
  for (const [element, id] of Object.entries(examples)) {
    assert.equal(lookup(id).element, element, lookup(id).label);
  }
  assert.equal(lookup(192).school, 'Metal');
  assert.equal(lookup(192).element, 'water');
  assert.equal(lookup(495).element, 'frost', 'Diamond Dust is an ice effect');
});

test('offense and negative statuses require targets, while buffs and cues stay on the caster', () => {
  const modes = {
    movement: ['self'], defense: ['self'], support: ['self'], feedback: ['self'],
    attack: ['line','zone'], debuff: ['zone'], environment: ['zone'], ambient: ['zone'],
  };
  for (const a of rows) {
    assert(modes[a.role]?.includes(a.cast), a.uid);
    assert(a.cooldown > 0 && a.duration > 0, a.uid);
    assert.equal(a.castAnim, { line:'cast3', zone:'cast2', self:'cast1' }[a.cast]);
    assert((a.cast === 'self' && a.range === 0 && a.minRange === 0) ||
      (a.cast !== 'self' && a.range > a.minRange && a.minRange >= 0), a.uid);
    assert(a.cast === 'zone' ? a.zoneRadius > 0 : a.zoneRadius === null, a.uid);
  }
  assert.equal(lookup(401).cast, 'line'); // fireball
  assert.equal(lookup(402).cast, 'zone'); // detonation
  assert.equal(lookup(903).role, 'debuff'); // poisoned
  assert.equal(lookup(903).sourceRole, 'support');
  assert.equal(lookup(918).role, 'support'); // health recovery
  assert.equal(lookup(966).role, 'feedback'); // boss cue
  const ultimates = rows.filter(a => a.ultimate);
  assert.equal(ultimates.length, 18);
  assert.deepEqual(ultimates.map(a => Number(a.id)),
    [...Array.from({length:15}, (_, i) => i + 951), 4917, 4926, 4927]);
  assert(ultimates.every(a => a.cooldown > 5 && a.type !== 'loot'));
});

test('VFX labels and gameplay intent remain independently inspectable for ambiguous actions', () => {
  // Compare the effect sequence with Eteru's broad family classification.
  // Gates fire downward, the sphere protects its caster, and reload sparks
  // represent a ready weapon. The upstream labels alone would invert these.
  for (const [id, source, role, cast] of [
    [1573, 'movement', 'attack', 'zone'], // Gates of Ashes
    [4052, 'attack', 'defense', 'self'], // Protection Sphere
    [394, 'attack', 'feedback', 'self'], // Crossbow Reload
    [3116, 'support', 'attack', 'line'], // Void Harpoon
    [4297, 'support', 'attack', 'zone'], // Prayer for Fire Rain
    [4883, 'support', 'debuff', 'zone'], // Viper Cauldron
    [772, 'defense', 'debuff', 'zone'], // Bone Prison
  ]) {
    const a = lookup(id);
    assert.deepEqual([a.sourceRole, a.role, a.cast], [source, role, cast], a.label);
  }
  // The harp is audible imagery, the shield is shaped like an hourglass,
  // and the clock explicitly turns back time.
  for (const [id, school, element] of [
    [3161, 'Light', 'sound'], [4514, 'Water', 'water'], [2721, 'Light', 'time'],
    [4297, 'Arcane', 'fire'], [3299, 'Light', 'time'],
  ]) {
    const a = lookup(id);
    assert.deepEqual([a.school, a.element], [school, element], a.label);
  }
});
