// The range keeps the screen: secondary actions float over the stage instead of
// stacking under it, the spellbook can be put away, and the sandbox's own panels
// dock into a corner rather than over the caster when embedded.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const html = read('index.html');

test('the More panel overlays the stage instead of shrinking it', () => {
  const rule = html.match(/\.dock-panel \{([^}]+)\}/)?.[1] ?? '';
  assert.match(rule, /position:\s*absolute/);
  assert.match(rule, /bottom:\s*calc\(100% \+/);
  assert.match(rule, /max-height:\s*calc\(var\(--screen-h/);
  assert.match(html, /body\.dock-open \.dock-panel \{ display: flex; \}/);
  // Every secondary action and the help text live in the panel.
  const panel = html.slice(html.indexOf('id="dockPanel"'), html.indexOf('id="encounter"'));
  for (const id of ['armBtn', 'autoBtn', 'gauntletBtn', 'dummyBtn', 'pauseBtn', 'editorBtn', 'presetBtn', 'moves', 'preset']) assert.ok(panel.includes(`id="${id}"`), id);
  assert.match(html, /\$\('dockClose'\)\.onclick/);
  assert.match(html, /e\.key === 'Escape' && document\.body\.classList\.contains\('dock-open'\)/);
});

test('the main bar holds only the everyday controls', () => {
  const bar = html.slice(html.indexOf('class="controls main-controls"'), html.indexOf('</div>', html.indexOf('class="controls main-controls"')));
  for (const id of ['prevBtn', 'castBtn', 'nextBtn', 'clearBtn', 'dockMore']) assert.ok(bar.includes(`id="${id}"`), id);
  assert.equal((bar.match(/<button/g) || []).length, 5);
});

test('the spellbook can be hidden and remembers it', () => {
  assert.match(html, /id="bookToggle"[^>]*aria-controls="book"/);
  assert.match(html, /<section class="book" id="book"/);
  assert.match(html, /body\.book-closed \.book \{ display: none; \}/);
  assert.match(html, /store\.set\('bookOpen', open\)/);
  // Extra filters fold away on every screen, with a count when they narrow the list.
  assert.match(html, /^body:not\(\.filters-open\) \.extra-filters \{ display: none; \}/m);
  assert.match(html, /\$\('filterCount'\)\.hidden = !narrowed/);
});

test('embedded sandbox panels dock top-left, clear of the caster', () => {
  assert.match(read('packs/sandbox/src/combat/ucsm/mechanics/mechanics.css'), /\.matrix-embedded \.mechanic-controls \{\s*left: 10px;\s*top: 10px;/);
  assert.match(read('packs/sandbox/src/combat/duel/duel.css'), /\.matrix-embedded \.duel-dock \{\s*left: 10px;/);
});
