import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Matrix4, Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { atelierRoster } from '../packs/sandbox/src/atelier/roster.js';
import { ElementVolumetrics } from '../packs/sandbox/src/effects/ElementVolumetrics.js';

const roster = atelierRoster();
test('Atelier owns its strike path and leaves a single print per contact stamp', () => {
  const fx = new ElementVolumetrics({});
  const events = [];
  fx.burst = (element, event) => events.push(event);
  for (const id of ['stormstitch', 'upwellingsteps', 'tourmaline-suture', 'sirocco-bellows', 'leeward-ladder',
    'galaxywheel', 'heliopausesail', 'dustwing-migration', 'snowshoeprints', 'trilithon', 'taluszipper']) {
    const { Ability, config } = roster.find(entry => entry.ID === id);
    const previous = settings[id];
    settings[id] = config.settings;
    const marks = [], domes = [];
    const ability = new Ability({
      lights: { acquire: () => null, release() {} },
      decals: { spawn: (mode, at, stamp) => marks.push(stamp) },
      bursts: { spawn: (mode, at, burst) => domes.push(burst) }
    });
    try {
      events.length = 0;
      ability.spawn(new Vector3(), new Vector3(0, 0, -1), 8);
      const element = config.meta.element;
      fx.track(ability, { element, castId: id, isLine: config.meta.cast === 'line' });
      for (let frame = 1; frame <= 57; frame++) {
        const dt = config.settings.lifetime / 60;
        ability.update(dt);
        fx.update(dt);
        if (ability.contactVolume?.mesh.visible) {
          const u = ability.contactVolume.mesh.material.uniforms;
          assert.ok(u.opacity.value <= 0.5 && u.radius.value <= 1.65, id);
        }
        if (id === 'dustwing-migration' && frame === 30) {
          const flock = ability.art.art.rig.flock;
          assert.equal(flock.length, 8);
          for (const { bird } of flock) assert.ok(bird.scale.x <= 1 && bird.visible);
        }
      }
      assert.ok(ability.contacted && ability.u >= 1, id);
      fx.observe({ type: 'terrain-impact', castId: id, element, position: [0, 0, -8] });
      assert.deepEqual(events, ['cast'], id);
      assert.equal(domes.length, 0, id);
      assert.ok(marks.length && marks.every(m => m.radius <= 1.8 && m.life < 0.6), id);
      assert.ok(marks.length <= Math.ceil(config.settings.lifetime / 0.19), id);
      if (id === 'galaxywheel' || id === 'heliopausesail') {
        assert.ok(marks.every(m => m.radius < 0.6), id + ' star print stays beneath the prow or arm');
      }
    } finally {
      ability.destroy();
      ability.dispose();
      fx.clear();
      if (previous) settings[id] = previous;
      else delete settings[id];
    }
  }
  fx.dispose();
});

test('Atelier upper ornaments stay in frame and the Tidal Terrace grid stays local', () => {
  const box = new Box3(), matrix = new Matrix4();
  for (const id of ['livingrubric', 'cairnfall', 'inversionrain', 'tidalterrace', 'leap-second']) {
    const { Ability, config } = roster.find(entry => entry.ID === id);
    const previous = settings[id];
    settings[id] = config.settings;
    const cast = new Ability({ lights: { acquire: () => null, release() {} } });
    try {
      cast.spawn(new Vector3(), new Vector3(0, 0, -1), 8);
      let highest = 0;
      for (let frame = 1; frame < config.settings.lifetime * 30; frame++) {
        cast.update(1 / 30);
        cast.group.updateMatrixWorld(true);
        if (id === 'leap-second') {
          highest = Math.max(highest, box.setFromObject(cast.art.art.coil, true).max.y);
        }
        if (id === 'tidalterrace' && frame === 35) {
          const grid = cast.art.bent.sheetMaterial.uniforms;
          assert.ok(grid.uRadius.value > 2 && grid.uRadius.value <= 3.2);
          assert.ok(grid.uFade.value > 0 && grid.uFade.value <= 0.15);
          assert.equal(grid.uRings.value, 4);
          assert.equal(grid.uSpokes.value, 10);
        }
        cast.group.traverseVisible(mesh => {
          if (!mesh.isInstancedMesh) return;
          if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
          for (let i = 0; i < mesh.count; i++) {
            mesh.getMatrixAt(i, matrix);
            box.copy(mesh.geometry.boundingBox).applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld);
            highest = Math.max(highest, box.max.y);
          }
        });
      }
      assert.ok(highest > 3.5 && highest < 4.1, id + ' peak height ' + highest);
    } finally {
      cast.destroy();
      cast.dispose();
      if (previous) settings[id] = previous;
      else delete settings[id];
    }
  }
});
