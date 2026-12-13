import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Group, Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { poseConvergence } from '../packs/sandbox/src/combat/ucsm/mechanics/ConvergenceArt.js';
import { driveBentSpace, disposeBentSpace } from '../packs/sandbox/src/combat/ucsm/mechanics/GravityMechanicSpace.js';

test('Lithification leaves the caster visible between the rising and settling fault lips', t => {
  const v = new MechanicPresentation(new Scene(),new MechanicSystems(new CombatStateManager()));
  t.after(() => v.dispose());
  const uid = 'mechanics/convergence/elemental-lithification';
  const {g} = v.add('fault','convergence',{uid,family:'convergence',position:[0,0,0],direction:[0,0,1]},1.8);
  const rocks = g.children.filter(n => n.userData.convergenceMotion?.kind === 'eruption');
  assert.equal(rocks.length,21);
  for (const reduced of [false,true]) {
    for (const age of [.24,.5,.95,1.48]) {
      poseConvergence(g,age,reduced);
      let peak = 0;
      for (const n of rocks) {
        const box = new Box3().setFromObject(n,true);
        if (Math.abs(n.position.z)<1.2) assert.ok(box.max.y < .72, String(box.max.y));
        if (n.position.z < -1.2) assert.ok(box.max.y < 1.2);
        if (n.position.z > 1.2) peak = Math.max(peak,box.max.y);
      }
      if (age > .9) assert.ok(peak > 1.9);
    }
  }
});

test('Inverted Expanse keeps an outward violet grid below knee height', t => {
  const item = {kind:'worldshape',data:{uid:'mechanics/worldshape/the-inverted-expanse',shape:{r:5}},g:new Group()};
  t.after(() => disposeBentSpace(item));
  driveBentSpace(item,1);
  const sig = item.g.userData.bentSpace;
  const u = sig.sheetMaterial.uniforms;
  assert.ok(sig.v('gsDepth') < 0 && sig.v('gsDepth') > -.4);
  assert.ok(sig.v('gsFlow') < 0);
  assert.equal(u.uRings.value,5);
  assert.equal(u.uSpokes.value,12);
  assert.ok(u.uColorB.value.b > u.uColorB.value.r);
  assert.ok(u.uGlow.value < 1);
});
