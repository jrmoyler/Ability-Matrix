import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readCardHistory, attachHistory } from '../tools/ascendant-card-history.mjs';

test('every shipped cast links to its own historical score and verified capture', () => {
  const cards = readCardHistory();
  const { manifests } = JSON.parse(readFileSync(new URL('../docs/phase-ii/project-ascendant/quality-manifests.json', import.meta.url)));
  const shipped = manifests.filter(m => m.contentFamily === 'shipped-castable');
  const expected = structuredClone(shipped);
  attachHistory(expected, cards);
  assert.deepEqual(shipped, expected);
  assert.equal(shipped.length, 423);
  assert.equal([...cards.values()].filter(c => c.kind === 'mechanic').length, 115);
  for (const entry of shipped) {
    const card = cards.get(entry.contentId);
    assert.equal(entry.previousScore, card.score);
    assert.ok(!entry.evidenceReferences.includes(card.evidence), entry.contentId);
  }
});
