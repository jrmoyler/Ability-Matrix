import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const roster = read('../tools/review-fixtures/roster.json');
const live = new Set(read('../presets/mechanics/catalog.json').abilities.map((row) => row.uid));

test('the final family roster covers exactly the 48 reviewed mechanics', () => {
  assert.equal(new Set(roster).size, 48);
  const counts = {};
  for (const uid of roster) {
    assert.ok(live.has(uid), uid);
    const [, family] = uid.split('/');
    counts[family] = (counts[family] ?? 0) + 1;
  }
  assert.deepEqual(counts, { weave: 8, stance: 10, counter: 10, worldshape: 10, convergence: 10 });
});

test('each reviewed sheet has distinct, ordered Cast and manual Arm gameplay observations', () => {
  for (const uid of roster) {
    const slug = uid.split('/').at(-1);
    const trace = read('../docs/castables/handoff/final-48/' + slug + '.json');
    assert.equal(trace.uid, uid);
    for (const mode of ['cast', 'arm']) {
      const { trigger, payoff } = trace[mode];
      assert.ok(
        Number.isInteger(trigger.tick) && Number.isInteger(payoff.tick) && payoff.tick > trigger.tick,
        uid + ' ' + mode
      );
      assert.ok(trigger.description.trim() && payoff.description.trim(), uid);
      assert.notEqual(trigger.description, payoff.description, uid);
    }
    assert.ok(trace.arm.trigger.tick > trace.cast.payoff.tick, uid + ' used independent encounters');
  }
});
