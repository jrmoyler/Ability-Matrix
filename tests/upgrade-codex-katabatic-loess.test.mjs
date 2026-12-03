import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createLoessRidgeGeometry } from '../packs/sandbox/src/assets/codex/LoessCurtainSignatureGeometry.js';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { KatabaticSheetAbility, buildEditor as katabaticEditor } from '../packs/sandbox/src/abilities/codex/KatabaticSheetAbility.js';
import katabatic from '../packs/sandbox/src/config/codex/katabatic.js';
import { LoessCurtainAbility, buildEditor as loessEditor } from '../packs/sandbox/src/abilities/codex/LoessCurtainAbility.js';
import loess from '../packs/sandbox/src/config/codex/loess.js';

settings.katabatic ??= structuredClone(katabatic.settings);
settings.loess ??= structuredClone(loess.settings);

const box = () => ({ value: { set() {}, copy() {} } });
function mockParticles(counter) {
  return {
    get() {
      const uniforms = new Proxy({}, { get: (t, k) => (t[k] ??= box()) });
      return { uniforms, setGradient() {}, emit: (n) => (counter.emits += n) };
    }
  };
}

function arena(Ability, bodies = []) {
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
  return { a: new Ability(ctx), counter };
}

function body(x, z) {
  return {
    alive: true,
    finished: false,
    position: new Vector3(x, 0, z),
    kills: 0,
    kill() {
      if (!this.alive) return false;
      this.alive = false;
      this.kills++;
      return true;
    },
    corrode() {}
  };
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

test('katabatic: the slab runs down the line, spreads and slumps into a pool, the rime stays, the cast ends', () => {
  const bodies = [body(0, 13), body(0.6, 12.6), body(-0.8, 13.4), body(0.2, 6)];
  const { a, counter } = arena(KatabaticSheetAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 13);
  let frames = 0;
  let slabTravel = 0;
  let rimeLate = 0;
  let maxEmit = 0;
  const heads = [];
  const spreads = [];
  const slumps = [];
  while (a.isActive && frames < 600) {
    const before = counter.emits;
    a.update(1 / 30);
    maxEmit = Math.max(maxEmit, counter.emits - before);
    frames++;
    const u = a.slabMaterial.uniforms;
    if (a.phase === 'travel' && a.slab.visible) {
      slabTravel++;
      heads.push(u.uHead.value);
    }
    if (a.phase !== 'travel') {
      spreads.push(u.uSpread.value);
      slumps.push(u.uSlump.value);
    }
    if (a.phase === 'fade' && a.rime.visible) rimeLate++;
    assert.ok(!a.body.visible && !a.voice.visible && !a.rig.mesh.visible && !a.detail.mesh.visible, 'template layers stay off');
  }
  const seconds = frames / 30;
  assert.ok(seconds > 1.5 && seconds < 4.5, `screen time ${seconds}`);
  assert.ok(slabTravel >= 3, 'the slab is seen running down the line');
  assert.ok(heads[heads.length - 1] > heads[0] + 4, 'its head rides the front');
  assert.ok(spreads[spreads.length - 1] > spreads[0] + 0.5, 'the head spreads after the beat');
  assert.ok(slumps[slumps.length - 1] > 0.3, 'and slumps into a pool');
  assert.ok(rimeLate / 30 > 0.4, `the rime stays into the fade ${rimeLate / 30}s`);
  assert.ok(bodies.reduce((n, b) => n + b.kills, 0) >= 3, 'the group is struck');
  assert.ok(counter.shakes >= 1 && counter.decals >= 1);
  assert.ok(maxEmit < 2000, `emits/frame ${maxEmit}`);
  a.destroy();
  assert.ok(!a.slab.visible && !a.rime.visible);
});

test('katabatic: reuse resets, editor exposes every key, dispose frees', () => {
  const { a } = arena(KatabaticSheetAbility);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  for (let i = 0; i < 40; i++) a.update(1 / 30);
  a.destroy();
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  assert.equal(a._beatAt, -1);
  assert.equal(a._roll, 0);
  const keys = editorKeys(katabaticEditor, settings.katabatic);
  for (const k of Object.keys(katabatic.settings)) assert.ok(keys.has(k) || k === 'zoneRadius' || k === 'lifetime' || k === 'castAnim', `editor exposes ${k}`);
  let disposed = 0;
  for (const r of [a.slabMaterial, a.slabGeometry, a.rimeMaterial, a.rimeGeometry]) r.addEventListener('dispose', () => disposed++);
  a.destroy();
  a.dispose();
  assert.equal(disposed, 4);
});

test('loess: the curtain runs down the line laying a drift, snaps and slams down, the heap piles up and sinks, the cast ends', () => {
  const bodies = [body(0, 13), body(0.6, 12.6), body(-0.8, 13.4), body(0.2, 6)];
  const { a, counter } = arena(LoessCurtainAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 13);
  let frames = 0;
  let curtainTravel = 0;
  let maxYaw = 0;
  let fell = false;
  let moundFrames = 0;
  let ridgeFrames = 0;
  let maxEmit = 0;
  const reveals = [];
  const slumps = [];
  while (a.isActive && frames < 600) {
    const before = counter.emits;
    a.update(1 / 30);
    maxEmit = Math.max(maxEmit, counter.emits - before);
    frames++;
    const cu = a.curtainMaterial.uniforms;
    if (a.phase === 'travel') {
      if (a.curtain.visible) curtainTravel++;
      reveals.push(a.driftMaterial.userData.uniforms.uReveal.value);
      const centre = cu.uCenter.value;
      assert.ok(centre.z >= settings.loess.curtainStart - 1e-6, 'the curtain never stands over the caster');
    } else {
      maxYaw = Math.max(maxYaw, Math.abs(cu.uYaw.value));
      if (cu.uFall.value > 0.99) fell = true;
      slumps.push(a.driftMaterial.userData.uniforms.uSlump.value);
    }
    if (a.mound.visible) moundFrames++;
    if (a.ridge.visible) ridgeFrames++;
    assert.ok(!a.body.visible && !a.voice.visible && !a.rig.mesh.visible && !a.detail.mesh.visible, 'template layers stay off');
  }
  const seconds = frames / 30;
  assert.ok(seconds > 1.5 && seconds < 4.5, `screen time ${seconds}`);
  assert.ok(curtainTravel >= 5, 'the curtain is seen running down the line');
  assert.ok(reveals[reveals.length - 1] > reveals[0] + 0.5, 'the drift is laid behind it');
  assert.ok(maxYaw > 0.6, 'it snaps round its hinge on the beat');
  assert.ok(fell, 'it slams down');
  assert.ok(moundFrames / 30 > 1, `the heap stays ${moundFrames / 30}s`);
  assert.ok(ridgeFrames / 30 > 1.5, `the drift stays ${ridgeFrames / 30}s`);
  assert.ok(slumps[slumps.length - 1] > slumps[0], 'drift and heap settle');
  assert.ok(bodies.reduce((n, b) => n + b.kills, 0) >= 3, 'the group is struck');
  assert.ok(counter.shakes >= 2, 'the beat and the slam both punch');
  assert.ok(maxEmit < 2000, `emits/frame ${maxEmit}`);
  a.destroy();
  assert.ok(!a.curtain.visible && !a.ridge.visible && !a.mound.visible);
});

test('loess: reuse resets, editor exposes every key, dispose frees', () => {
  const { a } = arena(LoessCurtainAbility);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  for (let i = 0; i < 60; i++) a.update(1 / 30);
  a.destroy();
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
  assert.equal(a._beatAt, -1);
  assert.equal(a._slammed, false);
  const keys = editorKeys(loessEditor, settings.loess);
  for (const k of Object.keys(loess.settings)) assert.ok(keys.has(k) || k === 'zoneRadius' || k === 'lifetime' || k === 'castAnim', `editor exposes ${k}`);
  let disposed = 0;
  for (const r of [a.curtainMaterial, a.curtainGeometry, a.driftMaterial, a.ridgeGeometry, a.moundGeometry]) r.addEventListener('dispose', () => disposed++);
  a.destroy();
  a.dispose();
  assert.equal(disposed, 5);
});

test('loess leaves a continuous crest between tapered ends', () => {
  const cols = 24;
  const rows = 64;
  const ridge = createLoessRidgeGeometry({ cols, rows });
  const vertices = ridge.getAttribute('position');
  for (let row = 0; row <= rows; row++) {
    const heights = Array.from({ length: cols + 1 }, (_, i) => vertices.getY(row * (cols + 1) + i));
    const crest = Math.max(...heights);
    if (row === 0 || row === rows) assert.ok(crest <= 0, 'buried toe');
    else assert.ok(crest > 0, `continuous deposit at row ${row}`);
  }
  ridge.dispose();
});
