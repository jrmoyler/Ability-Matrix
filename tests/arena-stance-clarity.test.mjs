import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Vector3 } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { MECHANIC_PRESETS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';
import { STANCE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/stance-presets.js';

function heldStance(t, form) {
  const m = new CombatStateManager();
  m.upsertEntity({id:'caster',teamId:'player',position:[0,0,0],health:5});
  const s = new MechanicSystems(m);
  assert.ok(s.command({family:'stance',uid:form.uid}).ok);
  for (let i = 0; i <= s.t(form.anticipation); i++) m.advance();
  const view = new MechanicPresentation(new Scene(),s);
  t.after(() => view.dispose());
  view.reducedMotion = true;
  view.update();
  const held = s.stance.active.get('caster');
  return {view, held, group:view.items.get(held.id).g};
}

test('all stance quarters raise paired marks clear of the torso', t => {
  for (const form of [MECHANIC_PRESETS.stance,...STANCE_VARIANTS]) {
    const {view,held,group} = heldStance(t,form);
    for (let count = 0; count <= 4; count++) {
      held.bank = form.bankCap * count / 4;
      view.update();
      group.updateMatrixWorld(true);
      const levels = [];
      group.traverseVisible(node => {
        if (node.name !== 'stanceCharge:' + form.element) return;
        const attr = node.geometry.attributes.position;
        const sides = new Set();
        const p = new Vector3();
        for (let i = 0; i < attr.count; i++) {
          p.fromBufferAttribute(attr,i).applyMatrix4(node.matrixWorld);
          group.worldToLocal(p);
          assert.ok(Math.abs(p.x) >= 1 && Math.abs(p.x) <= 1.55, form.name);
          sides.add(Math.sign(p.x));
        }
        assert.equal(sides.size,2);
        levels.push(node.position.y);
      });
      assert.equal(levels.length,count,form.name);
      for (let i = 1; i < levels.length; i++) assert.ok(levels[i]-levels[i-1] >= .5);
    }
  }
});

test('the crystal mantle and gravity mass leave the centre clear', t => {
  const crystal = heldStance(t,STANCE_VARIANTS.find(p => p.element === 'crystal'));
  const attr = crystal.group.getObjectByName('stanceHero:diamond-sovereign').geometry.attributes.position;
  for (let i = 0; i < attr.count; i++)
    if (attr.getY(i) < 2.1) assert.ok(Math.abs(attr.getX(i)) > .35);
  const gravity = heldStance(t,STANCE_VARIANTS.find(p => p.element === 'gravity'));
  const sig = gravity.group.userData.bentSpace;
  assert.ok(sig.v('gsRingHeight') * .9 - sig.v('gsMassSize') > 1.85);
  assert.ok(sig.v('gsGlow') <= .5 && sig.v('gsSpokes') <= 12);
});
