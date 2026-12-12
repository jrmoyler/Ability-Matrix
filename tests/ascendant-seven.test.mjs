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

import { Vector3 } from 'three';
import { startPractice } from '../packs/sandbox/src/foundry/training.js';
import { stepEncounter } from '../packs/sandbox/src/foundry/runtime.js';

function host() {
  const dummy = { alive: true, position: new Vector3(0, 0, -3), generation: 0 };
  return {
    dummy,
    app: {
      character: { position: new Vector3() },
      camera: { position: new Vector3(4, 6, 8) },
      scene: new Scene(),
      dummies: { standGeneration: (d) => d.generation, group: { visible: true }, slots: [{ dummy }] },
    },
  };
}

for (const key of Object.keys(baseline)) {
  const c = compiled.get('foundry/' + key);
  test(key + ' streamed training preserves every tick and frees all graphics', () => {
    const expected = simulate(c);
    const { app, dummy } = host();
    const cast = startPractice(app, c, dummy);
    const events = [];
    for (const frame of expected.frames) {
      const step = cast.step(false);
      assert.deepEqual(step.frame, frame);
      events.push(...step.events);
    }
    assert.deepEqual(events, expected.events);
    assert.equal(cast.step(false), null);
    assert.equal(app.scene.children.length, 0);
    assert.deepEqual(dummy.position.toArray(), [0, 0, -3]);
  });
}
test('a replacement body cannot inherit an active contact or a delayed hit', () => {
  const { app, dummy } = host();
  const casts = Object.keys(baseline).map((k) => startPractice(app, compiled.get('foundry/' + k), dummy));
  for (let i = 0; i <= 12; i++) for (const c of casts) c.step(true);
  assert.equal(app.scene.children.length, 7);
  dummy.generation++;
  for (const c of casts) assert.equal(c.step(true), null);
  assert.equal(app.scene.children.length, 0);
});
test('range checks and moving receiver affect training before resolution', () => {
  const { app, dummy } = host();
  const proof = compiled.get('foundry/proof-mark');
  dummy.position.z = -60;
  assert.equal(startPractice(app, proof, dummy), null);
  const moving = stepEncounter(proof, {}, { distance: 3, position: () => [6, 0, 3] });
  const events = [];
  for (const step of moving) events.push(...step.events);
  assert.equal(
    events.some((e) => e.type === 'damage'),
    false,
  );
});
test('proof glyph faces an orbiting camera without moving its world anchor', () => {
  const scene = new Scene(),
    draw = createContact(scene, 'foundry/proof-mark');
  for (const camera of [new Vector3(-4, 3, 0), new Vector3(3, 0, 4)]) {
    draw({ position: [0, 0, 0], caster: [1, 0, 3], age: 4, still: true, opacity: 1, camera });
    const normal = new Vector3(0, 0, -1).applyQuaternion(scene.children[0].quaternion);
    assert.ok(normal.dot(camera.setY(0).normalize()) > 0.999);
  }
});
