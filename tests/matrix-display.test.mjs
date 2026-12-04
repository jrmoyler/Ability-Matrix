import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const json = (p) => JSON.parse(readFileSync(new URL(`../presets/${p}`, import.meta.url), 'utf8'));
const listOf = (name) => JSON.parse(html.match(new RegExp(`const ${name} = (\\[[^\\]]*\\]);`))[1].replace(/'/g, '"'));

const NEW_PACKS = listOf('NEW_PACKS');
const PACK_ORDER = listOf('PACK_ORDER');
const SOURCE_PACKS = ['linear', 'linear-ext', 'linear-extended', 'handcast', 'casting', 'vfx-shots', 'vfx-shots-2', 'moves'];
const entries = [
  ...json('catalog.json').abilities,
  ...json('expansion/catalog.json').abilities.filter((a) => a.status === 'live'),
  ...json('mechanics/catalog.json').abilities
];

test('the spellbook shows every kind by default, moves and archived included', () => {
  assert.match(html, /kind: new Set\(Object\.keys\(KINDS\)\)/);
  const kinds = html.match(/^const KINDS = \{([^}]*)\}/m)[1];
  for (const kind of new Set(entries.map((a) => a.kind))) assert.ok(kinds.includes(`${kind}:`), `${kind} has no filter chip`);
});

test('every catalog entry belongs to a pack the spellbook lists', () => {
  for (const a of entries) assert.ok(PACK_ORDER.includes(a.pack), `${a.uid} is in unlisted pack ${a.pack}`);
});

test('every Collective addition is tagged new and the source packs are not', () => {
  for (const pack of new Set(entries.map((a) => a.pack))) {
    assert.ok(NEW_PACKS.includes(pack) !== SOURCE_PACKS.includes(pack), `${pack} must be either a source pack or a new pack`);
  }
  for (const p of ['collective', 'matrix-new', 'atlas', 'codex', 'matrix-expansion', 'mechanics']) assert.ok(NEW_PACKS.includes(p), p);
  // Both the card and the table view use the same rule.
  assert.equal(html.match(/\$\{isNew\(a\) \? ' <span class="tag-new">new<\/span>' : ''\}/g)?.length, 2);
  assert.doesNotMatch(html, /a\.pack === 'codex' \?/);
});
