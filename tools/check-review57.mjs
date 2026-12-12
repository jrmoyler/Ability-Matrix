// Check the historical screening record independently of artistic acceptance.
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const dir = new URL('../docs/review57/', import.meta.url);
const { manifests } = JSON.parse(readFileSync(new URL('../phase-ii/project-ascendant/quality-manifests.json', dir)));
const groups = new Map([
  ['shipped-mechanic', 'catalog-pass/README'],
  ['catalyst-reaction', 'catalyst'], ['metamorphosis-mutation', 'mutations'], ['foundry-ability', 'foundry'],
  ['codex', 'codex'], ['matrix-expansion', 'expansion'], ['matrix-new', 'expansion'], ['matrix-atelier', 'atelier']
]);
const seen = new Set();
const rows = new Map();
for (const group of new Set([...groups.values(), 'core'])) {
  const doc = readFileSync(new URL(group + '.md', dir), 'utf8');
  for (const [, path] of doc.matchAll(/\]\(([^)]+\.(?:webp|jpg|md))\)/g))
    assert.ok(existsSync(new URL(path, new URL(group + '.md', dir))), 'Missing ' + path);
  rows.set(group, doc.split('\n').filter(line => line.startsWith('|')).map(line =>
    line.split('|').map(field => field.trim().replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll('`', '').toLowerCase())));
}
for (const {contentId, contentFamily, name} of manifests) {
  const group = groups.get(contentFamily) ?? groups.get(contentId.split('/')[0]) ?? 'core';
  const key = group === 'catalyst' ? contentId.replace(/^catalyst:/, '').replaceAll(':', '-') :
    ['mutations', 'foundry'].includes(group) ? name : contentId;
  const matches = rows.get(group).filter(row => row[group === 'atelier' ? 2 : 1] === key.toLowerCase());
  assert.equal(matches.length, 1, contentId);
  assert.ok(!seen.has(matches[0]), 'Repeated evidence row ' + contentId);
  seen.add(matches[0]);
}
console.log(seen.size, 'unique review rows matched. This check does not award scores.');
