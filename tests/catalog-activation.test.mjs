import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { MECHANIC_PRESETS, MECHANIC_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';

const roster = [...Object.values(MECHANIC_PRESETS), ...Object.values(MECHANIC_VARIANTS)];
for (const preset of roster) {
  test('activation and finite poses in both motion modes for ' + preset.uid, () => {
    for (const reduced of [false, true]) {
      const m = new CombatStateManager();
      m.upsertEntity({id:'caster', teamId:'player', health:20});
      m.upsertEntity({id:'enemy', teamId:'enemy', position:preset.family === 'worldshape' ? [10,0,4] : [0,0,4], health:20});
      const systems = new MechanicSystems(m);
      const scene = new Scene();
      const view = new MechanicPresentation(scene, systems);
      view.reducedMotion = reduced;
      const {family, uid, anticipation} = preset;
      const position = family === 'worldshape' ? [0,0,8] : [0,0,4];
      try {
        if (family === 'convergence') {
          m.submit({type:'terrain-impact', ownerId:'caster', teamId:'player', abilityUid:'practice/ingredient',
            element:preset.ingredientExample ?? 'water', position, shape:{kind:'disc',x:0,z:4,r:1}});
          m.advance();
        }
        const command = systems.command({family, uid, position});
        assert.ok(command.ok, command.reason);
        let visible = false;
        for (let tick=0; tick < systems.t(anticipation)+7; tick++) {
          m.advance();
          for (const cue of m.cues.splice(0)) if (cue.kind === 'mechanic') view.cue(cue);
          view.update();
          scene.updateMatrixWorld(true);
          if (tick < systems.t(anticipation)) continue;
          scene.traverseVisible(node => {
            if (!node.isMesh && !node.isPoints && !node.isLine) return;
            assert.ok(node.matrixWorld.elements.every(Number.isFinite), node.name);
            visible = true;
          });
        }
        const result = systems.results.find(entry => entry.uid === uid);
        assert.ok(result?.ok, result?.reason ?? 'No successful activation');
        assert.ok(visible, 'Missing scene geometry after activation');
      } finally { view.dispose(); }
    }
  });
}
