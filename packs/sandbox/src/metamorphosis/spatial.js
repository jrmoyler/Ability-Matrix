/**
 * Uniform spatial hash for broad-phase filtering. Rebuilt per tick from
 * footprint AABBs; pairs come out in stable (idA < idB) order so contact
 * processing is deterministic and never all-against-all.
 */
export class SpatialHash {
  constructor(cellSize = 2) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this.boxes = new Map();
    this.index = new Map();
    this.ranges = new Map();
    this.candidateChecks = 0;
  }

  clear() {
    this.cells.clear();
    this.boxes.clear();
    this.index.clear();
    this.ranges.clear();
  }

  static aabb(shape) {
    if (shape.kind === 'capsule') {
      return [Math.min(shape.ax, shape.bx) - shape.r, Math.min(shape.az, shape.bz) - shape.r, Math.max(shape.ax, shape.bx) + shape.r, Math.max(shape.az, shape.bz) + shape.r];
    }
    return [shape.x - shape.r, shape.z - shape.r, shape.x + shape.r, shape.z + shape.r];
  }

  insert(id, shape) {
    const box = SpatialHash.aabb(shape);
    const cs = this.cellSize;
    const x0 = Math.floor(box[0] / cs), z0 = Math.floor(box[1] / cs);
    // Huge shapes are clamped to 12×12 cells; they still overlap-test exactly in the narrow phase.
    const xe = Math.min(Math.floor(box[2] / cs), x0 + 11), ze = Math.min(Math.floor(box[3] / cs), z0 + 11);
    this.boxes.set(id, box);
    this.ranges.set(id, [x0, z0, xe, ze]);
    if (!this.index.has(id)) this.index.set(id, this.index.size);
    for (let x = x0; x <= xe; x++) for (let z = z0; z <= ze; z++) {
      const key = x * 73856093 ^ z * 19349663;
      let cell = this.cells.get(key);
      if (!cell) this.cells.set(key, (cell = { x, z, ids: [] }));
      cell.ids.push(id);
    }
  }

  /** Candidate ids near a point. */
  near(x, z, r) {
    const cs = this.cellSize;
    const out = new Set();
    for (let gx = Math.floor((x - r) / cs); gx <= Math.floor((x + r) / cs); gx++) {
      for (let gz = Math.floor((z - r) / cs); gz <= Math.floor((z + r) / cs); gz++) {
        for (const id of this.cells.get(gx * 73856093 ^ gz * 19349663)?.ids ?? []) out.add(id);
      }
    }
    return [...out].sort();
  }

  /**
   * Unique candidate pairs whose boxes overlap. A pair is reported from one
   * canonical cell (the first cell both occupy), so no de-duplication set is
   * needed except for clamped giant shapes.
   */
  pairs() {
    const seen = new Set();
    const out = [];
    for (const cell of this.cells.values()) {
      const list = cell.ids;
      for (let i = 0; i < list.length; i++) {
        const a = list[i], A = this.boxes.get(a), ra = this.ranges.get(a);
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          if (a === b) continue;
          const B = this.boxes.get(b);
          if (!(A[0] <= B[2] && B[0] <= A[2] && A[1] <= B[3] && B[1] <= A[3])) continue;
          const rb = this.ranges.get(b);
          const cx = Math.max(ra[0], rb[0]), cz = Math.max(ra[1], rb[1]);
          if (cx <= Math.min(ra[2], rb[2]) && cz <= Math.min(ra[3], rb[3])) {
            if (cell.x !== cx || cell.z !== cz) continue;
          } else {
            const ia = this.index.get(a), ib = this.index.get(b);
            const key = ia < ib ? ia * 1048576 + ib : ib * 1048576 + ia;
            if (seen.has(key)) continue;
            seen.add(key);
          }
          this.candidateChecks++;
          out.push(a < b ? [a, b] : [b, a]);
        }
      }
    }
    return out.sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] < q[1] ? -1 : p[1] > q[1] ? 1 : 0));
  }
}
