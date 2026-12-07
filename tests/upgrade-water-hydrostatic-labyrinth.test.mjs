import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';

const UID = 'mechanics/weave/hydrostatic-labyrinth';
const make = () => {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0], health: 10 });
  const s = new MechanicSystems(m), scene = new Scene(), v = new MechanicPresentation(scene, s);
  return { v, scene };
};
const meshes = (g) => { const out = []; g.traverse((n) => { if (n.isMesh) out.push(n); }); return out; };

test('the hydrostatic anchor is a fountain: cistern, rippling surface, six flowing arches', () => {
  const { v, scene } = make();
  const g = v.build('anchor', { uid: UID });
  const ms = meshes(g);
  const names = ms.map((n) => n.geometry.type);
  const arches = ms.filter((n) => n.geometry.type === 'TubeGeometry');
  assert.equal(arches.length, 6, 'six arches of water');
  assert.ok(ms.some((n) => n.material === v.mat.hydroSurface), 'a water surface in the cistern');
  assert.ok(arches.every((n) => n.material === v.mat.hydroStream), 'arches share the stream shader');
  assert.ok(names.includes('LatheGeometry'), 'a lathed bronze cistern');
  assert.ok(ms.some((n) => n.geometry.name === 'weaveMetalwork:water'), 'the cast spillway pipes stay');
  assert.ok(ms.length <= 30, 'bounded mesh count');
  for (const mesh of ms) {
    assert.ok(mesh.position.toArray().every(Number.isFinite));
    assert.ok(mesh.scale.toArray().every(Number.isFinite));
  }
  // The stream shader reads the presentation clock so the water keeps moving.
  assert.equal(v.mat.hydroStream.uniforms.uTime, v.terrainTime);
  // A second anchor shares the geometry and material (pooled, not rebuilt).
  const again = meshes(v.build('anchor', { uid: UID }));
  assert.equal(again.find((n) => n.geometry.type === 'TubeGeometry').geometry, arches[0].geometry);
  v.dispose();
  assert.equal(scene.children.length, 0);
});
