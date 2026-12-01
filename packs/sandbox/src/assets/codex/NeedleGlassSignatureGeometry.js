import { BufferGeometry, Float32BufferAttribute, PlaneGeometry } from 'three';

/**
 * Needle Glass — the cast's own glass (upgrade pass).
 *
 * Kept apart from the generated `NeedleGlassGeometry.js` (pinned byte for
 * byte by tests/pure-rigs.test.mjs). Two shapes:
 *
 *  - **prism** — a six-sided glass prism one unit tall along +Y (root at 0,
 *    top at 1) and radius 1. The material narrows its top by a per-instance
 *    `aTaper` in the vertex stage, so the same prism is a section of the long
 *    needle (tapering on into the next), the needle's point (taper 0), or a
 *    standing shard. Flat-shaded. Every vertex carries `aBary`: barycentric
 *    distances to the real facet edges (the quad diagonals and the cap spokes
 *    are masked out), so the shader can light the arrises like cut glass.
 *  - **sheet** — a unit quad in the XZ plane, the carrier for the glass sheet
 *    the needle sweeps across the floor (the shader cuts the swept sector).
 */

const SIDES = 6;

/** The unit glass prism. */
export function createNeedleGlassPrismGeometry() {
  const pos = [];
  const bary = [];
  const ring = (y) => {
    const out = [];
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * Math.PI * 2 + Math.PI / SIDES;
      out.push([Math.cos(a), y, Math.sin(a)]);
    }
    return out;
  };
  const lo = ring(0);
  const hi = ring(1);
  const tri = (a, b, c, ba, bb, bc) => {
    pos.push(...a, ...b, ...c);
    bary.push(...ba, ...bb, ...bc);
  };
  for (let i = 0; i < SIDES; i++) {
    const j = (i + 1) % SIDES;
    // Quad lo[i] lo[j] hi[j] hi[i], split on the lo[i]–hi[j] diagonal; the
    // diagonal is opposite the middle vertex of each triangle, so that
    // component is held at 1 and never reads as an edge.
    tri(lo[i], hi[j], lo[j], [1, 1, 0], [0, 1, 0], [0, 1, 1]);
    tri(lo[i], hi[i], hi[j], [1, 1, 0], [0, 1, 0], [0, 1, 1]);
    // Caps: fans from the centre, only the rim edge is real.
    tri([0, 1, 0], hi[i], hi[j], [1, 1, 1], [0, 1, 1], [0, 1, 1]);
    tri([0, 0, 0], lo[j], lo[i], [1, 1, 1], [0, 1, 1], [0, 1, 1]);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aBary', new Float32BufferAttribute(bary, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** A unit quad in the XZ plane (−0.5..0.5) for the swept glass sheet. */
export function createNeedleGlassSheetGeometry() {
  const g = new PlaneGeometry(1, 1, 1, 1);
  g.rotateX(-Math.PI / 2);
  return g;
}
