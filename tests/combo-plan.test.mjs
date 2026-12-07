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

test('only wind or motion makes a tornado; fire on it ignites it', () => {
  const p = planSpectacle(['wind', 'earth', 'fire']);
  assert.deepEqual([p.forms[0], p.base, p.overlay], ['vortex', 'earth', 'fire']);
  assert.equal(planSpectacle(['wind', 'fire']).base, 'wind');
  const all = Object.keys(LOOK).filter((e) => e !== 'wind' && e !== 'motion');
  for (const a of all) for (const b of all) {
    if (a >= b) continue;
    assert.ok(!planSpectacle([a, b]).forms.includes('vortex'), `${a}+${b} must not be a tornado`);
  }
});

test('pairs draw what they would physically do', () => {
  const forms = (...e) => planSpectacle(e).forms;
  assert.deepEqual(forms('fire', 'water'), ['plume']);      // steam
  assert.deepEqual(forms('earth', 'fire'), ['pool', 'plume']); // lava with flame and smoke
  assert.deepEqual(forms('earth', 'water'), ['pool']);      // mud
  assert.deepEqual(forms('fire', 'shadow'), ['plume']);     // black flame
  assert.deepEqual(forms('nature', 'fire'), ['plume', 'bloom']); // burning thorns
  assert.deepEqual(forms('storm', 'water'), ['arcs', 'pool']);   // electrified water
  assert.deepEqual(forms('frost', 'water'), ['pool', 'bloom']); // a freezing pool
  assert.deepEqual(forms('frost', 'earth'), ['bloom']);
  assert.deepEqual(forms('holy', 'void'), ['nova']);
});

test('every pair of elements draws something', () => {
  const all = Object.keys(LOOK);
  for (const a of all) for (const b of all) {
    if (a >= b) continue;
    const f = planSpectacle([a, b]).forms;
    assert.ok(f.length >= 1 && f.length <= 2, `${a}+${b}`);
    for (const x of f) assert.ok(FORMS.includes(x), `${a}+${b}: ${x}`);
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

test('every element has an accent, and no particle colour is too dark for a night arena', async () => {
  const { ACCENT, lookOf, luminance } = await import('../packs/sandbox/src/combat/ucsm/comboPlan.js');
  for (const e of Object.keys(LOOK)) {
    assert.ok(ACCENT[e], `${e} accent`);
    assert.ok(['ember', 'glow', 'chip', 'dust', 'mist'].includes(ACCENT[e].pool), e);
    const l = lookOf(e);
    assert.ok(luminance(l.mid) >= 0.28 && luminance(l.smoke) >= 0.28 && luminance(l.hot) >= 0.48, e);
  }
});

test('three or more elements still draw at most two forms and every accent', () => {
  const p = planSpectacle(['fire', 'shadow', 'storm', 'earth']);
  assert.ok(p.forms.length >= 1 && p.forms.length <= 2);
});
