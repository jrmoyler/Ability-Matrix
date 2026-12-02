import { BoxGeometry } from 'three';
import { sculpture, surface } from './Sculpture.js';
import { cutPlate, sinceImpact } from './Profiles.js';

// Four opposed jaws fold inward at their feet like an industrial collet.
export function createSignature() {
  return sculpture(
    [
      surface(
        cutPlate(
          [
            [-0.25, -0.1],
            [0.27, -0.1],
            [0.19, 0.86],
            [-0.16, 1.5],
            [-0.53, 1.64],
            [-0.43, 1.26],
            [-0.08, 0.81]
          ],
          0.25
        ),
        '#7c6862'
      ),
      surface(
        cutPlate(
          [
            [-0.16, 0.26],
            [0.08, 0.26],
            [0.05, 0.74],
            [-0.25, 1.12],
            [-0.18, 0.73]
          ],
          0.06
        ),
        '#cd8559',
        0,
        0,
        -0.17
      ),
      surface(new BoxGeometry(0.72, 0.2, 0.56), '#514741', 0, 0)
    ],
    4,
    (p, i, n, cast, s, c) => {
      const t = sinceImpact(cast);
      const close = Math.min(1, t * 2.7);
      const compress = close * (0.5 + 0.5 * Math.cos(t * 6.3));
      const a = (i * Math.PI) / 2 + 0.36;
      const r = s.radius * (0.78 - 0.35 * close - 0.07 * compress);
      p.position.set(Math.cos(a) * r, 0.1, cast.u * cast.length + Math.sin(a) * r);
      p.rotation.order = 'YXZ';
      p.rotation.set(0, -a, 0.14 + close * 0.5 + compress * 0.1, 'YXZ');
    }
  );
}
