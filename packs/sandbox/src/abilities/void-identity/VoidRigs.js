import { Group, Matrix4, Quaternion, TorusGeometry, Vector3 } from 'three';
import { settings } from '../../config/settings.js';
import {
  Motes,
  Singularity,
  addMesh,
  createAnnulusGeometry,
  createBiteGeometry,
  createBladeGeometry,
  createCrescentGeometry,
  createSlitGeometry,
  createSpikeGeometry,
  createTearGeometry,
  createVoidMatterMaterial,
  createVoidRingMaterial,
  disposeTree
} from './VoidKit.js';

/**
 * VOID RIGS
 *
 * Each void cast keeps its gameplay (hit timing, damage, ranges, settings) and
 * has its presentation replaced by one of these rigs, which is built only from
 * the void kit: black solid hollows with a lit lip, singularities, jagged
 * tears and floor bites that are *eaten* away rather than faded. A rig reads the
 * cast's own phase and settings every frame (`zoneRadius`, `hitRadius`, the
 * line the cast was fired along), so nothing here is tuned to a fixed size:
 * changing a slider mid-cast keeps the rig on target.
 *
 * Timeline, shared by every rig (see `readTimeline`):
 *   anticipation  a seed of nothing leaves the hand, the floor telegraphs
 *   travel        the head / seed crosses the line
 *   impact        the hollow opens on one beat (`grow` 0 -> 1 in 0.34 s)
 *   linger        the shape keeps moving (closing, swinging, rising, opening)
 *   exit          the matter is eaten away by noise (`erase` 0 -> 1), never faded
 */

const _a = new Vector3();
const _b = new Vector3();
const _focus = new Vector3();
const _head = new Vector3();
const _up = new Vector3(0, 1, 0);
const _q = new Quaternion();
const _m4 = new Matrix4();
const _x = new Vector3();
const _y = new Vector3();
const _z = new Vector3();

const sat = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - sat(t), 3);
const smooth = (t) => {
  const x = sat(t);
  return x * x * (3 - 2 * x);
};
const rnd = (i, s = 0) => {
  const x = Math.sin((i + 1) * 91.7 + s * 33.1) * 43758.5453;
  return x - Math.floor(x);
};

function readTimeline(ab, s) {
  const imp = ab.impactDuration;
  const fad = ab.fadeDuration;
  s.phase = ab.phase;
  s.travel = ab.phase === 'travel';
  s.u = ab.phase === 'travel' ? ab.u : 1;
  s.age = ab.age;
  let e = -1;
  if (ab.phase === 'impact') e = ab.impactTime;
  else if (ab.phase === 'fade') e = imp + ab.fadeTime;
  else if (ab.phase === 'done') e = imp + fad + 1;
  s.e = e;
  s.L = Math.max(0.4, imp + fad);
  s.grow = e < 0 ? 0 : easeOut(e / 0.34);
  s.erase = e < 0 ? 0 : smooth((e - s.L * 0.55) / (s.L * 0.45));
  s.cam = ab.ctx.camera;
}

function zoneRadius(ab, fallback = 2.4) {
  const c = settings[ab.element];
  return Math.max(0.8, c?.zoneRadius ?? fallback);
}

/** Billboard about Y toward the camera. */
function faceCamera(mesh, cam) {
  if (!cam) return;
  mesh.rotation.set(0, Math.atan2(cam.position.x - mesh.position.x, cam.position.z - mesh.position.z), 0);
}

class VoidRig {
  constructor(ab, seed = 1) {
    this.seed = seed;
    this.root = new Group();
    this.root.name = 'VoidIdentity';
    ab.group.add(this.root);
    this.mats = [];
  }

  matter(options) {
    const m = createVoidMatterMaterial(options);
    this.mats.push(m);
    return m;
  }

  setErode(value) {
    for (const m of this.mats) m.uniforms.uErode.value = value;
  }

  reset() {}

  hide() {
    for (const child of this.root.children) child.visible = false;
  }

  dispose() {
    this.root.parent?.remove(this.root);
    disposeTree(this.root);
  }

  /** The seed of nothing that leaves the hand toward the focus, and the floor telegraph. */
  seedAndTelegraph(s, ab, R, focus) {
    if (!this.seedSing) {
      this.seedSing = new Singularity(this.root, this.seed + 9, { noDisc: true });
      this.teleMat = this.matter({ seed: this.seed + 4, offset: true, noiseScale: 1.4 });
      this.tele = addMesh(this.root, createBiteGeometry(1, this.seed + 5, 0.32), this.teleMat, 12);
    }
    if (s.travel) {
      _a.copy(ab.position);
      _a.y = 1.25 + Math.sin(Math.PI * s.u) * 1.0;
      this.seedSing.update(_a, 0.2 + 0.1 * s.u, 1, 0, s.cam, s.age);
      const t = s.u;
      this.tele.visible = true;
      this.tele.position.set(focus.x, 0.02, focus.z);
      this.tele.scale.set(R * (0.15 + 0.5 * t), 1, R * (0.15 + 0.5 * t));
      this.teleMat.uniforms.uErode.value = 1 - 0.78 * t;
    } else {
      this.seedSing.update(_a, 0.0, 0, 0, s.cam, s.age);
      this.tele.visible = false;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Event Cage — pendants of absence drop and close on a caged hollow    */
/* ------------------------------------------------------------------ */
class CageRig extends VoidRig {
  constructor(ab) {
    super(ab, 11);
    this.N = 8;
    this.fangMat = this.matter({ seed: 1, noiseScale: 2.2, rimGain: 1.3 });
    this.fangGeo = createSpikeGeometry(1, 0.1, 5, 11);
    this.fangs = [];
    for (let i = 0; i < this.N; i++) this.fangs.push(addMesh(this.root, this.fangGeo, this.fangMat, 20));
    this.top = addMesh(this.root, new TorusGeometry(1, 0.035, 6, 48).rotateX(Math.PI / 2), this.fangMat, 20);
    this.floorMat = this.matter({ seed: 3, offset: true, noiseScale: 1.2 });
    this.floor = addMesh(this.root, createBiteGeometry(1, 13, 0.3), this.floorMat, 12);
    this.glowMat = createVoidRingMaterial({ thin: 1, swirl: 0.3, gain: 1.6, seed: 2 });
    this.glow = addMesh(this.root, createAnnulusGeometry(0.93, 1.08, 72).rotateX(-Math.PI / 2), this.glowMat, 13);
    this.core = new Singularity(this.root, 5, { disc: 2.8 });
    this.motes = new Motes(this.root, 30, 4);
  }

  update(s, ab) {
    const R = zoneRadius(ab, 2.6);
    ab.pointAt(1, _focus);
    this.seedAndTelegraph(s, ab, R, _focus);
    const H = Math.max(2.5, R * 1.0);
    const drop = easeOut(s.e / 0.3);
    const close = smooth((s.e - 0.3) / (s.L * 0.5));
    const live = s.e >= 0;
    const erode = Math.max(s.erase, (1 - drop) * 0.6);
    this.fangMat.uniforms.uErode.value = erode;
    const rr = R * (0.94 - 0.34 * close);
    const tipY = lerp(H * 1.3, 0.08, drop);
    for (let i = 0; i < this.N; i++) {
      const f = this.fangs[i];
      f.visible = live;
      const a = (i / this.N) * Math.PI * 2 + 0.2;
      const hh = H * (0.92 + 0.16 * rnd(i, 1));
      f.scale.set(hh * (0.9 + 0.2 * rnd(i, 4)), hh, hh * (0.9 + 0.2 * rnd(i, 4)));
      f.rotation.set(Math.PI - 0.07 * close * 3, -a, 0);
      f.position.set(_focus.x + Math.cos(a) * rr, tipY + hh, _focus.z + Math.sin(a) * rr);
    }
    this.top.visible = live;
    this.top.scale.setScalar(rr);
    this.top.position.set(_focus.x, tipY + H * 0.96, _focus.z);
    this.floor.visible = live;
    this.floor.position.set(_focus.x, 0.02, _focus.z);
    this.floor.scale.set(R * 1.12 * (0.35 + 0.65 * s.grow), 1, R * 1.12 * (0.35 + 0.65 * s.grow));
    this.floorMat.uniforms.uErode.value = Math.max(s.erase, (1 - s.grow) * 0.4);
    this.glow.visible = live;
    this.glow.position.set(_focus.x, 0.03, _focus.z);
    this.glow.scale.setScalar(R * 1.1 * (0.6 + 0.4 * s.grow));
    this.glowMat.uniforms.uAlpha.value = s.grow * (1 - s.erase);
    _a.set(_focus.x, 0.95 + 0.25 * close, _focus.z);
    this.core.update(_a, live ? (0.25 + 0.7 * close) * s.grow : 0, s.grow, s.erase, s.cam, s.age);
    this.motes.update(_focus, R, H, live ? s.grow * (1 - s.erase) : 0, s.age, 'in', 1.2);
  }
}

/* ------------------------------------------------------------------ */
/* Absence Lance — a blade of nothing, driven in, trailing a wound      */
/* ------------------------------------------------------------------ */
class LanceRig extends VoidRig {
  constructor(ab) {
    super(ab, 21);
    this.mat = this.matter({ seed: 2, noiseScale: 2.6, rimGain: 1.4 });
    this.lance = addMesh(this.root, createSpikeGeometry(1, 0.06, 4, 21), this.mat, 21);
    this.slitMat = this.matter({ seed: 6, offset: true, noiseScale: 1.6 });
    this.slit = addMesh(this.root, createSlitGeometry(1, 3), this.slitMat, 12);
    this.biteMat = this.matter({ seed: 7, offset: true, noiseScale: 1.4 });
    this.bite = addMesh(this.root, createBiteGeometry(1, 8, 0.3), this.biteMat, 12);
    this.tearMat = this.matter({ seed: 8, noiseScale: 2.0 });
    this.tearGeo = createTearGeometry(1, 1, 5);
    this.tears = [];
    for (let i = 0; i < 5; i++) this.tears.push(addMesh(this.root, this.tearGeo, this.tearMat, 19));
    this.tip = new Singularity(this.root, 3, { noDisc: true });
    this.motes = new Motes(this.root, 30, 9);
  }

  update(s, ab) {
    const c = settings[ab.element];
    ab.pointAt(1, _focus);
    const dir = ab.direction;
    const len = 4.4;
    const width = Math.max(0.9, (c?.hitRadius ?? 0.7) * 1.7);
    const headU = s.travel ? ab.u : 1;
    _head.copy(s.travel ? ab.position : _focus);
    const live = s.phase !== 'idle';
    // the lance: horizontal in flight, then driven into the floor at the end of the line
    const pitch = s.grow * 1.0 + (s.travel ? 0.04 * Math.sin(s.age * 9) : 0);
    _b.copy(dir).multiplyScalar(Math.cos(pitch)).addScaledVector(_up, -Math.sin(pitch)).normalize();
    const tipY = lerp(1.25, 0.12, s.grow);
    _a.copy(_head).addScaledVector(dir, 1.0 * (1 - s.grow));
    _a.y = tipY;
    this.lance.visible = live;
    this.lance.scale.set(len * (1 + 0.45 * s.grow), len, len * (1 + 0.45 * s.grow));
    _m4.identity();
    _q.setFromUnitVectors(_up, _b);
    this.lance.quaternion.copy(_q);
    this.lance.position.copy(_a).addScaledVector(_b, -len);
    this.mat.uniforms.uErode.value = Math.max(s.erase, s.travel ? 0.0 : 0.0);
    // the tail is already unmade: a jagged wound along the crossed line
    const crossed = Math.max(0.01, s.travel ? ab.front : ab.length);
    this.slit.visible = live;
    this.slit.position.set(ab.origin.x, 0.02, ab.origin.z);
    this.slit.rotation.y = Math.atan2(dir.x, dir.z);
    this.slit.scale.set(width * (0.7 + 0.5 * s.grow), 1, crossed);
    this.slitMat.uniforms.uErode.value = Math.max(s.erase, 0.12 * (1 - s.grow));
    // rips in the air where the head has passed
    for (let k = 0; k < this.tears.length; k++) {
      const t = this.tears[k];
      const st = (k + 1) / (this.tears.length + 1);
      const ap = easeOut((headU - st) / 0.1);
      t.visible = ap > 0.01 && live;
      if (!t.visible) continue;
      ab.pointAt(st, _a);
      _a.addScaledVector(ab.side, (rnd(k, 3) - 0.5) * 1.1);
      t.position.set(_a.x, 0.02, _a.z);
      faceCamera(t, s.cam);
      t.rotation.z = (rnd(k, 9) - 0.5) * 0.5;
      t.scale.set(width * 0.95 * ap, 2.5 * ap * (0.8 + 0.4 * rnd(k, 5)), 1);
    }
    this.tearMat.uniforms.uErode.value = s.erase;
    // pinpoint of nothing riding the tip
    _a.copy(_head).addScaledVector(dir, 1.0 * (1 - s.grow));
    _a.y = tipY;
    this.tip.update(_a, live ? 0.26 * (1 - s.erase) : 0, 1, s.erase, s.cam, s.age);
    // the end of the line: a bite where the lance lands
    this.bite.visible = live && s.grow > 0.01;
    this.bite.position.set(_focus.x, 0.025, _focus.z);
    this.bite.scale.set(width * 1.5 * s.grow, 1, width * 1.5 * s.grow);
    this.biteMat.uniforms.uErode.value = Math.max(s.erase, (1 - s.grow) * 0.5);
    this.motes.update(_focus, width * 1.2, 3, live ? s.grow * (1 - s.erase) : 0, s.age, 'up', 0.9);
  }
}

/* ------------------------------------------------------------------ */
/* Hollow Volley — a lane of small singularities, each leaves a hole    */
/* ------------------------------------------------------------------ */
class VolleyRig extends VoidRig {
  constructor(ab) {
    super(ab, 31);
    this.N = 7;
    this.land = new Float32Array(this.N).fill(-1);
    this.shots = [];
    this.bites = [];
    this.tears = [];
    this.biteMat = this.matter({ seed: 5, offset: true, noiseScale: 1.8 });
    this.tearMat = this.matter({ seed: 6, noiseScale: 2.2 });
    this.biteGeo = createBiteGeometry(1, 15, 0.34);
    this.tearGeo = createTearGeometry(1, 1, 7);
    for (let i = 0; i < this.N; i++) {
      this.shots.push(new Singularity(this.root, 40 + i, { disc: 2.6 }));
      this.bites.push(addMesh(this.root, this.biteGeo, this.biteMat, 12));
      this.tears.push(addMesh(this.root, this.tearGeo, this.tearMat, 19));
    }
    this.motes = new Motes(this.root, 24, 14);
  }

  reset() {
    this.land.fill(-1);
  }

  update(s, ab) {
    const c = settings[ab.element];
    const width = Math.max(0.7, (c?.hitRadius ?? 0.6) * 1.4);
    const u = s.travel ? ab.u : 1;
    const live = s.phase !== 'idle';
    for (let i = 0; i < this.N; i++) {
      const sh = this.shots[i];
      const sI = 0.36 + 0.64 * (i / (this.N - 1));
      const lat = (rnd(i, 2) - 0.5) * 2.4 * width;
      const p = sat((u - i * 0.06) / 0.5);
      if (p >= 1 && this.land[i] < 0) this.land[i] = ab.age;
      const since = this.land[i] < 0 ? -1 : ab.age - this.land[i];
      ab.pointAt(sI * p, _a);
      _a.addScaledVector(ab.side, lat * p);
      const arc = Math.sin(Math.PI * p) * 0.9;
      const sink = since < 0 ? 0 : sat(since / 0.22);
      _a.y = lerp(1.3, 0.38, easeOut(p)) + arc - sink * 0.5;
      const rad = (0.3 + 0.1 * rnd(i, 7)) * (1 - sink * 0.85);
      sh.update(_a, live && p > 0.001 ? rad : 0, 1, s.erase * 0.8, s.cam, s.age);
      // landing point
      ab.pointAt(sI, _b);
      _b.addScaledVector(ab.side, lat);
      const bite = this.bites[i];
      const g = since < 0 ? 0 : easeOut(since / 0.3);
      bite.visible = live && g > 0.01;
      bite.position.set(_b.x, 0.02 + i * 0.0006, _b.z);
      const br = (0.85 + 0.4 * rnd(i, 4)) * width * g;
      bite.scale.set(br, 1, br);
      const tear = this.tears[i];
      tear.visible = live && g > 0.01;
      tear.position.set(_b.x, 0.02, _b.z);
      faceCamera(tear, s.cam);
      const th = easeOut(since / 0.25) * (1 - smooth((since - 0.3) / 0.7));
      tear.scale.set(width * 0.55 * Math.max(0.01, th), 1.7 * Math.max(0.01, th), 1);
    }
    this.biteMat.uniforms.uErode.value = Math.max(s.erase, 0.05);
    this.tearMat.uniforms.uErode.value = s.erase;
    ab.pointAt(0.7, _focus);
    this.motes.update(_focus, width * 4, 2, live ? sat((u - 0.3) * 2) * (1 - s.erase) : 0, s.age, 'in', 0.8);
  }
}

/* ------------------------------------------------------------------ */
/* Quietus Halo — an iris of black blades closing to a pupil            */
/* ------------------------------------------------------------------ */
class IrisRig extends VoidRig {
  constructor(ab) {
    super(ab, 41);
    this.N = 9;
    this.mat = this.matter({ seed: 4, noiseScale: 1.6, rimGain: 1.5 });
    this.geo = createBladeGeometry(1, 0.2, 0.05, 0.9, 0.04).rotateX(Math.PI / 2);
    this.blades = [];
    for (let i = 0; i < this.N; i++) {
      const b = addMesh(this.root, this.geo, this.mat, 20);
      b.rotation.order = 'YXZ';
      this.blades.push(b);
    }
    this.floorMat = this.matter({ seed: 9, offset: true, noiseScale: 1.1 });
    this.floor = addMesh(this.root, createBiteGeometry(1, 19, 0.26), this.floorMat, 12);
    this.glowMat = createVoidRingMaterial({ thin: 1, swirl: 0.25, gain: 1.7, seed: 5 });
    this.glow = addMesh(this.root, createAnnulusGeometry(0.94, 1.1, 80).rotateX(-Math.PI / 2), this.glowMat, 13);
    this.pupil = new Singularity(this.root, 8, { disc: 2.4 });
    this.motes = new Motes(this.root, 26, 18);
  }

  update(s, ab) {
    const R = zoneRadius(ab, 2.6);
    ab.pointAt(1, _focus);
    this.seedAndTelegraph(s, ab, R, _focus);
    const live = s.e >= 0;
    const close = smooth((s.e - 0.25) / (s.L * 0.55));
    const open = s.grow;
    this.mat.uniforms.uErode.value = Math.max(s.erase, (1 - open) * 0.7);
    const L = R * 1.18;
    for (let i = 0; i < this.N; i++) {
      const b = this.blades[i];
      b.visible = live;
      const a = (i / this.N) * Math.PI * 2;
      const rp = lerp(R * 0.66, R * 0.12, close);
      b.position.set(_focus.x + Math.cos(a) * rp, 0.12 + 0.55 * close + 0.08 * open, _focus.z + Math.sin(a) * rp);
      b.rotation.set(0, -a - lerp(0.55, 1.5, close), lerp(0.04, 0.5 + 0.1 * rnd(i, 2), close));
      b.scale.set(L * (0.6 + 0.4 * open), L, L);
    }
    this.floor.visible = live;
    this.floor.position.set(_focus.x, 0.02, _focus.z);
    this.floor.scale.set(R * 1.08 * (0.4 + 0.6 * open), 1, R * 1.08 * (0.4 + 0.6 * open));
    this.floorMat.uniforms.uErode.value = Math.max(s.erase, (1 - open) * 0.4);
    this.glow.visible = live;
    this.glow.position.set(_focus.x, 0.03, _focus.z);
    this.glow.scale.setScalar(R * 1.06 * (0.5 + 0.5 * open));
    this.glowMat.uniforms.uAlpha.value = open * (1 - s.erase);
    _a.set(_focus.x, 0.55 + 0.35 * close, _focus.z);
    this.pupil.update(_a, live ? (0.2 + 0.45 * close) * open : 0, open, s.erase, s.cam, s.age);
    this.motes.update(_focus, R, 2.5, live ? open * (1 - s.erase) : 0, s.age, 'in', 1.1);
  }
}

/* ------------------------------------------------------------------ */
/* Rift Pendulum — a tear in the sky holds a black crescent that swings */
/* ------------------------------------------------------------------ */
class PendulumRig extends VoidRig {
  constructor(ab) {
    super(ab, 51);
    this.mat = this.matter({ seed: 5, noiseScale: 1.8, rimGain: 1.6 });
    this.crescent = addMesh(this.root, createCrescentGeometry(1, 1.2, 0.72, 0.16), this.mat, 21);
    this.arm = addMesh(this.root, createSpikeGeometry(1, 0.05, 4, 6), this.mat, 21);
    this.tearMat = this.matter({ seed: 3, noiseScale: 1.7 });
    this.tear = addMesh(this.root, createTearGeometry(1, 1, 4), this.tearMat, 19);
    this.pivot = new Singularity(this.root, 6, { noDisc: true });
    this.floorMat = this.matter({ seed: 1, offset: true, noiseScale: 1.3 });
    this.floor = addMesh(this.root, createBiteGeometry(1, 23, 0.26), this.floorMat, 12);
    this.slitMat = this.matter({ seed: 2, offset: true, noiseScale: 1.5 });
    this.slit = addMesh(this.root, createSlitGeometry(1, 11), this.slitMat, 12);
    this.motes = new Motes(this.root, 24, 24);
  }

  update(s, ab) {
    const c = settings[ab.element];
    ab.pointAt(1, _focus);
    const dir = ab.direction;
    const width = Math.max(1.0, (c?.hitRadius ?? 0.9) * 1.5);
    const live = s.e >= 0;
    const Hp = 6.1;
    const Larm = 3.6;
    const Rc = 1.5 + 0.5 * width * 0.3;
    this.seedAndTelegraph(s, ab, width * 1.4, _focus);
    // the swinging bob, from behind the target through to the front and settling
    const th = -1.2 * Math.cos(2.5 * Math.max(0, s.e)) * Math.exp(-0.32 * Math.max(0, s.e));
    _a.set(_focus.x, Hp, _focus.z);
    _b.copy(dir).multiplyScalar(Math.sin(th)).addScaledVector(_up, -Math.cos(th));
    const open = s.grow;
    // pivot tear in the sky
    this.tear.visible = live;
    this.tear.position.set(_a.x, Hp - 1.3 * open, _a.z);
    faceCamera(this.tear, s.cam);
    this.tear.scale.set(1.15 * open, 2.7 * open, 1);
    this.tearMat.uniforms.uErode.value = Math.max(s.erase, (1 - open) * 0.5);
    this.pivot.update(_a, live ? 0.3 * open : 0, open, s.erase, s.cam, s.age);
    // arm
    this.arm.visible = live;
    const armLen = Larm * (0.3 + 0.7 * open);
    _q.setFromUnitVectors(_up, _y.copy(_b).negate());
    // spike base is at y = 0, tip at y = 1: aim the tip back up at the pivot from the bob
    _x.copy(_a).addScaledVector(_b, armLen);
    this.arm.quaternion.copy(_q);
    this.arm.scale.set(1, armLen, 1);
    this.arm.position.copy(_x);
    // crescent
    this.crescent.visible = live;
    _y.copy(_b).negate();
    _z.copy(ab.side);
    _x.crossVectors(_y, _z).normalize();
    _m4.makeBasis(_x, _y, _z);
    this.crescent.quaternion.setFromRotationMatrix(_m4);
    _a.addScaledVector(_b, armLen);
    this.crescent.position.copy(_a);
    this.crescent.scale.setScalar(Rc * (0.4 + 0.6 * open));
    this.mat.uniforms.uErode.value = Math.max(s.erase, (1 - open) * 0.65);
    // the floor takes the swing
    const swing = sat(Math.abs(th) / 1.2);
    this.floor.visible = live;
    this.floor.position.set(_focus.x, 0.02, _focus.z);
    this.floor.rotation.y = Math.atan2(-dir.z, dir.x);
    this.floor.scale.set(Rc * 1.7 * open, 1, Rc * 0.95 * open);
    this.floorMat.uniforms.uErode.value = Math.max(s.erase, (1 - open) * 0.5);
    this.slit.visible = live;
    this.slit.position.set(_focus.x - dir.x * Rc * 2.1, 0.026, _focus.z - dir.z * Rc * 2.1);
    this.slit.rotation.y = Math.atan2(dir.x, dir.z);
    this.slit.scale.set(0.9 + 0.4 * swing, 1, Rc * 4.2 * open);
    this.slitMat.uniforms.uErode.value = Math.max(s.erase, (1 - open) * 0.5);
    this.motes.update(_focus, Rc * 1.4, Hp * 0.6, live ? open * (1 - s.erase) : 0, s.age, 'in', 1.0);
  }
}

/* ------------------------------------------------------------------ */
/* Unspire — a black monolith carved out of the world, debris rising    */
/* ------------------------------------------------------------------ */
class SpireRig extends VoidRig {
  constructor(ab) {
    super(ab, 61);
    this.mat = this.matter({ seed: 6, noiseScale: 1.3, rimGain: 1.5 });
    this.spire = addMesh(this.root, createSpikeGeometry(1, 0.17, 7, 61), this.mat, 21);
    this.stubs = [];
    this.stubGeo = createSpikeGeometry(1, 0.1, 5, 62);
    for (let i = 0; i < 6; i++) this.stubs.push(addMesh(this.root, this.stubGeo, this.mat, 21));
    this.ringGeo = createAnnulusGeometry(0.96, 1.04, 64).rotateX(-Math.PI / 2);
    this.ringMat = createVoidRingMaterial({ thin: 1, swirl: 0.4, gain: 1.8, seed: 7 });
    this.rings = [];
    for (let i = 0; i < 3; i++) this.rings.push(addMesh(this.root, this.ringGeo, this.ringMat, 22));
    this.floorMat = this.matter({ seed: 8, offset: true, noiseScale: 1.2 });
    this.floor = addMesh(this.root, createBiteGeometry(1, 67, 0.3), this.floorMat, 12);
    this.glowMat = createVoidRingMaterial({ thin: 1, swirl: 0.3, gain: 1.6, seed: 9 });
    this.glow = addMesh(this.root, createAnnulusGeometry(0.9, 1.1, 72).rotateX(-Math.PI / 2), this.glowMat, 13);
    this.tearMat = this.matter({ seed: 4, noiseScale: 1.8 });
    this.tear = addMesh(this.root, createTearGeometry(1, 1, 9), this.tearMat, 19);
    this.motes = new Motes(this.root, 36, 28);
  }

  update(s, ab) {
    const R = zoneRadius(ab, 2.6);
    ab.pointAt(1, _focus);
    this.seedAndTelegraph(s, ab, R, _focus);
    const live = s.e >= 0;
    const H = Math.max(4.4, R * 1.8);
    const rise = easeOut(s.e / 0.45);
    this.mat.uniforms.uErode.value = Math.max(s.erase, (1 - rise) * 0.55);
    this.spire.visible = live;
    this.spire.position.set(_focus.x, -0.1, _focus.z);
    this.spire.rotation.y = s.age * 0.3;
    this.spire.scale.set(R * 0.9 * (0.4 + 0.6 * rise), H * rise, R * 0.9 * (0.4 + 0.6 * rise));
    for (let i = 0; i < this.stubs.length; i++) {
      const m = this.stubs[i];
      m.visible = live;
      const a = (i / this.stubs.length) * Math.PI * 2 + 0.5;
      const rr = R * (0.62 + 0.18 * rnd(i, 3));
      const hh = H * (0.28 + 0.22 * rnd(i, 5)) * rise;
      m.position.set(_focus.x + Math.cos(a) * rr, -0.05, _focus.z + Math.sin(a) * rr);
      m.quaternion.setFromAxisAngle(_z.set(Math.sin(a), 0, -Math.cos(a)), 0.38 + 0.15 * rnd(i, 7));
      m.scale.set(R * 0.4, Math.max(0.01, hh), R * 0.4);
    }
    for (let i = 0; i < this.rings.length; i++) {
      const m = this.rings[i];
      const p = (s.age * 0.4 + i / 3) % 1;
      m.visible = live && rise > 0.5;
      m.position.set(_focus.x, 0.4 + p * H * 0.95, _focus.z);
      m.scale.setScalar(R * (1.15 - 0.55 * p) * (0.85 + 0.15 * Math.sin(p * Math.PI)));
      m.rotation.y = s.age * (0.8 + i * 0.3);
    }
    this.ringMat.uniforms.uAlpha.value = rise * (1 - s.erase);
    this.floor.visible = live;
    this.floor.position.set(_focus.x, 0.02, _focus.z);
    this.floor.scale.set(R * 1.12 * (0.4 + 0.6 * rise), 1, R * 1.12 * (0.4 + 0.6 * rise));
    this.floorMat.uniforms.uErode.value = Math.max(s.erase, (1 - rise) * 0.4);
    this.glow.visible = live;
    this.glow.position.set(_focus.x, 0.03, _focus.z);
    this.glow.scale.setScalar(R * 1.05 * (0.5 + 0.5 * rise));
    this.glowMat.uniforms.uAlpha.value = rise * (1 - s.erase);
    this.tear.visible = live;
    this.tear.position.set(_focus.x, H * rise - 0.5, _focus.z);
    faceCamera(this.tear, s.cam);
    this.tear.scale.set(1.5 * rise, 2.2 * rise, 1);
    this.tearMat.uniforms.uErode.value = Math.max(s.erase, (1 - rise) * 0.5);
    this.motes.update(_focus, R * 0.9, H, live ? rise * (1 - s.erase) : 0, s.age, 'up', 1.3);
  }
}

/* ------------------------------------------------------------------ */
/* Void Bloom — petals of absence open round a singular bud             */
/* ------------------------------------------------------------------ */
class BloomRig extends VoidRig {
  constructor(ab) {
    super(ab, 71);
    this.mat = this.matter({ seed: 7, noiseScale: 1.5, rimGain: 1.5 });
    this.inGeo = createBladeGeometry(1, 0.17, 0.05, 0.8, 0.05).rotateX(Math.PI / 2);
    this.outGeo = createBladeGeometry(1, 0.34, 0.05, 0.9, 0.0).rotateX(Math.PI / 2);
    this.inner = [];
    this.outer = [];
    for (let i = 0; i < 7; i++) {
      const m = addMesh(this.root, this.inGeo, this.mat, 21);
      m.rotation.order = 'YXZ';
      this.inner.push(m);
    }
    for (let i = 0; i < 9; i++) {
      const m = addMesh(this.root, this.outGeo, this.mat, 20);
      m.rotation.order = 'YXZ';
      this.outer.push(m);
    }
    this.floorMat = this.matter({ seed: 11, offset: true, noiseScale: 1.2 });
    this.floor = addMesh(this.root, createBiteGeometry(1, 73, 0.34), this.floorMat, 12);
    this.bud = new Singularity(this.root, 12, { disc: 2.7 });
    this.motes = new Motes(this.root, 32, 33);
  }

  update(s, ab) {
    const R = zoneRadius(ab, 2.6);
    ab.pointAt(1, _focus);
    this.seedAndTelegraph(s, ab, R, _focus);
    const live = s.e >= 0;
    const open = smooth(s.e / (s.L * 0.5));
    const grow = s.grow;
    this.mat.uniforms.uErode.value = Math.max(s.erase, (1 - grow) * 0.7);
    const Hp = Math.max(3.0, R * 1.3);
    for (let i = 0; i < this.inner.length; i++) {
      const m = this.inner[i];
      m.visible = live;
      const a = (i / this.inner.length) * Math.PI * 2 + 0.3;
      m.position.set(_focus.x + Math.cos(a) * R * 0.2, 0.0, _focus.z + Math.sin(a) * R * 0.2);
      m.rotation.set(0, -a, Math.PI / 2 - lerp(0.12, 0.62, open) - 0.06 * rnd(i, 2));
      m.scale.set(Hp * (0.35 + 0.65 * grow), Hp, Hp);
    }
    for (let i = 0; i < this.outer.length; i++) {
      const m = this.outer[i];
      m.visible = live;
      const a = (i / this.outer.length) * Math.PI * 2;
      m.position.set(_focus.x + Math.cos(a) * R * 0.3, 0.05, _focus.z + Math.sin(a) * R * 0.3);
      m.rotation.set(0, -a, lerp(1.0, 0.1, open) + 0.04 * rnd(i, 3));
      m.scale.set(R * 1.05 * (0.4 + 0.6 * grow), R * 1.05, R * 1.05);
    }
    this.floor.visible = live;
    this.floor.position.set(_focus.x, 0.02, _focus.z);
    this.floor.scale.set(R * 1.1 * (0.4 + 0.6 * grow), 1, R * 1.1 * (0.4 + 0.6 * grow));
    this.floorMat.uniforms.uErode.value = Math.max(s.erase, (1 - grow) * 0.4);
    _a.set(_focus.x, 0.8 + 0.45 * open, _focus.z);
    this.bud.update(_a, live ? (0.32 + 0.5 * open) * grow : 0, grow, s.erase, s.cam, s.age);
    this.motes.update(_focus, R, Hp, live ? grow * (1 - s.erase) : 0, s.age, 'up', 1.0);
  }
}

export const VOID_RIGS = {
  cage: CageRig,
  lance: LanceRig,
  volley: VolleyRig,
  iris: IrisRig,
  pendulum: PendulumRig,
  spire: SpireRig,
  bloom: BloomRig
};

/**
 * Give a cast the void presentation. Everything the cast built for itself
 * under `ability.group` is hidden each frame and the rig is drawn instead;
 * phases, hit timing, damage, bodies, particles and settings are the cast's own.
 */
export function installVoidIdentity(ability, rigName) {
  const Rig = VOID_RIGS[rigName];
  if (!Rig) throw new Error(`void rig '${rigName}' is unknown`);
  const rig = new Rig(ability);
  const s = {};
  const baseSpawn = ability.spawn.bind(ability);
  const baseUpdate = ability.update.bind(ability);
  const baseDestroy = ability.destroy.bind(ability);
  const baseDispose = ability.dispose.bind(ability);
  ability.voidRig = rig;
  ability.spawn = (origin, direction, distance) => {
    baseSpawn(origin, direction, distance);
    rig.reset();
  };
  ability.update = (dt) => {
    baseUpdate(dt);
    for (const child of ability.group.children) if (child !== rig.root) child.visible = false;
    if (!ability.isActive) {
      rig.hide();
      return;
    }
    readTimeline(ability, s);
    rig.update(s, ability, dt);
  };
  ability.destroy = () => {
    rig.hide();
    baseDestroy();
  };
  ability.dispose = () => {
    rig.dispose();
    baseDispose();
  };
  return rig;
}
