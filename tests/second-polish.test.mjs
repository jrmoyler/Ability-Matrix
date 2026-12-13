import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { secondPolish, atelierBalance } from '../packs/sandbox/src/core/secondPolish.js';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { atelierRoster } from '../packs/sandbox/src/atelier/roster.js';
import { expansionRoster } from '../packs/sandbox/src/abilities/expansion-2026/ProductionRoster.js';

test('arena defaults target reviewed castables and preserve combat controls across registration', () => {
  const roster = [...expansionRoster(), ...atelierRoster()];
  const native = structuredClone(settings);
  secondPolish(native);
  for (const c of roster) {
    assert.equal(native[c.ID], undefined);
    native[c.ID] = structuredClone(c.config.settings);
  }
  secondPolish(native);
  const copy = structuredClone(native);
  secondPolish(native);
  assert.deepEqual(native, copy);

  const rows = readFileSync(new URL('../docs/review58/second-grades.md', import.meta.url), 'utf8')
    .split('\n').filter(line => /^\| (codex|matrix-expansion|matrix-atelier)\//.test(line));
  assert.equal(rows.length, 211);
  for (const row of rows) {
    const [, uid, score] = row.split('|').map(cell => cell.trim());
    const c = roster.find(entry => entry.uid === uid);
    const id = c?.ID ?? uid.split('/')[1];
    const base = c?.config.settings ?? settings[id];
    const live = native[id];
    assert.deepEqual(Object.keys(live), Object.keys(base), uid);
    if (Number(score) <= 8.5) assert.notDeepEqual(live, base, uid);
    else assert.deepEqual(live, base, uid);
    for (const key of ['cooldown', 'range', 'minRange', 'lifetime', 'zoneRadius', 'hitRadius', 'damage', 'speed']) {
      assert.equal(live[key], base[key], uid + ' ' + key);
    }
    if (uid.startsWith('matrix-atelier/')) assert.equal(Boolean(atelierBalance[id]), Number(score) <= 8.5, uid);
  }
});
