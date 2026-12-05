import {
  AdditiveBlending,
  DoubleSide,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  LatheGeometry,
  Vector2
} from 'three';
import { frame as frameUniforms } from '../../core/FrameUniforms.js';
import { LAYER } from '../../core/Layers.js';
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
  reveal
} from './form.js';

const iron = () => metal('#485066', '#24203a'),
  bronze = () => metal('#d48257', '#683724'),
  pearl = () => neon('#fff1cc'),
  stress = () => neon('#ff9f73');
export const force = [
  {
    id: 'recoil-brake',
    contactScale: 0.66,
    label: 'Recoil Brake',
    element: 'force',
    accent: '#ffb18a',
    cast: 'line',
    range: 17,
    radius: 3.3,
    duration: 1.9,
    hint: 'Two flywheels drive a floating carriage down its rails. It kicks back at discharge, throwing a widening pressure front.',
    build(group) {
      const g = node(group),
        carriage = node(g, 0, 0.82, 0),
        copper = bronze(),
        steel = iron(),
        hot = pearl();
      const wheels = [];
      for (const side of [-1, 1]) {
        box(g, steel, side * 0.71, 0.19, 0.52, 0.27, 0.34, 2.68);
        box(g, copper, side * 0.71, 0.4, 0.52, 0.115, 0.08, 2.64);
        const wheel = node(carriage, side * 1.08, 0.61, 0.35);
        wheel.rotation.order = 'YXZ';
        wheel.rotation.y = side * 0.8;
        wheel.scale.setScalar(1.18);
        rod(carriage, copper, [side * 0.4, 0.18, 0.35], [side * 1.03, 0.6, 0.35], 0.12);
        hoop(wheel, steel, 0, 0, 0, 0.49, 0.18);
        hoop(wheel, copper, 0, 0, 0, 0.53, 0.06);
        for (let k = 0; k < 3; k++) {
          const spoke = node(wheel);
          spoke.rotation.z = (k * TAU) / 3;
          box(spoke, hot, 0, 0.23, 0, 0.092, 0.51, 0.11);
        }
        wheels.push(wheel);
      }
      const yoke = plate(
        carriage,
        steel,
        [
          [-0.64, -0.3],
          [-0.79, 0.15],
          [-0.51, 0.58],
          [0.51, 0.58],
          [0.79, 0.15],
          [0.64, -0.3]
        ],
        1.83
      );
      yoke.position.z = -0.52;
      yoke.scale.set(0.64, 0.74, 1);
      for (let n = 0; n < 3; n++)
        box(carriage, n === 1 ? hot : copper, 0, -0.12 + n * 0.15, -0.55, 0.53 - n * 0.095, 0.065, 0.06);
      for (let i = 0; i < 4; i++) {
        for (const side of [-1, 1]) {
          const vent = box(carriage, copper, side * 0.57, 0.48, -0.36 + i * 0.43, 0.42, 0.17, 0.17);
          vent.rotation.z = side * 0.65;
        }
      }
      const throat = hoop(carriage, hot, 0, 0.12, 1.34, 0.41, 0.09);
      throat.scale.x = 1.42;
      const membrane = new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: { clock: frameUniforms.uTime },
        vertexShader:
          'varying vec2 filmUv; void main(){filmUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader: `varying vec2 filmUv;uniform float clock;
          void main(){
            float band=pow(0.5+0.5*cos(40.0*filmUv.y-8.0*clock),4.0);
            float rim=pow(1.0-filmUv.y,2.0), seam=pow(abs(cos(filmUv.x*37.699)),9.0);
            vec3 tint=mix(vec3(0.34,0.10,0.055),vec3(1.0,0.71,0.37),band);
            gl_FragColor=vec4(tint,0.13+0.3*rim+0.15*band*seam);
          }`
      });
      const breaths = many(3, () => hoop(g, hot, 0, 1.15, 0, 1, 0.048));
      const shell = new Mesh(new SphereGeometry(1, 36, 16, 0, TAU, 0, Math.PI / 2), membrane);
      shell.rotation.x = Math.PI / 2;
      shell.scale.y = 0.54;
      shell.layers.set(LAYER.VFX);
      breaths[0].add(shell);
      return { g, carriage, wheels, breaths };
    },
    update({ g, carriage, wheels, breaths }, t, reach, strike) {
      reveal(g, t, 0.89);
      const charge = ease(phase(t, 0.06, 0.41)),
        kick = ease(phase(t, 0.41, 0.49)),
        settle = ease(phase(t, 0.49, 0.84));
      carriage.position.z = -0.52 + 0.87 * charge - 1.18 * kick + 0.68 * settle;
      wheels.forEach((wheel, i) => {
        wheel.rotation.z = (i ? 1 : -1) * (charge * 2.9 - kick * 4.6 + settle);
      });
      breaths.forEach((h, i) => {
        const p = phase(t, 0.42 + i * 0.05, 0.76 + i * 0.05),
          w = 0.52 + 2.73 * p,
          z = Math.min(1.7, reach) + p * Math.max(0, reach - 1.7);
        h.visible = p > 0 && p < 1;
        h.position.set(0, 0.65 + p * 0.7, z);
        h.scale.set(w, 0.54 + w * 0.23, 1);
        if (i === 0 && h.visible)
          for (let k = -2; k <= 2; k++) strike('compression', k * w * 0.45, z, 0.6 + 0.18 * w);
      });
    }
  },
  {
    id: 'caustic-hammer',
    contactScale: 0.6,
    label: 'Caustic Hammer',
    element: 'force',
    accent: '#ffbda1',
    cast: 'line',
    range: 19,
    radius: 1.45,
    duration: 2.2,
    hint: 'Three parabolic reflectors focus thin pressure fronts into isolated blows. The focal points step left, right, then back to center.',
    build(group) {
      const copper = bronze(),
        steel = iron(),
        light = pearl(),
        coral = stress();
      const profile = [];
      for (let i = 0; i <= 16; i++) {
        const r = 0.19 + (1.2 * i) / 16;
        profile.push(new Vector2(r, (r * r) / 5));
      }
      for (let i = 16; i >= 0; i--) {
        const r = 0.19 + (1.2 * i) / 16;
        profile.push(new Vector2(r, (r * r) / 5 - 0.14));
      }
      return many(3, (i) => {
        const root = node(group),
          dish = node(root),
          rim = hoop(dish, steel, 0, 0.39, 0, 1.39, 0.11);
        rim.rotation.x = Math.PI / 2;
        const mirror = new Mesh(new LatheGeometry(profile, 32), copper);
        mirror.castShadow = mirror.receiveShadow = true;
        dish.add(mirror);
        for (let k = 0; k < 8; k++) {
          const a = (k * TAU) / 8,
            u = Math.cos(a),
            v = Math.sin(a);
          rod(dish, light, [u * 0.32, 0.031, v * 0.32], [u * 0.87, 0.165, v * 0.87], 0.032);
          rod(dish, light, [u * 0.87, 0.165, v * 0.87], [u * 1.37, 0.395, v * 1.37], 0.032);
        }
        const wave = hoop(dish, coral, 0, 0.37, 0, 1.31, 0.092);
        wave.rotation.x = Math.PI / 2;
        const focus = node(dish, 0, 1.25, 0);
        for (let k = 0; k < 3; k++) {
          const spike = disc(focus, k === 1 ? light : coral, 0, 0, 0, 0, 0.15, 1.56, 4);
          spike.rotation.z = (k * TAU) / 3;
        }
        orb(focus, light, 0, 0, 0, 0.25);
        const side = i === 1 ? -1 : 1;
        dish.rotation.z = -side * 1.57;
        dish.position.set(-side * 1.25, 1.52, 0);
        const rays = many(6, (k) => {
          const angle = (k * TAU) / 6;
          return rod(
            dish,
            coral,
            [1.3 * Math.cos(angle), 0.4, 1.3 * Math.sin(angle)],
            [0, 1.25, 0],
            0.033
          );
        });
        return { root, dish, wave, focus, rays };
      });
    },
    update(dishes, t, reach, strike) {
      dishes.forEach(({ root, wave, focus, rays }, i) => {
        const start = 0.03 + i * 0.205,
          local = phase(t, start, start + 0.46),
          pulse = ease(phase(local, 0.17, 0.58));
        const x = i === 0 ? -1.05 : i === 1 ? 1.05 : 0,
          z = reach * (0.33 + 0.335 * i);
        root.position.set(x, 0, z);
        root.visible = local > 0 && local < 1;
        root.scale.setScalar(
          Math.max(0.001, ease(phase(local, 0, 0.16)) * (1 - ease(phase(local, 0.77, 1))))
        );
        wave.position.y = 0.39 + 0.86 * pulse;
        wave.scale.setScalar(1 - 0.94 * pulse);
        focus.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * phase(local, 0.51, 0.9))));
        focus.rotation.y = local * 2.6;
        rays.forEach((ray, k) => {
          ray.visible = local > 0.27 + k * 0.021 && local < 0.68;
        });
        if (local >= 0.57 && local < 0.77) strike('focus' + i, x, z, 1.45);
      });
    }
  },
  {
    id: 'cradle-transfer',
    contactScale: 0.74,
    label: 'Cradle Transfer',
    element: 'force',
    accent: '#ffd5ac',
    cast: 'zone',
    range: 18,
    radius: 3.6,
    duration: 2.25,
    hint: 'Suspend five steel weights. The left striker transfers its impulse across the cradle and flings the far ball outward.',
    build(group) {
      const g = node(group),
        strut = bronze(),
        chrome = iron(),
        light = pearl();
      for (const z of [-0.71, 0.71]) {
        rod(g, strut, [-2.1, 2.98, z], [2.1, 2.98, z], 0.085);
        for (const x of [-2.05, 2.05]) rod(g, strut, [x, 0.13, z * 1.5], [x, 2.98, z], 0.08);
      }
      const weights = many(5, (i) => {
        const n = node(g, (i - 2) * 0.81, 2.92, 0);
        for (const z of [-0.7, 0.7]) rod(n, light, [0, 0, z], [0, -1.95, 0], 0.025);
        orb(n, chrome, 0, -2.02, 0, 0.42);
        const collar = hoop(n, strut, 0, -2.02, 0, 0.405, 0.046);
        collar.rotation.x = Math.PI / 2;
        return n;
      });
      const pulses = many(5, (i) => {
        const material = metal('#ffdc93', '#ff9d4d');
        const cap = orb(weights[i], material, 0, -2.02, 0, 0.433);
        return cap;
      });
      const echo = many(4, (i) => {
        const rail = hoop(g, strut, 0, 0, 0, 0.37 - i * 0.035, 0.045, TAU * 0.64);
        return rail;
      });
      return { g, weights, pulses, echo };
    },
    update({ g, weights, pulses, echo }, t, reach, strike) {
      reveal(g, t, 0.88);
      const input = -1.04 * (1 - ease(phase(t, 0.1, 0.43))),
        output = 1.03 * Math.sin(Math.PI * phase(t, 0.43, 0.87));
      weights[0].rotation.z = input;
      weights[4].rotation.z = output;
      pulses.forEach((cap, i) => {
        const since = t - (0.39 + i * 0.029);
        cap.visible = since >= 0 && since < 0.16;
        cap.scale.setScalar(1 + 0.13 * Math.sin(Math.PI * phase(since, 0, 0.16)));
      });
      echo.forEach((trace, i) => {
        const q = phase(t - 0.014 * (i + 1), 0.43, 0.87),
          swing = 1.03 * Math.sin(Math.PI * q);
        trace.visible = t > 0.48 && t < 0.88;
        trace.position.set(1.62 + 2.02 * Math.sin(swing), 2.92 - 2.02 * Math.cos(swing), 0);
        trace.rotation.z = swing - 0.6;
      });
      for (let i = 1; i <= 3; i++) {
        const pulse = phase(t, 0.403 + 0.024 * i, 0.47 + 0.024 * i),
          kick = Math.sin(Math.PI * pulse);
        weights[i].rotation.z = 0.065 * kick;
        weights[i].scale.set(1 - 0.12 * kick, 1 + 0.055 * kick, 1 + 0.08 * kick);
        if (kick > 0.42) strike('transfer', (i - 2) * 0.81, 0, 0.52);
      }
      if (t > 0.34 && t < 0.45) strike('contact', -1.62 + 2.02 * Math.sin(input), 0, 0.86);
      if (t >= 0.43 && t < 0.74) strike('transfer', 1.62 + 2.02 * Math.sin(output), 0, 1.03);
    }
  },
  {
    id: 'fulcrum-flip',
    contactScale: 0.64,
    label: 'Fulcrum Flip',
    element: 'force',
    accent: '#ffc799',
    cast: 'zone',
    range: 19,
    radius: 3.6,
    duration: 1.95,
    hint: 'A counterweight falls on a lever. The short arm slams first, then its long arm flicks bodies upward across the pivot.',
    build(group) {
      const g = node(group),
        black = iron(),
        brass = bronze(),
        ivory = pearl();
      const base = plate(
        g,
        black,
        [
          [-0.76, 0],
          [0.76, 0],
          [0, 1.1]
        ],
        1.1
      );
      base.position.z = -0.55;
      const lever = node(g, 0, 1.15, 0);
      box(lever, brass, 0.43, 0, 0, 5.12, 0.23, 0.88);
      for (const x of [-1.6, 2.55]) {
        const pan = node(lever, x, 0.16, 0);
        disc(pan, black, 0, 0, 0, 0.86, 0.64, 0.24, 8);
        disc(pan, ivory, 0, 0.13, 0, 0.72, 0.72, 0.045, 8);
        for (let j = 0; j < 4; j++) {
          const rim = node(pan);
          rim.rotation.y = (j * TAU) / 4;
          box(rim, brass, 0, 0.19, 0.7, 0.41, 0.15, 0.19);
        }
      }
      for (let k = 0; k < 6; k++) box(lever, black, -1.58 + k * 0.79, -0.14, 0, 0.12, 0.37, 0.99);
      const pin = disc(g, ivory, 0, 1.15, 0, 0.2, 0.2, 1.23, 16);
      pin.rotation.x = Math.PI / 2;
      const weight = node(g, -1.58, 4, 0);
      box(weight, black, 0, 0, 0, 1.09, 1.05, 1.13);
      for (const x of [-0.35, 0.35]) box(weight, brass, x, 0, 0, 0.13, 1.11, 1.18);
      return { g, lever, weight };
    },
    update({ g, lever, weight }, t, reach, strike) {
      reveal(g, t, 0.9);
      const drop = phase(t, 0.12, 0.44),
        flip = ease(phase(t, 0.44, 0.59));
      lever.rotation.z = -0.24 + 0.76 * flip;
      weight.position.y = 3.04 - 0.84 * drop * drop - 0.68 * flip;
      if (t > 0.43 && t < 0.53) strike('load', -1.58, 0, 1.18);
      if (t > 0.48 && t < 0.68) for (const x of [0.7, 1.5, 2.52]) strike('lift', x, 0, 0.83);
    }
  },
  {
    id: 'torsion-release',
    contactScale: 0.55,
    label: 'Torsion Release',
    element: 'force',
    accent: '#ff9b82',
    cast: 'zone',
    range: 18,
    radius: 3.3,
    duration: 2.05,
    hint: 'Twist two suspended cables into a helix. At release, the end shoes whip around a circular band.',
    build(group) {
      const g = node(group),
        mid = node(g, 0, 1.1, 0),
        dark = iron(),
        copper = bronze(),
        lit = stress();
      disc(g, dark, 0, 0.56, 0, 0.42, 0.62, 1.1, 12);
      for (let i = 0; i < 4; i++) disc(g, copper, 0, 0.24 + i * 0.22, 0, 0.49, 0.49, 0.076, 12);
      const head = node(g, 0, 1.1, 0);
      for (const s of [-1, 1]) {
        const shoe = node(head, s * 2.43, 0, 0);
        shoe.rotation.y = s < 0 ? Math.PI : 0;
        const shell = plate(
          shoe,
          dark,
          [
            [-0.42, -0.22],
            [0.24, -0.52],
            [0.69, -0.43],
            [0.72, 0.31],
            [0.31, 0.5],
            [-0.4, 0.18]
          ],
          0.67
        );
        shell.position.z = -0.32;
        for (const z of [-0.39, 0.41]) {
          const rim = plate(
            shoe,
            copper,
            [
              [0.22, -0.48],
              [0.46, -0.43],
              [0.48, 0.37],
              [0.3, 0.48]
            ],
            0.065
          );
          rim.position.z = z;
          const stud = disc(shoe, lit, -0.12, 0, z, 0.12, 0.12, 0.11, 6);
          stud.rotation.x = Math.PI / 2;
        }
      }
      const wires = many(32, (i) => disc(mid, i < 16 ? copper : lit, 0, 0, 0, 0.11, 0.11, 1, 8));
      const scars = many(2, (s) =>
        many(13, (i) => {
          const start = 0.5 + (i * TAU * 0.71) / 13 + s * Math.PI,
            end = start + 0.18;
          return rod(
            g,
            i % 3 ? copper : lit,
            [2.56 * Math.cos(start), 0.07, -2.56 * Math.sin(start)],
            [2.56 * Math.cos(end), 0.07, -2.56 * Math.sin(end)],
            0.068
          );
        })
      );
      return { g, head, wires, scars };
    },
    update({ g, head, wires, scars }, t, reach, strike) {
      reveal(g, t, 0.88);
      const load = ease(phase(t, 0.06, 0.49)),
        whip = ease(phase(t, 0.5, 0.76)),
        twist = load * (1 - whip) * TAU * 1.25;
      const angle = 0.5 * load + whip * TAU * 0.71;
      head.rotation.y = angle;
      scars.forEach((lane) =>
        lane.forEach((mark, i) => {
          mark.visible = whip > (i + 0.5) / 13;
        })
      );
      const point = (s, q) => {
        const theta = q * twist + (s < 0 ? Math.PI : 0),
          r = 0.34 * Math.sin(Math.PI * q),
          x = (q * 2 - 1) * 2.55,
          z = Math.cos(theta) * r;
        return [
          x * Math.cos(angle) + z * Math.sin(angle),
          Math.sin(theta) * r,
          z * Math.cos(angle) - x * Math.sin(angle)
        ];
      };
      wires.forEach((w, i) => {
        const j = i % 16,
          s = i < 16 ? -1 : 1,
          a = point(s, j / 16),
          b = point(s, (j + 1) / 16),
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          dz = b[2] - a[2];
        w.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
        w.rotation.order = 'YXZ';
        w.rotation.y = Math.atan2(dx, dz);
        w.rotation.x = Math.atan2(Math.hypot(dx, dz), dy);
        w.scale.y = Math.hypot(dx, dy, dz);
      });
      if (whip > 0 && whip < 1)
        for (const s of [-1, 1])
          strike('whip', s * 2.55 * Math.cos(angle), -s * 2.55 * Math.sin(angle), 0.86);
    }
  }
];
