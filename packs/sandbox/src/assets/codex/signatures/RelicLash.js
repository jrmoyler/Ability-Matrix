import { TorusGeometry } from 'three';
import { assembly, sculpture, surface, turned } from './Sculpture.js';

function lashPoint(p, t, cast, state, config) {
  const reach = cast.u * cast.length;
  const start = Math.min(1.25, reach * 0.4);
  const phase = t * 6.4 - cast.age * 6;
  const bow = Math.sin(t * Math.PI) * Math.min(1, reach / 3) * (1 - 0.65 * state.beat);
  p.position.set(
    0.34 * (1 - t) + Math.sin(phase) * bow * 2.1 * config.heroSwing,
    0.42 + (1 - t) * 0.5 + bow * (1.0 + 0.65 * Math.cos(phase)),
    start + (reach - start) * t
  );
}

export function createSignature() {
  const link = new TorusGeometry(0.29, 0.055, 8, 20);
  link.scale(0.8, 1.46, 1);
  const chain = sculpture(
    [
      surface(link, '#785a33', 0, 0, 0, Math.PI / 2),
      surface(
        turned(
          [
            [0, -0.14],
            [0.095, 0],
            [0, 0.14]
          ],
          4
        ),
        '#e1c38b',
        0,
        0,
        -0.41,
        Math.PI / 2
      )
    ],
    24,
    (p, i, n, cast, s, c) => {
      const t = (i + 0.5) / n;
      const phase = t * 6.4 - cast.age * 6;
      lashPoint(p, t, cast, s, c);
      p.rotation.set(0.17 * Math.sin(phase), 0.24 * Math.cos(phase), (i % 2) * Math.PI * 0.45);
      p.scale.set(0.59, 0.59, Math.max(0.15, (cast.u * cast.length) / (n * 0.7 * Math.max(0.1, c.heroSize))));
    }
  );
  // The terminal seal has a dark glass core and three pierced bronze ribs.
  const pendant = [
    surface(
      turned(
        [
          [0, -0.65],
          [0.2, -0.22],
          [0.24, 0.12],
          [0, 0.37]
        ],
        6
      ),
      '#504245'
    )
  ];
  for (let rib = 0; rib < 3; rib++) {
    const cage = new TorusGeometry(0.32, 0.035, 8, 20);
    cage.scale(0.84, 1.72, 1);
    pendant.push(surface(cage, '#b79559', 0, -0.1, 0, 0, (rib * Math.PI) / 3));
  }
  const seal = sculpture(pendant, 1, (p, i, n, cast, s, c) => {
    lashPoint(p, 1, cast, s, c);
    p.position.y += 0.24 + 0.18 * Math.sin(cast.age * 4.2);
    p.rotation.set(0.59 + s.beat * 0.55, cast.age * 2.8, 0.36 * Math.sin(cast.age * 4.1));
    p.scale.setScalar(0.85);
  });
  return assembly(chain, seal);
}
