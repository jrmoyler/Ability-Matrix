import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createHolyRadiance, HOLY_RAMP } from '../packs/sandbox/src/assets/holy/HolyRadiance.js';

const cast = (over = {}) => ({
  age: 0.6,
  impactTime: 0,
  fadeTime: 0,
  u: 1,
  length: 9,
  origin: new Vector3(),
  direction: new Vector3(0, 0, 1),
  isActive: true,
  ...over
});
const globals = { glow: 1, opacity: 1, particleSize: 1 };

test('holy ramp runs deep amber to white core', () => {
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
  };
  assert.ok(lum(HOLY_RAMP.deep) < lum(HOLY_RAMP.body));
  assert.ok(lum(HOLY_RAMP.body) < lum(HOLY_RAMP.pale));
  assert.ok(lum(HOLY_RAMP.pale) < lum(HOLY_RAMP.core));
});

test('radiance has pillars, two halos, motes and a floor seal that follow the cast', () => {
  const r = createHolyRadiance({ pillars: 7 });
  assert.equal(r.mesh.children.length, 5);
  r.update(cast({ impactTime: 0.5 }), { fade: 1, radius: 3 }, { heroGlow: 1 }, globals);
  assert.equal(r.mesh.visible, true);
  const at = r.mesh.children.map((m) => m.position.z);
  assert.ok(at.every((z) => Math.abs(z - 9) < 1e-6), 'every layer is centred on the landing point');
  for (const m of r.mesh.children) {
    assert.ok(Number.isFinite(m.position.y) && Number.isFinite(m.scale.x));
    assert.ok(Number.isFinite(m.material.uniforms.uAmt.value));
  }
  // The consecration seal is written on the floor and sized by the zone.
  const seal = r.mesh.children[4];
  assert.ok(Math.abs(seal.scale.x - 3 * 1.08) < 1e-6);
  assert.ok(seal.position.y < 0.1);
  // A halo hangs above head height; the tilted one wheels with the cast clock.
  const tilt = r.mesh.children[2];
  const before = tilt.rotation.x;
  r.update(cast({ impactTime: 0.5, age: 1.3 }), { fade: 1, radius: 3 }, { heroGlow: 1 }, globals);
  assert.notEqual(tilt.rotation.x, before);
  assert.ok(r.mesh.children[1].position.y > 2.2);
});

test('radiance is quiet before the cast and gone at exit', () => {
  const r = createHolyRadiance();
  r.update(cast({ isActive: false }), { fade: 1, radius: 3 }, {}, globals);
  assert.equal(r.mesh.visible, false);
  r.update(cast({ impactTime: 0.4 }), { fade: 0, radius: 3 }, {}, globals);
  assert.equal(r.mesh.visible, false);
  r.update(cast({ u: 0.5 }), { fade: 1, radius: 3 }, {}, globals);
  assert.equal(r.mesh.visible, true, 'it gathers while the cast travels');
  const gather = r.mesh.children[0].material.uniforms.uAmt.value;
  r.update(cast({ u: 1, impactTime: 0.6 }), { fade: 1, radius: 3 }, {}, globals);
  assert.ok(r.mesh.children[0].material.uniforms.uAmt.value > gather, 'and blooms on the beat');
});

test('radiance disposes every geometry and material exactly once', () => {
  const r = createHolyRadiance();
  let disposed = 0;
  let resources = 0;
  r.mesh.traverse((part) => {
    if (!part.isMesh) return;
    for (const resource of [part.geometry, part.material]) {
      resources++;
      resource.addEventListener('dispose', () => disposed++);
    }
  });
  r.dispose();
  assert.equal(disposed, resources);
});

test('line-cast radiance follows the travelling head', () => {
  const r = createHolyRadiance({ zone: false, radius: () => 2 });
  r.update(cast({ u: 0.4, length: 10 }), { fade: 1, radius: 1 }, {}, globals);
  assert.ok(Math.abs(r.mesh.children[0].position.z - 4) < 1e-6);
});

for (const [id, name] of Object.entries({
  hymnwell: 'HymnWell',
  vowcage: 'VowCage',
  censers: 'CenserMarch',
  reliclash: 'RelicLash'
})) {
  test(`${name} signature carries the holy radiance`, async () => {
    const { createSignature } = await import(`../packs/sandbox/src/assets/codex/signatures/${name}.js`);
    const { default: spec } = await import(`../packs/sandbox/src/config/codex/${id}.js`);
    const signature = createSignature();
    let layers = 0;
    signature.mesh.traverse((part) => {
      if (part.material?.uniforms?.uDeep) layers++;
    });
    assert.equal(layers, 5, 'pillars, two halos, motes, seal');
    signature.update(
      { ...cast({ impactTime: 0.5, element: id }), origin: new Vector3(4, 0, -7), direction: new Vector3(1, 0, 0) },
      { fade: 1, radius: 3, beat: 0.9, phrase: 1 },
      { ...spec.settings },
      { glow: 1, opacity: 1, shaderIntensity: 1 }
    );
    signature.dispose();
  });
}
