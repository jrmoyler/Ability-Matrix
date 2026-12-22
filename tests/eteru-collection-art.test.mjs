import assert from 'node:assert/strict';
import test from 'node:test';
import { byId } from '../packs/sandbox/src/vendor/eteru/renderer.js';
import { prepareEteru } from '../packs/sandbox/src/eteru/EteruVisual.js';

test('collection revisions reach the pinned shaders on desktop and touch', async () => {
  for (const [id, signature] of [
    [1001, '2.15*unit*(order0'], [1001, '1.48*unit*life'], [1001, '1.38*unit*(.06'],
    [1381, '2.35*alpha*flow'], [1381, 'smoothstep(.01,.48,y)'], [2307, 'float lip ='], [3624, 'gl_FragColor.a *= .34'],
    [4515, 'gl_FragColor.a *= .20'], [4888, 'opacity * 1.45']
  ]) {
    const record = structuredClone(byId.get(id));
    for (const mobile of [true, false]) {
      const fx = (await prepareEteru(id))({mobile});
      let found = false;
      fx.group.traverse(({material}) => {
        if (material?.vertexShader?.includes(signature) || material?.fragmentShader?.includes(signature)) found = true;
      });
      fx.dispose();
      assert.ok(found, 'Missing ' + signature + ' on ' + id);
      assert.deepEqual(byId.get(id), record);
    }
  }
});

test('blade and frontier accents own clocks, contacts, mobile budgets and disposal', async () => {
  for (const id of [1981, 2008, 2212, 2240, 3032]) {
    const factory = await prepareEteru(id);
    const normal = factory({mobile:false});
    const still = factory({mobile:true, reducedMotion:true});
    const mesh = normal.group.getObjectByName('Contact slivers');
    const reduced = still.group.getObjectByName('Contact slivers');
    assert.ok(mesh.geometry.index.count > reduced.geometry.index.count);
    for (const attr of Object.values(mesh.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite));
    normal.update(normal.duration * .61);
    still.update(still.duration * .9);
    assert.equal(mesh.material.uniforms.phase.value, .61);
    assert.ok(Math.abs(reduced.material.uniforms.phase.value - .48) < .001);
    let disposed = 0;
    for (const r of [mesh.geometry, mesh.material]) r.addEventListener('dispose', () => disposed++);
    normal.dispose();
    normal.dispose();
    assert.equal(disposed, 2);
    assert.equal(mesh.parent, null);
    assert.ok(reduced.parent);
    still.dispose();
  }
});
