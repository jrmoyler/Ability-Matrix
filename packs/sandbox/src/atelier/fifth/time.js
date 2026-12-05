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
  orb,
  hoop,
  rod,
  plate,
  floorHoop,
  reveal
} from './form.js';

const brass = () => metal('#d5a352', '#51300c'),
  ink = () => metal('#272139', '#24132f');
const ivory = () => neon('#fff0ba'),
  lavender = () => neon('#c3adff');
export const time = [
  {
    id: 'almanac-fall',
    label: 'Almanac Fall',
    element: 'time',
    accent: '#ffdea2',
    cast: 'line',
    range: 21,
    radius: 1.75,
    duration: 2.35,
    hint: 'Aim down a lane. Four enamel calendar leaves tear free and stamp successive dates into the floor.',
    build(group) {
      const paper = metal('#f4dec1', '#76432c'),
        clip = brass(),
        type = ink(),
        red = neon('#ff776a');
      return many(4, (i) => {
        const root = node(group),
          leaf = node(root);
        box(leaf, paper, 0, 0, 0, 1.9, 2, 0.1);
        for (const side of [-1, 1]) {
          box(leaf, red, 0, 0.74, side * 0.07, 1.88, 0.43, 0.05);
          for (let k = 0; k <= i; k++)
            box(leaf, type, (k - i / 2) * 0.28, -0.01, side * 0.09, 0.16, 0.61, 0.07);
          for (let j = 0; j < 6; j++)
            box(leaf, clip, (j - 2.5) * 0.24, -0.66, side * 0.075, 0.12, 0.075, 0.045);
        }
        for (const x of [-0.65, 0.65]) hoop(leaf, clip, x, 0.94, 0.1, 0.19, 0.055).rotation.y = 0.4;
        const scraps = many(6, (k) =>
          plate(
            root,
            k % 3 === 0 ? red : paper,
            [
              [-0.09, -0.21],
              [0.13, -0.1],
              [0.08, 0.22],
              [-0.12, 0.14]
            ],
            0.018
          )
        );
        return { root, leaf, scraps };
      });
    },
    update(rows, t, reach, strike) {
      rows.forEach(({ root, leaf, scraps }, i) => {
        const z = (reach * (i + 1)) / 4,
          p = phase(t, 0.06 + i * 0.14, 0.33 + i * 0.14);
        root.position.z = z;
        root.visible = t > 0.02 + i * 0.14;
        reveal(root, t, 0.88);
        leaf.position.y = 0.16 + 2.08 * (1 - ease(p));
        leaf.rotation.set(
          -0.24 - 1.33 * p,
          0.22 * Math.sin(p * Math.PI),
          0.24 * (1 - p) * (i % 2 ? 1 : -1)
        );
        const shed = phase(t, 0.32 + i * 0.14, 0.54 + i * 0.14);
        scraps.forEach((chip, k) => {
          const a = (k * TAU) / 6 + 0.27 * i;
          chip.visible = shed > 0 && shed < 1;
          chip.position.set(
            Math.cos(a) * 1.72 * shed,
            0.21 + 1.3 * Math.sin(shed * Math.PI),
            Math.sin(a) * 1.23 * shed
          );
          chip.rotation.set(1.28 + shed * 4, a + 2.3 * shed, 0.55 * k);
          chip.scale.setScalar(1 - shed * 0.78);
        });
        if (p === 1 && t < 0.9) strike('date' + i, 0, z, 1.75);
      });
    }
  },
  {
    id: 'meridian-trial',
    label: 'Meridian Trial',
    element: 'time',
    accent: '#ffe294',
    cast: 'zone',
    range: 18,
    radius: 3.7,
    duration: 2.25,
    hint: 'Place a sundial. Its long violet shadow marks targets as it sweeps one clockwise revolution.',
    build(group) {
      const g = node(group),
        gold = brass(),
        light = ivory(),
        dark = ink(),
        shade = lavender();
      disc(g, dark, 0, 0.09, 0, 3.55, 3.68, 0.16, 48);
      floorHoop(g, gold, 3.4, 0.08);
      floorHoop(g, light, 2.91, 0.025);
      for (let i = 0; i < 24; i++) {
        const marker = node(g);
        marker.rotation.y = (i * TAU) / 24;
        box(marker, i % 3 ? gold : light, 0, 0.21, 3.15, i % 3 ? 0.06 : 0.16, 0.06, i % 3 ? 0.18 : 0.42);
      }
      const vane = plate(
        g,
        gold,
        [
          [0, 0],
          [0, 2.5],
          [0.19, 2.29],
          [0.36, 1.78],
          [0.91, 1.49],
          [1.12, 1.11],
          [1.57, 1.01],
          [1.84, 0.54],
          [2.3, 0.25],
          [2.3, 0]
        ],
        0.18
      );
      vane.position.y = 0.2;
      for (let i = 0; i < 3; i++)
        rod(g, light, [0.19, 0.39 + i * 0.22, -0.03], [1.86 - i * 0.4, 0.39, -0.03], 0.043);
      const shadow = node(g, 0, 0.22, 0);
      const wedge = plate(
        shadow,
        shade,
        [
          [-0.19, 0],
          [0.19, 0],
          [0.15, 2.58],
          [0.34, 2.46],
          [0, 3.42],
          [-0.34, 2.46],
          [-0.15, 2.58]
        ],
        0.025
      );
      wedge.rotation.x = Math.PI / 2;
      const sun = orb(shadow, light, 0, 0.27, 3.12, 0.23);
      hoop(sun, gold, 0, 0, 0, 0.32, 0.05);
      return { g, shadow };
    },
    update({ g, shadow }, t, reach, strike) {
      reveal(g, t, 0.86);
      const p = phase(t, 0.14, 0.83),
        angle = TAU * ease(p);
      shadow.rotation.y = angle;
      if (p > 0 && p < 1)
        for (let j = 0; j <= 4; j++) {
          const r = 0.8 * j;
          strike('shadow', Math.sin(angle) * r, Math.cos(angle) * r, 0.57);
        }
    }
  },
  {
    id: 'exposure-strip',
    label: 'Long Exposure',
    element: 'time',
    accent: '#bdb8ff',
    cast: 'line',
    range: 20,
    radius: 1.45,
    duration: 1.85,
    hint: 'Five open photographic frames develop downrange. Their apertures snap shut in reverse order.',
    build(group) {
      const frame = ink(),
        perfs = ivory(),
        shutter = metal('#8377b8', '#412673');
      return many(5, () => {
        const g = node(group);
        for (const x of [-1.32, 1.32]) {
          box(g, frame, x, 1.55, 0, 0.32, 2.7, 0.28);
          for (let k = 0; k < 4; k++) box(g, perfs, x, 0.53 + 0.64 * k, -0.16, 0.15, 0.18, 0.04);
        }
        for (const y of [0.25, 2.85]) box(g, frame, 0, y, 0, 2.65, 0.24, 0.28);
        const blades = many(2, (k) => {
          const p = node(g, 0, 1.55, k * 0.04);
          plate(
            p,
            shutter,
            [
              [-0.54, -1.14],
              [0.5, -1.14],
              [0.54, 0.65],
              [0.12, 1.14],
              [-0.54, 1.14]
            ],
            0.12
          );
          for (let j = 0; j < 3; j++)
            rod(p, perfs, [-0.41, -0.8 + j * 0.4, -0.04], [-0.03, -0.58 + j * 0.4, -0.04], 0.045);
          return p;
        });
        return { g, blades };
      });
    },
    update(rows, t, reach, strike) {
      rows.forEach(({ g, blades }, i) => {
        const z = (reach * (i + 1)) / 5,
          p = phase(t, 0.4 + (4 - i) * 0.085, 0.47 + (4 - i) * 0.085);
        g.position.z = z;
        g.scale.setScalar(
          Math.max(0.001, ease(phase(t, i * 0.055, i * 0.055 + 0.11)) * (1 - ease(phase(t, 0.86, 1))))
        );
        blades.forEach((b, j) => {
          b.position.x = (j ? 1 : -1) * (1.25 - 0.76 * p);
          b.rotation.z = (j ? 1 : -1) * 0.15 * (1 - p);
        });
        if (p === 1 && t < 0.88) strike('expose' + i, 0, z, 1.45);
      });
    }
  },
  {
    id: 'escapement-bite',
    label: 'Escapement Bite',
    element: 'time',
    accent: '#ffd38a',
    cast: 'zone',
    range: 19,
    radius: 3.1,
    duration: 2,
    hint: 'Set a watch escapement at the aim point. The brass anchor alternates bites on opposite sides of the wheel.',
    build(group) {
      const g = node(group),
        br = brass(),
        a = ink(),
        b = ivory(),
        wheel = node(g, 0, 0.45, 0),
        anchor = node(g, 0, 0.72, -1.9);
      floorHoop(wheel, br, 1.55, 0.16);
      disc(wheel, br, 0, 0, 0, 0.32, 0.35, 0.4);
      for (let i = 0; i < 12; i++) {
        const tooth = node(wheel);
        tooth.rotation.y = (i * TAU) / 12;
        box(tooth, br, 0.08, 0, 1.66, 0.33, 0.26, 0.47).rotation.y = 0.36;
        if (i % 2 === 0) box(tooth, a, 0, 0, 0.84, 0.18, 0.21, 1.5);
      }
      for (const s of [-1, 1]) {
        rod(anchor, br, [0, 0, 0], [s * 1.94, 0, 1.23], 0.15);
        box(anchor, b, s * 1.94, 0, 1.44, 0.43, 0.34, 0.66).rotation.y = s * 0.36;
      }
      disc(anchor, a, 0, 0.1, 0, 0.34, 0.34, 0.4);
      return { g, wheel, anchor };
    },
    update({ g, wheel, anchor }, t, reach, strike) {
      reveal(g, t, 0.88);
      const ticks = phase(t, 0.13, 0.86) * 4,
        index = Math.floor(ticks),
        s = index % 2 ? -1 : 1;
      wheel.rotation.y = ((index + ease(phase(ticks - index, 0.05, 0.32))) * TAU) / 12;
      anchor.rotation.y = s * 0.32 * (2 * ease(phase(ticks - index, 0, 0.28)) - 1);
      if (ticks > 0 && index < 4 && ticks - index > 0.28) strike('bite' + index, s * 1.84, -0.65, 1.27);
    }
  },
  {
    id: 'leap-second',
    label: 'Leap Second',
    element: 'time',
    accent: '#ffbb75',
    cast: 'line',
    range: 22,
    radius: 1.65,
    duration: 1.95,
    hint: 'A balance spring skips the middle of the lane and snaps shut on landing. Aim its leap past the front rank.',
    build(group) {
      const g = node(group),
        gold = brass(),
        light = ivory(),
        coil = node(g),
        tail = node(g),
        gunmetal = ink();
      hoop(coil, gunmetal, 0, 0, 0.24, 1.28, 0.13, TAU * 0.77).rotation.z = -0.35;
      hoop(coil, gold, 0, 0, 0.12, 1.39, 0.044, TAU * 0.64).rotation.z = 0.17;
      for (let i = 0; i < 7; i++) {
        const tooth = node(coil);
        tooth.rotation.z = i * 0.62 - 0.32;
        box(tooth, light, 1.3, 0, 0.12, 0.14, 0.1, 0.24);
      }
      for (const side of [-1, 1]) rod(coil, gunmetal, [0, 0, 0.09], [side * 1.17, 0.51, 0.09], 0.13);
      let previous = [0, 0, 0];
      for (let i = 1; i <= 56; i++) {
        const a = (i * TAU) / 24,
          r = i / 46,
          next = [Math.cos(a) * r, Math.sin(a) * r, 0.01 * i];
        rod(coil, gold, previous, next, 0.07);
        previous = next;
      }
      orb(coil, lavender(), 0, 0, 0.28, 0.29);
      orb(coil, light, ...previous, 0.14);
      const footprints = many(5, (k) => {
        const h = floorHoop(tail, k % 2 ? gold : light, 0.32 + k * 0.1);
        return h;
      });
      return { g, coil, footprints };
    },
    update({ g, coil, footprints }, t, reach, strike) {
      const p = phase(t, 0.07, 0.83),
        air = phase(p, 0.29, 0.79),
        z = p * reach;
      reveal(g, t, 0.84);
      coil.position.set(0, 1.17 + 1.72 * Math.sin(Math.PI * air), z);
      coil.rotation.set(0, p * 3.1, p * 13);
      coil.scale.setScalar(0.78 + 0.32 * Math.sin(Math.PI * air));
      footprints.forEach((h, i) => {
        const q = i < 2 ? i * 0.14 : 0.8 + (i - 2) * 0.1;
        h.position.z = reach * q;
        h.visible = p >= q;
      });
      if (p > 0 && (p < 0.29 || p >= 0.79)) strike(p < 0.29 ? 'wind' : 'snap', 0, z, 1.65);
    }
  }
];
