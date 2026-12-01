import { BufferGeometry, Float32BufferAttribute, Sphere, Vector3 } from 'three';

/**
 * Loess Curtain's own forms, authored in code (cast-local; the generated
 * `LoessCurtainGeometry.js` is pinned by the rig tests and is not touched).
 *
 *  - `createLoessCurtainGeometry` — the curtain of windblown silt: a grid the
 *    curtain material hangs, pleats, bellies, snaps and tips in its vertex
 *    stage. `aGrid.x` −1..1 across the curtain, `aGrid.y` 0..1 hem → top.
 *  - `createLoessRidgeGeometry` — the drift the curtain lays along the line:
 *    a low, broken field of small dunes of varied size and spacing, set off
 *    left and right of the line, each with a long back, a steep slip face
 *    and ripples turned its own way, bare floor between them. x across in metres (half-width `width`), y up in
 *    metres, z 0..1 along the line (the owner stretches it to the cast's
 *    length). `aAlong` (= z) lets the material reveal it behind the head.
 *    The colour attribute carries the ramp position (dark silt in the troughs
 *    and at the toe, ochre through the body, pale on the crest); the drift
 *    material resolves it against the live colours.
 *  - `createLoessMoundGeometry` — the heap the curtain buries the group under:
 *    a lumpy, rippled, lopsided dome in metres (radius `radius`, height
 *    `height`), ramp-coded the same way.
 */

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Smooth 1-D value noise on a seed, for lumps along the dune. */
function lump(t, seed) {
  const i = Math.floor(t);
  const f = t - i;
  const s = f * f * (3 - 2 * f);
  return hash(i + seed * 17.3) * (1 - s) + hash(i + 1 + seed * 17.3) * s;
}

/**
 * The ramp position of a vertex, stored in its colour attribute and resolved
 * against the live colour sliders in the drift material: r = 0 trough .. 1
 * body, g = 0..1 how far toward the pale crest.
 */
function rampColor(out, k, crest) {
  out.push(Math.min(1, Math.max(0, k)), Math.min(1, Math.max(0, crest)), 0);
}

export function createLoessCurtainGeometry({ cols = 72, rows = 36 } = {}) {
  const pos = [];
  const grid = [];
  const index = [];
  for (let j = 0; j <= rows; j++) {
    const y = j / rows;
    for (let i = 0; i <= cols; i++) {
      const x = (i / cols) * 2 - 1;
      pos.push(x, y, 0);
      grid.push(x, y);
    }
  }
  const stride = cols + 1;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i;
      index.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aGrid', new Float32BufferAttribute(grid, 2));
  geometry.setIndex(index);
  geometry.boundingSphere = new Sphere(new Vector3(), 1e4);
  return geometry;
}

/**
 * The dune along the line. Height rises from `near` at the hand end to `far`
 * at the group, the crest sits `lee` metres to one side (the side the curtain
 * snapped toward), the windward face is long and the slip face short.
 */
export function createLoessRidgeGeometry({ cols = 48, rows = 240, width = 1.6, near = 0.3, far = 0.8, count = 16, seed = 3 } = {}) {
  const pos = [];
  const col = [];
  const along = [];
  const index = [];
  // A broken drift: `count` small dunes of varied size and spacing, set off
  // left and right of the line, each with a gentle windward back and a steep
  // slip face turned its own way; bare floor between them.
  const dunes = [];
  let z0 = 0.02;
  for (let k = 0; k < count && z0 < 0.97; k++) {
    const r = (n) => hash(k * 13.7 + n + seed * 5.1);
    const len = 0.03 + 0.07 * r(1);
    const zc = Math.min(0.97, z0 + len * (0.4 + 0.5 * r(2)));
    z0 = zc + len * (0.2 + 0.9 * r(3));
    const h = (near + (far - near) * zc) * (0.6 + 0.55 * r(4));
    dunes.push({
      zc,
      len,
      xc: (r(5) - 0.5) * width * 1.1,
      hw: 0.35 + 0.55 * r(6),
      h: Math.min(far, Math.max(near * 0.8, h)),
      lee: r(7) < 0.5 ? -1 : 1,
      ang: (r(8) - 0.5) * 1.4
    });
  }
  for (let j = 0; j <= rows; j++) {
    const z = j / rows;
    for (let i = 0; i <= cols; i++) {
      const X = ((i / cols) * 2 - 1) * width;
      let y = -0.03;
      let f = 0;
      let ang = 0;
      for (let k = 0; k < dunes.length; k++) {
        const d = dunes[k];
        const u = (z - d.zc) / d.len;
        const v = (X - d.xc) / d.hw;
        // Slip face on the lee side of each dune, a long back on the other.
        const vs = v * d.lee > 0 ? v * 1.8 : v * 0.8;
        const q = u * u + vs * vs;
        if (q >= 1) continue;
        const b = Math.pow(1 - q, 1.4);
        const hh = d.h * b;
        if (hh > y) {
          y = hh;
          f = b;
          ang = d.ang;
        }
      }
      // Ripples, turned a different way on each dune.
      const ripple = 0.03 * Math.sin((X * Math.cos(ang) + z * 10 * Math.sin(ang + 1.2)) * 9 + lump(z * 20, seed + 2) * 2) * f;
      y = Math.max(-0.03, y + ripple);
      pos.push(X, y, z);
      along.push(z);
      const k2 = Math.min(1, f * 1.5) * (ripple > 0 ? 1 : 0.6);
      rampColor(col, k2, Math.max(0, f - 0.75) * 1.8);
    }
  }
  const stride = cols + 1;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i;
      index.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(col, 3));
  geometry.setAttribute('aAlong', new Float32BufferAttribute(along, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.boundingSphere = new Sphere(new Vector3(), 1e4);
  return geometry;
}

/** The heap over the group: a lopsided dome with lumps and wind ripples. */
export function createLoessMoundGeometry({ rings = 30, sides = 72, radius = 2.3, height = 1.35, lee = 0.45, seed = 7 } = {}) {
  const pos = [];
  const col = [];
  const along = [];
  const index = [];
  for (let j = 0; j <= rings; j++) {
    const r = j / rings;
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      // Periodic round the heap, so the outline closes without a seam.
      const wob = 1 + 0.12 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 7 + seed * 2);
      const R = radius * r * wob;
      const x = Math.cos(a) * R;
      const z = Math.sin(a) * R;
      // Lopsided: the crest is pushed toward +x (the lee), the slip face is steep.
      const dx = (x - lee * radius * 0.3) / radius;
      const d = Math.min(1, Math.hypot(dx * (dx > 0 ? 1.35 : 0.9), z / radius));
      // A heap, not a dome: a rounded peak falling away in long flanks.
      // A heap, not a dome or a cone: long flanks rising to a rounded top.
      const base = 0.55 * Math.pow(Math.max(0, 1 - d), 1.4) + 0.45 * Math.pow(Math.max(0, 1 - d * d), 2);
      const bump = 1 + 0.22 * (lump(x * 1.7 + 11, seed) * lump(z * 1.9 + 5, seed + 3) - 0.25);
      const ripple = 0.055 * Math.sin(x * 7 + Math.sin(z * 2) * 2) * Math.min(1, base * 2);
      const y = Math.max(0, height * base * bump + ripple);
      pos.push(x, j === rings ? 0 : y, z);
      along.push(0);
      const k = Math.min(1, base * 1.8) * (ripple > 0 ? 1 : 0.55);
      const crest = Math.max(0, base - 0.6) * 2.5 * 0.45;
      rampColor(col, k, Math.min(1, crest));
    }
  }
  const stride = sides + 1;
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < sides; i++) {
      const a = j * stride + i;
      index.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(col, 3));
  geometry.setAttribute('aAlong', new Float32BufferAttribute(along, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.boundingSphere = new Sphere(new Vector3(), 1e4);
  return geometry;
}
