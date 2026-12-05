import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh } from 'three';
import {
  TAU,
  phase,
  ease,
  many,
  metal,
  neon,
  node,
  box,
  disc,
  hoop,
  rod,
  plate,
  floorHoop,
  reveal
} from './form.js';

const ember = () => neon('#ff8558'),
  chalk = () => neon('#fff0cf'),
  enamel = () => metal('#285969', '#123a40');
export const motion = [
  {
    id: 'vaulting-spar',
    label: 'Vaulting Spar',
    element: 'motion',
    accent: '#ffaa73',
    cast: 'line',
    range: 17,
    radius: 2.45,
    duration: 1.7,
    hint: 'Plant a fiberglass spar short of the aim point. Its weighted shoe vaults overhead and lands in a broad heel strike.',
    build(group) {
      const g = node(group),
        mast = node(g),
        shell = enamel(),
        tip = ember(),
        tape = chalk();
      box(mast, shell, 0, 2.5, 0, 0.17, 5, 0.17);
      for (let i = 0; i < 7; i++) box(mast, i % 2 ? tip : tape, 0, 0.52 + i * 0.62, 0, 0.2, 0.27, 0.2);
      const shoe = node(mast, 0, 5, 0);
      box(shoe, shell, 0, 0, 0.22, 0.85, 0.49, 1.4);
      box(shoe, tip, 0, -0.28, 0.25, 0.91, 0.13, 1.55);
      for (const x of [-0.29, 0.29])
        for (const z of [-0.18, 0.71]) disc(shoe, tape, x, -0.4, z, 0.09, 0.035, 0.14, 7);
      const socket = disc(g, shell, 0, 0.12, 0, 0.44, 0.59, 0.25, 8),
        target = floorHoop(g, tip, 2.4);
      return { g, mast, socket, target };
    },
    update({ g, mast, socket, target }, t, reach, strike) {
      const span = Math.min(reach * 0.58, 5),
        pivot = reach - span,
        p = phase(t, 0.16, 0.73);
      reveal(g, t, 0.86);
      mast.position.set(0, 0.42, pivot);
      socket.position.z = pivot;
      target.position.z = reach;
      mast.scale.y = span / 5;
      mast.rotation.x = -1.48 + 3.05 * ease(p);
      target.scale.setScalar(0.77 + 0.23 * p);
      if (p === 1 && t < 0.85) strike('heel', 0, reach, 2.45);
    }
  },
  {
    id: 'banked-slalom',
    label: 'Banked Slalom',
    element: 'motion',
    accent: '#ff9674',
    cast: 'line',
    range: 22,
    radius: 1.25,
    duration: 1.95,
    hint: 'A downhill ski carves a visible S-track. Bodies on its alternating banks take the hit.',
    build(group) {
      const g = node(group),
        ski = node(g),
        blue = enamel(),
        white = chalk(),
        edge = ember();
      for (const side of [-1, 1]) {
        const blade = node(ski, side * 0.34, 0.22, 0);
        plate(
          blade,
          blue,
          [
            [-0.18, -1.45],
            [0.18, -1.45],
            [0.27, 0.8],
            [0.18, 1.4],
            [0, 1.62],
            [-0.2, 1.35],
            [-0.26, 0.8]
          ],
          0.12
        ).rotation.x = Math.PI / 2;
        box(blade, edge, 0, 0.13, 0, 0.085, 0.085, 2.5);
        box(blade, white, 0, 0.29, -0.06, 0.27, 0.24, 0.58);
      }
      const ribbons = many(34, () => box(g, edge, 0, 0.06, 0, 0.11, 0.07, 1));
      const poles = many(3, (i) => {
        const n = node(g),
          side = i % 2 ? -1 : 1;
        rod(n, white, [0, 0.04, 0], [side * 0.13, 1.64, 0], 0.055);
        const flag = plate(
          n,
          i % 2 ? blue : edge,
          [
            [0, 0],
            [side * 0.69, -0.14],
            [0, -0.46]
          ],
          0.035
        );
        flag.position.set(side * 0.13, 1.62, 0);
        return n;
      });
      return { g, ski, ribbons, poles };
    },
    update({ g, ski, ribbons, poles }, t, reach, strike) {
      reveal(g, t, 0.86);
      const p = ease(phase(t, 0.07, 0.85)),
        amp = Math.min(2.1, reach * 0.14);
      const x = (s) => amp * Math.sin(s * TAU * 1.5) * Math.sin(s * Math.PI);
      poles.forEach((pole, i) => {
        const at = (i + 0.5) / 3,
          side = i % 2 ? -1 : 1;
        pole.position.set(x(at) + side * 0.64, 0, at * reach);
        pole.rotation.z = side * 0.32 * Math.exp(-60 * (p - at) ** 2);
      });
      ribbons.forEach((r, i) => {
        const a = i / 34,
          b = (i + 1) / 34,
          dx = x(b) - x(a),
          dz = reach / 34;
        r.visible = b <= p;
        r.position.set((x(a) + x(b)) / 2, 0.06, ((a + b) * reach) / 2);
        r.rotation.y = Math.atan2(dx, dz);
        r.scale.z = Math.hypot(dx, dz);
      });
      ski.position.set(x(p), 0.24, reach * p);
      ski.rotation.y = Math.atan2(x(p + 0.001) - x(p), 0.001 * reach);
      ski.rotation.z = 0.46 * Math.sin(TAU * 1.5 * p);
      if (p > 0 && p < 1) strike('edge', x(p), p * reach, 1.25);
    }
  },
  {
    id: 'lemniscate-silk',
    label: 'Figure Eight Silk',
    element: 'motion',
    accent: '#ffc6a2',
    cast: 'zone',
    range: 16,
    radius: 3.6,
    duration: 2.2,
    hint: 'Lay a figure eight on the ground. A silk streamer whips along both lobes and crosses the center twice.',
    build(group) {
      const g = node(group),
        silk = new BufferGeometry(),
        strips = 36;
      const pos = new BufferAttribute(new Float32Array((strips + 1) * 4 * 3), 3).setUsage(
        DynamicDrawUsage
      );
      const indices = [[], [], []];
      for (let i = 0; i < strips; i++)
        for (let j = 0; j < 3; j++) {
          const a = i * 4 + j;
          indices[j].push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
        }
      silk.setAttribute('position', pos);
      silk.setIndex(indices.flat());
      indices.forEach((ix, j) => silk.addGroup(j * ix.length, ix.length, j));
      const cloth = new Mesh(silk, [chalk(), metal('#f78764', '#822a2c'), ember()]);
      cloth.frustumCulled = false;
      g.add(cloth);
      const baton = node(g);
      disc(baton, enamel(), 0, 0, 0, 0.12, 0.18, 1.16, 12);
      for (const y of [-0.57, 0.57]) disc(baton, chalk(), 0, y, 0, 0.19, 0.19, 0.12);
      return { g, silk, pos, baton, strips };
    },
    update({ g, silk, pos, baton, strips }, t, reach, strike) {
      reveal(g, t, 0.89);
      const p = phase(t, 0.08, 0.86);
      for (let i = 0; i <= strips; i++) {
        const trail = i / strips,
          q = Math.max(0, p - trail * 0.28),
          a = q * TAU;
        const x = 3.14 * Math.sin(a),
          y = 1.22 + 0.75 * Math.cos(2 * a),
          z = 1.8 * Math.sin(2 * a);
        const dx = 3.14 * Math.cos(a),
          dz = 3.6 * Math.cos(2 * a),
          len = Math.hypot(dx, dz);
        const roll = 0.52 + 1.05 * Math.sin(a * 2.1 - trail * 2),
          width = (0.49 + 0.23 * Math.sin(Math.PI * trail)) * (1 - trail * 0.86);
        const wx = (-dz / len) * width * Math.cos(roll),
          wy = width * Math.sin(roll),
          wz = (dx / len) * width * Math.cos(roll);
        for (let j = 0; j < 4; j++) {
          const offset = silkEdges[j];
          pos.setXYZ(i * 4 + j, x + wx * offset, y + wy * offset, z + wz * offset);
        }
        if (i === 0) {
          baton.position.set(x, y, z);
          baton.rotation.z = p * TAU * 2;
          if (p > 0 && p < 1) strike(p < 0.5 ? 'near-lobe' : 'far-lobe', x, z, 0.88);
        }
      }
      pos.needsUpdate = true;
      silk.computeVertexNormals();
    }
  },
  {
    id: 'relay-handoff',
    label: 'Relay Handoff',
    element: 'motion',
    accent: '#ffc08d',
    cast: 'line',
    range: 21,
    radius: 1.4,
    duration: 1.85,
    hint: 'A luminous baton changes runners twice. Each exchange sends it diagonally into the next lane.',
    build(group) {
      const g = node(group),
        black = enamel(),
        amber = ember(),
        ivory = chalk(),
        baton = node(g);
      disc(baton, black, 0, 0, 0, 0.19, 0.19, 1.42, 16);
      for (const s of [-1, 1]) disc(baton, amber, 0, s * 0.69, 0, 0.2, 0.2, 0.24, 16);
      const gates = many(2, () => {
        const n = node(g);
        for (const x of [-2.7, 2.7]) {
          box(n, black, x, 0.7, 0, 0.18, 1.4, 0.3);
          box(n, ivory, x, 1.37, 0, 0.33, 0.17, 0.4);
        }
        for (let j = 0; j < 6; j++) box(n, ivory, j - 0.5 * 5, 0.06, 0, 0.65, 0.06, 0.28);
        return n;
      });
      const grips = many(2, (i) => {
        const arm = node(g),
          hand = node(arm);
        const sign = i ? 1 : -1;
        const palm = plate(
          hand,
          black,
          [
            [-0.45, -0.18],
            [-0.22, -0.62],
            [0.18, -0.57],
            [0.51, -0.03],
            [0.34, 0.19],
            [-0.18, 0.25]
          ],
          0.2
        );
        palm.rotation.x = 0.16;
        const fingers = many(4, (j) => {
          const finger = node(hand, (j - 1.5) * 0.2, 0.12, 0),
            len = 0.41 + 0.14 * Math.sin(((j + 0.5) * Math.PI) / 4);
          rod(finger, ivory, [0, 0, 0], [0, len, 0.09], 0.065);
          rod(finger, amber, [0, len, 0.09], [sign * 0.045, len + 0.13, 0.21], 0.067);
          return finger;
        });
        rod(hand, ivory, [sign * 0.38, -0.1, 0], [sign * 0.61, 0.18, 0.2], 0.105);
        return { arm, hand, fingers };
      });
      return { g, baton, gates, grips };
    },
    update({ g, baton, gates, grips }, t, reach, strike) {
      reveal(g, t, 0.87);
      const p = phase(t, 0.09, 0.82),
        step = Math.min(2, Math.floor(p * 3)),
        u = p * 3 - step;
      const stations = [0, 2.1, -2.1, 0],
        x = stations[step] + (stations[step + 1] - stations[step]) * ease(u),
        z = p * reach;
      gates.forEach((gate, i) => {
        gate.position.z = (reach * (i + 1)) / 3;
      });
      grips.forEach(({ arm, hand, fingers }, i) => {
        const side = i ? -1 : 1,
          at = (i + 1) / 3,
          clutch = Math.exp(-((p - at) ** 2) / 0.004);
        arm.position.set(side * (2.12 + 0.6 * (1 - clutch)), 0.66, at * reach);
        hand.rotation.set(0.18, -side * 0.22, -side * (0.48 + 0.58 * (1 - clutch)));
        fingers.forEach((f, j) => {
          f.rotation.x = clutch * (1.02 - j * 0.09);
        });
      });
      baton.position.set(x, 0.84 + 1.45 * Math.sin(Math.PI * u), z);
      baton.rotation.set(Math.PI * 0.36, u * TAU, step * 0.8);
      if (p > 0 && p < 1) strike('leg' + step, x, z, 1.4);
    }
  },
  {
    id: 'skipjack-trio',
    label: 'Skipjack Trio',
    element: 'motion',
    accent: '#ffb079',
    cast: 'line',
    range: 19,
    radius: 1.55,
    duration: 2,
    hint: 'Three skipping discs fan out. Only their staggered touchdowns strike, leaving gaps between the skips.',
    build(group) {
      const g = node(group),
        light = chalk(),
        hot = ember(),
        hull = enamel();
      const discs = many(3, () => {
        const n = node(g);
        disc(n, hull, 0, 0, 0, 0.69, 0.46, 0.27, 24);
        for (let i = 0; i < 3; i++) {
          const v = node(n);
          v.rotation.y = (i * TAU) / 3;
          const wing = plate(
            v,
            hull,
            [
              [-0.19, 0.18],
              [0.13, 0.1],
              [0.53, 0.53],
              [0.38, 0.83],
              [0.07, 0.81],
              [-0.22, 0.53]
            ],
            0.11
          );
          wing.position.y = 0.2;
          wing.rotation.x = Math.PI / 2;
          rod(v, light, [-0.06, 0.22, 0.23], [0.2, 0.22, 0.71], 0.07);
        }
        const h = hoop(n, hot, 0, 0, 0, 0.66, 0.075);
        h.rotation.x = Math.PI / 2;
        disc(n, hot, 0, 0.24, 0, 0.19, 0.28, 0.17, 8);
        return n;
      });
      const wakes = many(3, () => many(6, () => box(g, light, 0, 0, 0, 0.095, 0.052, 1)));
      return { g, discs, wakes };
    },
    update({ g, discs, wakes }, t, reach, strike) {
      reveal(g, t, 0.9);
      discs.forEach((d, i) => {
        const p = phase(t, 0.03 + 0.055 * i, 0.77 + 0.055 * i),
          bounce = p * 3,
          index = Math.min(2, Math.floor(bounce)),
          u = bounce - index,
          x = (i - 1) * 2.45 * p,
          z = reach * p;
        d.position.set(x, 0.18 + (1.7 - index * 0.38) * Math.sin(Math.PI * u), z);
        d.rotation.set(0.18 * Math.sin(u * Math.PI), bounce * 4, 0.22 * (i - 1));
        wakes[i].forEach((trail, j) => {
          const q = Math.max(0, p - j * 0.014),
            r = Math.max(0, p - (j + 1) * 0.014);
          const yi = skipHeight(q),
            yj = skipHeight(r),
            dz = (q - r) * reach,
            dx = (i - 1) * 2.45 * (q - r),
            dy = yi - yj;
          trail.visible = p > j * 0.014 && p < 1;
          trail.position.set(((i - 1) * 2.45 * (q + r)) / 2, (yi + yj) / 2, (reach * (q + r)) / 2);
          trail.rotation.order = 'YXZ';
          trail.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0);
          trail.scale.set(1 - j * 0.12, 1, Math.hypot(dx, dy, dz));
        });
        if (p > 0 && u > 0.89) strike('skip' + i + '-' + index, x, z, 1.55);
      });
    }
  }
];
function skipHeight(p) {
  const hops = p * 3,
    leg = Math.min(2, Math.floor(hops));
  return 0.18 + (1.7 - leg * 0.38) * Math.sin(Math.PI * (hops - leg));
}
const silkEdges = [-1, -0.83, 0.79, 1];
