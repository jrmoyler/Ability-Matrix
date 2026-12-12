import { BufferGeometry, Float32BufferAttribute } from 'three';

// Flat strokes are triangulated together so each imprint costs one draw.
// Local +Z follows the launch axis. All dimensions are in contact radii.
export function contactMark(element) {
  const points = [];
  function stroke(x, z, u, v, width, tip = width) {
    const l = Math.hypot(u - x, v - z);
    if (!l) return;
    const dx = (v - z) / l, dz = (x - u) / l;
    const a = [x + width * dx, 0, z + width * dz];
    const b = [x - width * dx, 0, z - width * dz];
    const c = [u - tip * dx, 0, v - tip * dz];
    const d = [u + tip * dx, 0, v + tip * dz];
    points.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const tau = 2 * Math.PI;
  const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  if (element === 'storm') {
    for (let i = 0; i < 7; i++) {
      const a = tau * i / 7, length = 1.1 + 0.26 * Math.sin(i * 13);
      let prev = polar(a, 0.18);
      for (let j = 1; j <= 8; j++) {
        const next = polar(a + 0.16 * Math.sin(j * 3.6 + i * 2), 0.18 + length * j / 8);
        stroke(...prev, ...next, 0.037 - j * 0.003);
        if (j === 4) stroke(...prev, ...polar(a + 0.35, length), 0.022, 0);
        prev = next;
      }
    }
  } else if (element === 'time') {
    for (let i = 0; i < 60; i++) {
      const a = tau * i / 60, major = i % 5 === 0;
      stroke(...polar(a, major ? 0.76 : 0.94), ...polar(a, 1.06), major ? 0.038 : 0.014);
    }
    stroke(0, 0, 0.54, -0.64, 0.045, 0);
    stroke(0, 0, -0.42, -0.19, 0.054, 0);
  } else if (element === 'motion') {
    for (const side of [-1, 1]) {
      for (const z of [-0.82, -0.28, 0.26]) stroke(side * 0.55, z, 0, z + 0.46, 0.016, 0.09);
      stroke(side * 0.75, -1.72, side * 0.75, 0.48, 0, 0.04);
    }
  } else if (element === 'arcane' || element === 'crystal') {
    for (let i = 0; i < 6; i++) {
      const a = tau * i / 6;
      if (element === 'arcane') {
        stroke(...polar(a, 1), ...polar(a + tau / 3, 1), 0.022);
        stroke(...polar(a, 1.08), ...polar(a, 1.3), 0.05, 0);
      } else {
        for (const sign of [-1, 1]) {
          const edge = polar(a + sign * 0.17, 0.72);
          stroke(...polar(a, 0.27), ...edge, 0.01, 0.036);
          stroke(...edge, ...polar(a, i % 2 ? 1.14 : 1.45), 0.036, 0);
        }
      }
    }
  } else return null;
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3));
}
