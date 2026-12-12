import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { createContact } from '../packs/sandbox/src/foundry/contact.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { compile } from '../packs/sandbox/src/foundry/compiler.js';
import { simulate, SCENARIOS } from '../packs/sandbox/src/foundry/runtime.js';

const compiled = new Map(
  BLUEPRINTS.map((b) => {
    const c = compile(b);
    return [c.definition.uid, c];
  }),
);
const scene = new Scene();
const baseline = {
  'copper-tap': [4],
  'switchyard-rain': [11],
  'lenticular-fault': [11],
  'proof-mark': [47, 75],
  'sunken-clock': [13],
  'vector-slip': [3],
  'spindle-rush': [11],
};
for (const [name, ticks] of Object.entries(baseline)) {
  const id = 'foundry/' + name;
  test(id + ' preserves lifecycle and contact timing', () => {
    for (const scenario of SCENARIOS) {
      const r = simulate(compiled.get(id), { scenario, seed: 7 });
      assert.ok(r.terminated, scenario);
      assert.equal(r.activeDescendants, 0, scenario);
      assert.ok(!r.frames.at(-1).instances.some((i) => i.uid === id), scenario);
      const impacts = r.events.filter((e) => e.type === 'impact');
      if (scenario === 'stationary')
        assert.deepEqual(
          impacts.map((e) => e.tick),
          ticks,
        );
      if (scenario === 'starved') assert.equal(impacts.length, 0);
      if (scenario === 'concurrent') assert.ok(r.frames.some((f) => f.instances.length >= 9));
      const cancel = r.events.find((e) => e.type === 'cancel');
      if (cancel) assert.ok(impacts.every((e) => e.tick < cancel.tick));
    }
  });
  test(id + ' bounded geometry, deterministic seek and reduced motion', () => {
    const draw = createContact(scene, id);
    const batch = scene.children.at(-1);
    const sample = (age, still = false) => {
      draw({ position: [1, 0, -3], caster: [0, 0, 0], age, still, opacity: 1 });
      assert.equal(batch.visible, age >= 0 && age < 16);
      assert.ok(batch.count <= batch.instanceMatrix.count);
      const data = batch.instanceMatrix.array.slice(0, batch.count * 16);
      assert.ok(data.every(Number.isFinite));
      return data;
    };
    const early = sample(2);
    for (let i = -1; i <= 16; i++) sample(i);
    assert.deepEqual(early, sample(2));
    assert.deepEqual(sample(1, true), sample(14, true));
    assert.notDeepEqual(sample(1), sample(12));
    assert.equal(sample(16).length, 0);
  });
}
test('unrelated content never borrows contact geometry', () => {
  assert.equal(createContact(scene, 'ambient/copper-tap'), null);
  assert.equal(createContact(scene, 'foundry/copper-tap/copy'), null);
});
