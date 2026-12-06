import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import {
  addInvocation,
  poseInvocation
} from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicInvocation.js';
import {
  MECHANIC_PRESETS,
  MECHANIC_VARIANTS
} from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';

test('all 115 mechanics draw their elemental form from the resolved actor and stop at the prescribed beat', () => {
  const view = {
    geo: {},
    mat: {},
    resources: [],
    reducedMotion: false,
    s: { m: { entities: new Map([['caster', { position: [-2, 0, 1] }]]) } }
  };
  const presets = [...Object.values(MECHANIC_PRESETS), ...Object.values(MECHANIC_VARIANTS)];
  assert.equal(presets.length, 115);
  const release = {
    weave: 'anchor',
    stance: 'finisher',
    counter: 'reversal',
    worldshape: 'worldshape',
    convergence: 'convergence'
  };
  const families = new Set(),
    shapes = new Set();
  for (const preset of presets) {
    for (const kind of ['anticipation', release[preset.family]]) {
      const data = { ownerId: 'caster', position: [5, 0, 2], family: preset.family };
      const item = { g: new Group(), kind, data };
      addInvocation(view, item, preset);
      const { mesh, duration } = item.invocation;
      poseInvocation(item, duration * 0.5);
      mesh.onBeforeRender();
      const u = mesh.material.uniforms;
      assert.deepEqual(u.source.value.toArray(), [-2, 0, 1]);
      assert.deepEqual(u.destination.value.toArray(), [5, 0, 2]);
      assert.equal(u.age.value, 0.5);
      assert.equal(u.charge.value, kind === 'anticipation' ? 1 : 0);
      assert.equal(mesh.visible, true);
      const pos = mesh.geometry.attributes.position;
      assert.ok(pos.count > 40 && pos.count < 2400 && pos.array.every(Number.isFinite), preset.uid);
      shapes.add(mesh.geometry);
      families.add(u.family.value);
      poseInvocation(item, duration);
      assert.equal(mesh.visible, false);
    }
  }
  assert.equal(families.size, 5);
  assert.equal(shapes.size, 23);
  assert.equal(view.resources.length, 24);
  const silhouettes = new Set(
    [...shapes].map((g) => Buffer.from(g.attributes.position.array.buffer).toString('base64'))
  );
  assert.equal(silhouettes.size, 23);
  for (const g of shapes) {
    assert.deepEqual([...g.attributes.crestSide.array], [-1, 1]);
    const sectors = g.attributes.sector.array,
      indices = g.index.array;
    for (let i = 0; i < indices.length; i += 3) {
      assert.equal(sectors[indices[i]], sectors[indices[i + 1]], 'a triangle crosses a moving sector');
      assert.equal(sectors[indices[i]], sectors[indices[i + 2]], 'a triangle crosses a moving sector');
    }
  }
  for (const resource of view.resources) resource.dispose();
});

test('a reflected counter follows its returned source and a refused action draws nothing', () => {
  const preset = MECHANIC_PRESETS.counter;
  const view = {
    geo: {},
    mat: {},
    resources: [],
    reducedMotion: true,
    s: { m: { entities: new Map() } }
  };
  const item = { kind: 'reversal', g: new Group(), data: { from: [-4, 0, 2], position: [8, 0, 0] } };
  addInvocation(view, item, preset);
  item.invocation.mesh.onBeforeRender();
  const u = item.invocation.mesh.material.uniforms;
  assert.deepEqual(u.source.value.toArray(), [-4, 0, 2]);
  assert.equal(u.still.value, 1);
  const refused = { kind: 'refused', g: new Group(), data: item.data };
  addInvocation(view, refused, preset);
  assert.equal(refused.g.children.length, 0);
  for (const resource of view.resources) resource.dispose();
});
