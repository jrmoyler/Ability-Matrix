// The caster and the targets must never be left undrawn by a cast.
//
// Three ways a cast could make them vanish for good, each guarded here:
//  - the camera: one non-finite focus point or weight from a cast turned the
//    orbit target NaN, NaN never damps back, and nothing in the arena was drawn
//    again (the HUD and the sky kept going, which read as a "loading" glitch);
//  - a frozen target: a body frozen into a statue waits for its caster's
//    `vanish`; a cast cleared mid-statue never sent it, and the slot stayed
//    hidden until reload;
//  - a respawned target now burns in instead of popping in, and must end solid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { Vector3 } from 'three';
import { Dummy } from '../packs/sandbox/src/combat/Dummy.js';
import { settings } from '../packs/sandbox/src/config/settings.js';

/** Just enough of a canvas for OrbitControls under node. */
function fakeElement() {
  const listeners = {};
  const el = {
    style: {},
    ownerDocument: null,
    clientWidth: 800,
    clientHeight: 600,
    getBoundingClientRect: () => ({ width: 800, height: 600, left: 0, top: 0 }),
    addEventListener: (type, fn) => { listeners[type] = fn; },
    removeEventListener: (type) => { delete listeners[type]; },
    getRootNode: () => el.ownerDocument,
    setPointerCapture() {},
    releasePointerCapture() {}
  };
  el.ownerDocument = { addEventListener() {}, removeEventListener() {}, getRootNode() { return this; } };
  return el;
}

async function makeRig() {
  globalThis.window ??= { innerWidth: 800, innerHeight: 600, addEventListener() {}, removeEventListener() {} };
  const { CameraRig } = await import('../packs/sandbox/src/core/CameraRig.js');
  return new CameraRig(fakeElement());
}

const finite = (v) => [v.x, v.y, v.z].every(Number.isFinite);

test('a non-finite cast focus never takes the camera off the caster', async () => {
  const rig = await makeRig();
  rig.setAnchor(2, 0, -3);
  for (let i = 0; i < 30; i++) rig.update(1 / 60);
  rig.lookAt(new Vector3(NaN, 0, 0), 1);
  rig.lookAt(new Vector3(4, 0, 4), NaN);
  rig.lookAt(new Vector3(Infinity, 1, 1), 0.5);
  for (let i = 0; i < 30; i++) rig.update(1 / 60);
  assert.ok(finite(rig.controls.target), 'orbit target stays finite');
  assert.ok(finite(rig.camera.position), 'camera stays finite');
  assert.ok(Number.isFinite(rig.focusWeight));
});

test('a camera already poisoned is put back on the caster', async () => {
  const rig = await makeRig();
  rig.setAnchor(5, 0, 5);
  rig.controls.target.set(NaN, NaN, NaN);
  rig.camera.position.set(NaN, 0, 0);
  rig.focusWeight = NaN;
  rig.update(1 / 60);
  assert.ok(finite(rig.controls.target));
  assert.ok(finite(rig.camera.position));
  assert.ok(rig.controls.target.distanceTo(new Vector3(5, settings.camera.targetHeight, 5)) < 1e-6);
  assert.ok(rig.recoveries >= 1);
});

test('a cast far down range pulls the look-at no further than the reach limit', async () => {
  const rig = await makeRig();
  rig.setAnchor(0, 0, 0);
  rig.lookAt(new Vector3(0, 0, 400), 1);
  assert.ok(Math.hypot(rig.focus.x, rig.focus.z) <= 14 + 1e-6);
});

function realDummy() {
  const bytes = readFileSync(new URL('../packs/sandbox/public/models/dummy.fbx', import.meta.url));
  const root = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  return new Dummy({
    source: root,
    clip: root.animations[0],
    scale: 0.01,
    offset: { x: 0, y: 0, z: 0 },
    forwardYaw: 0,
    environment: { registerShadowCasterWithPatch() {} }
  });
}

test('a body frozen by a cast that never lets it go is freed for the field to stand up', () => {
  const dummy = realDummy();
  dummy.place(0, 3, 0);
  assert.equal(dummy.freeze(), true);
  dummy.update(0.1);
  assert.equal(dummy.root.visible, false, 'hidden while its statue stands');
  assert.equal(dummy.finished, false);
  for (let t = 0; t < 25; t += 0.5) dummy.update(0.5);
  assert.equal(dummy.finished, true, 'given back to the field');
  dummy.place(1, 3, 0);
  assert.equal(dummy.root.visible, true);
  assert.equal(dummy.alive, true);
});

test('a respawned body burns in and ends whole; a reset body stands at once', () => {
  const dummy = realDummy();
  dummy.place(0, 3, 0);
  dummy.update(1 / 60);
  assert.equal(dummy.dissolve, 0, 'a plain place (reset, first stand) is solid at once');
  dummy.materialize();
  dummy.update(1 / 60);
  assert.ok(dummy.dissolve > 0.5, 'starts mostly burnt');
  assert.equal(dummy.alive, true, 'hittable while it arrives');
  for (let i = 0; i < 60; i++) dummy.update(1 / 60);
  assert.equal(dummy.dissolve, 0, 'solid once it has arrived');
  // A blow mid-arrival leaves a whole corpse, not a half-burnt one.
  dummy.place(0, 3, 0);
  dummy.materialize();
  dummy.update(1 / 60);
  assert.equal(dummy.kill(0, 0, { impulse: 1 }), true);
  assert.equal(dummy.dissolve, 0);
});

test('a target flung to a non-finite place is stood back up', async () => {
  const { DummyField } = await import('../packs/sandbox/src/combat/DummyField.js');
  const dummy = realDummy();
  const field = new DummyField({ registerShadowCasterWithPatch() {} });
  field.source = {};
  field._resize = () => {};
  field.slots.push({ dummy, wait: 0, index: 0 });
  dummy.place(0, 3, 0);
  dummy.root.position.set(NaN, 0, 0);
  field.update(1 / 60, new Vector3());
  assert.ok(finite(dummy.root.position), 'placed back on the stage');
  assert.equal(dummy.alive, true);
  assert.equal(dummy.root.visible, true);
});

test('tracking and repeated impacts preserve player orbit across frame rates', async () => {
  const positions = [];
  for (const hz of [30, 60, 120]) {
    const rig = await makeRig();
    rig.resize(390, 844);
    const direction = () => rig.camera.position.clone().sub(rig.controls.target).normalize();
    const start = direction();
    for (let i = 0; i < hz; i++) {
      rig.lookAt(new Vector3(35, 8, 24));
      rig.shakeOffset.set(.4, -.3, .2);
      rig.shakeRoll = .09;
      rig.update(1 / hz);
      rig.clearImpulse();
      assert.ok(direction().distanceTo(start) < 1e-9);
      const chest = new Vector3(0, 1.35, 0).project(rig.camera);
      assert.ok(Math.max(Math.abs(chest.x), Math.abs(chest.y)) < .85);
    }
    positions.push(rig.camera.position.clone());
    rig.dispose();
  }
  for (const p of positions) assert.ok(p.distanceTo(positions[0]) < 1e-8);
});

test('reduced motion suppresses tracking, shake and automatic zoom while retaining manual orbit', async () => {
  const rig = await makeRig();
  rig.motionPreference = { matches: true };
  rig.update(1 / 60);
  const start = rig.camera.position.clone();
  rig.lookAt(new Vector3(10, 10, 10));
  rig.shakeOffset.set(1, 1, 1);
  rig.shakeRoll = .1;
  rig.update(1 / 60, 3);
  assert.ok(start.distanceTo(rig.camera.position) < 1e-9);
  rig.applyLook(40, 20);
  rig.update(1 / 60);
  assert.ok(start.distanceTo(rig.camera.position) > .01);
  rig.dispose();
});

test('rapid recall keeps the caster on screen in both directions', async () => {
  const rig = await makeRig();
  for (const [w, h] of [[480, 300], [390, 844]]) {
    rig.resize(w, h);
    for (const x of [0, 12, 0, -12, 0]) {
      rig.setAnchor(x, 0, -x);
      rig.update(1 / 30);
      rig.camera.updateMatrixWorld();
      for (const y of [0, 2]) {
        const p = new Vector3(x, y, -x).project(rig.camera);
        assert.ok(Math.max(Math.abs(p.x), Math.abs(p.y)) < .95);
      }
    }
  }
  rig.dispose();
});
