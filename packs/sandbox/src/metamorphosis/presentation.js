/**
 * Metamorphosis presentation: draws the *runtime phenotype* of every live
 * instance and moves continuously between phenotypes. It only reads engine
 * state and presentation events; nothing it does feeds back into gameplay.
 *
 * One body per instance, built from a shared sphere whose vertex stage blends
 * four topology shapes (point / disc / line / lattice). A mutation changes the
 * target weights, scale, colours and surface parameters; the body eases toward
 * them, so a bolt that becomes a fire front visibly flattens and widens, a
 * frost bolt visibly grows facets, an ethereal cast thins to its rim.
 *
 * Structural mutations keep causality on screen:
 *  - children are born at their parent's *drawn* position and grow while the
 *    parent shrinks with its energy; a filament carries light parent → child;
 *  - fused parents converge on the fusion node and dissolve into it;
 *  - terminated instances dissolve through noise and leave an element residue.
 *
 * Reduced motion: no ripple, flicker, flow or trail animation; transitions
 * are short cross-fades.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, IcosahedronGeometry,
  Line, Mesh, NormalBlending, PlaneGeometry, PointLight, ShaderMaterial, Vector3
} from 'three';
import { MICRO } from './schema.js';
import { MOTIFS } from './graph.js';

/** Two-tone element palette: body tone and core/rim tone. */
export const PALETTE = Object.freeze({
  fire: [0xd8420f, 0xffd38a], frost: [0x2f74b0, 0xe9ffff], storm: [0x6a46b8, 0xe8e6ff], water: [0x0a78b0, 0x9dffe8],
  earth: [0x8a5d43, 0xffcf8a], crystal: [0x9a62c2, 0xffdcf6], wind: [0x2f9690, 0xcdfff4], sound: [0x7b52b5, 0xffd0f6],
  nature: [0x3a7a4f, 0xdaf79c], poison: [0x56782f, 0xdefa73], light: [0xd49a2a, 0xfff8cf], holy: [0xbe8d59, 0xffffe8],
  cosmic: [0x634c9b, 0xaeddff], gravity: [0x6e4a6d, 0xffcb9d], shadow: [0x553d82, 0xb8a5ff], void: [0x44327c, 0xdba2ff],
  blood: [0xa01a42, 0xffab95], arcane: [0x6457ac, 0xd9bcff], illusion: [0x287094, 0xffabf3], time: [0xa56628, 0xffe69d],
  motion: [0xbb4e37, 0xffd889], tech: [0x188b9d, 0xcaffff], force: [0x855e42, 0xffdbb9]
});

const SHAPE_OF = { point: [1, 0, 0, 0], ring: [0, 1, 0, 0], disc: [0, 1, 0, 0], front: [0, 1, 0, 0], line: [0, 0, 1, 0], network: [0, 0, 1, 0], lattice: [0, 0, 0, 1] };
const HEIGHT = { projectile: 1.05, beam: 1.0, tether: 1.0, pulse: 0.35, field: 0.04, construct: 0.6, summon: 0.9, aura: 0.06 };

const NOISE = /* glsl */ `
  float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
  float vnoise(vec3 p){
    vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

const bodyVertex = /* glsl */ `
  uniform vec4 uShape;
  uniform float uTime, uStability, uMorph, uEthereal, uGrounded, uStill, uRing, uMotif, uSeed;
  varying vec3 vNormalW, vViewW, vLocal;
  varying float vFacet;
  ${NOISE}
  void main(){
    vec3 n = normalize(position);
    // point: a teardrop leading along +z
    vec3 point = n * vec3(.62, .62, 1.18);
    point.xy *= mix(1., .38, smoothstep(-.1, 1., n.z));
    // disc: thin lens, optional ring hole, slow standing ripple
    float rr = length(n.xz);
    vec3 disc = vec3(n.x, n.y * .11, n.z);
    disc.xz *= mix(1., .55 + .45 * smoothstep(.05, .6, rr), uRing);
    disc.y += (1. - uStill) * .04 * sin(rr * 11. - uTime * 3.2);
    // line: capsule along z
    vec3 line = n * vec3(.24, .24, 1.);
    // lattice: crystalline facets with grown spines
    vec3 q = normalize(floor(n * 2.2 + .5));
    float spine = pow(max(0., dot(n, normalize(vec3(.6, .7, .2)))), 14.) + pow(max(0., dot(n, normalize(vec3(-.7, .4, -.5)))), 14.)
      + pow(max(0., dot(n, normalize(vec3(.1, .5, -.9)))), 14.);
    vec3 lattice = q * (.82 + .55 * spine);
    vec3 p = point * uShape.x + disc * uShape.y + line * uShape.z + lattice * uShape.w;
    vFacet = uShape.w;
    // destabilisation and the transient morph wave carry the change across the surface
    float unstable = (1. - uStability) * (1. - uStill);
    float wave = uMorph * (1. - uStill);
    float nz = vnoise(n * 3.1 + vec3(uSeed, uTime * .7, 0.));
    p += n * (unstable * .22 * (nz - .5) + wave * .16 * sin(dot(n, vec3(0, 0, 1)) * 9. - uMorph * 12.));
    // grounded casts settle and spread on the floor
    p.y = mix(p.y, p.y * .25 - .1, uGrounded);
    vLocal = p;
    vec4 world = modelMatrix * vec4(p, 1.);
    vNormalW = normalize(mat3(modelMatrix) * n);
    vViewW = cameraPosition - world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;

const bodyFragment = /* glsl */ `
  uniform vec3 uColorA, uColorB, uColorC;
  uniform float uTime, uMix, uEnergy, uStability, uMorph, uEthereal, uDissolve, uStill, uMotif, uSeed, uOpacity;
  varying vec3 vNormalW, vViewW, vLocal;
  varying float vFacet;
  ${NOISE}
  void main(){
    vec3 v = normalize(vViewW);
    vec3 nrm = normalize(vNormalW);
    // facets read as cut crystal: derivative normals where the lattice weight is high
    vec3 flatN = normalize(cross(dFdx(vLocal), dFdy(vLocal)));
    nrm = normalize(mix(nrm, flatN * sign(dot(flatN, v)), vFacet * .85));
    float fres = pow(1. - abs(dot(nrm, v)), 2.4);
    float flow = (1. - uStill) * uTime * 1.6;
    float n1 = vnoise(vLocal * 4.2 + vec3(0., 0., -flow) + uSeed);
    float n2 = vnoise(vLocal * 9.5 + vec3(flow * .6, 0., 0.) + uSeed * 1.7);
    // composition: the second element shows as veins proportional to its share
    float vein = smoothstep(1. - uMix * 1.4, 1. - uMix * 1.4 + .12, n1 * .7 + n2 * .3);
    vec3 body = mix(uColorA, uColorC, vein * step(.001, uMix));
    vec3 core = mix(uColorB, vec3(1.), .12);
    float inner = pow(abs(dot(nrm, v)), 3.);
    vec3 col = mix(body, core, inner * (.35 + .5 * uEnergy));
    col += core * fres * (.55 + .6 * uEnergy);
    // instability: bright fracture lines that crawl
    float crack = smoothstep(.93, .985, fract(n2 * 7. + n1 * 3.)) * (1. - uStability);
    col += core * crack * 1.4;
    // mutation transient: a front of the new state sweeping the surface
    float sweep = smoothstep(.08, 0., abs(fract(vLocal.z * .5 + .5 - uMorph) - .5)) * uMorph;
    col = mix(col, core, sweep * .7);
    float alpha = clamp(.42 + fres * .58, 0., 1.) * clamp(.35 + uEnergy, 0., 1.);
    // ethereal: only the rim and a scan of the body survive
    alpha *= mix(1., fres * .9 + .08 * step(.5, fract(vLocal.y * 14. + flow)), uEthereal);
    // dissolve on termination
    float d = n1 * .6 + n2 * .4;
    if (d < uDissolve) discard;
    col += core * smoothstep(uDissolve + .06, uDissolve, d) * step(.001, uDissolve) * 1.5;
    gl_FragColor = vec4(col, alpha * uOpacity);
    #include <colorspace_fragment>
  }`;

const filamentVertex = /* glsl */ `
  attribute float aT;
  varying float vT;
  void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const filamentFragment = /* glsl */ `
  uniform vec3 uColor; uniform float uLife, uStill, uTime;
  varying float vT;
  void main(){
    // packets of energy run parent → child; still mode shows a steady line
    float packet = mix(smoothstep(.25, 0., abs(fract(vT * 3. - uTime * 2.4) - .5)), .6, uStill);
    gl_FragColor = vec4(uColor * (.6 + packet), (.25 + .75 * packet) * uLife);
    #include <colorspace_fragment>
  }`;

const residueFragment = /* glsl */ `
  uniform vec3 uColor; uniform float uLife, uSeed;
  varying vec2 vUv;
  ${NOISE}
  void main(){
    vec2 c = vUv - .5; float r = length(c) * 2.;
    float edge = smoothstep(1., .55, r) * (.55 + .45 * vnoise(vec3(c * 7., uSeed)));
    float ring = smoothstep(.12, 0., abs(r - .78 + .1 * vnoise(vec3(c * 4., uSeed + 3.))));
    gl_FragColor = vec4(uColor, (edge * .35 + ring * .5) * uLife);
    #include <colorspace_fragment>
  }`;
const residueVertex = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

const TRAIL = 20;

function compositionColors(composition) {
  const sorted = Object.entries(composition).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const [first, second] = sorted;
  const total = sorted.reduce((s, [, v]) => s + v, 0) || 1;
  const mix = second ? second[1] / (first[1] + second[1]) : 0;
  return { first: first?.[0] ?? 'force', second: second?.[0] ?? null, mix, purity: (first?.[1] ?? 0) / total };
}

export class MetamorphosisPresentation {
  /**
   * @param {import('three').Object3D} scene
   * @param {object} [o]
   * @param {number} [o.capacity] maximum bodies drawn (oldest retire first)
   * @param {() => boolean} [o.reducedMotion]
   * @param {number} [o.layer] render layer for every object (arena: LAYER.VFX)
   * @param {number} [o.lights] point lights in the pool
   */
  constructor(scene, { capacity = 64, reducedMotion = () => false, layer = 0, lights = 3 } = {}) {
    this.scene = scene;
    this.capacity = capacity;
    this.reducedMotion = reducedMotion;
    this.layer = layer;
    this.root = new Group();
    this.root.name = 'Metamorphosis';
    this.root.layers.set(layer);
    scene.add(this.root);
    this.geometry = new IcosahedronGeometry(1, 5);
    this.residueGeometry = new PlaneGeometry(1, 1);
    this.records = new Map();
    this.filaments = [];
    this.residues = [];
    this.time = 0;
    this.lights = Array.from({ length: lights }, () => { const l = new PointLight(0xffffff, 0, 6, 2); l.layers.set(layer); this.root.add(l); return l; });
    this._v = new Vector3();
    this._parentOf = new Map();
  }

  _body(inst) {
    const uniforms = {
      uShape: { value: [1, 0, 0, 0] }, uTime: { value: 0 }, uStability: { value: 1 }, uMorph: { value: 0 }, uEthereal: { value: 0 },
      uGrounded: { value: 0 }, uStill: { value: 0 }, uRing: { value: 0 }, uMotif: { value: 0 }, uSeed: { value: (inst.rng ?? 1) % 997 / 97 },
      uColorA: { value: new Color() }, uColorB: { value: new Color() }, uColorC: { value: new Color() }, uMix: { value: 0 },
      uEnergy: { value: 1 }, uDissolve: { value: 0 }, uOpacity: { value: 1 }
    };
    uniforms.uShape.value = new Float32Array(4);
    const material = new ShaderMaterial({ uniforms, vertexShader: bodyVertex, fragmentShader: bodyFragment, transparent: true, depthWrite: false, side: DoubleSide, blending: NormalBlending });
    const mesh = new Mesh(this.geometry, material);
    mesh.layers.set(this.layer);
    mesh.frustumCulled = false;
    // the trail: a ribbon of recent positions
    const positions = new Float32Array(TRAIL * 2 * 3);
    const t = new Float32Array(TRAIL * 2);
    for (let i = 0; i < TRAIL; i++) { t[i * 2] = t[i * 2 + 1] = i / (TRAIL - 1); }
    const index = [];
    for (let i = 0; i < TRAIL - 1; i++) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const trailGeometry = new BufferGeometry();
    trailGeometry.setAttribute('position', new BufferAttribute(positions, 3));
    trailGeometry.setAttribute('aT', new BufferAttribute(t, 1));
    trailGeometry.setIndex(index);
    const trailMaterial = new ShaderMaterial({
      uniforms: { uColor: { value: new Color() }, uLife: { value: 1 }, uStill: { value: 0 }, uTime: { value: 0 } },
      vertexShader: filamentVertex,
      fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uLife; varying float vT;
        void main(){ gl_FragColor = vec4(uColor, vT * vT * .45 * uLife);
        #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending
    });
    const trail = new Mesh(trailGeometry, trailMaterial);
    trail.layers.set(this.layer);
    trail.frustumCulled = false;
    this.root.add(mesh, trail);
    return { mesh, trail, history: [], shape: new Float32Array(4), scale: new Vector3(0.001, 0.001, 0.001), pos: null, yaw: 0, retiring: null, born: this.time, morph: 0, seen: 0 };
  }

  /** Presentation events from the engine outbox (spawn, mutate, terminate, …). */
  accept(events = []) {
    for (const e of events) {
      if (e.kind === 'spawn' && e.detail?.parents?.length) this._parentOf.set(e.id, e.detail.parents);
      if (e.kind === 'mutate' || e.kind === 'revert' || e.kind === 'transfer') {
        const rec = this.records.get(e.id);
        if (rec) { rec.morph = 1; rec.motif = Math.max(0, MOTIFS.indexOf(e.detail?.motif)); }
      }
      if (e.kind === 'terminate') {
        const rec = this.records.get(e.id);
        if (rec && !rec.retiring) rec.retiring = { reason: e.detail?.reason, start: this.time, into: null };
      }
    }
  }

  /**
   * Draw the engine's current phenotypes.
   * @param {import('./engine.js').MutationEngine} engine read only
   * @param {number} dt real seconds since the last frame
   */
  sync(engine, dt) {
    const still = this.reducedMotion() ? 1 : 0;
    this.time += dt;
    const ease = still ? 1 : 1 - Math.exp(-dt * 11);
    const live = [...engine.instances.values()].filter(i => i.state !== 'terminated');
    // capacity: newest instances win; the rest are simply not drawn
    live.sort((a, b) => b.bornTick - a.bornTick || (a.id < b.id ? -1 : 1));
    const drawn = new Set(live.slice(0, this.capacity).map(i => i.id));
    for (const inst of live) {
      if (!drawn.has(inst.id)) continue;
      let rec = this.records.get(inst.id);
      if (!rec) {
        rec = this._body(inst);
        this.records.set(inst.id, rec);
        const parents = (this._parentOf.get(inst.id) ?? []).map(id => this.records.get(id)).filter(Boolean);
        if (parents.length) {
          // born where its parents are drawn, so the split or fusion reads as one motion
          rec.pos = parents.reduce((v, p) => v.add(p.pos), new Vector3()).multiplyScalar(1 / parents.length);
          for (const p of parents) this._filament(p, rec, inst);
          if (parents.length > 1) for (const p of parents) if (p.retiring) p.retiring.into = rec;
        }
      }
      this._update(rec, inst, ease, still, dt);
    }
    // fused / terminated bodies retire continuously
    for (const [id, rec] of this.records) {
      const inst = engine.instances.get(id);
      if (!rec.retiring && (!inst || inst.state === 'terminated')) rec.retiring = { reason: inst?.termination ?? 'gone', start: this.time, into: null };
      if (!rec.retiring && !drawn.has(id)) { rec.mesh.visible = rec.trail.visible = false; continue; }
      rec.mesh.visible = rec.trail.visible = true;
      if (rec.retiring) this._retire(id, rec, still);
    }
    this._tickFilaments(dt, still);
    this._tickResidues(dt);
    this._light(live);
  }

  _update(rec, inst, ease, still, dt) {
    const ph = inst.phenotype;
    const u = rec.mesh.material.uniforms;
    const height = HEIGHT[ph.delivery] ?? 0.8;
    const [dx, dz] = ph.kinetic.dir;
    const target = this._v.set(inst.position[0], height, inst.position[2]);
    let len = 0;
    if ((ph.spatial.topology === 'line' || ph.spatial.topology === 'network') && ph.spatial.length > 0) {
      len = ph.spatial.length;
      target.set(inst.origin[0] + dx * len / 2, height, inst.origin[2] + dz * len / 2);
    }
    if (!rec.pos) rec.pos = target.clone();
    rec.pos.lerp(target, ease);
    // shape weights ease toward the phenotype's topology: the topology change is visible
    const goal = SHAPE_OF[ph.spatial.topology] ?? SHAPE_OF.point;
    for (let i = 0; i < 4; i++) rec.shape[i] += (goal[i] - rec.shape[i]) * (still ? 1 : 1 - Math.exp(-dt * 5));
    u.uShape.value.set(rec.shape);
    u.uRing.value += ((ph.spatial.topology === 'ring' ? 1 : 0) - u.uRing.value) * ease;
    const energy = Math.min(1.6, ph.energetic.energy / MICRO);
    const r = Math.max(0.18, ph.spatial.radius);
    const body = r * (0.55 + 0.45 * Math.sqrt(energy));
    const sx = ph.spatial.topology === 'front' ? Math.max(body, (ph.spatial.length || 2) / 2) : body;
    const sz = len ? len / 2 : body;
    rec.scale.lerp(this._v.set(sx, ['disc', 'ring', 'front'].includes(ph.spatial.topology) ? 1 : body, sz), still ? 1 : 1 - Math.exp(-dt * 6));
    // facing: along travel, or across it for a front
    const yaw = Math.atan2(dx, dz);
    rec.yaw += (((yaw - rec.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * ease;
    rec.mesh.position.copy(rec.pos);
    rec.mesh.rotation.set(0, rec.yaw, 0);
    rec.mesh.scale.copy(rec.scale);
    const { first, second, mix } = compositionColors(ph.elemental.composition);
    const [a, b] = PALETTE[first] ?? PALETTE.force;
    u.uColorA.value.lerp(new Color(a), ease);
    u.uColorB.value.lerp(new Color(b), ease);
    u.uColorC.value.lerp(new Color(second ? PALETTE[second][1] : b), ease);
    u.uMix.value += (mix - u.uMix.value) * ease;
    u.uEnergy.value += (Math.min(1, energy) - u.uEnergy.value) * ease;
    u.uStability.value += (Math.min(1, ph.energetic.stability / 1000) - u.uStability.value) * ease;
    u.uEthereal.value += ((inst.control.phase === 'ethereal' ? 1 : 0) - u.uEthereal.value) * ease;
    u.uGrounded.value += ((inst.control.phase === 'grounded' ? 1 : 0) - u.uGrounded.value) * ease;
    rec.morph = Math.max(0, rec.morph - dt * (still ? 6 : 1.25));
    u.uMorph.value = rec.morph;
    u.uMotif.value = rec.motif ?? 0;
    u.uStill.value = still;
    u.uTime.value = this.time;
    // the trail follows moving casts only
    const moving = ph.kinetic.speed > 0.1 && !still;
    if (moving && this.time - rec.seen > 1 / 45) { rec.history.unshift(rec.pos.clone()); rec.seen = this.time; }
    rec.history.length = Math.min(rec.history.length, TRAIL);
    this._trail(rec, r * 0.55, moving ? 1 : 0, b);
  }

  _trail(rec, width, life, color) {
    const attr = rec.trail.geometry.attributes.position;
    const h = rec.history;
    for (let i = 0; i < TRAIL; i++) {
      const p = h[Math.min(i, h.length - 1)] ?? rec.pos;
      const q = h[Math.min(i + 1, h.length - 1)] ?? p;
      let ax = p.x - q.x, az = p.z - q.z;
      const l = Math.hypot(ax, az) || 1;
      ax /= l; az /= l;
      const w = width * (1 - i / TRAIL);
      const k = (TRAIL - 1 - i) * 2;
      attr.setXYZ(k, p.x - az * w, p.y, p.z + ax * w);
      attr.setXYZ(k + 1, p.x + az * w, p.y, p.z - ax * w);
    }
    attr.needsUpdate = true;
    const m = rec.trail.material.uniforms;
    m.uColor.value.set(color);
    m.uLife.value += (life - m.uLife.value) * 0.2;
  }

  _retire(id, rec, still) {
    const u = rec.mesh.material.uniforms;
    const t = (this.time - rec.retiring.start) / (still ? 0.18 : 0.5);
    if (rec.retiring.into?.pos) rec.mesh.position.lerp(rec.retiring.into.pos, Math.min(1, t * 0.6));
    if (rec.retiring.reason === 'fused') rec.mesh.scale.multiplyScalar(0.9);
    u.uDissolve.value = Math.min(1, t);
    rec.trail.material.uniforms.uLife.value *= 0.85;
    if (!rec.residueLeft && !['fused', 'split', 'consumed'].includes(rec.retiring.reason)) {
      rec.residueLeft = true;
      this._residue(rec.mesh.position, u.uColorA.value, Math.max(0.6, rec.scale.x * 1.4));
    }
    if (t >= 1) {
      this.root.remove(rec.mesh, rec.trail);
      rec.mesh.material.dispose();
      rec.trail.material.dispose();
      rec.trail.geometry.dispose();
      this.records.delete(id);
      this._parentOf.delete(id);
    }
  }

  _filament(from, to) {
    const positions = new Float32Array(24 * 3);
    const t = new Float32Array(24);
    for (let i = 0; i < 24; i++) t[i] = i / 23;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(positions, 3));
    g.setAttribute('aT', new BufferAttribute(t, 1));
    const m = new ShaderMaterial({
      uniforms: { uColor: { value: from.mesh.material.uniforms.uColorB.value.clone() }, uLife: { value: 1 }, uStill: { value: 0 }, uTime: { value: 0 } },
      vertexShader: filamentVertex, fragmentShader: filamentFragment, transparent: true, depthWrite: false, blending: AdditiveBlending
    });
    const line = new Line(g, m);
    line.layers.set(this.layer);
    line.frustumCulled = false;
    this.root.add(line);
    this.filaments.push({ line, from, to, age: 0 });
  }

  _tickFilaments(dt, still) {
    for (const f of this.filaments) {
      f.age += dt;
      const a = f.from.mesh.position, b = f.to.mesh.position;
      const attr = f.line.geometry.attributes.position;
      for (let i = 0; i < 24; i++) {
        const s = i / 23;
        // an arc: energy lifts out of the parent and settles into the child
        attr.setXYZ(i, a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s + Math.sin(s * Math.PI) * 0.35, a.z + (b.z - a.z) * s);
      }
      attr.needsUpdate = true;
      const u = f.line.material.uniforms;
      u.uLife.value = Math.max(0, 1 - f.age / (still ? 0.3 : 0.7));
      u.uStill.value = still;
      u.uTime.value = this.time;
    }
    for (const f of this.filaments.filter(x => x.line.material.uniforms.uLife.value <= 0)) {
      this.root.remove(f.line); f.line.geometry.dispose(); f.line.material.dispose();
    }
    this.filaments = this.filaments.filter(x => x.line.material.uniforms.uLife.value > 0);
  }

  _residue(position, color, size) {
    if (this.residues.length >= 24) { const old = this.residues.shift(); this.root.remove(old.mesh); old.mesh.material.dispose(); }
    const m = new ShaderMaterial({
      uniforms: { uColor: { value: color.clone() }, uLife: { value: 1 }, uSeed: { value: Math.random() * 10 } },
      vertexShader: residueVertex, fragmentShader: residueFragment, transparent: true, depthWrite: false
    });
    const mesh = new Mesh(this.residueGeometry, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(position.x, 0.02, position.z);
    mesh.scale.setScalar(size * 2);
    mesh.layers.set(this.layer);
    this.root.add(mesh);
    this.residues.push({ mesh, age: 0 });
  }

  _tickResidues(dt) {
    for (const r of this.residues) { r.age += dt; r.mesh.material.uniforms.uLife.value = Math.max(0, 1 - r.age / 2.4); }
    for (const r of this.residues.filter(x => x.age > 2.4)) { this.root.remove(r.mesh); r.mesh.material.dispose(); }
    this.residues = this.residues.filter(x => x.age <= 2.4);
  }

  _light(live) {
    const ranked = live.slice().sort((a, b) => b.phenotype.energetic.energy - a.phenotype.energetic.energy || (a.id < b.id ? -1 : 1));
    this.lights.forEach((light, i) => {
      const inst = ranked[i];
      const rec = inst && this.records.get(inst.id);
      if (!rec) { light.intensity *= 0.8; return; }
      light.position.copy(rec.mesh.position).setY(rec.mesh.position.y + 0.4);
      light.color.copy(rec.mesh.material.uniforms.uColorB.value);
      light.intensity += (Math.min(1.4, inst.phenotype.energetic.energy / MICRO) * 2.2 - light.intensity) * 0.2;
    });
  }

  info() {
    return { bodies: this.records.size, filaments: this.filaments.length, residues: this.residues.length };
  }

  reset() {
    for (const rec of this.records.values()) { this.root.remove(rec.mesh, rec.trail); rec.mesh.material.dispose(); rec.trail.material.dispose(); rec.trail.geometry.dispose(); }
    for (const f of this.filaments) { this.root.remove(f.line); f.line.geometry.dispose(); f.line.material.dispose(); }
    for (const r of this.residues) { this.root.remove(r.mesh); r.mesh.material.dispose(); }
    this.records.clear(); this.filaments = []; this.residues = []; this._parentOf.clear();
    for (const l of this.lights) l.intensity = 0;
  }

  dispose() {
    this.reset();
    this.geometry.dispose();
    this.residueGeometry.dispose();
    this.scene.remove(this.root);
  }
}
