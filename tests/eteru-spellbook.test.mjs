import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { arenaEntries, findEntries } from '../packs/sandbox/src/ui/arenaCatalog.js';
import { artStyle, bookmarks, facetCounts } from '../presets/eteru/spellbook.js';

test('Matrix originals exposes every core cast, with no Eteru variants or lab records', () => {
  const originals = findEntries('', 'originals');
  assert.equal(originals.length, 423);
  assert.ok(originals.every(e => e.pack !== 'eteru' && ['ability','buff','summon'].includes(e.kind)));
  assert.equal(findEntries('#1', 'originals').length, 0);
});

test('contextual categories partition all 4,930 entries, including multi-element selections', () => {
  const eteru = findEntries('', 'eteru');
  const counts = facetCounts(arenaEntries, new Set());
  assert.equal(counts.length, 65);
  assert.equal(counts.reduce((n,[,count]) => n + count, 0), 4930);
  for (const role of new Set(eteru.map(e => e.role))) {
    const elements = new Set(['storm','water']);
    const rows = eteru.filter(e => elements.has(e.element) && e.role === role);
    assert.deepEqual(Object.fromEntries(facetCounts(arenaEntries, elements, role)),
      Object.fromEntries([...new Set(rows.map(e => e.category))].map(c => [c,rows.filter(e => e.category === c).length])));
  }
});

test('every Eteru ID has one address in a shipped WebP atlas', () => {
  const addresses = new Set();
  for (const {id} of findEntries('', 'eteru')) {
    const style = artStyle(id);
    assert.ok(style.startsWith('background-image:url(spellbook-art/'));
    assert.equal(artStyle(id,true), style.replace('url(', 'url(packs/sandbox/'));
    addresses.add(style);
  }
  assert.equal(addresses.size, 4930);
  for (let page = 0; page < 13; page++) {
    const webp = readFileSync(new URL('../packs/sandbox/public/spellbook-art/' + page + '.webp', import.meta.url));
    assert.equal(webp.toString('ascii',8,12), 'WEBP');
    assert.ok(webp.length > 50000);
  }
  for (const id of [0, -1, 4931, '1.2', 'bad']) assert.equal(artStyle(id), '');
});

test('favorites work across both books and remain usable without durable storage', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    let saved = 'corrupt';
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
      getItem:() => saved, setItem:(_,value) => { saved = value; }
    }});
    const first = bookmarks();
    assert.equal(first.toggle('eteru/4910'),true);
    const next = bookmarks();
    assert.equal(next.has('eteru/4910'),true);
    next.toggle('codex/solarlash');
    assert.equal(first.toggle('eteru/4910'),false);
    assert.equal(first.has('codex/solarlash'),true);
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get:() => { throw Error('disabled'); }});
    const offline = bookmarks();
    assert.equal(offline.toggle('eteru/2'),true);
    offline.read();
    assert.ok(offline.has('eteru/2'));
    assert.equal(offline.toggle('eteru/2'),false);
  } finally {
    if (original) Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  }
});
