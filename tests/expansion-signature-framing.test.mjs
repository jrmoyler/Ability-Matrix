import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Scene, Vector3 } from 'three';
import { frame } from '../packs/sandbox/src/core/FrameUniforms.js';
import { LAYER } from '../packs/sandbox/src/core/Layers.js';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { FINAL_STANDARD } from '../packs/sandbox/src/abilities/expansion-2026/final-standard/index.js';

async function cast(name, t) {
  const { Ability, config } = name === 'spatial-excision'
    ? FINAL_STANDARD.find(entry => entry.ID === 'spatialExcision')
    : {
        Ability: (await import(`../packs/sandbox/src/abilities/expansion-2026/${name}/index.js`)).Ability,
        config: (await import(`../packs/sandbox/src/abilities/expansion-2026/${name}/config.js`)).default
      };
  settings[config.id] = structuredClone(config.settings);
  const a = new Ability({ scene: new Scene(), lights: { acquire: () => ({}), set() {}, release() {} } });
  t.after(() => { a.destroy(); a.dispose(); });
  a.spawn(new Vector3(), new Vector3(1, 0, 0), 5);
  for (let i = 0; i < 48; i++) a.update(1 / 60);
  return a;
}

test('Temporal Mortgage displays the hourglass beside the full dial', async t => {
  const a = await cast('temporal-mortgage', t);
  const dial = new Box3().setFromObject(a.clockDial.group, true);
  const glass = new Box3().setFromObject(a.hourglass, true);
  assert.ok(dial.max.y > 3 && dial.max.y < 4);
  assert.ok(glass.max.y < 3 && !dial.intersectsBox(glass));
});

test('Spatial Excision peels below four metres while retaining the full seam', async t => {
  const a = await cast('spatial-excision', t);
  const { rift, flapL, flapR, slit } = a.voidRig;
  for (const mesh of [rift, flapL, flapR]) {
    const top = new Box3().setFromObject(mesh, true).max.y;
    assert.ok(mesh.visible && top > 2 && top < 4, String(top));
  }
  assert.ok(slit.scale.z >= a.config.zoneRadius * 2);
});

test('Resonance Theft keeps its full listening zone beneath the horn', async t => {
  const a = await cast('resonance-theft', t);
  assert.equal(a.config.zoneRadius, 3.8);
  const top = new Box3().setFromObject(a.horn, true).max.y;
  assert.ok(top > 3 && top < 4.2, String(top));
});

test('Winter plates exclude themselves from the depth used to show trapped bodies', async t => {
  const a = await cast('winters-borrowed-breath', t);
  assert.equal(a.plates.layers.isEnabled(LAYER.WORLD), false);
  assert.equal(a.plates.layers.isEnabled(LAYER.SHAPED), true);
  assert.equal(a.iceMat.uniforms.uSceneDepth, frame.uSceneDepth);
  assert.match(a.iceMat.fragmentShader, /if \(bodyBehind\(-vViewDir\).* discard;/);
});
