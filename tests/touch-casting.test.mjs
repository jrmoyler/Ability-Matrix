import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import {
  TOUCH_CAST,
  GestureState,
  createGesture,
  stepGesture,
  runGesture,
  dragToAim,
  aimPoint,
  pushRecent,
  insideRect,
  statusText,
  touchCastingEnabled,
  prefersReducedMotion,
  pulse,
  TouchCasting
} from '../packs/sandbox/src/input/TouchCasting.js';
import { TouchControls } from '../packs/sandbox/src/input/TouchControls.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const move = (x, y, t = 0, pointerId = 1) => ({ type: 'move', pointerId, x, y, t });
const up = (x, y, t = 0, pointerId = 1, onCancelZone = false) => ({ type: 'up', pointerId, x, y, t, onCancelZone });

/* ---------------- gesture state machine ---------------- */

test('press → drag past the dead zone → release casts', () => {
  const g0 = createGesture(1, 100, 100, 0);
  assert.equal(g0.state, GestureState.PRESSED);
  assert.deepEqual(g0.effects, ['press']);
  const { gesture, effects } = runGesture(g0, [move(110, 100, 10), move(100, 40, 30), up(100, 40, 40)]);
  assert.equal(gesture.state, GestureState.CAST);
  assert.ok(effects.includes('aim'));
  assert.equal(effects.at(-1), 'cast');
  assert.equal(gesture.dy, -60);
});

test('a drag inside the dead zone stays a press and releases as a quick cast', () => {
  const g0 = createGesture(1, 0, 0, 0);
  const g1 = stepGesture(g0, move(TOUCH_CAST.deadZone - 1, 0, 50));
  assert.equal(g1.state, GestureState.PRESSED);
  assert.deepEqual(g1.effects, []);
  const g2 = stepGesture(g1, move(TOUCH_CAST.deadZone, 0, 60)); // exactly on the edge: still a tap
  assert.equal(g2.state, GestureState.PRESSED);
  const g3 = stepGesture(g2, up(TOUCH_CAST.deadZone, 0, 70));
  assert.equal(g3.state, GestureState.CAST);
  assert.deepEqual(g3.effects, ['cast-quick']);
});

test('dragging back onto the button cancels on release', () => {
  const g0 = createGesture(1, 200, 200, 0);
  const { gesture, effects } = runGesture(g0, [move(200, 120, 20), move(205, 198, 40), up(205, 198, 50)]);
  assert.equal(gesture.state, GestureState.CANCEL);
  assert.ok(effects.includes('cancel-armed'));
  assert.equal(effects.at(-1), 'cancel');
});

test('leaving the cancel radius again re-arms the cast', () => {
  const g0 = createGesture(1, 0, 0, 0);
  const { gesture, effects } = runGesture(g0, [move(0, -80), move(0, -5), move(0, -90), up(0, -90)]);
  assert.deepEqual(effects.filter((e) => e.startsWith('cancel-')), ['cancel-armed', 'cancel-disarmed']);
  assert.equal(gesture.state, GestureState.CAST);
});

test('hovering the Cancel target arms the cancel before release, leaving it disarms', () => {
  const g0 = createGesture(1, 0, 0, 0);
  const over = runGesture(g0, [move(0, -60), { ...move(-20, -600), onCancelZone: true }]);
  assert.equal(over.gesture.overCancel, true);
  assert.ok(over.effects.includes('cancel-armed'));
  assert.ok(!over.effects.slice(over.effects.indexOf('cancel-armed')).includes('aim'), 'no aim while over cancel');
  const off = stepGesture(over.gesture, move(-20, -300));
  assert.equal(off.overCancel, false);
  assert.deepEqual(off.effects, ['cancel-disarmed', 'aim']);
  assert.equal(stepGesture(over.gesture, up(-20, -600, 0, 1, true)).state, GestureState.CANCEL);
});

test('releasing on the Cancel target cancels; pointercancel cancels', () => {
  const g0 = createGesture(1, 0, 0, 0);
  const viaZone = runGesture(g0, [move(-10, -100), up(-10, -100, 0, 1, true)]);
  assert.equal(viaZone.gesture.state, GestureState.CANCEL);
  const viaSystem = runGesture(g0, [move(0, -60), { type: 'cancel', pointerId: 1 }]);
  assert.equal(viaSystem.gesture.state, GestureState.CANCEL);
  assert.deepEqual(viaSystem.effects.at(-1), 'cancel');
  // Finished gestures ignore anything else.
  assert.equal(stepGesture(viaSystem.gesture, up(0, -60)), viaSystem.gesture);
});

test('long press: holding still past the threshold sets held once, then releases as a held cast', () => {
  const g0 = createGesture(1, 0, 0, 1000);
  const early = stepGesture(g0, { type: 'tick', t: 1000 + TOUCH_CAST.longPressMs - 1 });
  assert.equal(early.held, false);
  const held = stepGesture(early, { type: 'tick', t: 1000 + TOUCH_CAST.longPressMs });
  assert.equal(held.held, true);
  assert.deepEqual(held.effects, ['hold']);
  const again = stepGesture(held, { type: 'tick', t: 5000 });
  assert.deepEqual(again.effects, [], 'hold fires once');
  const released = stepGesture(again, up(2, 1, 5100));
  assert.deepEqual(released.effects, ['cast-held']);
});

test('a tick never starts aiming, and a held press can still be dragged to aim', () => {
  const g0 = createGesture(1, 0, 0, 0);
  const held = stepGesture(g0, { type: 'tick', t: 10_000 });
  assert.equal(held.state, GestureState.PRESSED);
  const aiming = stepGesture(held, move(60, 0, 10_010));
  assert.equal(aiming.state, GestureState.AIMING);
  assert.equal(aiming.held, true);
});

test('multi-pointer: another finger never moves, casts or cancels this gesture', () => {
  const cast = createGesture(7, 300, 500, 0);
  const stick = [move(20, 480, 5, 3), up(20, 480, 9, 3), { type: 'cancel', pointerId: 3 }];
  const after = runGesture(cast, stick);
  assert.equal(after.gesture.state, GestureState.PRESSED);
  assert.equal(after.gesture.x, 300);
  assert.deepEqual(after.effects, []);
  // Its own pointer still drives it.
  const mine = runGesture(after.gesture, [move(300, 420, 20, 7), up(300, 420, 30, 7)]);
  assert.equal(mine.gesture.state, GestureState.CAST);
  // Two gestures side by side stay independent.
  const a = stepGesture(createGesture(1, 0, 0), move(0, -50, 0, 1));
  const b = stepGesture(createGesture(2, 0, 0), move(0, -50, 0, 1));
  assert.equal(a.state, GestureState.AIMING);
  assert.equal(b.state, GestureState.PRESSED);
});

/* ---------------- drag → aim ---------------- */

test('dead zone: a short drag has no length, a long one does', () => {
  const tiny = dragToAim(3, -4, { shape: 'zone', range: 10 });
  assert.equal(tiny.inDeadZone, true);
  assert.equal(tiny.t, 0);
  const long = dragToAim(0, -TOUCH_CAST.maxDrag, { shape: 'zone', range: 10 });
  assert.equal(long.inDeadZone, false);
  assert.equal(long.t, 1);
});

test('screen up is camera forward, screen right is camera right', () => {
  // Camera heading −Z (three's default): up → (0,−1), right → (+1,0).
  const upward = dragToAim(0, -100, { shape: 'line', range: 8, forward: { x: 0, z: -1 } });
  near(upward.x, 0);
  near(upward.z, -1);
  const right = dragToAim(100, 0, { shape: 'line', range: 8, forward: { x: 0, z: -1 } });
  near(right.x, 1);
  near(right.z, 0);
  // Camera turned to look down +X: up → +X, right → +Z.
  const turned = dragToAim(0, -100, { shape: 'line', range: 8, forward: { x: 1, z: 0 } });
  near(turned.x, 1);
  near(turned.z, 0);
  const turnedRight = dragToAim(100, 0, { shape: 'line', range: 8, forward: { x: 1, z: 0 } });
  near(turnedRight.x, 0);
  near(turnedRight.z, 1);
  // Direction is always unit length.
  const diag = dragToAim(37, 91, { shape: 'line', range: 8, forward: { x: 0.3, z: -0.7 } });
  near(Math.hypot(diag.x, diag.z), 1, 1e-12);
});

test('range clamp: a line cast always reaches full range, a zone cast scales and clamps', () => {
  const o = { range: 12, minRange: 3, forward: { x: 0, z: -1 } };
  for (const len of [25, 60, 119, 120, 500]) {
    assert.equal(dragToAim(0, -len, { ...o, shape: 'line' }).distance, 12, `line ${len}`);
  }
  const zoneShort = dragToAim(0, -(TOUCH_CAST.deadZone + 1), { ...o, shape: 'zone' });
  assert.ok(zoneShort.distance >= 3 && zoneShort.distance < 3.2, `zone floors at minRange (${zoneShort.distance})`);
  const zoneMid = dragToAim(0, -((TOUCH_CAST.deadZone + TOUCH_CAST.maxDrag) / 2), { ...o, shape: 'zone' });
  near(zoneMid.distance, 3 + 0.5 * 9, 1e-9);
  assert.equal(dragToAim(0, -999, { ...o, shape: 'zone' }).distance, 12, 'zone clamps at range');
  // A minRange above range is clamped to range rather than inverting the band.
  assert.equal(dragToAim(0, -60, { shape: 'zone', range: 5, minRange: 9 }).distance, 5);
  // Self casts have no reach.
  assert.equal(dragToAim(0, -60, { shape: 'self', range: 5 }).distance, 0);
});

test('aimPoint walks from the caster along the aim', () => {
  const p = aimPoint({ x: 2, z: -1 }, { x: 0.6, z: 0.8, distance: 5 });
  near(p.x, 5);
  near(p.z, 3);
  assert.equal(p.y, 0);
});

/* ---------------- helpers ---------------- */

test('quick slots: new uids go in front, known ones keep their place, capped', () => {
  let list = [];
  for (const uid of ['a/1', 'a/2', 'a/3']) list = pushRecent(list, uid, 3);
  assert.deepEqual(list, ['a/3', 'a/2', 'a/1']);
  assert.deepEqual(pushRecent(list, 'a/1', 3), ['a/3', 'a/2', 'a/1'], 'no reshuffle under the thumb');
  assert.deepEqual(pushRecent(list, 'b/9', 3), ['b/9', 'a/3', 'a/2']);
  assert.deepEqual(pushRecent(list, null, 3), list);
});

test('insideRect and the text status', () => {
  const r = { left: 10, right: 50, top: 100, bottom: 160 };
  assert.equal(insideRect(r, 30, 130), true);
  assert.equal(insideRect(r, 5, 130), false);
  assert.equal(insideRect(r, 5, 130, 6), true);
  assert.equal(insideRect(null, 0, 0), false);
  assert.match(statusText({ state: GestureState.AIMING, label: 'Tempest', distance: 7.25 }), /Tempest: aiming, 7\.3 m/);
  assert.match(statusText({ state: GestureState.AIMING, label: 'Tempest', overCancel: true }), /release to cancel/);
  assert.match(statusText({ state: GestureState.PRESSED, label: 'X', held: true }), /held/);
  assert.equal(statusText({ state: GestureState.IDLE }), '');
});

/* ---------------- environment gating ---------------- */

const envWith = (queries, extra = {}) => ({ matchMedia: (q) => ({ matches: queries.includes(q) }), ...extra });

test('a desktop (fine pointer) never mounts the touch-casting overlay', () => {
  assert.equal(touchCastingEnabled(envWith(['(pointer: fine)', '(hover: hover)'])), false);
  // A touch laptop driven by its trackpad: touch points, but a fine primary pointer.
  assert.equal(touchCastingEnabled(envWith(['(pointer: fine)'], { navigator: { maxTouchPoints: 10 } })), false);
  assert.equal(touchCastingEnabled(envWith(['(hover: none)'])), false);
  assert.equal(touchCastingEnabled(null), false);
  assert.equal(touchCastingEnabled({}), false);
  assert.equal(touchCastingEnabled({ matchMedia() { throw new Error('old browser'); } }), false);
  assert.equal(touchCastingEnabled(envWith(['(pointer: coarse)'])), true);
  // In node there is no window: nothing mounts, the plain TouchControls returns early.
  assert.equal(touchCastingEnabled(), false);
  const controls = new TouchControls({});
  assert.equal(controls.casting, undefined);
  assert.equal(controls._root, null);
});

test('reduced motion and haptics are guarded', () => {
  assert.equal(prefersReducedMotion(envWith(['(prefers-reduced-motion: reduce)'])), true);
  assert.equal(prefersReducedMotion(envWith([])), false);
  const calls = [];
  assert.equal(pulse(12, { vibrate: (ms) => (calls.push(ms), true) }), true);
  assert.deepEqual(calls, [12]);
  assert.equal(pulse(12, {}), false);
  assert.equal(pulse(12, null), false);
  assert.equal(pulse(0, { vibrate: () => true }), false);
  assert.equal(pulse(12, { vibrate() { throw new Error('blocked'); } }), false);
});

/* ---------------- wiring (no DOM: a stub `this`) ---------------- */

function rig({ mechanic = null } = {}) {
  const camera = new PerspectiveCamera(50, 2, 0.1, 500);
  camera.position.set(0, 12, 14);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  const log = [];
  const aim = {
    armed: false,
    config: { range: 10, minRange: 1 },
    shape: 'zone',
    get isArmed() { return this.armed; },
    point(v) { log.push(['point', v.x, v.y]); },
    confirm() { log.push(['confirm']); this.armed = false; return true; },
    cancel() { log.push(['cancel']); this.armed = false; }
  };
  const classList = () => ({ add() {}, remove() {}, toggle() {} });
  const app = {
    camera,
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }) },
    character: { position: new Vector3(0, 0, 0) },
    activeAim: aim,
    slot: { uid: 'collective/tempest', runtime: null },
    describe: () => ({ label: 'Tempest' }),
    input: { emit: (...args) => log.push(['emit', args[0]]) },
    combat: mechanic ? { enabled: true, mechanics: mechanic } : null,
    async arm() { aim.armed = true; log.push(['arm']); return true; }
  };
  const tc = Object.create(TouchCasting.prototype);
  Object.assign(tc, {
    app,
    cfg: TOUCH_CAST,
    env: { document: { body: { classList: classList() } }, navigator: null },
    controls: { _castAt: (x, y) => log.push(['quick', x, y]) },
    button: { classList: classList() },
    cancelZone: { classList: classList() },
    status: { textContent: '' },
    gesture: null,
    lastAim: null,
    _channel: null,
    _holdTimer: 0
  });
  return { tc, log, aim, app };
}

const flush = () => new Promise((r) => setTimeout(r, 40));

test('wiring: a drag previews through the slot aim and casts on release at the clamped point', async () => {
  const { tc, log } = rig();
  tc.gesture = createGesture(1, 400, 380, 0);
  tc._apply(move(400, 300, 10));
  assert.ok(log.some((e) => e[0] === 'point'), 'aim indicator follows the drag');
  assert.ok(log.some((e) => e[0] === 'emit'), 'the same pointer:move a mouse would send');
  assert.match(tc.status.textContent, /Tempest: aiming/);
  tc._apply(up(400, 300, 20));
  await flush();
  assert.equal(tc.gesture, null);
  assert.deepEqual(log.filter((e) => e[0] === 'arm' || e[0] === 'confirm').map((e) => e[0]), ['arm', 'confirm']);
  assert.match(tc.status.textContent, /cast/);
  // The ground point it cast at is in front of the caster (screen up = away from camera = −Z) and within range.
  assert.ok(tc.lastAim.point.z < 0);
  assert.ok(Math.hypot(tc.lastAim.point.x, tc.lastAim.point.z) <= 10 + 1e-9);
});

test('wiring: a tap is the old quick cast, a drag back cancels the armed aim', async () => {
  const tap = rig();
  tap.tc.gesture = createGesture(1, 10, 10, 0);
  tap.tc._apply(up(12, 11, 5));
  await flush();
  assert.deepEqual(tap.log.filter((e) => e[0] === 'quick').length, 1);

  const back = rig();
  back.aim.armed = true;
  back.tc.gesture = createGesture(1, 10, 10, 0);
  back.tc._apply(move(10, -90, 5));
  back.tc._apply(move(12, 8, 9));
  back.tc._apply(up(12, 8, 10));
  await flush();
  assert.ok(back.log.some((e) => e[0] === 'cancel'));
  assert.ok(!back.log.some((e) => e[0] === 'confirm' || e[0] === 'quick'));
  assert.match(back.tc.status.textContent, /cancelled/);
});

test('wiring: a selected mechanic is aimed through its own castAt, not the ability aim', async () => {
  const calls = [];
  const mechanic = { selected: 'worldshape', pointer: { set: (x, y) => calls.push(['pointer', x, y]) }, castAt: (x, y) => (calls.push(['castAt', x, y]), true) };
  const { tc, log } = rig({ mechanic });
  tc.gesture = createGesture(1, 400, 380, 0);
  tc._apply(move(400, 250, 10));
  tc._apply(up(400, 250, 20));
  await flush();
  assert.ok(calls.some((c) => c[0] === 'pointer'));
  const cast = calls.find((c) => c[0] === 'castAt');
  assert.ok(cast && cast[1] >= 0 && cast[1] <= 800 && cast[2] >= 0 && cast[2] <= 400, 'cast lands on screen');
  assert.ok(!log.some((e) => e[0] === 'confirm' || e[0] === 'arm'));
});

test('wiring: a hold-to-fire runtime fires for as long as the press lasts', async () => {
  const { tc, log } = rig();
  const fire = [];
  tc._channel = { pointerFire: (down) => fire.push(down) };
  tc.gesture = createGesture(1, 0, 0, 0);
  tc._apply({ type: 'tick', t: TOUCH_CAST.longPressMs });
  tc._apply(up(0, 0, 900));
  await flush();
  assert.deepEqual(fire, [false]);
  assert.ok(!log.some((e) => e[0] === 'confirm' || e[0] === 'quick'));
});
