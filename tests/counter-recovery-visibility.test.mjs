import test from 'node:test';
import assert from 'node:assert/strict';
import { Raycaster, Scene, Vector3 } from 'three';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { animateCounterVisual } from '../packs/sandbox/src/combat/ucsm/mechanics/CounterVisuals.js';

// Probe the actual articulated meshes between a camera looking down the
// return axis and the receiver. This measures geometry, not postprocessing.
for (const slug of ['backdraft-reprisal', 'briar-retribution', 'mass-reversal', 'heartbeat-reversal']) {
  test(slug + ' leaves the receiver’s chest visible during recovery', () => {
    const manager = new CombatStateManager();
    manager.upsertEntity({id: 'caster', teamId: 'player'});
    const view = new MechanicPresentation(new Scene(), new MechanicSystems(manager));
    try {
      const item = view.add('strike', 'reversal', {
        uid: 'mechanics/counter/' + slug, position: [0, 0, 0], from: [0, 0, -6]
      });
      const impact = item.g.getObjectByName('counter-impact');
      const solids = [];
      impact.traverse(node => {
        if (node.isMesh && !node.userData.vfx) solids.push(node);
      });
      assert.ok(solids.length >= 8);
      const camera = new Vector3(0, 4, -8);
      for (const reduced of [false, true]) {
        for (const age of [0.1, 0.25, 0.4, 0.54]) {
          animateCounterVisual(item.g, age, reduced);
          item.g.updateMatrixWorld(true);
          assert.ok(impact.visible);
          for (const x of [-0.15, 0, 0.15]) {
            for (const y of [1.12, 1.32, 1.52]) {
              const line = new Vector3(x, y, 0).sub(camera);
              const ray = new Raycaster(camera, line.clone().normalize(), 0, line.length());
              assert.equal(ray.intersectObjects(solids, false).length, 0,
                'blocked at ' + [x, y, age, reduced].join(','));
            }
          }
        }
      }
    } finally {
      view.dispose();
    }
  });
}
