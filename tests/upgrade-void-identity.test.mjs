import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import {
  createBiteGeometry,
  createTearGeometry,
  createSlitGeometry,
  createSpikeGeometry,
  createBladeGeometry,
  createCrescentGeometry,
  createThroatGeometry,
  createAnnulusGeometry,
  createPlateGeometry
} from '../packs/sandbox/src/abilities/void-identity/VoidKit.js';
import { VOID_RIGS } from '../packs/sandbox/src/abilities/void-identity/VoidRigs.js';
import { EventCageAbility } from '../packs/sandbox/src/abilities/codex/EventCageAbility.js';
import { AbsenceLanceAbility } from '../packs/sandbox/src/abilities/codex/AbsenceLanceAbility.js';
import { HollowVolleyAbility } from '../packs/sandbox/src/abilities/codex/HollowVolleyAbility.js';
import { QuietusHaloAbility } from '../packs/sandbox/src/abilities/codex/QuietusHaloAbility.js';
import { RiftPendulumAbility } from '../packs/sandbox/src/abilities/codex/RiftPendulumAbility.js';
import { UnspireAbility } from '../packs/sandbox/src/abilities/codex/UnspireAbility.js';
import { VoidBloomAbility } from '../packs/sandbox/src/abilities/codex/VoidBloomAbility.js';
import eventcage from '../packs/sandbox/src/config/codex/eventcage.js';
import absence from '../packs/sandbox/src/config/codex/absence.js';
import hollowvolley from '../packs/sandbox/src/config/codex/hollowvolley.js';
import quietus from '../packs/sandbox/src/config/codex/quietus.js';
import riftpendulum from '../packs/sandbox/src/config/codex/riftpendulum.js';
import unspire from '../packs/sandbox/src/config/codex/unspire.js';
import voidbloom from '../packs/sandbox/src/config/codex/voidbloom.js';

const CASTS = [
  ['eventcage', EventCageAbility, eventcage, 'cage'],
  ['absence', AbsenceLanceAbility, absence, 'lance'],
  ['hollowvolley', HollowVolleyAbility, hollowvolley, 'volley'],
  ['quietus', QuietusHaloAbility, quietus, 'iris'],
  ['riftpendulum', RiftPendulumAbility, riftpendulum, 'pendulum'],
  ['unspire', UnspireAbility, unspire, 'spire'],
  ['voidbloom', VoidBloomAbility, voidbloom, 'bloom']
];
for (const [id, , cfg] of CASTS) settings[id] ??= structuredClone(cfg.settings);

const box = () => ({ value: { set() {}, copy() {} } });
function ctx() {
  return {
    particles: {
      get() {
        const uniforms = new Proxy({}, { get: (t, k) => (t[k] ??= box()) });
        return { uniforms, setGradient() {}, emit() {} };
      }
    },
    lights: { acquire: () => ({}), set() {}, release() {} },
    decals: { spawn() {} },
    bursts: { spawn() {} },
    shake: { add() {}, rumble() {} },
    flash: { trigger() {} },
    dummies: { findTargets: (x, z, r, out) => ((out.length = 0), out) }
  };
}
const finite = (g, needEdge = true) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (![p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)) return false;
  return p.count > 0 && (!needEdge || g.attributes.aEdge?.count === p.count);
};

test('void kit geometries are finite and carry the lip edge attribute', () => {
  for (const g of [
    createBiteGeometry(1, 3, 0.4, 24),
    createTearGeometry(0.6, 3, 2, 10),
    createSlitGeometry(0.4, 5, 12),
    createSpikeGeometry(1, 0.1, 6, 1),
    createBladeGeometry(2, 0.5),
    createCrescentGeometry(1.4, 2.4, 0.9),
    createThroatGeometry(1.4, 0.8, 0.7, 4, 24),
    createPlateGeometry(0.5, 0.7, 0.05)
  ])
    assert.ok(finite(g));
  assert.ok(finite(createAnnulusGeometry(0.8, 1, 32), false), 'annulus carries uv, not an edge');
});

test('every void rig is registered', () => {
  for (const name of ['cage', 'lance', 'volley', 'iris', 'pendulum', 'spire', 'bloom', 'meridian', 'pit', 'excision', 'twin', 'ground'])
    assert.equal(typeof VOID_RIGS[name], 'function', name);
});

for (const [id, Klass, , rig] of CASTS) {
  test(`${id}: installs the ${rig} void rig, hides the original meshes from every layer, runs and reuses cleanly`, () => {
    const a = new Klass(ctx());
    assert.ok(a.voidRig, 'rig installed');
    for (let round = 0; round < 2; round++) {
      a.spawn(new Vector3(), new Vector3(0, 0, 1), 8);
      let frames = 0;
      let drawn = false;
      while (a.isActive && frames < 900) {
        a.update(1 / 30);
        frames++;
        a.voidRig.root.traverse((o) => {
          if (o.isMesh && o.visible) drawn = true;
        });
        for (const child of a.group.children)
          if (child !== a.voidRig.root) child.traverse((o) => assert.equal(o.layers.mask, 0, 'original is off every layer'));
      }
      assert.ok(frames < 900, 'cast ends');
      assert.ok(drawn, 'the void rig drew something');
      a.destroy();
    }
    a.dispose();
  });
}
