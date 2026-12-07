import test from 'node:test';
import assert from 'node:assert/strict';
import { createBenchRig, updateBenchRig } from '../packs/sandbox/src/abilities/atlas/RefractorBenchRig.js';
import { createClampRig, updateClampRig } from '../packs/sandbox/src/abilities/codex/OrbitalClampRig.js';
import { createRailBarrel, updateRailBarrel } from '../packs/sandbox/src/abilities/codex/RailBarrelRig.js';

test('refractor bench: hard-surface rig deploys, flares per beam, folds away on shatter', () => {
  const rig = createBenchRig();
  assert.equal(rig.root.visible, false);
  assert.equal(rig.struts.length, 3);
  assert.equal(rig.collars.length, 3);
  const base = { x: 3, z: -2, centreY: 2.25, dt: 1 / 30, time: 1, armed: false, strikeAge: 0, beams: [] };
  updateBenchRig(rig, { ...base, form: 0, shatter: 0 });
  assert.equal(rig.root.visible, false, 'nothing before the prism forms');
  updateBenchRig(rig, { ...base, form: 1, shatter: 0 });
  assert.equal(rig.root.visible, true);
  assert.equal(rig.root.position.x, 3);
  const dim = rig.collars[0].glassMaterial.color.r;
  updateBenchRig(rig, { ...base, form: 1, shatter: 0, strikeAge: 0.1, armed: true, beams: [{ fired: true, fireAge: 0 }, { fired: false, fireAge: 0 }, { fired: false, fireAge: 0 }] });
  assert.ok(rig.collars[0].glassMaterial.color.r > dim, 'a fired beam lights its collar');
  updateBenchRig(rig, { ...base, form: 1, shatter: 1 });
  assert.equal(rig.root.visible, false, 'gone after the shatter');
  assert.doesNotThrow(() => rig.dispose());
});

test('orbital clamps: four designators bolt down, track the spot, retract', () => {
  const rig = createClampRig(4);
  assert.equal(rig.pylons.length, 4);
  const s = { cx: 0, cz: 0, radius: 4.5, rise: 0, heat: 0, flare: 0, exit: 0, time: 0, trackX: 1, trackZ: 1 };
  updateClampRig(rig, s);
  assert.equal(rig.root.visible, false);
  updateClampRig(rig, { ...s, rise: 1, heat: 1 });
  assert.equal(rig.root.visible, true);
  const [a, b] = rig.pylons.map((p) => p.holder.position);
  assert.ok(Math.hypot(a.x, a.z) > 4.4 && Math.hypot(b.x, b.z) > 4.4, 'they stand on the circle');
  updateClampRig(rig, { ...s, rise: 1, exit: 1 });
  assert.equal(rig.root.visible, false);
  assert.doesNotThrow(() => rig.dispose());
});

test('railgun barrel: rails span the coils, breech kicks back, derez hides it', () => {
  const rig = createRailBarrel();
  const s = { x: 0, z: 0, yaw: 0, height: 1.35, start: 0.4, end: 2.0, lateral: 0.57, build: 1, derez: 0, heat: 0, kick: 0 };
  updateRailBarrel(rig, s);
  assert.equal(rig.root.visible, true);
  assert.ok(rig.rails[0].scale.z > 1.5, 'rails stretch down the barrel');
  const z0 = rig.breech.position.z;
  updateRailBarrel(rig, { ...s, kick: 0.2 });
  assert.ok(rig.breech.position.z < z0, 'the breech recoils');
  updateRailBarrel(rig, { ...s, derez: 1 });
  assert.equal(rig.root.visible, false);
  assert.doesNotThrow(() => rig.dispose());
});
