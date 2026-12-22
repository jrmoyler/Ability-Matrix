import { collectionArt } from './CollectionArt.js';
import { classicArt } from './ClassicArt.js';
import { Group } from 'three';
import { LAYER } from '../core/Layers.js';

// Cache recipes, never Three objects. A replay and two simultaneous casts own
// independent clocks, material uniforms, endpoint buffers and disposal.
const factories = new Map();
// A cached dynamic import still crosses a browser task boundary on every new
// ID. Keep one import promise, retrying only if the module failed to load.
let renderer;
function loadRenderer() {
  return renderer ??= import('../vendor/eteru/renderer.js').catch(error => {
    renderer = undefined;
    throw error;
  });
}

export function getEteruFactory(id) {
  return factories.get(id);
}

export async function prepareEteru(id) {
  if (!Number.isInteger(id) || id < 1 || id > 4930) throw new RangeError('Unknown Eteru preset ' + id);
  if (factories.has(id)) return factories.get(id);
  const { byId, ensureKinds, isKindLoaded, stateFor, createVFX, planPaths } = await loadRenderer();
  const record = byId.get(id);
  const layers = [record.kind, ...record.mods];
  await ensureKinds(layers);
  if (!layers.every(isKindLoaded)) throw Error('Missing renderer for Eteru preset ' + id);
  if (!factories.has(id)) {
    // Anchor the combat front to the first landing of a staggered volley.
    // Later missiles retain their choreography without multiplying damage.
    const impact = record.kind === 'volley'
      ? Math.min(...planPaths(record).map(path => path.hit)) / record.duration
      : record.earlyContact ? .42 : record.reboundPath ? .86333333 : .79;
    factories.set(id, options => instantiate(createVFX, stateFor(record), impact, options));
  }
  return factories.get(id);
}

function instantiate(createVFX, state, impactFraction, {
  reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
  mobile = globalThis.matchMedia?.('(pointer: coarse)')?.matches
} = {}) {
  state.repeat = false; // Arena lifetimes own the last frame, including environmental loops.
  state.lod = reducedMotion ? 3 : mobile ? 2 : 1;
  if (reducedMotion) state.wind = state.gusts = state.turbulence = 0;
  const fx = state.id <= 1000 ? classicArt(state, createVFX) : collectionArt(state, createVFX);
  const { duration } = fx;
  const group = new Group();
  group.name = 'Eteru #' + state.id + ' · ' + state.short;
  group.add(fx.group);
  let volley, disposed = false;

  try {
    group.traverse(node => {
      node.layers.set(node.material?.transparent === false ? LAYER.SHAPED : LAYER.VFX);
      if (node.userData.setVolleyOrigins) volley = node.userData;
    });
    if (reducedMotion) fx.update(duration * .48);
  } catch (error) {
    fx.dispose();
    throw error;
  }

  return {
    group, duration, impactFraction,
    // Returns true for a self-propelled effect; the caller should anchor
    // this group at the caster, with local +Z pointing down the cast line.
    alignSpan(length) {
      if (disposed || !Number.isFinite(length) || length <= 0) return false;
      if (volley) {
        fitVolley(volley, state, fx.group, length);
      } else if (state.kind === 'projectile') {
        // Classic arrows travel from x=-3.46 to x=+2.70 at contact.
        const span = 6.92 * (state.reboundPath ? 2 / 3 : .89);
        fx.group.rotation.y = -Math.PI / 2;
        fx.group.scale.x = length / (span * state.size);
        fx.group.position.z = 3.46 * length / span;
      } else return false;
      return true;
    },
    update(seconds) {
      if (disposed || !Number.isFinite(seconds)) return;
      group.visible = seconds < duration;
      if (!reducedMotion) fx.update(Math.max(0, seconds));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      volley = null;
      group.removeFromParent();
      fx.dispose();
    }
  };
}

// The shader interpolates endpoints while retaining each missile's original
// curved trajectory. Scaling the entire rig would also stretch shields and
// trails. Keep the physical shield in place for the twelve combined volleys.
function fitVolley(volley, state, root, length) {
  const shield = state.target !== 'none';
  root.rotation.y = -Math.PI / 2;
  const goal = shield ? 2.19 : 0;
  const depth = shield ? -.12 : 0;
  root.position.set(depth, 0, length - goal);
  const origins = [], targets = [];
  for (let i = 0; i < state.count; i++) {
    const lane = state.count === 1 ? 0 : 2 * i / (state.count - 1) - 1;
    const rain = state.pattern === 'rain';
    const orbit = state.pattern === 'orbit';
    const angle = i * Math.PI * 2 / state.count;
    origins.push({
      x: goal - (rain ? .8 : length) + (orbit ? Math.cos(angle) : 0),
      y: rain ? 5.4 : orbit ? 2 : 1.34 + lane * .16,
      z: depth + (rain ? lane * 2 : orbit ? Math.sin(angle) : lane * .24)
    });
    targets.push({ x: goal, y: rain ? .08 : 1.05,
      z: lane * (rain || state.pattern === 'fan' ? 1.6 : .4) });
  }
  volley.setVolleyOrigins(origins);
  if (!shield) volley.setVolleyTargets(targets);
}
