import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';


const box = () => ({ value: { set() {}, copy() {} } });
function mockParticles(counter) {
  return {
    get() {
      const uniforms = new Proxy({}, { get: (t, k) => (t[k] ??= box()) });
      return { uniforms, setGradient() {}, emit: (n) => (counter.emits += n) };
    }
  };
}

function body(x, z) {
  return {
    alive: true,
    position: new Vector3(x, 0, z),
    kills: 0,
    corrode() {},
    carry() {},
    release() {},
    kill() {
      if (!this.alive) return false;
      this.alive = false;
      this.kills++;
      return true;
    }
  };
}

function arena(Cls, bodies = []) {
  const counter = { emits: 0, decals: 0, bursts: 0, shakes: 0 };
  const ctx = {
    particles: mockParticles(counter),
    lights: { acquire: () => ({}), set() {}, release() {} },
    decals: { spawn: () => counter.decals++ },
    bursts: { spawn: () => counter.bursts++ },
    shake: { add: () => counter.shakes++, rumble() {} },
    flash: { trigger() {} },
    dummies: {
      findTargets(x, z, r, out) {
        out.length = 0;
        for (const b of bodies) if (b.alive && Math.hypot(b.position.x - x, b.position.z - z) <= r) out.push(b);
        return out;
      }
    }
  };
  return { a: new Cls(ctx), counter };
}

function editorKeys(build, c) {
  const keys = new Set();
  const folder = () => ({
    addFolder: () => folder(),
    add: (_c, k) => (keys.add(k), { name: () => ({}) }),
    addColor: (_c, k) => (keys.add(k), { name: () => ({}) }),
    close() {}
  });
  const Editor = {
    range: (_f, _c, k) => keys.add(k),
    castAnimation: () => keys.add('castAnim'),
    gradient: (_f, _c, prefix) => ['A', 'B', 'C', 'D'].forEach((s) => keys.add(prefix + s))
  };
  build(folder(), c, Editor);
  return keys;
}

function finite(array) {
  for (let i = 0; i < array.length; i++) if (!Number.isFinite(array[i])) return false;
  return true;
}

import { LateBoltAbility, buildEditor as buildLate } from '../packs/sandbox/src/abilities/codex/LateBoltAbility.js';
import latebolt from '../packs/sandbox/src/config/codex/latebolt.js';
import { NeedleGlassAbility, buildEditor as buildNeedle } from '../packs/sandbox/src/abilities/codex/NeedleGlassAbility.js';
import needleglass from '../packs/sandbox/src/config/codex/needleglass.js';
import { NeedleGlassWithCaustics } from '../packs/sandbox/src/abilities/codex/NeedleGlassCaustics.js';

settings.latebolt ??= structuredClone(latebolt.settings);
settings.needleglass ??= structuredClone(needleglass.settings);

test('latebolt: the fan opens, bolts leave late, strike in order, tick on their dials, rewind; the cast ends', () => {
  const c = settings.latebolt;
  const bodies = [body(0.2, 1), body(0, 6), body(-1, 10), body(6, 6)];
  const { a, counter } = arena(LateBoltAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
  const n = a._boltCount();
  let frames = 0;
  let fanSeen = 0;
  let dialsMax = 0;
  let order = [];
  while (a.isActive && frames < 900) {
    a.update(1 / 30);
    if (frames === 0) fanSeen = a.bolts.count;
    for (let k = 0; k < n; k++) if (a._struckAge[k] >= 0 && !order.includes(k)) order.push(k);
    dialsMax = Math.max(dialsMax, a.dials.count);
    assert.ok(finite(a.bolts.instanceMatrix.array) && finite(a.dialData.array), 'poses finite');
    frames++;
  }
  const seconds = frames / 30;
  assert.ok(seconds > 1.5 && seconds < 5, `screen time ${seconds}`);
  assert.equal(fanSeen, n, 'every bolt waits in the fan at the cast');
  assert.equal(order.length, n, 'every bolt strikes');
  assert.deepEqual(order, [...order].sort((x, y) => x - y), 'they strike in order');
  assert.ok(dialsMax >= n, 'a dial opens under every bolt');
  assert.ok(counter.decals >= n * 2, 'each strike beds the floor');
  assert.equal(bodies[3].kills, 0, 'off the line is untouched');
  assert.ok(bodies.slice(0, 3).every((b) => b.kills <= 1), 'nobody is taken twice');
  const keys = editorKeys(buildLate, c);
  const all = Object.keys(latebolt.settings);
  for (const k of all.slice(all.indexOf('wakeChips') + 1)) assert.ok(keys.has(k), `editor exposes ${k}`);
  a.destroy();
  assert.equal(a.bolts.visible, false);
  assert.equal(a.dials.visible, false);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
  assert.ok(Array.from(a._struckAge.slice(0, n)).every((v) => v === -1), 'spawn resets the volley');
  a.destroy();
  a.dispose();
});

test('needleglass: the needle runs the line, swings on its hinge, shatters into standing shards that crumble', () => {
  const c = settings.needleglass;
  const bodies = [body(0, 6), body(0.3, 10), body(5, 4)];
  const { a, counter } = arena(NeedleGlassAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
  let frames = 0;
  let travelSeen = false;
  let maxSwept = 0;
  let shardsSeen = 0;
  while (a.isActive && frames < 900) {
    a.update(1 / 30);
    if (a.phase === 'travel' && a.glass.visible) travelSeen = true;
    maxSwept = Math.max(maxSwept, a._sheetP.swept);
    if (a._shattered && !a._crumbled) shardsSeen = Math.max(shardsSeen, a.glass.count);
    assert.ok(finite(a.glass.instanceMatrix.array) && finite(a.glassTaper.array), 'glass finite');
    frames++;
  }
  const seconds = frames / 30;
  assert.ok(seconds > 1.5 && seconds < 5, `screen time ${seconds}`);
  assert.ok(travelSeen, 'the needle is seen in flight');
  assert.ok(maxSwept > c.sweep * c.swingShare * 0.9, 'it swings across');
  assert.ok(a._shattered && a._crumbled, 'it shatters and crumbles');
  assert.ok(shardsSeen >= Math.round(c.needleSegments), 'the sections stand as shards');
  assert.ok(counter.decals > 0, 'the floor answers');
  assert.equal(bodies[2].kills, 0, 'off the line is untouched');
  assert.ok(bodies.slice(0, 2).every((b) => b.kills === 1), 'the bodies on the line are cut once');
  const keys = editorKeys(buildNeedle, c);
  const all = Object.keys(needleglass.settings);
  for (const k of all.slice(all.indexOf('wakeChips') + 1)) assert.ok(keys.has(k), `editor exposes ${k}`);
  a.destroy();
  assert.equal(a.glass.visible, false);
  assert.equal(a.sheet.visible, false);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
  assert.equal(a._shattered, false);
  a.destroy();
  a.dispose();
});


test('the split spectrum lands below the current shards and clears on reuse', () => {
  const { a } = arena(NeedleGlassWithCaustics);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 8);
  let maximum = 0;
  for (let i = 0; i < 300 && a.isActive; i++) {
    a.update(1 / 30);
    maximum = Math.max(maximum, a.caustics.count);
    assert.ok(a.caustics.count <= a.glass.count);
    for (let j = 0; j < a.caustics.count; j++) {
      assert.ok(Math.abs(a.caustics.instanceMatrix.array[16 * j + 13] - .046) < .0001);
    }
  }
  assert.ok(maximum > 2);
  a.destroy();
  a.spawn(new Vector3(6, 0, -4), new Vector3(1, 0, 0), 3);
  assert.equal(a.caustics.count, 0);
  a.destroy();
  a.dispose();
});
