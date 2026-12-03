import { addFormation } from './WorldshapeFormations.js';
import { worldshapeRidgeLayout } from './worldshapeVariants.js';
import { Group, Mesh } from 'three';
import { LAYER } from '../../../core/Layers.js';
import { WORLDSHAPE_TERRAINS } from './WorldshapeLook.js';
import { attachWorldshapeFx, createWorldshapeShockMaterial } from './WorldshapeShaders.js';
import { createWorldshapeGround } from './WorldshapeHeroGeometry.js';

/**
 * worldshapeVisuals — the solid rigs of the five authored terrains, their
 * deterministic animation, and the damage-pulse cue.
 *
 * The solids are the readable gameplay: every ridge, spire and pylon stands
 * on a collision centre the `WorldshapeManager` actually uses, and every
 * vertex stays inside the advertised field radius. The glacier's ramp is the
 * very cone the height query samples, so feet meet visible ice. The shader
 * layers that sit on top (field lines, ground treatment, veil, motes, spray,
 * shimmer) are added by `WorldshapeHeroGeometry#addWorldshapeHero`.
 *
 * Animation is a pure function of combat age, tagged per node as
 * `userData.worldshapeMotion` and driven by `animateWorldshape`; reduced
 * motion holds the authored first pose.
 *
 * The pulse cue (0.35 s) is a ring plus element debris, and now a shader
 * shockwave that bursts from the centre to the rim and fades on its own cue
 * age, so the pulse reads as an event rather than a flashing decal. The
 * engine half of the same beat — camera shake, screen flash, a light punch
 * and the terrain's ground mark, on arrival and on every pulse — is
 * `WorldshapeBeats#worldshapeBeat`, played by the host that owns `app`.
 */
const TAU = Math.PI * 2;

/** Tag a node for `animateWorldshape`, recording its authored rest pose. */
function motion(node, type, phase = 0, extra = {}) {
  node.userData.worldshapeMotion = { type, phase, baseY: node.position.y, baseScale: node.scale.y, ...extra };
  return node;
}

/** Unscaled ground plan, in cast-local coordinates (+Z is forward). */
export function buildWorldshapeTelegraph(view, group, spec, aiming) {
  const material = { fire: 'fire', frost: 'ice', storm: 'storm', water: 'water', crystal: 'ice', earth: 'bronze' }[spec.element];
  view.ring(group, material, spec.radius, 0.06).name = 'field-boundary';
  for (const [right, forward, radius] of worldshapeRidgeLayout(spec)) {
    const ridge = view.ring(group, material, radius);
    ridge.position.set(right, 0.07, forward);
    ridge.name = 'ridge-footprint';
  }
  if (aiming) {
    const blocked = new Group();
    for (const side of [-1, 1]) {
      const bar = view.mesh('box', 'fire', blocked, 0, 0.16, 0, 0.16, 0.08, 2.4);
      bar.rotation.y = side * Math.PI / 4;
    }
    group.add(blocked);
    group.userData.blocked = blocked;
    blocked.visible = false;
  }
  if (spec.current) {
    for (const forward of [-1.4, 0, 1.4]) {
      for (const side of [-1, 1]) {
        const arm = view.mesh('box', material, group, side * 0.2, 0.08, forward, 0.06, 0.05, 0.62);
        arm.rotation.y = -side * Math.PI / 4;
      }
    }
  }
}

/** The collision forms carry the silhouette. The arena floor stays visible between them. */
export function buildWorldshapeVariant(v, g, data, spec) {
  const style = spec.style ?? 'continental', radius = spec.radius;
  const [dx, , dz] = data.direction;
  const ridges = data.ridges?.map(r => [r.x - data.position[0], r.z - data.position[2], r.r]) ??
    worldshapeRidgeLayout(spec).map(([side, fore, r]) => [dz * side + dx * fore, -dx * side + dz * fore, r]);
  if (spec.height) {
    const ramp = v.geo.ramp.parameters;
    const material = style === 'glacier' ? 'glacialGround' : 'continentalGround';
    const surface = v.mesh('ramp', material, g, 0, spec.height / 2, 0,
      radius / ramp.radius, spec.height / ramp.height, radius / ramp.radius);
    surface.name = style === 'glacier' ? 'glacier-surface' : 'continental-surface';
  }
  ridges.forEach(([x, z, r], i) => {
    const formation = addFormation(v, g, style, i, x, z, r);
    formation.position.y = (spec.height ?? 0) * Math.max(0, 1 - Math.hypot(x, z) / radius);
  });
  if (style === 'stormground' && ridges.length === 2) {
    // An intermittent fork crosses the ionized path between the fulgurites.
    // The dark gap between strikes leaves the physical cover readable.
    const [[ax, az], [bx, bz]] = ridges;
    const path = new Group();
    let last = v.vector(ax, 1.33, az);
    for (let i = 1; i <= 13; i++) {
      const t = i / 13, bend = Math.sin(Math.PI * t);
      const jag = Math.sin(i * 5.21) * bend * 0.23;
      const next = v.vector(ax + (bx - ax) * t + dx * jag,
        1.33 - bend * 0.45 + jag * 0.75, az + (bz - az) * t + dz * jag);
      const delta = next.clone().sub(last);
      const arc = v.mesh('box', 'storm', path, (last.x + next.x) / 2, (last.y + next.y) / 2,
        (last.z + next.z) / 2, 0.022, delta.length(), 0.022);
      arc.quaternion.setFromUnitVectors(v.up, delta.normalize());
      last = next;
    }
    path.userData.worldshapeMotion = { type: 'discharge' };
    path.visible = false;
    g.add(path);
  }
  if (style === 'floodplain') {
    const water = addFormation(v, g, style, 0, 0, 0, radius);
    water.rotation.y = Math.atan2(dx, dz);
    // Short broken foam streaks follow the physical current in each channel.
    for (let lane = -2; lane <= 2; lane++) for (let i = 0; i < 3; i++) {
      const side = lane * 0.72, span = Math.sqrt((radius * 0.78) ** 2 - side * side);
      const marker = v.mesh('box', 'terrainFoam', g, 0, 0.095, 0, 0.045, 0.025, 0.18 + 0.12 * ((i + 1) % 3));
      marker.rotation.y = Math.atan2(dx, dz);
      const phase = (i + 0.5 + 0.13 * (lane % 2)) / 3;
      const along = span * (2 * phase - 1);
      marker.position.set(dx * along + dz * side, 0.095, dz * along - dx * side);
      motion(marker, 'current', phase, { dx, dz, side, span });
    }
    return;
  }
  // Talus grounds each obstacle. Small, leaning fragments collect at the
  // feet of the formations rather than orbiting in unrelated concentric rings.
  const debris = { continental:'strata', scorched:'terrainFire', glacier:'terrainIce',
    stormground:'terrainStorm', glass:'terrainGlass' }[style];
  ridges.forEach(([x, z, r], index) => {
    for (let k = 0; k < 8; k++) {
      const a = k * 2.399 + index, d = r * (0.55 + 0.13 * (k % 3));
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      const floor = (spec.height ?? 0) * Math.max(0, 1 - Math.hypot(px, pz) / radius);
      const chip = v.mesh('shard', debris, g, px, floor + 0.10, pz,
        0.09 + 0.055 * (k % 4), 0.06 + 0.05 * ((k + index) % 4), 0.11 + 0.06 * (k % 2));
      chip.rotation.set(k * 0.31, a, Math.sin(a) * 0.56);
      if (k % 3 === 0 && style !== 'continental') {
        const spark = v.mesh('shard', style === 'scorched' ? 'fire' : debris, g, px, floor + 0.31, pz,
          0.032, style === 'stormground' ? 0.21 : 0.07, 0.028);
        motion(spark, style === 'scorched' ? 'ember' : style === 'stormground' ? 'arc' : 'glint', a);
      }
    }
  });
}

/** Animation is a pure function of combat time; reduced motion holds the authored first pose. */
export function animateWorldshape(root, age, reducedMotion) {
  if (reducedMotion) return;
  root.traverse((node) => {
    const m = node.userData.worldshapeMotion;
    if (!m) return;
    if (m.type === 'discharge') {
      const beat = age % 0.8;
      node.visible = beat < 0.17 || (beat > 0.27 && beat < 0.33);
    } else if (m.type === 'current') {
      const u = ((m.phase + age * 0.14) % 1 + 1) % 1;
      const along = (u * 2 - 1) * m.span;
      node.position.x = m.dx * along + m.dz * m.side;
      node.position.z = m.dz * along - m.dx * m.side;
    } else if (m.type === 'ember') node.position.y = m.baseY + 0.35 * ((age * 0.7 + m.phase) % 1);
    else if (m.type === 'flame') node.scale.y = m.baseScale * (0.82 + 0.18 * Math.sin(age * 9 + m.phase));
    else if (m.type === 'arc') node.scale.y = m.baseScale * (0.35 + 0.65 * Math.abs(Math.sin(age * 13 + m.phase)));
    else if (m.type === 'glint') node.scale.y = m.baseScale * (0.65 + 0.35 * Math.sin(age * 4 + m.phase));
    else if (m.type === 'crystal') node.scale.y = m.baseScale * (0.97 + 0.03 * Math.sin(age * 2 + m.phase));
  });
}

/** Style → terrain slug, for pulse rings of the authored variants. */
const STYLE_SLUG = {
  scorched: 'the-scorched-kingdom',
  glacier: 'glaciers-dominion',
  stormground: 'stormground',
  floodplain: 'the-living-floodplain',
  glass: 'the-glass-labyrinth'
};

/** Shader shockwave for one pulse, on the pooled ground disc. */
function pulseShock(v, g, data, spec, r) {
  const slug = STYLE_SLUG[spec?.style] ?? 'continental-uprising';
  const geoKey = 'worldshapeGround:geometry';
  if (!v.geo[geoKey]) {
    v.geo[geoKey] = createWorldshapeGround();
    v.resources.push(v.geo[geoKey]);
  }
  const matKey = `worldshapePulse:${slug}`;
  if (!v.mat[matKey]) {
    const m = createWorldshapeShockMaterial(slug, v.terrainTime, spec?.height ?? data?.height ?? 0);
    m.name = matKey;
    v.mat[matKey] = m;
    v.resources.push(m);
  }
  const ring = new Mesh(v.geo[geoKey], v.mat[matKey]);
  ring.name = `worldshape-pulse:${slug}`;
  ring.scale.set(r, 1, r);
  ring.castShadow = false;
  ring.receiveShadow = false;
  ring.layers.set(LAYER.VFX);
  g.add(ring);
  attachWorldshapeFx(ring, v, { kind: 'shock', terrain: WORLDSHAPE_TERRAINS[slug], life: 0.35 });
  return ring;
}

/** One damage pulse: an element-shaped ring of debris plus the shockwave. */
export function buildWorldshapePulse(v, g, data, spec) {
  const r = spec?.radius ?? 4;
  const style = spec?.style;
  const material = { scorched: 'fire', glacier: 'ice', stormground: 'storm', floodplain: 'water', glass: 'terrainGlass' }[style] ?? 'gold';
  if (style === 'floodplain') {
    const [dx, , dz] = data.direction ?? [0, 0, 1];
    for (let i = 0; i < 13; i++) {
      const side = (i % 5 - 2) * 0.53, along = (i % 3 - 1) * 0.94 + Math.sin(i * 2.4) * 0.4;
      const crest = v.mesh('shard', 'terrainFoam', g,
        dx * along + dz * side, 0.12 + 0.06 * (i % 3), dz * along - dx * side,
        0.07, 0.1 + (i % 3) * 0.04, 0.32);
      crest.rotation.y = Math.atan2(dx, dz);
    }
  } else {
    const count = style === 'stormground' ? 12 : 10;
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count, d = r * (style === 'scorched' ? 0.6 : 0.78);
      const n = v.mesh(style === 'stormground' ? 'box' : 'shard', material, g,
        Math.sin(a) * d, 0.24, Math.cos(a) * d,
        style === 'glass' ? 0.18 : 0.09, style === 'scorched' ? 0.5 : 0.3, 0.09);
      n.rotation.z = a;
    }
  }
  pulseShock(v, g, data, spec, r);
}
