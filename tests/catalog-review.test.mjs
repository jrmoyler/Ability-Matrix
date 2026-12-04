import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root)));
const catalogs = ['presets/catalog.json', 'presets/expansion/catalog.json', 'presets/mechanics/catalog.json'];
const live = catalogs.flatMap((path) => read(path).abilities)
  .filter((row) => row.status === 'live' && ['ability', 'summon', 'buff', 'mechanic'].includes(row.kind));
const scorecard = read('docs/castables/handoff/catalog-nine/scorecard.json');
const captures = read('docs/castables/handoff/standard-review/captures.json');
const hashes = new Map();

test('the review covers every live castable and mechanic exactly once', () => {
  assert.deepEqual(scorecard.map((row) => row.uid).sort(), live.map((row) => row.uid).sort());
  assert.equal(new Set(scorecard.map((row) => row.uid)).size, scorecard.length);
});

test('each visual judgment names the observed result and links to the reviewed image', () => {
  for (const row of scorecard) {
    assert.ok(row.score >= 9 && row.score <= 10 && Number.isFinite(row.score), row.uid);
    assert.ok(typeof row.note === 'string' && row.note.trim().length, row.uid);
    assert.match(row.evidence, /^docs\/castables\/handoff\/[a-zA-Z0-9_./-]+\.jpg$/);
    const file = new URL(row.evidence, root);
    assert.ok(existsSync(file), row.uid);
    if (!hashes.has(row.evidence)) {
      hashes.set(row.evidence, createHash('sha256').update(readFileSync(file)).digest('hex'));
    }
    assert.equal(row.sha256, hashes.get(row.evidence), row.uid);
  }
});

test('each castable links to its own capture row with ordered gameplay samples', () => {
  const byUid = new Map(captures.map((capture) => [capture.uid, capture]));
  const castables = scorecard.filter((row) => row.kind !== 'mechanic');
  assert.equal(byUid.size, castables.length);
  assert.equal(captures.length, castables.length);
  const locations = new Set();
  for (const cast of castables) {
    const capture = byUid.get(cast.uid);
    assert.equal(capture?.ok, true, cast.uid);
    assert.equal(capture.label, cast.label, cast.uid);
    assert.ok(Number.isInteger(capture.row) && capture.row >= 1 && capture.row <= 5, cast.uid);
    assert.equal(cast.row, capture.row, cast.uid);
    assert.equal(cast.evidence, 'docs/castables/handoff/standard-review/' + capture.sheet, cast.uid);
    const location = capture.sheet + '#' + capture.row;
    assert.ok(!locations.has(location), location);
    locations.add(location);
    assert.ok(capture.frames.length >= 3, cast.uid);
    assert.ok(capture.frames.every((frame, i) => Number.isInteger(frame) && frame > (capture.frames[i - 1] ?? 0)), cast.uid);
  }
});
