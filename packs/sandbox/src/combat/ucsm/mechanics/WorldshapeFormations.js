import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MeshStandardMaterial } from 'three';

const TAU = 2 * Math.PI;
const palette = {
  continental: [0x604637, 0x795843, 0x99785b, 0xbaa28a],
  scorched: [0x241e25, 0x302832, 0x493431, 0xdc5820],
  glacier: [0x134b60, 0x23788b, 0x569fa9, 0xa0c6cb],
  stormground: [0x242337, 0x41394f, 0x61536f, 0xb5a2d8],
  glass: [0x20283f, 0x3f456b, 0x647997, 0xc591ab],
  floodplain: [0x164454, 0x205c6b, 0x4f8a8b, 0xb0c9b8]
};

function noise(n) {
  const value = Math.sin(n * 74.237 + 18.95) * 43914.37;
  return value - Math.floor(value);
}

/** Lofts irregular, closed cross-sections; vertex colour keeps the cut faces and bedding visible at distance. */
function sculpture(style, variation) {
  const positions = [], colors = [];
  const tint = new Color();
  const seed = variation * 131;
  const swatches = palette[style];
  function face(a, b, c, color, intensity = 1) {
    positions.push(...a, ...b, ...c);
    tint.setHex(color).multiplyScalar(intensity);
    for (let k = 0; k < 3; k++) colors.push(tint.r, tint.g, tint.b);
  }
  // Each section is [centerX, height, centerZ, width, depth, crestSlope].
  function loft(sections, sides, heading, rockSeed, colorAt) {
    let lower;
    sections.forEach(([x, y, z, width, depth, slope], level) => {
      const ring = [];
      for (let i = 0; i < sides; i++) {
        const a = TAU * (i + (noise(seed + rockSeed + i) - 0.5) * 0.37) / sides;
        const chip = 0.8 + 0.2 * noise(seed + rockSeed + i * 11 + level * 0.7);
        const u = width * Math.cos(a) * chip, v = depth * Math.sin(a) * chip;
        ring.push([x + u * Math.cos(heading) - v * Math.sin(heading),
          y + slope * (Math.cos(a) * 0.65 + noise(rockSeed + i * 3) * 0.35),
          z + u * Math.sin(heading) + v * Math.cos(heading)]);
      }
      if (lower) {
        for (let i = 0; i < sides; i++) {
          const j = (i + 1) % sides, col = colorAt(level, i);
          face(lower[i], ring[i], lower[j], col, 0.86 + 0.14 * noise(i + rockSeed));
          face(lower[j], ring[i], ring[j], col, 0.88 + 0.12 * noise(i + rockSeed + 4));
        }
      }
      if (level === sections.length - 1) {
        for (let i = 0; i < sides; i++)
          face(ring[i], [x, y + Math.abs(slope) * 0.35, z], ring[(i + 1) % sides], colorAt(level + 1, i));
      }
      lower = ring;
    });
  }

  if (style === 'continental' || style === 'scorched') {
    const molten = style === 'scorched';
    const plates = molten ? 9 : 6;
    for (let i = 0; i < plates; i++) {
      const a = i * 2.399 + seed, off = i ? 0.36 + 0.27 * noise(i + seed) : 0;
      const x = Math.cos(a) * off, z = Math.sin(a) * off;
      const height = i ? 0.38 + 0.84 * noise(seed + 9 * i) : 1.5 + 0.38 * noise(seed);
      const width = i ? 0.42 : 0.65, depth = width * (molten ? 0.68 : 0.56);
      const sections = [];
      for (const t of [0, 0.21, 0.32, 0.35, 0.66, 0.71, 0.94, 1]) {
        const notch = t === 0.32 || t === 0.66 ? 0.8 : 1;
        const taper = 1 - 0.42 * t;
        sections.push([x + t * 0.18, height * t - 0.06, z + t * 0.07,
          width * taper * notch, depth * taper * notch, (0.02 + 0.19 * t) * height]);
      }
      loft(sections, molten ? 6 : 8, a + 0.35, i * 19, (l, side) => {
        if (molten && (l === 3 || l === 5) && (side + i) % 4) return swatches[3];
        return swatches[molten ? (side + i + l) % 3 : (l === 3 || l === 5 ? 3 : (i + Math.floor(l / 2)) % 3)];
      });
    }
  } else if (style === 'glacier' || style === 'glass') {
    // Glacier is a pressure ridge of broad, buckled ice plates. The labyrinth
    // is narrower fractured glass with bevels, split crests and tilted faces.
    const ice = style === 'glacier';
    const count = ice ? 6 : 5;
    for (let i = 0; i < count; i++) {
      const a = i * 2.399 + noise(seed + i) * 0.45, lean = 0.34 + 0.15 * noise(seed + 2 * i);
      const off = i ? 0.25 + 0.2 * noise(i + seed) : 0;
      const x = Math.cos(a) * off, z = Math.sin(a) * off;
      const h = ice ? (i ? 0.40 + 0.76 * noise(7 + seed + i) : 1.25) :
        (i ? 0.45 + 1.15 * noise(7 + seed + i) : 1.95);
      const w = ice ? 0.71 : 0.37, d = ice ? 0.36 : 0.16;
      const sections = [[x, -0.04, z, w, d, 0]];
      for (const [t, breadth, cut] of [[0.35, 1, 0.06], [0.77, 0.86, 0.13], [1, 0.6, 0.27]]) {
        sections.push([x + t * Math.cos(a) * lean, t * h, z + t * Math.sin(a) * lean,
          w * breadth, d * breadth, cut * h]);
      }
      loft(sections, ice ? 7 : 5, a + 0.8, i * 16, (l, side) =>
        swatches[l === 4 ? (ice ? 3 : 2) : (side + i + (l === 2 ? 1 : 0)) % (ice ? 3 : 4)]);
    }
  } else if (style === 'stormground') {
    // Forked fulgurite, rooted in splashes of fused earth.
    for (let i = 0; i < 6; i++) {
      const a = i * 2.399 + seed * 0.11;
      const ca = Math.cos(a), sa = Math.sin(a);
      const h = 0.82 + noise(i * 7 + seed) * 1.1;
      loft([[ca * 0.52, -0.05, sa * 0.52, 0.38, 0.27, 0],
        [0.13 * ca, 0.32, 0.13 * sa, 0.29, 0.24, 0.07],
        [0.34 * ca, h * 0.57, 0.32 * sa, 0.17, 0.14, 0.03],
        [0.18 * ca - 0.19 * sa, h * 0.73, 0.18 * sa + 0.19 * ca, 0.11, 0.09, 0.04],
        [0.72 * ca, h, 0.72 * sa, 0.055, 0.05, 0.08]],
      7, a, 22 * i, (l, side) => swatches[l === 5 ? 3 : (side === 2 ? 2 : (side + i) % 2)]);
    }
  } else {
    // Anabranching flow: dark transparent-looking troughs, broken whitecaps on
    // fast bends and fine mineral gravel exposed between shallow channels.
    for (let channel = -3; channel <= 3; channel++) {
      const side = channel * 0.19, span = Math.sqrt(0.83 ** 2 - side ** 2);
      let previous;
      for (let i = 0; i <= 32; i++) {
        const t = i / 32, z = (t * 2 - 1) * span;
        const x = side + Math.sin(9 * t + channel * 0.7) * 0.075 + Math.sin(17 * t) * 0.016;
        const w = Math.sin(Math.PI * t) ** 0.67 * (0.024 + 0.016 * Math.sin(t * 15 + channel));
        const row = [[x - w, 0.035, z], [x + 0.1 * w, 0.055 + Math.abs(w) * 0.8, z], [x + w, 0.032, z]];
        if (previous) {
          for (let j = 0; j < 2; j++) {
            const col = swatches[j && Math.sin(t * 33 + channel) > 0.66 ? 3 : j ? 2 : 1];
            face(previous[j], row[j], previous[j + 1], col);
            face(previous[j + 1], row[j], row[j + 1], col);
          }
        }
        previous = row;
      }
    }
    // Gravel bars sit low enough to wade through; current divides around the shoals.
    for (let bar = 0; bar < 3; bar++) {
      const x = [-0.52, 0.19, 0.48][bar], z = [0.2, -0.35, 0.27][bar];
      const stones = [0x405054, 0x58686b, 0x798683];
      for (let i = 0; i < 16; i++) {
        const a = i * 2.399, q = Math.sqrt((i + 1) / 16);
        const cx = x + Math.cos(a) * 0.07 * q, cz = z + Math.sin(a) * 0.18 * q;
        const w = 0.018 + (1 - q) * 0.045, d = w * 1.52;
        loft([[cx, 0.005, cz, w, d, 0], [cx, 0.035, cz, w, d, 0.012],
          [cx, 0.064 + (1 - q) * 0.08, cz, w * 0.6, d * 0.5, 0.01]],
        6, a, 13 * i, (layer, side) => stones[(layer + side + i) % 3]);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function addFormation(view, group, style, index, x, z, radius) {
  const geometryKey = `terrain-formation-${style}-${index}`;
  const materialKey = `terrain-cut-${style}`;
  if (!view.geo[geometryKey]) {
    view.geo[geometryKey] = sculpture(style, index);
    view.resources.push(view.geo[geometryKey]);
  }
  if (!view.mat[materialKey]) {
    const polished = style === 'glass' || style === 'glacier' || style === 'floodplain';
    const material = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide,
      roughness: polished ? 0.28 : 0.83, metalness: style === 'glass' ? 0.5 : 0.06 });
    // Minute surface variations soften the broad planar faces. Bedding is
    // continuous across the uplift, whilst ice and glass catch oblique veins.
    const banded = style === 'continental' || style === 'scorched';
    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCut = position;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float grain = sin(dot(vCut,vec3(71.,34.,23.))) * sin(dot(vCut,vec3(32.,67.,45.)));
          float bed = sin(dot(vCut,vec3(${banded ? '3.,51.,7.' : '34.,-9.,21.'})) + sin(vCut.z*7.)*.55);
          diffuseColor.rgb *= 0.93 + 0.07*grain + 0.10*bed;
          diffuseColor.rgb += vec3(0.025,0.032,0.034)*smoothstep(0.90,0.998,bed);`);
    };
    material.customProgramCacheKey = () => `worldshape-cut-${style}`;
    view.mat[materialKey] = material;
    view.resources.push(material);
  }
  const mesh = view.mesh(geometryKey, materialKey, group, x, 0, z, radius, 1, radius);
  mesh.name = geometryKey;
  mesh.rotation.y = index * 2.399;
  return mesh;
}
