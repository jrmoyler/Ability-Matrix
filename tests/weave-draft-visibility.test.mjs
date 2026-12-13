import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { weaveBeat } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveBeats.js';

const draft = {
  kind: 'mechanic', family: 'weave', phase: 'weave-burst', uid: 'mechanics/weave/jetstream-loom',
  weaveEffect: 'draft', position: [0, 0, 0], laneDirection: [1, 0]
};

test('Jetstream splits the three vanes across the lane without increasing the center width', () => {
  const view = new MechanicPresentation(new Scene(), new MechanicSystems(new CombatStateManager()));
  try {
    const vanes = view.build('weave-burst', draft).children;
    assert.equal(vanes.length, 3);
    for (const vane of vanes) {
      assert.ok(Math.abs(vane.position.x) < 1e-6);
      assert.ok(vane.position.y < 0.3);
    }
    assert.ok(vanes[0].position.z > 0.25 && vanes[2].position.z < -0.25);
    assert.ok(vanes[1].scale.x < vanes[0].scale.x);
  } finally {
    view.dispose();
  }
});

test('Jetstream uses a tighter and softer pool light than a normal weave burst', () => {
  function sample(cue) {
    const result = {};
    const app = {
      lights: {
        acquire: () => ({light: {}}),
        set(entry, position, color, strength, radius) {
          Object.assign(result, {y: position.y, strength, radius});
          entry.target = strength;
        },
        release() {}
      },
      flash: {trigger(color, value) { result.flash = value; }}
    };
    assert.ok(weaveBeat(app, cue));
    assert.equal(weaveBeat(app, cue), false);
    return result;
  }
  const wind = sample({...draft});
  const crystal = sample({...draft, uid: 'mechanics/weave/prismatic-cathedral', weaveEffect: 'shatter'});
  assert.ok(wind.y < 0.5 && crystal.y > 1);
  for (const key of ['strength', 'radius', 'flash'])
    assert.ok(wind[key] > 0 && wind[key] < crystal[key] * 0.5, key);
});
