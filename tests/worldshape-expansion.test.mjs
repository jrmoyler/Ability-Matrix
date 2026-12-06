import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Vector3 } from 'three';
import { MECHANIC_PRESETS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { WORLDSHAPE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/worldshapeVariants.js';
import { IMPLEMENTED_MECHANICS } from '../packs/sandbox/src/combat/ucsm/registry.js';
import { STATUS_OF } from '../packs/sandbox/src/combat/ucsm/ontology.js';

const ticks = (m, n) => { for (let i = 0; i < n; i++) m.advance(); };
const setup = (spec) => {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, -8] });
  m.upsertEntity({ id: 'enemy', teamId: 'enemy', position: [0, 0, 0], health: 20 });
  m.upsertEntity({ id: 'ally', teamId: 'player', position: [0, 0, 1], health: 20 });
  const s = new MechanicSystems(m);
  assert.equal(s.command({ family: 'worldshape', uid: spec.uid, position: [0, 0, 0], direction: [0, 0, 1] }).ok, true);
  ticks(m, s.t(spec.anticipation) + 1);
  return { m, s, region: [...s.worldshape.regions.values()][0] };
};

test('five worldshape profiles are selectable, attributed and expire cleanly', () => {
  assert.equal(WORLDSHAPE_VARIANTS.length, 5);
  assert.equal(new Set(WORLDSHAPE_VARIANTS.map(p => p.uid)).size, 5);
  for (const p of WORLDSHAPE_VARIANTS) {
    assert.ok(IMPLEMENTED_MECHANICS.find(e => e.uid === p.uid && e.selectable));
    const { m, s, region } = setup(p);
    assert.ok(region, p.uid);
    assert.equal(region.ridges.length, p.ridges.length);
    ticks(m, s.t(p.pulse) + 2);
    assert.ok(m.recentEvents.some(e => e.abilityUid === p.uid && e.element === p.element && e.type === 'hit'), p.uid);
    assert.ok(m.entities.get('enemy').statuses.some(status => status.tag === STATUS_OF[p.element]), p.uid);
    assert.equal(m.entities.get('ally').health, 20, p.uid);
    assert.ok(m.entities.get('enemy').health < 20, p.uid);
    ticks(m, s.t(p.life) + 1);
    assert.equal(s.worldshape.regions.size, 0, p.uid);
    assert.equal(s.worldshape.blocked([-5, 0, 0], [5, 0, 0]), false, p.uid);
  }
});

test('floodplain has no cover and its current scales with movement distance', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'floodplain');
  const { s } = setup(p);
  assert.equal(s.worldshape.blocked([-3, 0, 0], [3, 0, 0]), false);
  const one = s.worldshape.move([0, 0, 0], [1, 0, 0]);
  const half = s.worldshape.move([0, 0, 0], [0.5, 0, 0]);
  assert.ok(Math.abs(one[2] - 2 * half[2]) < 1e-9);
  assert.ok(one[2] > 0);
});

test('solid ridge collision follows cast direction and is removed on interrupt', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'glass');
  const { m, s, region } = setup(p);
  const r = region.ridges[0];
  assert.equal(s.worldshape.blocked([r.x - 2, 0, r.z], [r.x + 2, 0, r.z]), true);
  s.cancel('caster');
  assert.equal(s.worldshape.regions.size, 0);
  assert.equal(s.worldshape.blocked([r.x - 2, 0, r.z], [r.x + 2, 0, r.z]), false);
  ticks(m, 5);
  assert.equal([...m.regions.values()].filter(x => x.sourceUid === p.uid).length, 0);
});

test('a caster inside a ridge may move outward but cannot move deeper or enter from outside', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'glass');
  const { s, region } = setup(p);
  const r = region.ridges[0];
  const center = [r.x, 0, r.z];
  const towardEdge = [r.x - 0.2, 0, r.z];
  const outside = [r.x - 2, 0, r.z];
  assert.deepEqual(s.worldshape.move(center, towardEdge), towardEdge);
  assert.deepEqual(s.worldshape.move(towardEdge, outside), outside);
  assert.deepEqual(s.worldshape.move(towardEdge, center), towardEdge);
  assert.deepEqual(s.worldshape.move(outside, center), outside);
  assert.equal(s.worldshape.blocked(center, outside), true, 'line of sight remains blocked');
});

test('ability displacement cannot leave the caster inside terrain and preserves clear teleports', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'glass');
  const { s, region } = setup(p);
  const r = region.ridges[0], from = [r.x - 2, 0, r.z], inside = [r.x, 0, r.z];
  assert.deepEqual(s.worldshape.resolveAbilityMovement(from, inside), from);
  const beyond = [r.x + 2, 0, r.z];
  assert.deepEqual(s.worldshape.resolveAbilityMovement(from, beyond), beyond);
  assert.deepEqual(s.worldshape.resolveAbilityMovement(inside, from), from);
});

test('glacier visible ramp has the same height and radius as its collision surface', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'glacier');
  const { s, region } = setup(p), view = new MechanicPresentation(new Scene(), s);
  const item = view.add('glacier', 'worldshape', region);
  const surface = item.g.getObjectByName('glacier-surface');
  assert.ok(surface);
  assert.ok(Math.abs(surface.geometry.parameters.radius * surface.scale.x - p.radius) < 1e-9);
  assert.ok(Math.abs(surface.geometry.parameters.height * surface.scale.y - p.height) < 1e-9);
  assert.ok(Math.abs(surface.position.y - p.height / 2) < 1e-9);
  assert.ok(Math.abs(s.worldshape.heightAt(region.position) - p.height) < 1e-9);
  view.dispose();
});

test('five worldshape rigs have finite, distinctive mesh structures and release resources', () => {
  const signatures = [];
  for (const p of WORLDSHAPE_VARIANTS) {
    const { s, region } = setup(p), scene = new Scene(), view = new MechanicPresentation(scene, s);
    const item = view.add('shape', 'worldshape', region);
    const shapes = [];
    item.g.traverse(node => { if (node.isMesh) { assert.ok(node.geometry.attributes.position.count > 0); const color = node.material.color ?? node.material.uniforms?.tint?.value; assert.ok(color, p.uid); shapes.push([node.geometry.type, color.getHex(), ...node.scale.toArray()]); } });
    assert.ok(shapes.length >= 10, p.uid);
    signatures.push(JSON.stringify(shapes));
    view.dispose();
    assert.equal(scene.children.length, 0);
  }
  assert.equal(new Set(signatures).size, 5);
});

test('a budget-blocked worldshape pulse retries without presenting a phantom impact', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'floodplain');
  const { m, s, region } = setup(p);
  m.tick = region.nextPulse;
  s.used = s.b.eventsPerTick;
  m.cues.length = 0;
  const expectedTick = region.nextPulse;
  s.worldshape.update();
  assert.equal(region.nextPulse, expectedTick, 'blocked pulse must remain due');
  assert.equal(m.cues.some(c => c.phase === 'terrain-pulse'), false, 'no visual for a refused hit');
  s.used = 0;
  s.worldshape.update();
  assert.ok(m.queue.some(e => e.type === 'hit' && e.abilityUid === p.uid), 'next available tick queues the actual pulse');
  assert.ok(m.cues.some(c => c.phase === 'terrain-pulse'));
  assert.ok(region.nextPulse > expectedTick);
});

test('all six terrain plans show the collision discs at cast heading during the full wind-up', () => {
  for (const p of [MECHANIC_PRESETS.worldshape, ...WORLDSHAPE_VARIANTS]) {
    const m = new CombatStateManager(), s = new MechanicSystems(m), scene = new Scene();
    m.upsertEntity({ id: 'caster', position: [0, 0, -8] });
    const view = new MechanicPresentation(scene, s);
    const c = { family: 'worldshape', id: 'plan', uid: p.uid, ownerId: 'caster',
      position: [1, 0, -1], direction: [0.6, 0, 0.8] };
    const aim = view.build('terrain-aim', c);
    assert.equal(aim.userData.blocked.visible, false);
    const boundary = aim.getObjectByName('field-boundary');
    assert.equal(boundary.scale.x, p.radius);
    assert.equal(boundary.geometry.type, 'RingGeometry');
    assert.equal(boundary.castShadow, false);
    const plan = view.add('charge', 'anticipation', c, p.anticipation);
    assert.equal(plan.g.getObjectByName('field-boundary').geometry, boundary.geometry);
    assert.equal(plan.g.getObjectByName('field-boundary').material, boundary.material);
    for (let i = 0; i < s.t(p.anticipation); i++) {
      view.update();
      assert.deepEqual(plan.g.scale.toArray(), [1, 1, 1], p.name);
      m.advance();
    }
    assert.equal(s.worldshape.activate(c), null);
    const ridges = s.worldshape.regions.get(c.id).ridges;
    const rings = plan.g.children.filter(mesh => mesh.name === 'ridge-footprint');
    assert.equal(rings.length, ridges.length, p.name);
    rings.forEach((ring, i) => {
      const center = ring.getWorldPosition(new Vector3());
      assert.ok(Math.hypot(center.x - ridges[i].x, center.z - ridges[i].z) < 1e-8, p.name);
      assert.equal(ring.scale.x, ridges[i].r);
    });
    assert.equal(s.worldshape.placement(c).reason, 'terrain overlap');
    view.dispose();
  }
});

test('flood current integrates only the submerged distance on entry, exit and through-crossings', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'floodplain');
  const { s } = setup(p);
  const reach = p.radius;
  for (const [start, end, submerged] of [
    [-2 * reach, 0, reach], [0, 2 * reach, reach], [-2 * reach, 2 * reach, 2 * reach],
    [-2 * reach, -reach, 0], [0, 0, 0]
  ]) {
    const moved = s.worldshape.move([start, 0, 0], [end, 0, 0]);
    assert.ok(Math.abs(moved[2] - submerged * p.current) < 1e-8);
  }
});

test('a terrain pulse reaches ground behind its own cover while the same ridge still blocks a shot', () => {
  for (const p of WORLDSHAPE_VARIANTS.filter(spec => spec.ridges.length)) {
    const { m, s, region } = setup(p);
    const ridge = region.ridges[0];
    const scale = (p.radius - 0.15) / Math.hypot(ridge.x, ridge.z);
    const pos = [ridge.x * scale, 0, ridge.z * scale];
    m.setPosition('enemy', ...pos);
    assert.equal(s.worldshape.blocked(region.position, pos), true, p.name);
    m.setPosition('ally', ...pos);
    const hp = m.entities.get('enemy').health;
    ticks(m, s.t(p.pulse) + 1);
    assert.ok(m.entities.get('enemy').health < hp, p.name);
    assert.equal(m.entities.get('ally').health, 20, p.name);
  }
});

test("Glacier's Dominion changes traction only inside the live shelf", () => {
  const glacier = WORLDSHAPE_VARIANTS.find(p => p.style === 'glacier');
  const { m, s } = setup(glacier);
  assert.equal(s.worldshape.tractionAt([0,0,0]), 0.5);
  assert.equal(s.worldshape.tractionAt([glacier.radius+0.01,0,0]), 1);
  ticks(m, s.t(glacier.life)+1);
  assert.equal(s.worldshape.tractionAt([0,0,0]), 1);
});

test('releasing the same walking input leaves a longer stopping distance on the ice shelf', async () => {
  const { Locomotion } = await import('../packs/sandbox/src/sandbox/Locomotion.js');
  const { PerspectiveCamera, Vector3 } = await import('three');
  const { s } = setup(WORLDSHAPE_VARIANTS.find(p => p.style === 'glacier'));
  const coast = x => {
    const actor = {position:new Vector3(x,0,0),root:{visible:true},facing:0,
      gait:{dir:new Vector3()},turnToward() {}};
    const locomotion = new Locomotion({character:actor,camera:new PerspectiveCamera(),
      input:{keys:new Set()},particles:{get() {return {};}}});
    locomotion.velocity.set(0,0,-2);
    for(let i=0;i<15;i++) {
      locomotion.update(1/30,{traction:s.worldshape.tractionAt(actor.position.toArray())});
    }
    return -actor.position.z;
  };
  assert.ok(coast(0) > coast(7)*1.8);
});

test('floodplain relieves a ragdoll joint according to immersion and restores gravity on expiry', async () => {
  const { Ragdoll } = await import('../packs/sandbox/src/combat/Ragdoll.js');
  const { FLOOD_SURFACE_HEIGHT } = await import('../packs/sandbox/src/combat/ucsm/mechanics/worldshapeVariants.js');
  const flood = WORLDSHAPE_VARIANTS.find(p=>p.style==='floodplain');
  const { m,s }=setup(flood), terrain=s.worldshape;
  // Integrate independent joints with no bone/floor projections. At each
  // position, measure the production substep's actual vertical acceleration.
  const acceleration=(x,y,carried=0)=>{
    const body=Object.assign(Object.create(Ragdoll.prototype), {
      px:[x],py:[y],pz:[0],vx:[0],vy:[0],vz:[0],prevX:[0],prevY:[0],prevZ:[0],grounded:[false],
      constraints:[],pins:[],buoyancy:carried,_solveGround(){},_solveLimits(){}
    });
    body._step(1/60,{gravity:-10,damping:0,radius:.1,iterations:1},terrain);
    return Math.round(body.vy[0]*60*100)/100;
  };
  assert.equal(acceleration(0,FLOOD_SURFACE_HEIGHT),-5);
  assert.equal(Math.abs(acceleration(0,FLOOD_SURFACE_HEIGHT-.1)),0);
  assert.equal(acceleration(0,FLOOD_SURFACE_HEIGHT+.2),-10);
  assert.equal(acceleration(flood.radius+.01,FLOOD_SURFACE_HEIGHT),-10);
  assert.equal(acceleration(0,FLOOD_SURFACE_HEIGHT,.8),-2);
  ticks(m,s.t(flood.life)+1);
  assert.equal(acceleration(0,FLOOD_SURFACE_HEIGHT),-10);
});
