import { Mesh, Vector3 } from 'three';
import { AbilityPhase } from '../Ability.js';
import { createWellGeometry, createQuadGeometry } from '../../assets/codex/DarkMatterWellGeometry.js';
import {
  createGravitySheetMaterial,
  createGravityLensMaterial,
  createGravityWarpMaterial,
  createGravityFloorWarpMaterial
} from '../../materials/gravity/GravitySignatureMaterials.js';
import { ParticleShape } from '../../particles/ParticleSystem.js';
import { RateEmitter } from '../../particles/ParticleEngine.js';
import { LAYER } from '../../core/Layers.js';
import { frame } from '../../core/FrameUniforms.js';
import { settings } from '../../config/settings.js';
import { getColor } from '../../utils/color.js';
import { saturate, Easing } from '../../utils/math.js';

/**
 * GRAVITY SIGNATURE — what makes a cast read as *gravity* before you read its
 * name. Every gravity cast keeps its own hero object (a lance, a pendulum, a
 * ring of stone, a gyroscope…); this layer adds the physics of the element
 * around it, so the object is plainly sitting in bent space:
 *
 *  1. **sheet** — a polar grid sunk into a gravity well under the cast: gold
 *     lines on near-black that flow inward and wind into a spiral, light dying
 *     with depth. Space is visibly stretched down toward the mass.
 *  2. **lens** — a camera-facing Einstein ring of bent light at the mass (an
 *     optional black core and tilted accretion band), brightest on the side the
 *     matter moves toward.
 *  3. **warp** — the ring and a disc over the well on `LAYER.DISTORTION`, so
 *     the world behind them bends toward the mass.
 *  4. **infall** — streaks and chips drawn in from the rim along spiral
 *     paths: matter being pulled, speeding as it nears the centre.
 *
 * Timeline (from the host's phase machine, so it works on any `Ability`):
 * telegraph on the floor while the cast travels (the sheet's faint grid, then
 * the first infall), the sheet sags to full depth on the impact beat and the
 * lens flares, it lingers winding inward, and on the fade the sheet relaxes
 * and the debris falls in last.
 *
 * Every dimension is a `settings[id].gs*` key with a default here; the editor
 * folder is `buildGravitySignatureEditor`. A zone cast centres on the circle
 * (`zoneRadius`); a line cast (`follow: 'front'`) rides the front and leaves
 * the well where the line ended.
 */

export const GRAVITY_SIGNATURE_DEFAULTS = {
  gsWell: 1, // 0..1 how solid the sagging sheet is
  gsRadius: 3.2, // metres, the sheet's radius when the cast has no zone (line casts)
  gsReach: 1.2, // × zone radius for zone casts
  gsDepth: 0.75, // metres the sheet sags at the centre
  gsThroat: 0.3, // how narrow the funnel is
  gsBowl: 0.55, // 0 pure funnel .. 1 broad bowl
  gsPit: 0, // 0..0.35 black pit at the eye (0 = none)
  gsRings: 9, // grid rings
  gsSpokes: 24, // grid spokes
  gsLine: 0.011, // grid line width
  gsGlow: 2, // grid brightness
  gsFlow: 0.5, // rings per second flowing inward
  gsTwist: 0.7, // spiral wind per second
  gsLens: 0.9, // distortion strength of the warp
  gsRing: 0.9, // 0..1 Einstein ring brightness (0 = none)
  gsRingSize: 1.5, // metres, the ring's half-size
  gsRingHeight: 1.2, // metres above the floor
  gsCore: 0, // 0..1 black core inside the ring
  gsDisc: 0, // 0..1 tilted accretion band
  gsPull: 30, // infall streaks per second
  gsPullSpeed: 4.5, // m/s the infall moves at the rim
  gsPullSize: 0.06, // streak width
  gsDebris: 9, // infall chips per second
  gsColorA: '#fff6dc', // white-hot
  gsColorB: '#f0cf84', // pale gold tint
  gsColorC: '#7b4ce0', // saturated violet body
  gsColorD: '#0b0720' // deep
};

const _focus = new Vector3();
const _pos = new Vector3();
const _dir = new Vector3();
const _emit = {};
const TAU = Math.PI * 2;

const v = (c, k) => c[k] ?? GRAVITY_SIGNATURE_DEFAULTS[k];

export class GravitySignature {
  /**
   * @param {object} ctx    ability context
   * @param {THREE.Group} group the host's group
   * @param {string} id     settings key of the host
   * @param {object} [opts] { follow: 'zone'|'front' }
   */
  constructor(ctx, group, id, opts = {}) {
    this.ctx = ctx;
    this.group = group;
    this.id = id;
    this.follow = opts.follow ?? 'zone';
    this.wellGeometry = createWellGeometry(64, 128);
    this.quad = createQuadGeometry();
    this.floorQuad = createQuadGeometry();
    this.sheetMaterial = createGravitySheetMaterial();
    this.lensMaterial = createGravityLensMaterial();
    this.warpMaterial = createGravityWarpMaterial();
    this.floorWarpMaterial = createGravityFloorWarpMaterial();
    this.sheet = this._mesh(this.wellGeometry, this.sheetMaterial, LAYER.VFX, 2);
    this.lens = this._mesh(this.quad, this.lensMaterial, LAYER.VFX, 15);
    this.warp = this._mesh(this.quad, this.warpMaterial, LAYER.DISTORTION, 0);
    this.floorWarp = this._mesh(this.floorQuad, this.floorWarpMaterial, LAYER.DISTORTION, 0);
    const p = ctx.particles;
    this.pull = p.get('gsig.pull', { capacity: 1600, shape: ParticleShape.STREAK, additive: true, stretch: true, softFade: 0.2 });
    this.debris = p.get('gsig.debris', { capacity: 500, shape: ParticleShape.CHIP, additive: false, lit: true, softFade: 0.15 });
    this.pullEmitter = new RateEmitter();
    this.debrisEmitter = new RateEmitter();
    this.seed = 0;
    this.flow = 0;
    this.twist = 0;
    this.spin = 0;
    this.focus = new Vector3();
    this.radius = 3;
  }

  _mesh(geometry, material, layer, order) {
    const mesh = new Mesh(geometry, material);
    mesh.layers.set(layer);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    mesh.visible = false;
    this.group.add(mesh);
    return mesh;
  }

  spawn() {
    this.seed = Math.random() * 10;
    this.flow = 0;
    this.twist = 0;
    this.spin = Math.random() * TAU;
    this.pullEmitter.reset();
    this.debrisEmitter.reset();
    this.hide();
  }

  hide() {
    this.sheet.visible = false;
    this.lens.visible = false;
    this.warp.visible = false;
    this.floorWarp.visible = false;
  }

  /** Drive from the host's phase machine. Call after the host's own hook. */
  tick(cast, dt, t) {
    const c = settings[this.id];
    if (!c) return;
    const g = settings.global;
    const zone = c.zoneRadius > 0.05 && this.follow === 'zone';
    const R = (zone ? c.zoneRadius * v(c, 'gsReach') : v(c, 'gsRadius')) * 1;

    // Where: a zone is on the circle; a line rides its front until the end.
    if (zone || cast.phase !== AbilityPhase.TRAVEL) cast.pointAt(1, _focus);
    else _focus.copy(cast.position);
    _focus.y = 0;
    this.focus.copy(_focus);
    this.radius = R;

    // When: telegraph while travelling, sag on the beat, linger, relax.
    let reveal;
    let open;
    let fade = 1;
    let beat = 0; // 0..1, the flare on impact
    let infall;
    if (cast.phase === AbilityPhase.TRAVEL) {
      const u = saturate(cast.u);
      reveal = (zone ? Easing.outCubic(u) * 0.55 : 0.9) * saturate(cast.age / 0.12);
      open = zone ? 0.18 * u : 0.7;
      infall = zone ? u * u : 0.6;
    } else if (t < 1) {
      const k = saturate(t / 0.32);
      reveal = 1;
      open = Easing.outCubic(k);
      beat = Math.exp(-t * 3.2);
      infall = 1;
    } else {
      const f = saturate(t - 1);
      reveal = 1;
      open = 1 - Easing.inOutCubic(saturate(f * 1.1));
      fade = 1 - Easing.inQuad(f);
      beat = 0;
      infall = 1 - f * 0.55;
    }
    this.flow += dt * v(c, 'gsFlow') * (0.4 + open);
    this.twist += dt * v(c, 'gsTwist') * (0.3 + open);
    this.spin += dt * 1.1;

    const A = getColor(v(c, 'gsColorA'));
    const B = getColor(v(c, 'gsColorB'));
    const C = getColor(v(c, 'gsColorC'));
    const D = getColor(v(c, 'gsColorD'));

    // 1. sheet
    const wellOn = v(c, 'gsWell') > 0.01 && reveal > 0.01 && fade > 0.01;
    this.sheet.visible = wellOn;
    if (wellOn) {
      const m = this.sheetMaterial.uniforms;
      m.uCenter.value.copy(_focus);
      m.uRadius.value = Math.max(0.4, R);
      m.uDepth.value = v(c, 'gsDepth') * open * (0.8 + 0.2 * Math.min(R / 3, 1.5));
      m.uThroat.value = v(c, 'gsThroat');
      m.uBowl.value = v(c, 'gsBowl');
      m.uRipple.value = 0.06 * beat * g.noiseStrength;
      m.uRipplePhase.value = cast.age * 9;
      m.uSeed.value = this.seed;
      m.uOpen.value = open;
      m.uRings.value = Math.max(1, v(c, 'gsRings'));
      m.uSpokes.value = Math.max(1, Math.round(v(c, 'gsSpokes')));
      m.uLineWidth.value = v(c, 'gsLine');
      m.uFlow.value = this.flow;
      m.uTwist.value = this.twist;
      m.uGlow.value = v(c, 'gsGlow') * g.glow * (1 + beat * 0.8);
      m.uReveal.value = reveal;
      m.uFade.value = fade * v(c, 'gsWell');
      m.uOpacity.value = g.opacity;
      m.uPit.value = v(c, 'gsPit') * open;
      m.uColorA.value.copy(A);
      m.uColorB.value.copy(B);
      m.uColorC.value.copy(C);
      m.uColorD.value.copy(D);
    }

    // 2. lens
    const ringOn = v(c, 'gsRing') > 0.01 && cast.phase !== AbilityPhase.TRAVEL && fade > 0.01;
    this.lens.visible = ringOn;
    this.warp.visible = ringOn && v(c, 'gsLens') > 0.01;
    const size = v(c, 'gsRingSize') * Easing.outCubic(saturate(open * 1.3)) * (1 + beat * 0.35);
    _pos.copy(_focus);
    _pos.y = v(c, 'gsRingHeight');
    if (ringOn) {
      const m = this.lensMaterial.uniforms;
      m.uFocus.value.copy(_pos);
      m.uSize.value = Math.max(0.05, size);
      m.uSeed.value = this.seed;
      m.uRing.value = v(c, 'gsRing') * (0.8 + beat * 0.5);
      m.uCore.value = v(c, 'gsCore');
      m.uDisc.value = v(c, 'gsDisc');
      m.uTilt.value = 0.35 + 0.15 * Math.sin(cast.age * 0.7);
      m.uSpin.value = this.spin;
      m.uFade.value = fade;
      m.uOpacity.value = g.opacity;
      m.uGlow.value = v(c, 'gsGlow') * g.glow;
      m.uColorA.value.copy(A);
      m.uColorB.value.copy(B);
      m.uColorC.value.copy(C);
      m.uColorD.value.copy(D);
      const w = this.warpMaterial.uniforms;
      w.uFocus.value.copy(_pos);
      w.uSize.value = Math.max(0.05, size * 1.5);
      w.uStrength.value = v(c, 'gsLens') * g.distortion * fade;
    }
    // 3. floor warp over the well
    const fw = wellOn && v(c, 'gsLens') > 0.01;
    this.floorWarp.visible = fw;
    if (fw) {
      const w = this.floorWarpMaterial.uniforms;
      w.uFocus.value.copy(_focus);
      w.uSize.value = Math.max(0.4, R);
      w.uStrength.value = v(c, 'gsLens') * g.distortion * open * fade * 0.8;
    }

    // 4. infall
    this._infall(dt, infall * fade, R, c, A, B, C, D);
  }

  _infall(dt, strength, R, c, A, B, C, D) {
    const g = settings.global;
    const pull = this.pull;
    const deb = this.debris;
    pull.setGradient(A, B, C, D);
    pull.uniforms.uSizeScale.value = v(c, 'gsPullSize') * g.particleSize * 7;
    pull.uniforms.uLifeScale.value = g.particleLifetime;
    pull.uniforms.uSpeedScale.value = g.particleSpeed;
    pull.uniforms.uOpacity.value = g.opacity;
    pull.uniforms.uGlow.value = 2.2 * g.glow;
    pull.uniforms.uStretch.value = 2.4;
    pull.uniforms.uGravity.value.set(0, 0, 0);
    deb.setGradient(B, C, D, D);
    deb.uniforms.uSizeScale.value = 0.1 * g.particleSize * 7;
    deb.uniforms.uLifeScale.value = g.particleLifetime;
    deb.uniforms.uSpeedScale.value = g.particleSpeed;
    deb.uniforms.uOpacity.value = g.opacity;
    deb.uniforms.uGlow.value = 0.6;
    deb.uniforms.uGravity.value.set(0, 0, 0);
    if (strength <= 0.02) return;
    const n = Math.round(this.pullEmitter.tick(dt, v(c, 'gsPull') * strength) * g.particleCount);
    for (let i = 0; i < n; i++) this._emitOne(pull, R, c, 0.06, 0.55, 1);
    const nd = Math.round(this.debrisEmitter.tick(dt, v(c, 'gsDebris') * strength) * g.particleCount);
    for (let i = 0; i < nd; i++) this._emitOne(deb, R, c, 0.12, 0.8, 0.55);
  }

  /** One particle on a spiral path in from the rim. */
  _emitOne(system, R, c, size, lifeK, speedK) {
    const a = Math.random() * TAU;
    const r = R * (0.5 + 0.5 * Math.random());
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const hY = 0.12 + Math.random() * v(c, 'gsRingHeight') * 0.7;
    _pos.set(this.focus.x + ca * r, hY, this.focus.z + sa * r);
    // inward, turned 0.9 rad so the path winds: matter does not fall straight.
    const k = 0.9;
    _dir.set(-ca * Math.cos(k) - sa * Math.sin(k), (v(c, 'gsRingHeight') * 0.5 - hY) / r, -sa * Math.cos(k) + ca * Math.sin(k));
    const speed = v(c, 'gsPullSpeed') * speedK * (0.8 + Math.random() * 0.5);
    _emit.position = _pos;
    _emit.radius = 0.05;
    _emit.direction = _dir;
    _emit.speed = speed;
    _emit.speedVariance = 0.2;
    _emit.spread = 0.08;
    _emit.inherit = null;
    _emit.anchor = null;
    _emit.size = size;
    _emit.sizeVariance = 0.5;
    _emit.life = Math.max(0.25, (r / speed) * lifeK * 1.4);
    _emit.lifeVariance = 0.2;
    _emit.spin = 3;
    _emit.tint = null;
    _emit.time = frame.uTime.value;
    system.emit(1, _emit);
  }

  dispose() {
    this.wellGeometry.dispose();
    this.quad.dispose();
    this.floorQuad.dispose();
    this.sheetMaterial.dispose();
    this.lensMaterial.dispose();
    this.warpMaterial.dispose();
    this.floorWarpMaterial.dispose();
  }
}

/**
 * Wrap an ability class with the gravity signature without touching its body:
 * hooks are chained, so the host's own choreography, hits and timing are
 * unchanged. `opts.follow`: 'zone' (default) or 'front' for line casts.
 */
export function withGravitySignature(Base, id, opts = {}) {
  return class GravityHosted extends Base {
    createShaders() {
      super.createShaders();
      this._gsig = new GravitySignature(this.ctx, this.group, id, opts);
    }

    onSpawn() {
      super.onSpawn();
      this._gsig.spawn();
    }

    onTravel(dt) {
      super.onTravel(dt);
      this._gsig.tick(this, dt, 0);
    }

    onFade(dt, t) {
      super.onFade(dt, t);
      this._gsig.tick(this, dt, t);
    }

    onDestroy() {
      super.onDestroy();
      this._gsig.hide();
    }

    dispose() {
      this._gsig.dispose();
      super.dispose();
    }
  };
}

/** Editor folder for the signature: call from a host's `buildEditor`. */
export function buildGravitySignatureEditor(gui, c, Editor) {
  const f = gui.addFolder('◉  Gravity signature');
  const R = (key, min, max, step, label) => Editor.range(f, c, key, min, max, step, label);
  R('gsWell', 0, 1, 0.01, 'sheet strength');
  R('gsRadius', 0.5, 12, 0.05, 'sheet radius, line casts (m)');
  R('gsReach', 0.6, 2, 0.01, 'sheet reach × zone radius');
  R('gsDepth', 0, 3, 0.01, 'sheet depth (m)');
  R('gsThroat', 0.05, 1, 0.01, 'funnel throat');
  R('gsBowl', 0, 1, 0.01, 'bowl vs funnel');
  R('gsPit', 0, 0.35, 0.005, 'black pit radius');
  R('gsRings', 2, 20, 1, 'grid rings');
  R('gsSpokes', 4, 48, 1, 'grid spokes');
  R('gsLine', 0.002, 0.04, 0.001, 'grid line width');
  R('gsGlow', 0, 6, 0.05, 'grid glow');
  R('gsFlow', 0, 3, 0.01, 'inward flow (rings/s)');
  R('gsTwist', 0, 3, 0.01, 'spiral wind (/s)');
  R('gsLens', 0, 3, 0.01, 'warp strength');
  R('gsRing', 0, 1, 0.01, 'Einstein ring');
  R('gsRingSize', 0.1, 6, 0.01, 'ring size (m)');
  R('gsRingHeight', 0, 5, 0.01, 'ring height (m)');
  R('gsCore', 0, 1, 0.01, 'black core');
  R('gsDisc', 0, 1, 0.01, 'accretion band');
  R('gsPull', 0, 140, 1, 'infall streaks /s');
  R('gsPullSpeed', 0.5, 14, 0.05, 'infall speed (m/s)');
  R('gsPullSize', 0.01, 0.3, 0.005, 'infall streak width');
  R('gsDebris', 0, 60, 1, 'infall chips /s');
  f.addColor(c, 'gsColorA');
  f.addColor(c, 'gsColorB');
  f.addColor(c, 'gsColorC');
  f.addColor(c, 'gsColorD');
  return f;
}
