import test from 'node:test';
import assert from 'node:assert/strict';
import { classicArt } from '../packs/sandbox/src/eteru/ClassicArt.js';
import { prepareEteru } from '../packs/sandbox/src/eteru/EteruVisual.js';
import { byId, ensureKinds, isKindLoaded, stateFor } from '../packs/sandbox/src/vendor/eteru/renderer.js';

test('classic art edits only rendering state and stays inside the loaded classic pack', async () => {
  // Every classic kind loads in the same chunk. Resolve just one kind here to
  // guard against accidentally introducing a lazy dependency into the wrapper.
  await ensureKinds(['dust']);
  for (let id = 1; id <= 1000; id++) {
    const source = stateFor(byId.get(id));
    const before = structuredClone(source);
    const inspect = state => {
      assert.equal(state.kind, source.kind);
      assert.equal(state.duration, source.duration);
      assert.equal(state.energy, source.energy);
      assert.equal(state.rate, source.rate);
      assert.equal(state.size, source.size);
      assert.equal(state.seed, source.seed);
      assert.ok(state.scale > 0 && state.scale <= 2, id);
      assert.ok(state.mods.length <= source.mods.length + 1, id);
      assert.deepEqual(state.mods.slice(0, source.mods.length), source.mods);
      assert.ok(state.mods.every(isKindLoaded), id);
      return { group: { traverse() {}, getObjectByName() {} } };
    };
    classicArt(source, inspect);
    assert.deepEqual(source, before);
  }
});

test('fine particles use wider strokes at both arena LODs with the pinned shader layout', async () => {
  for (const [id, signature] of [
    [1, 'size *= 1.2'], [13, 'size *= 1.6'], [9, 'point*(1.45'],
    [94, 'step(sz.x,.30)'], [109, 'step(sz.x,.30)'], [20, 'step(sz.x,.30)'], [90, 'step(sz.x,.30)']
  ]) {
    for (const mobile of [true, false]) {
      const fx = (await prepareEteru(id))({ mobile, reducedMotion: false });
      let tuned = false;
      fx.group.traverse(node => {
        if (!node.material?.vertexShader?.includes(signature)) return;
        assert.equal(node.material.uniforms.extra.value, 0);
        tuned = true;
      });
      fx.dispose();
      assert.ok(tuned, 'Expected a stroke adjustment for #' + id);
    }
  }
});

test('arrow profile changes preserve span and local targeting', async () => {
  const make = await prepareEteru(351);
  const fx = make();
  const anchor = fx.group.getObjectByName('Flight anchor');
  assert.equal(anchor.children[0].scale.y, 2.25);
  assert.equal(anchor.children[0].scale.z, 2.25);
  assert.ok(fx.alignSpan(8));
  fx.update(fx.duration * fx.impactFraction);
  fx.group.updateMatrixWorld(true);
  assert.ok(Math.abs(anchor.matrixWorld.elements[14] - 8) < .05);
  fx.dispose();
});
