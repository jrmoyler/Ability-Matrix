import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {CombatStateManager} from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import {MechanicSystems} from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import {bindGlassReflection, mirrorContact} from '../packs/sandbox/src/combat/ucsm/mechanics/GlassReflection.js';

function encounter(slug) {
  const manager = new CombatStateManager();
  manager.upsertEntity({id:'caster', teamId:'player', position:[0,0,-8]});
  const systems = new MechanicSystems(manager);
  const uid = 'mechanics/worldshape/' + slug;
  const result = systems.command({family:'worldshape', uid, ownerId:'caster', position:[0,0,0], direction:[0,0,1]});
  assert.ok(result.ok);
  for (let step=0; step<30; step++) manager.advance();
  return {systems, terrain:systems.worldshape};
}

test('thermal inflow pulls a moving body toward the fissure, stops at its edge and expires', () => {
  const {terrain, systems} = encounter('the-scorched-kingdom');
  const moved = terrain.move([0,0,-1.1],[0,0,-1]);
  assert.ok(moved[2]>-1 && moved[2]<-.9);
  assert.deepEqual(terrain.move([0,0,-1],[0,0,-1]), [0,0,-1]);
  assert.deepEqual(terrain.move([0,0,-4],[0,0,-3]), [0,0,-3]);
  systems.cancel('caster');
  assert.deepEqual(terrain.move([0,0,-1.1],[0,0,-1]), [0,0,-1]);
});

test('the nearest glass face mirrors incident light, other cover wins and a miss stays straight', () => {
  const {terrain, systems} = encounter('the-glass-labyrinth');
  const hit = mirrorContact(terrain,2,-6,0,1,12);
  assert.ok(hit);
  assert.ok(hit.direction[0] < -.1 && hit.direction[2] < 0);
  const dot = (a,b) => a[0]*b[0]+a[2]*b[2];
  assert.ok(Math.abs(dot(hit.direction,hit.normal)+dot([0,0,1],hit.normal))<1e-8);
  assert.equal(mirrorContact(terrain,0,-6,0,1,12),null);
  systems.counter.ridges.set('screen',{shape:{kind:'disc',x:2,z:-4,r:.45}});
  assert.equal(mirrorContact(terrain,2,-6,0,1,12),null);
});

test('an authored line front spends only its remaining travel after a bounce and a pooled recast can reflect again', () => {
  const {terrain} = encounter('the-glass-labyrinth');
  const beam = {
    origin:new Vector3(2,0,-6), direction:new Vector3(0,0,1), side:new Vector3(), position:new Vector3(2,0,-6),
    length:12, front:0, u:0,
    pointAt(f,out) { return out.copy(this.origin).addScaledVector(this.direction, f*this.length); },
    advance(step) { this.front += step; this.u=Math.min(1,this.front/this.length); this.pointAt(this.u,this.position); return this.u===1; }
  };
  const standalone = {};
  bindGlassReflection(beam, () => false, standalone);
  assert.equal(beam.advance(7),false);
  assert.equal(standalone.reflection,undefined);
  assert.deepEqual(beam.position.toArray(),[2,0,1]);
  for (let i=0;i<2;i++) {
    beam.origin.set(2,0,-6);beam.direction.set(0,0,1);beam.position.copy(beam.origin);
    beam.front=beam.u=0;beam.length=12;
    const record = {};
    bindGlassReflection(beam,()=>terrain,record);
    assert.equal(beam.advance(3),false);
    assert.equal(record.reflection,undefined);
    assert.equal(beam.advance(3),false);
    assert.ok(record.reflection);
    const firstLeg=record.reflection.point[2]+6;
    assert.ok(Math.abs(firstLeg+beam.length+.002-12)<1e-8);
    assert.ok(beam.position.z<record.reflection.point[2]);
    assert.equal(beam.advance(8),true);
  }
});
