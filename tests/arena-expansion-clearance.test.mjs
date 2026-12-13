import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Scene, Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { AbsoluteZeroThreadAbility, CONFIG } from '../packs/sandbox/src/abilities/expansion-2026/frost/AbsoluteZeroThread.js';
import { MassWeftAbility } from '../packs/sandbox/src/abilities/expansion-2026/gravity/MassWeftAbility.js';
import weft from '../packs/sandbox/src/abilities/expansion-2026/gravity/mass-weft.config.js';
import { Ability as Winter } from '../packs/sandbox/src/abilities/expansion-2026/winters-borrowed-breath/index.js';
import winter from '../packs/sandbox/src/abilities/expansion-2026/winters-borrowed-breath/config.js';
import { Ability as Tribunal } from '../packs/sandbox/src/abilities/expansion-2026/refraction-tribunal/index.js';
import tribunal from '../packs/sandbox/src/abilities/expansion-2026/refraction-tribunal/config.js';

function cast(t, Ability, config, frames, direction = new Vector3(1,0,0)) {
  settings[config.id] = structuredClone(config.settings);
  const a = new Ability({scene:new Scene(),lights:{acquire:()=>({}),set(){},release(){}}});
  t.after(() => { a.destroy(); a.dispose(); });
  a.spawn(new Vector3(),direction,5);
  for (let i=0; i<frames; i++) a.update(1/60);
  return a;
}

function positions(mesh) {
  const matrix = new Matrix4();
  return Array.from({length:mesh.count},(_,i) => {
    mesh.getMatrixAt(i,matrix);
    return {base:new Vector3().setFromMatrixPosition(matrix),height:new Vector3().setFromMatrixScale(matrix).y};
  });
}

test('Winter keeps its far wall while the near plates form a sill on both axes', t => {
  for (const dir of [new Vector3(1,0,0),new Vector3(0,0,-1)]) {
    const a = cast(t,Winter,winter,102,dir);
    const plates = positions(a.plates);
    const near = plates.filter(({base}) => base.dot(dir) < -.8 * a.config.zoneRadius);
    assert.ok(near.length && near.every(p => p.base.y + p.height < .55));
    assert.ok(plates.some(p => p.base.dot(dir)>0 && p.height>.6));
  }
});

test('Thread places tall shards behind the freeze and low chips in front', t => {
  const a = cast(t,AbsoluteZeroThreadAbility,CONFIG,48);
  const shards = positions(a.spine);
  assert.ok(shards.some(p => p.base.x > a.length && p.height > 3));
  assert.ok(shards.every(p => p.base.x > a.length || p.height < 1.65));
});

test('Mass Weft keeps the dark mass above the target and arches near the hand', t => {
  const a = cast(t,MassWeftAbility,weft,24);
  const u = a._gsig.massMaterial.uniforms;
  assert.ok(u.uFocus.value.y - u.uSize.value > 1.6);
  assert.ok(a.config.archReach < .5);
});

test('Tribunal retains the full verdict radius around a narrow column', t => {
  const a = cast(t,Tribunal,tribunal,100);
  assert.equal(a.config.verdictRadius,1.7);
  assert.ok(a.column.visible && a.column.scale.x < .83);
});
