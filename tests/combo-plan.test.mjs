import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMS, PRIMARY_FORM, LOOK, planSpectacle, scaleOf, vortexState, VORTEX, footprintOf, meetingOf } from '../packs/sandbox/src/combat/ucsm/comboPlan.js';

test('every element has a look and a primary form', () => {
  assert.equal(Object.keys(LOOK).length, 23);
  for (const e of Object.keys(LOOK)) {
    assert.ok(FORMS.includes(PRIMARY_FORM[e]), e);
    for (const k of ['dark', 'mid', 'hot', 'smoke']) assert.match(LOOK[e][k], /^#[0-9a-f]{6}$/i);
  }
});

test('wind + earth is a dust vortex; fire ignites it (the reference sequence)', () => {
  const dust = planSpectacle(['wind', 'earth']);
  assert.deepEqual(dust.forms, ['vortex']);
  assert.equal(dust.base, 'earth');
  assert.equal(dust.overlay, null);
  const fire = planSpectacle(['fire', 'earth', 'wind']);
  assert.equal(fire.overlay, 'fire');
  assert.equal(fire.hot, true);
  assert.equal(fire.key, planSpectacle(['wind', 'fire', 'earth']).key);
});

test('any two elements blend into one column: matter is the body, energy ignites it', () => {
  const p = planSpectacle(['shadow', 'fire']);
  assert.deepEqual([p.forms[0], p.base, p.overlay], ['vortex', 'shadow', 'fire']);
  const q = planSpectacle(['holy', 'void']);
  assert.ok(q.base && q.overlay && q.base !== q.overlay);
  const r = planSpectacle(['earth', 'water', 'poison', 'fire']);
  assert.equal(r.base, 'earth');
  assert.equal(r.overlay, 'fire');
  assert.deepEqual([...r.mix].sort(), ['poison', 'water']);
  assert.deepEqual(planSpectacle(['storm', 'water']).forms, ['vortex', 'arcs']);
  assert.deepEqual(planSpectacle(['frost']).forms, ['bloom']);
  assert.ok(planSpectacle(['holy', 'void', 'storm', 'fire']).forms.length <= 2);
});

test('every pair of elements has a plan with a body', () => {
  const all = Object.keys(LOOK);
  for (const a of all) for (const b of all) {
    if (a >= b) continue;
    const p = planSpectacle([a, b]);
    assert.equal(p.forms[0], 'vortex', `${a}+${b}`);
    assert.ok(p.base, `${a}+${b}`);
  }
});

test('vortex timeline: ignition, burn, collapse, scorch', () => {
  const s0 = vortexState(0, 4.5);
  assert.equal(s0.front, -1);
  assert.equal(vortexState(4.5, 4.5).flash, 1);
  assert.ok(vortexState(4.5 + VORTEX.rise, 4.5).front >= 1);
  const dieAt = 4.5 + VORTEX.burn;
  assert.equal(vortexState(0, 4.5).dieAt, dieAt);
  assert.equal(vortexState(dieAt, 4.5).funnel, false);
  assert.equal(vortexState(dieAt + VORTEX.scorch + 0.1, 4.5).alive, false);
  assert.equal(vortexState(VORTEX.hold + 0.1, null).funnel, false);
});

test('scale clamps and shrinks generic stacks', () => {
  const r = scaleOf({ radius: 99, intensity: 99, tier: 1 });
  assert.ok(r.radius <= 4.4 && r.power <= 1.6);
  assert.ok(scaleOf({ radius: 2, tier: 3 }).power < scaleOf({ radius: 2, tier: 1 }).power);
  assert.ok(Number.isFinite(scaleOf({}).height));
});

test('footprints and their meeting', () => {
  assert.deepEqual(footprintOf({ kind: 'disc', x: 1, z: 2, r: 3 }), { x: 1, z: 2, r: 3 });
  assert.equal(footprintOf({ kind: 'capsule', ax: 0, az: 0, bx: 4, bz: 0, r: 1 }).x, 2);
  assert.equal(meetingOf({ x: 0, z: 0, r: 1 }, { x: 5, z: 0, r: 1 }), null);
  const m = meetingOf({ x: 0, z: 0, r: 2 }, { x: 2, z: 0, r: 2 });
  assert.ok(m && m.r >= 0.8);
});
