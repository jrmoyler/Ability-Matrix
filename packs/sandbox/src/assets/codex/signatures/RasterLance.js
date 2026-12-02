import { BoxGeometry, CylinderGeometry } from 'three';
import { sculpture, surface } from './Sculpture.js';

export function createSignature() {
  // Ceramic heat sinks and recessed cyan apertures form a moving scan head.
  const parts = [surface(new BoxGeometry(0.55, 0.44, 0.84), '#526977')];
  for (let j = 0; j < 5; j++)
    parts.push(surface(new BoxGeometry(0.63, 0.12, 0.052), '#b3bcc2', 0, 0.24, (j - 2) * 0.14));
  parts.push(
    surface(new CylinderGeometry(0.17, 0.21, 0.19, 8), '#182b34', 0, -0.2, -0.35, Math.PI / 2),
    surface(new CylinderGeometry(0.135, 0.135, 0.045, 12), '#58e1dc', 0, -0.2, -0.46, Math.PI / 2)
  );
  return sculpture(parts, 7, (p, i, n, cast, s, c) => {
    const lane = i - 3;
    const scan = 0.5 + 0.5 * Math.cos(cast.age * 5 - lane * 0.65);
    p.position.set(
      lane * 0.44,
      0.49 + scan * 0.24 * c.heroLift,
      cast.u * cast.length - 0.18 * lane * lane + 0.18 * scan
    );
    p.rotation.x = -0.22 - scan * 0.24;
    p.rotation.y = lane * 0.14;
    p.scale.setScalar(0.8 + 0.28 * scan);
  });
}
