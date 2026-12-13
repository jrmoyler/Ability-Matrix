import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { firstPolish } from '../packs/sandbox/src/core/firstPolish.js';
import { settings } from '../packs/sandbox/src/config/settings.js';

const read = file => readFileSync(new URL('../'+file, import.meta.url),'utf8');
test('arena presentation overrides preserve combat settings and pack isolation', async () => {
  const rows = read('docs/review58/first-grades.md').split('\n').filter(line => line.startsWith('| ')).slice(1);
  assert.equal(rows.length, 212);
  const packs = new Map([['native', settings]]);
  const changed = new Set();
  for (const line of rows) {
    const [, uid, grade] = line.split('|').map(v => v.trim());
    const [pack, id] = uid.split('/');
    const key = ['collective','matrix-new','atlas','codex'].includes(pack) ? 'native' : pack;
    if (!packs.has(key)) packs.set(key, (await import(`../packs/sandbox/src/vendor/${pack}/config/settings.js`)).settings);
    const original = packs.get(key)[id];
    assert.ok(original, uid);
    const live = { [id]: structuredClone(original) };
    firstPolish(live, key);
    assert.deepEqual(Object.keys(live[id]), Object.keys(original), uid);
    for (const name of ['cooldown','lifetime','speed','range','minRange','damage','hitRadius','zoneRadius']) {
      assert.equal(live[id][name], original[name], uid + ' ' + name);
    }
    if (Number(grade) <= 8.5) {
      assert.notDeepEqual(live[id], original, uid);
      changed.add(uid);
    } else assert.deepEqual(live[id], original, uid);
    const again = structuredClone(live);
    firstPolish(again, key);
    assert.deepEqual(again, live, uid);
  }
  assert.equal(changed.size, 108);
});
