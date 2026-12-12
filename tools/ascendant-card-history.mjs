// Historical reviews belong to the exact UID and screenshot they examined.
// Keep them separate from current evidence and independent Ascendant scores.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export function readCardHistory() {
  const cards = new Map();
  const hashes = new Map();
  for (const folder of ['catalog-nine', 'atelier-review']) {
    const source = 'docs/castables/handoff/' + folder + '/scorecard.json';
    for (const card of JSON.parse(readFileSync(new URL('../' + source, import.meta.url)))) {
      const { uid, evidence, sha256 } = card;
      if (cards.has(uid)) throw Error('Duplicate review card ' + uid);
      if (!hashes.has(evidence)) {
        const bytes = readFileSync(new URL('../' + evidence, import.meta.url));
        hashes.set(evidence, createHash('sha256').update(bytes).digest('hex'));
      }
      if (hashes.get(evidence) !== sha256) throw Error('Changed review image ' + uid);
      cards.set(uid, { source, ...card });
    }
  }
  return cards;
}

export function attachHistory(manifests, cards) {
  for (const entry of manifests) {
    const mechanic = entry.contentFamily === 'shipped-mechanic';
    if (!mechanic && entry.contentFamily !== 'shipped-castable') continue;
    const card = cards.get(entry.contentId);
    if (!card || (card.kind === 'mechanic') !== mechanic)
      throw Error('Missing or mismatched review card ' + entry.contentId);
    entry.previousScore = card.score;
    entry.previousReview = { source: card.source, evidence: card.evidence, row: card.row ?? null };
  }
}
