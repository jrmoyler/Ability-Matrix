import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { createConvergenceTelegraph } from '../packs/sandbox/src/combat/ucsm/mechanics/ConvergenceTelegraph.js';
import { CONVERGENCE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/ConvergenceVariants.js';

// The host imports its stylesheet through Vite; ignore that non-JS import for
// the Node lifecycle test while exercising the real host method.
const loader = `export async function load(url, context, nextLoad) {
  if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
  return nextLoad(url, context);
}`;
register(`data:text/javascript,${encodeURIComponent(loader)}`, import.meta.url);
const { MechanicHost } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicHost.js');

test('clearing mechanics hides both previews immediately, before another frame', () => {
  let resets=0, clears=0;
  const host={
    systems:{reset(){resets++;}}, presentation:{clear(){clears++;}},
    threats:[{}], selected:'convergence', selectedUid:CONVERGENCE_VARIANTS[0].uid,
    preview:{visible:true}, convergencePreview:{visible:true}
  };
  MechanicHost.prototype.clear.call(host);
  assert.equal(resets,1); assert.equal(clears,1);
  assert.equal(host.preview.visible,false); assert.equal(host.convergencePreview.visible,false);
  assert.equal(host.selected,null); assert.equal(host.selectedUid,null); assert.deepEqual(host.threats,[]);
  host.convergencePreview=null;
  assert.doesNotThrow(()=>MechanicHost.prototype.clear.call(host));
});

test('all convergence outlines are a visible overlay on raised terrain', () => {
  for(const preset of CONVERGENCE_VARIANTS) {
    const overlay=createConvergenceTelegraph(preset);
    assert.ok(overlay.children.length > 1,preset.name);
    for(const line of overlay.children) {
      assert.equal(line.material.depthTest,false,preset.name);
      assert.equal(line.material.depthWrite,false,preset.name);
      assert.ok(line.renderOrder >= 100,preset.name);
    }
    overlay.userData.dispose();
  }
});

test('all six armed convergence previews reflect ingredient lifetime at the aimed point', async () => {
  const { Group, Scene, Vector3 } = await import('three');
  const { CombatStateManager } = await import('../packs/sandbox/src/combat/ucsm/CombatStateManager.js');
  const { MechanicSystems } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js');
  const { MECHANIC_PRESETS } = await import('../packs/sandbox/src/combat/ucsm/mechanics/presets.js');
  const manager = new CombatStateManager();
  const host = { systems:new MechanicSystems(manager), adapter:{enabled:true},
    app:{scene:new Scene(), character:{position:new Vector3()}, activeAim:{cancel(){}}, hud:{showToast(){}}},
    presentation:{update(){}}, controls:{update(){}}, preview:new Group(), target:new Vector3(),
    ray:{setFromCamera(){}, ray:{intersectPlane(_plane, target){return target.set(0,0,2);}}}
  };
  for (const p of [MECHANIC_PRESETS.convergence, ...CONVERGENCE_VARIANTS]) {
    assert.ok(MechanicHost.prototype.select.call(host, 'convergence', p === MECHANIC_PRESETS.convergence ? null : p.uid));
    manager.regions.set('seed',{id:'seed', shape:{kind:'disc',x:0,z:2,r:1}, element:p.ingredientExample ?? 'water', expiresTick:99});
    MechanicHost.prototype.update.call(host);
    assert.ok(host.convergencePreview.visible, p.name);
    assert.equal(host.convergenceIngredientCount, 1, p.name);
    const ring = host.convergencePreview.getObjectByName('ingredient-radius');
    const readyOpacity = ring.material.opacity;
    manager.regions.get('seed').expiresTick = manager.tick + host.systems.t(p.anticipation);
    MechanicHost.prototype.update.call(host);
    assert.equal(host.convergenceIngredientCount, 0, p.name);
    assert.ok(ring.material.opacity < readyOpacity, p.name);
  }
  host.ray.ray.intersectPlane = () => null;
  MechanicHost.prototype.update.call(host);
  assert.equal(host.convergencePreview.visible, false);
  assert.equal(host.convergenceIngredientCount, null);
  host.convergencePreview.userData.dispose();
});
