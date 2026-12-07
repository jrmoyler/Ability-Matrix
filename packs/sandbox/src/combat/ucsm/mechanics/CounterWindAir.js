import { Mesh } from 'three';
import { LAYER } from '../../../core/Layers.js';
import { TAU, strip, ribbons, airMaterial } from '../../../assets/codex/signatures/WindAir.js';
import { poolGeometry, poolMaterial } from './ConvergenceCounterStanceVfx.js';

/**
 * Vacuum Riposte as air: no plates, no sickle blades (a fan of bladed vanes reads as a
 * feathered wing). The guard is a spiral of swept streamlines drawn in round an open eye
 * in the middle: the open space the player sees through. On the riposte the same spiral
 * flares outward and throws its streaks forward. Everything is ribbons on the shared
 * wind-air shader, driven by the presentation's own `terrainTime`.
 */
function spiral(impact) {
  const list = [];
  const arms = impact ? 7 : 6;
  for (let k = 0; k < arms; k++) {
    const a0 = (TAU * k) / arms;
    list.push(
      strip(
        52,
        (t, c, w) => {
          const ang = a0 + TAU * (impact ? 0.55 : 0.8) * t;
          const r = impact ? 0.35 + 1.15 * Math.pow(t, 1.1) : 0.42 + 0.62 * Math.pow(t, 0.9);
          c[0] = Math.cos(ang) * r;
          c[1] = Math.sin(ang) * r;
          c[2] = (impact ? 0.55 * t : 0.08 * Math.sin(t * 7 + k)) ;
          const hw = (impact ? 0.1 : 0.085) * (0.55 + 0.7 * Math.sin(Math.PI * t));
          w[0] = Math.cos(ang + 0.5) * hw;
          w[1] = Math.sin(ang + 0.5) * hw;
          w[2] = 0;
        },
        k * 0.17 + 0.25
      )
    );
  }
  return ribbons(list);
}

/** Add the streamline spiral to a guard / riposte root. Returns true when built. */
export function buildVacuumRiposteAir(v, root, impact) {
  const gk = poolGeometry(v, 'counter-wind-spiral:' + (impact ? 'i' : 'g'), () => spiral(impact));
  const mk = poolMaterial(v, 'counter-wind-air', () => {
    const m = airMaterial({ uTime: v.terrainTime });
    m.uniforms.uLanes.value = 3;
    m.uniforms.uFlow.value = 2.2;
    m.uniforms.uOpacity.value = 0.95;
    m.uniforms.uHot.value = 0.5;
    m.uniforms.uDeep.value.set('#0a4a55');
    m.uniforms.uBody.value.set('#4fd9d0');
    m.uniforms.uLight.value.set('#e6fffb');
    return m;
  });
  const mesh = new Mesh(v.geo[gk], v.mat[mk]);
  mesh.name = 'counter-wind-spiral';
  mesh.layers.set(LAYER.VFX);
  mesh.frustumCulled = false;
  mesh.renderOrder = 14;
  mesh.position.set(0, impact ? 1.28 : 1.04, impact ? 0.2 : 0.98);
  mesh.scale.setScalar(impact ? 1.35 : 1.15);
  root.add(mesh);
  return true;
}
