import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { CODEX_ABILITIES } from '../packs/sandbox/src/abilities/codex/index.js';
import { CODEX_SETTINGS } from '../packs/sandbox/src/config/codex/index.js';
import { settings } from '../packs/sandbox/src/config/settings.js';

// These shaders place vertices in world space. Their first impact frame must
// belong to this cast even when the same ability object was used elsewhere.
const anchors = {
  baptism: { font: 'uCenter', glow: 'uCenter' },
  cometharpoon: { crater: 'uCenter', petals: 'uCenter' },
  darkwell: { well: 'uCenter', curtain: 'uCenter' },
  glasstide: { glint: 'uCenter' },
  heartstake: { stain: 'uCenter', thorns: 'uCenter' },
  nebula: { ground: 'uCentre', gas: 'uCentre', well: 'uCentre' },
  reliquarydawn: { relic: 'uCenter' },
  shadepuppet: { spot: 'uBase' },
  voidbloom: { veins: 'uCenter' }
};

function makeContext() {
  const noop = () => {};
  return {
    camera: new PerspectiveCamera(),
    particles: {
      get() {
        const uniforms = new Proxy({}, {
          get: (map, name) => map[name] ??= { value: new Vector3() }
        });
        return { uniforms, setGradient: noop, emit: noop };
      }
    },
    lights: { acquire: () => ({}), set: noop, release: noop },
    decals: { spawn: noop },
    bursts: { spawn: noop },
    shake: { add: noop, rumble: noop },
    flash: { trigger: noop },
    dummies: { findTargets(_x, _z, _radius, out) { out.length = 0; return out; } }
  };
}

for (const [id, fields] of Object.entries(anchors)) {
  test(`${id} places impact meshes on the correct cast immediately, including pooled reuse`, () => {
    settings[id] ??= structuredClone(CODEX_SETTINGS[id]);
    const { Ability } = CODEX_ABILITIES.find(entry => entry.ID === id);
    const ability = new Ability(makeContext());
    for (const x of [-7, 9]) {
      const origin = new Vector3(x, 0, -3);
      const target = new Vector3(x, 0, 9);
      ability.spawn(origin, new Vector3(0, 0, 1), 12);
      for (let frame = 0; frame < 300 && ability.phase === 'travel'; frame++) ability.update(1 / 30);
      assert.equal(ability.phase, 'impact');
      if (id === 'baptism') {
        // The font marks the impact before the column and its shimmer rise.
        assert.equal(ability.fountain.visible, false);
        assert.equal(ability.shimmer.visible, false);
      }
      for (const [name, uniform] of Object.entries(fields)) {
        const mesh = ability[name];
        const anchor = mesh.material.uniforms[uniform].value;
        // Glass Tide places its glint slightly to one side of the crest.
        assert.ok(!mesh.visible || Math.hypot(anchor.x - target.x, anchor.z - target.z) < 1,
          `${id}.${name} at (${anchor.x}, ${anchor.z}) for target (${target.x}, ${target.z})`);
      }
      for (let frame = 0; frame < 600 && ability.isActive; frame++) ability.update(1 / 30);
      assert.equal(ability.isActive, false);
      ability.destroy();
    }
    ability.dispose();
  });
}
