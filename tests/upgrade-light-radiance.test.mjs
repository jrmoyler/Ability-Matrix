import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';

// Light element identity pass: the six Codex light casts carry an additive
// radiance layer (god rays, beams, floor spokes, lens flares) on top of their
// authored solids. It must be finite, bounded, hidden outside a cast, off at
// radiance 0, and freed on dispose.
const casts = {
  aureole: 'AureoleRing',
  caustic: 'CausticLance',
  filament: 'FilamentVolley',
  latticeflare: 'LatticeFlare',
  noonblade: 'NoonBlade',
  photonwell: 'PhotonWell'
};

for (const [id, name] of Object.entries(casts)) {
  test(`${id}: radiance paints finite additive shafts, hides outside the cast, honours the gain slider`, async () => {
    const module = await import(`../packs/sandbox/src/abilities/codex/${name}Ability.js`);
    const { settings } = await import('../packs/sandbox/src/config/settings.js');
    const { default: spec } = await import(`../packs/sandbox/src/config/codex/${id}.js`);
    settings[id] ??= structuredClone(spec.settings);
    assert.equal(typeof spec.settings.radiance, 'number', 'radiance is a settings key');
    const uniforms = new Proxy({}, { get: (t, k) => (t[k] ??= { value: { set() {}, copy() {} } }) });
    const ability = new module[`${name}Ability`]({
      particles: { get: () => ({ uniforms, setGradient() {}, emit() {} }) },
      lights: { acquire: () => ({}), set() {}, release() {} },
      decals: { spawn() {} },
      bursts: { spawn() {} },
      flash: { trigger() {} },
      shake: { add() {}, rumble() {} },
      dummies: { findTargets: (x, z, r, out) => ((out.length = 0), out) }
    });
    assert.ok(ability.radiance, 'cast owns a radiance layer');
    const pools = ability.radiance.r.pools;
    ability.spawn(new Vector3(1, 0, 2), new Vector3(1, 0, 0), 11);
    assert.ok(pools.every((p) => p.mesh.visible === false), 'hidden on spawn');
    let sawShafts = false;
    let peak = 0;
    for (let i = 0; ability.isActive && i < 500; i++) {
      ability.update(1 / 30);
      for (const p of pools) {
        assert.ok(p.n <= p.capacity, 'bounded by pool capacity');
        if (p.n > 0) {
          sawShafts = true;
          const m = p.mesh.instanceMatrix.array;
          const col = p.mesh.instanceColor.array;
          for (let k = 0; k < p.n * 16; k++) assert.ok(Number.isFinite(m[k]), 'finite matrix');
          for (let k = 0; k < p.n * 3; k++) assert.ok(Number.isFinite(col[k]) && col[k] >= 0, 'finite colour');
        }
        peak = Math.max(peak, p.n);
      }
    }
    assert.ok(sawShafts && peak >= 6, `${id} paints a field of shafts (peak ${peak})`);
    assert.equal(ability.isActive, false);
    assert.ok(pools.every((p) => p.mesh.visible === false), 'hidden after the cast');
    // The slider turns the layer off entirely.
    settings[id].radiance = 0;
    ability.spawn(new Vector3(1, 0, 2), new Vector3(1, 0, 0), 11);
    for (let i = 0; ability.isActive && i < 60; i++) {
      ability.update(1 / 30);
      assert.ok(pools.every((p) => p.mesh.visible === false), 'radiance 0 paints nothing');
    }
    settings[id].radiance = 1;
    ability.dispose();
  });
}
