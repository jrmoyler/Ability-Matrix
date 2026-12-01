import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Quaternion, Vector3 } from 'three';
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



function run(a, onFrame) {
  let frames = 0;
  while (a.isActive && frames < 900) {
    a.update(1 / 30);
    onFrame?.(frames);
    frames++;
  }
  return frames / 30;
}

import { LeyWhipAbility, buildEditor as buildLeyWhip } from '../packs/sandbox/src/abilities/codex/LeyWhipAbility.js';
import leywhip from '../packs/sandbox/src/config/codex/leywhip.js';

test('leywhip: the cord lashes overhead, slams and cracks sideways, the floor splits sideways and heaves slabs, then it all sinks and seals', () => {
  settings.leywhip ??= structuredClone(leywhip.settings);
  const c = settings.leywhip;
  const bodies = [body(0, 4), body(0.5, 8), body(0, 10), body(4, 6), body(0, 20)];
  const { a, counter } = arena(LeyWhipAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  let maxFlightY = 0;
  let minLieY = Infinity;
  let maxSlabs = 0;
  let maxBranches = 0;
  let sideways = false;
  let writheA = null;
  let writheMoved = false;
  let sankLater = false;
  let sealed = false;
  const seconds = run(a, () => {
    const pos = a.cordGeometry.getAttribute('position').array;
    assert.ok(finite(pos), 'cord positions finite');
    assert.ok(finite(a.slabs.instanceMatrix.array), 'slab poses finite');
    for (const [k, u] of Object.entries(a.fissureMaterial.uniforms)) if (typeof u.value === 'number') assert.ok(Number.isFinite(u.value), `fissure ${k} finite`);
    const mid = Math.floor(pos.length / 6) * 3;
    if (a.phase === 'travel' && a.cord.visible) maxFlightY = Math.max(maxFlightY, pos[mid + 1]);
    if (a.phase === 'impact' && a.impactTime > 0.3) minLieY = Math.min(minLieY, pos[mid + 1]);
    if (a.phase === 'impact' && a.impactTime > 0.4) {
      if (writheA === null) writheA = pos[mid];
      else if (Math.abs(pos[mid] - writheA) > 0.01) writheMoved = true;
    }
    const f = a._fissureSync;
    let live = 0;
    for (let i = 0; i < f.count; i++) {
      if (f.branchB[i].y > 0.5) {
        live++;
        if (Math.abs(f.branchA[i].z) > 0.6) sideways = true;
      }
    }
    maxBranches = Math.max(maxBranches, live);
    if (a.slabs.visible) maxSlabs = Math.max(maxSlabs, a.slabs.count);
    if (a.phase === 'fade' && !a.cord.visible) sankLater = true;
    if (a.phase === 'fade' && !a.fissure.visible) sealed = true;
  });
  assert.ok(seconds > 1.5 && seconds < 5, `screen time ${seconds}`);
  assert.ok(maxFlightY > c.handHeight + 0.5, `the lash arcs overhead in flight (${maxFlightY})`);
  assert.ok(minLieY < 0.3, 'the cord slams flat into the split');
  assert.ok(writheMoved, 'it writhes in the linger');
  assert.ok(maxBranches >= 6 && sideways, `the cracks run out sideways (${maxBranches})`);
  assert.ok(maxSlabs >= 10, `slabs heave beside the cracks (${maxSlabs})`);
  assert.ok(sankLater && sealed, 'the cord sinks and the fissure seals before the cast ends');
  assert.equal(bodies[4].kills, 0, 'past the end of the line is untouched');
  assert.equal(bodies[3].kills, 0, 'far off the line is untouched');
  assert.ok(bodies.slice(0, 3).every((b) => b.kills === 1), 'the bodies on the line are taken once');
  assert.ok(counter.decals > 0 && counter.shakes > 2 && counter.bursts > 0, 'the floor and camera answer');
  assert.ok(a.cordGeometry.getAttribute('position').count >= 600, 'the cord is an authored tube');
  assert.ok(a.slabGeometry.getAttribute('position').count >= 60, 'the slab is an authored solid');
  const keys = editorKeys(buildLeyWhip, c);
  for (const k of Object.keys(leywhip.settings)) assert.ok(keys.has(k), `editor exposes ${k}`);
  a.destroy();
  assert.equal(a.cord.visible, false);
  assert.equal(a.fissure.visible, false);
  assert.equal(a.slabs.visible, false);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  assert.equal(a._whip.slammed, false);
  assert.ok(a._branchBorn.every((t) => t < 0));
  a.destroy();
  a.dispose();
});

import { MagnetarVolleyAbility, buildEditor as buildMagnetar } from '../packs/sandbox/src/abilities/codex/MagnetarVolleyAbility.js';
import magnetar from '../packs/sandbox/src/config/codex/magnetar.js';

function scaleAt(mesh, i) {
  const m = new Matrix4();
  mesh.getMatrixAt(i, m);
  return new Vector3().setFromMatrixScale(m).x;
}

test('magnetar: seed pairs arc from the hand, land as their parts strike, flare, precess, then collapse; the caster stays clear', () => {
  settings.magnetar ??= structuredClone(magnetar.settings);
  const c = settings.magnetar;
  const bodies = [body(-1.2, 2), body(0.2, 5), body(1.3, 8.5), body(6, 5), body(0, 20)];
  const { a, counter } = arena(MagnetarVolleyAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  let seedsSeen = false;
  let maxSeedY = 0;
  let landedOrderOk = true;
  let precessed = false;
  let floorTurned = false;
  let collapsed = false;
  let firstAxis = null;
  const seconds = run(a, () => {
    assert.ok(finite(a.cores.instanceMatrix.array) && finite(a.jets.instanceMatrix.array) && finite(a.fields.instanceMatrix.array) && finite(a.floors.instanceMatrix.array), 'poses finite');
    assert.ok(finite(a.arcB.array) && finite(a.arcC.array), 'arcs finite');
    if (a.phase === 'travel') {
      for (let j = 0; j < 12; j++) {
        const m = new Matrix4();
        a.cores.getMatrixAt(12 + j, m);
        const p = new Vector3().setFromMatrixPosition(m);
        if (scaleAt(a.cores, 12 + j) > 0.01) {
          seedsSeen = true;
          maxSeedY = Math.max(maxSeedY, p.y);
        }
      }
    }
    for (let k = 1; k < 8; k++) if (a._seedLanded[k] >= 0 && a._seedLanded[k - 1] < 0) landedOrderOk = false;
    if (a._seedLanded[0] >= 0 && a.jets.visible) {
      const m = new Matrix4();
      a.jets.getMatrixAt(0, m);
      const q = new Quaternion();
      m.decompose(new Vector3(), q, new Vector3());
      const ax = new Vector3(0, 1, 0).applyQuaternion(q);
      if (firstAxis === null) firstAxis = ax.clone();
      else if (ax.angleTo(firstAxis) > 0.4) precessed = true;
      const f = new Matrix4();
      a.floors.getMatrixAt(0, f);
      const fq = new Quaternion();
      f.decompose(new Vector3(), fq, new Vector3());
      if (precessed && new Vector3(1, 0, 0).applyQuaternion(fq).angleTo(new Vector3(ax.x, 0, ax.z).normalize()) < 0.05) floorTurned = true;
    }
    if (a.phase === 'fade' && !a.jets.visible && scaleAt(a.cores, 0) < 0.05) collapsed = true;
    // The caster stays clear: nothing of the cast hangs within a metre of him.
    for (let k = 0; k < 12; k++) {
      if (scaleAt(a.cores, k) < 0.001) continue;
      const m = new Matrix4();
      a.cores.getMatrixAt(k, m);
      const p = new Vector3().setFromMatrixPosition(m);
      assert.ok(Math.hypot(p.x, p.z) > 1.2, `no magnetar stands on the caster (${k} ${p.toArray()} ${scaleAt(a.cores, k)})`);
    }
  });
  assert.ok(seconds > 1.5 && seconds < 5, `screen time ${seconds}`);
  assert.ok(seedsSeen && maxSeedY > c.handHeight + 0.4, `the seeds are seen in flight on an arc (${maxSeedY})`);
  assert.ok(landedOrderOk, 'pairs land in order down the line');
  assert.ok([0, 1, 2, 3, 4, 5, 6, 7].every((k) => a._seedLanded[k] >= 0), 'every seed lands');
  assert.ok(collapsed, 'the flares die and the cores collapse before the end');
  assert.ok(precessed && floorTurned, 'the flare axes sweep round and the floor field follows');
  assert.equal(bodies[4].kills, 0, 'past the end of the line is untouched');
  assert.equal(bodies[3].kills, 0, 'far off the line is untouched');
  assert.ok(counter.bursts >= 8 && counter.shakes > 4, 'each landing is a hit');
  assert.ok(a.coreGeometry.getAttribute('position').count >= 600 && a.fieldGeometry.getAttribute('position').count >= 600, 'authored core and field');
  const keys = editorKeys(buildMagnetar, c);
  for (const k of Object.keys(magnetar.settings)) assert.ok(keys.has(k), `editor exposes ${k}`);
  a.destroy();
  assert.equal(a.cores.visible || a.jets.visible || a.fields.visible || a.floors.visible || a.arcs.visible, false);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  assert.ok(a._seedLanded.every((t) => t < 0));
  a.destroy();
  a.dispose();
});
