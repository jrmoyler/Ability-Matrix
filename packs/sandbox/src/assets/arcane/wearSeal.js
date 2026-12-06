import { createArcaneSeal } from './ArcaneSeal.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * Give a Codex cast with a `{ mesh, update(cast, st, c, g), dispose }`
 * signature an arcane seal as well. The seal is added to the cast group on its
 * first update and driven from the same state the signature reads, so it never
 * touches hit timing: it only draws a magic circle where the cast lands.
 *
 * `pose(cast, st, c, g, out)` may adjust the defaults (radius, ring heights...).
 */
export function wearSeal(signature, sealOptions = {}, pose = null) {
  const seal = createArcaneSeal(sealOptions);
  const out = {};
  let attached = false;
  return {
    mesh: signature.mesh,
    seal,
    update(cast, st, c, g) {
      signature.update(cast, st, c, g);
      if (!attached) {
        cast.group.add(seal.group);
        attached = true;
      }
      if (!cast.isActive) {
        seal.hide();
        return;
      }
      const zone = st.groundCenter ?? st.center;
      // The circle writes itself on through the approach and holds through the linger.
      const approach = clamp01(cast.u);
      const landed = cast.impactTime > 0 || cast.fadeTime > 0 || cast.u >= 1;
      out.x = zone.x;
      out.y = 0;
      out.z = zone.z;
      out.radius = st.radius;
      out.time = cast.age;
      out.spin = st.spin * 0.35 + cast.age * 0.5;
      out.grow = landed ? 1 : 0.18 + 0.82 * approach;
      out.alpha = clamp01(st.fade) * (landed ? 1 : 0.35 + 0.5 * approach) * Math.min(1, g.opacity);
      out.glow = (g.glow ?? 1) * (landed ? 1.15 : 0.75);
      out.rings = sealOptions.rings ?? 2;
      if (pose) pose(cast, st, c, g, out);
      seal.update(out);
    },
    dispose() {
      signature.dispose();
      seal.group.removeFromParent();
      seal.dispose();
    }
  };
}
