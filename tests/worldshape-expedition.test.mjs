import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import {
  WORLDSHAPE_EXPANSION,
  solarBearing,
} from '../packs/sandbox/src/combat/ucsm/mechanics/WorldshapeExpansion.js';

function scenario(element) {
  const spec = WORLDSHAPE_EXPANSION.find((p) => p.element === element);
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'ally', position: [0, 0, -8] });
  const s = new MechanicSystems(m);
  const request = {
    id: 'field',
    family: 'worldshape',
    uid: spec.uid,
    ownerId: 'caster',
    position: [0, 0, 0],
    direction: [0, 0, 1],
  };
  const accepted = s.command(request);
  assert.ok(accepted.ok, spec.name);
  for (let i = 0; i < s.t(spec.anticipation) + 2; i++) m.advance();
  const field = s.worldshape.regions.get(accepted.id);
  assert.ok(field, spec.name);
  function actor(id, x, z, teamId = 'enemy') {
    return m.upsertEntity({ id, position: [x, 0, z], teamId, health: 100 });
  }
  function pulse() {
    const end = field.nextPulse;
    while (m.tick <= end + 1) m.advance();
    return m.recentEvents
      .filter((e) => e.abilityUid === spec.uid && e.type === 'hit' && e.tick >= end)
      .flatMap((e) => e.targetIds);
  }
  return { m, s, spec, field, actor, pulse };
}

test('each worldshape renders detailed distinct sculpture at every real collider and releases the scene on disposal', () => {
  for (const spec of WORLDSHAPE_EXPANSION) {
    const { m, s, field } = scenario(spec.element);
    const view = new MechanicPresentation(new Scene(), s);
    const { g } = view.add('art', 'worldshape', field);
    assert.ok(g.getObjectByName('worldshapeHero:' + spec.style));
    for (let i = 0; i < field.ridges.length; i++) {
      const model = g.getObjectByName('expedition:' + spec.style + ':' + i),
        ridge = field.ridges[i];
      assert.ok(model, spec.uid);
      assert.equal(model.position.x, ridge.x);
      assert.equal(model.position.z, ridge.z);
      assert.ok(model.geometry.attributes.position.count > 300);
      assert.equal(model.geometry.attributes.position.count, model.geometry.attributes.normal.count);
    }
    view.update();
    assert.ok(g.children.every((n) => n.scale.toArray().every(Number.isFinite)));
    s.cancel('caster');
    m.advance();
    assert.equal(s.worldshape.regions.size, 0);
    view.dispose();
  }
});

test('the wind corridor lifts while walking, carries movement downstream and ends cleanly', () => {
  const { s, spec } = scenario('wind');
  const end = s.worldshape.move([0, 0, -1], [0, 0, 0]);
  assert.ok(end[2] > 0.7);
  assert.ok(end[1] > 0.8);
  assert.equal(s.worldshape.heightAt([0, 0, 0]), spec.height);
  s.cancel('caster');
  assert.deepEqual(s.worldshape.move([0, 0, -1], [0, 0, 0]), [0, 0, 0]);
});

test('the acoustic shell reflects once and its baffles protect the center', () => {
  const { m, actor, pulse } = scenario('sound');
  actor('source', 0, -5);
  actor('outer', 0, -2.6, 'ally');
  actor('inner', 0, 0, 'ally');
  actor('foe', 0, -2.2);
  m.submit({
    ownerId: 'source',
    teamId: 'enemy',
    type: 'hit',
    damage: 1,
    element: 'sound',
    abilityUid: 'practice/sonar',
    targetIds: ['inner', 'outer'],
  });
  m.advance();
  m.advance();
  assert.equal(m.entities.get('inner').health, 99.5);
  assert.equal(m.entities.get('outer').health, 99);
  assert.equal(m.recentEvents.filter((e) => e.tags.includes('chamber-echo')).length, 1);
  assert.deepEqual(pulse(), ['foe']);
});

test('living ground expands its influence with water and goes dormant around fire', () => {
  const { m, actor, pulse } = scenario('nature');
  actor('near', 0, 0.55);
  actor('far', 0, -3.3);
  assert.deepEqual(pulse(), ['near']);
  const imprint = (element) =>
    m.regions.set(element, {
      id: element,
      element,
      shape: { kind: 'disc', x: 3, z: 0, r: 1 },
      sourceEventId: element,
      sourceUid: 'practice/' + element,
      expiresTick: m.tick + 100,
      teamId: 'ally',
    });
  imprint('water');
  assert.deepEqual(pulse(), ['far', 'near']);
  imprint('fire');
  assert.deepEqual(pulse(), []);
});

test('an infected host propagates spores beyond the mycelial core', () => {
  const { m, actor, pulse } = scenario('poison');
  actor('seed', 1.45, 0);
  actor('neighbour', 3.05, 0);
  actor('distant', -3.2, 0);
  assert.deepEqual(pulse(), ['seed']);
  assert.deepEqual(pulse(), ['neighbour', 'seed']);
  assert.ok(m.entities.get('neighbour').statuses.some((st) => st.tag === 'poisoned'));
});

test('only a target crossing the rotating sun lane loses its shadow', () => {
  const { m, field, actor, pulse } = scenario('light');
  const theta = solarBearing(field, field.nextPulse, m.budget.tickRate),
    dx = Math.sin(theta),
    dz = Math.cos(theta);
  actor('lit', 2 * dx, 2 * dz);
  actor('unlit', 2 * dz, -2 * dx);
  for (const id of ['lit', 'unlit'])
    m.entities.get(id).statuses.push({ tag: 'obscured', expiresTick: 100, teamId: 'enemy' });
  assert.deepEqual(pulse(), ['lit']);
  assert.ok(!m.entities.get('lit').statuses.some((st) => st.tag === 'obscured'));
  assert.ok(m.entities.get('unlit').statuses.some((st) => st.tag === 'obscured'));
});

test('sanctuary cleanses one hostile ailment per pulse, and never removes an existing larger shield', () => {
  const { m, actor, pulse } = scenario('holy');
  actor('wounded', 0, 0, 'ally');
  actor('warded', 0, 2, 'ally');
  actor('intruder', 0, 1);
  const patient = m.entities.get('wounded');
  patient.statuses.push(
    ...['poisoned', 'burning', 'wet'].map((tag) => ({ tag, teamId: 'enemy', expiresTick: 200 })),
  );
  m.entities.get('warded').shields = 0.9;
  pulse();
  assert.equal(patient.shields, 0.14);
  assert.deepEqual(
    patient.statuses.map((s) => s.tag),
    ['burning', 'wet'],
  );
  assert.equal(m.entities.get('warded').shields, 0.9);
  assert.equal(m.entities.get('intruder').shields, 0);
});

test('the cosmic fault bends crossing shots, preserves misses and strikes its marked seam', () => {
  const { s, actor, pulse } = scenario('cosmic');
  actor('onAxis', 0, -2);
  actor('beside', 1.8, -2);
  const straight = [0, 0, 6],
    miss = [12, 0, 6];
  const bent = s.worldshape.refractProjectile([0, 0, -6], straight);
  assert.ok(bent[0] > 2);
  assert.deepEqual(s.worldshape.refractProjectile([12, 0, -6], miss), miss);
  assert.deepEqual(pulse(), ['onAxis']);
  s.cancel('caster');
  assert.deepEqual(s.worldshape.refractProjectile([0, 0, -6], straight), straight);
});

test('walkable surfaces keep their shaded tile faces on the collision cone at every radius', () => {
  for (const element of ['wind', 'nature']) {
    const { s, spec, field } = scenario(element);
    const view = new MechanicPresentation(new Scene(), s);
    const surface = view.add('test-field', 'worldshape', field).g.getObjectByName('walkable-terrace:' + spec.style);
    assert.ok(surface.material.vertexColors);
    const positions = surface.geometry.getAttribute('position');
    const colors = surface.geometry.getAttribute('color');
    assert.equal(colors.count, positions.count);
    const tones = new Set();
    for (let i = 0; i < positions.count; i++) {
      const ground = s.worldshape.heightAt([positions.getX(i), 0, positions.getZ(i)]);
      assert.ok(Math.abs(positions.getY(i) - ground) < 0.028);
      tones.add([colors.getX(i), colors.getY(i), colors.getZ(i)].join(','));
    }
    assert.ok(tones.size >= 5);
    view.dispose();
  }
});
