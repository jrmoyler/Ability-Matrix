import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { drawCast } from '../packs/sandbox/src/foundry/liveRender.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { compile } from '../packs/sandbox/src/foundry/compiler.js';

test('all shipped Foundry casts render telegraph, flight, confirmed contact and fade without stale resources', () => {
  const app = { scene: new T.Scene(), camera: new T.PerspectiveCamera() };
  assert.equal(BLUEPRINTS.length, 69);
  for (const blueprint of BLUEPRINTS) {
    const compiled = compile(blueprint);
    const s = { compiled, tick: 0, aim: [1, 0, -3], origin: [0, 0, 0], released: false, bodies: [] };
    const view = drawCast(app, s);
    view.update(s, false);
    const released = { ...s, tick: 12, released: true, bodies: [[0.5, 0, -1.5]] };
    view.update(released, false);
    if (['beam', 'tether'].includes(compiled.definition.delivery)) {
      const link = app.scene.children[0].children.find(m => m.material?.uniforms?.braid);
      assert.ok(link.visible && link.scale.y >= 3);
      assert.ok(link.material.uniforms.gain.value < 0.5);
    }
    const resources = new Set();
    for (const still of [false, true]) {
      for (const age of [0, 6, 17]) {
        view.update(
          { ...released, tick: 15 + age, bodies: [], impact: { tick: 15, position: s.aim } },
          still,
        );
        app.scene.updateMatrixWorld();
        let visible = 0;
        app.scene.traverse((o) => {
          if (!o.isMesh) return;
          resources.add(o.geometry);
          resources.add(o.material);
          if (o.isInstancedMesh) resources.add(o);
          if (!o.visible) return;
          assert.ok(o.matrixWorld.elements.every(Number.isFinite));
          if (o.isInstancedMesh) assert.ok(o.count > 0 && o.count <= o.instanceMatrix.count);
          visible++;
        });
        if (age < 16) assert.ok(visible >= 2, compiled.definition.uid);
      }
    }
    const pending = new Set(resources);
    for (const r of resources) r.addEventListener('dispose', () => assert.ok(pending.delete(r)));
    view.dispose();
    assert.equal(pending.size, 0);
    assert.equal(app.scene.children.length, 0);
  }
});
