// The sandbox is one place: every engine is loaded before the first cast, the
// combat arena matches the walkable arena, and the caster's own earlier terrain
// and anchors give way so every mechanic lands however often it is cast.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MECHANIC_PRESETS as P, MECHANIC_BUDGET } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const arena = () => {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player' });
  m.upsertEntity({ id: 'enemy', teamId: 'enemy', position: [30, 0, 30], health: 10 });
  return { m, s: new MechanicSystems(m) };
};
let serial = 0;
const order = (family, position, extra = {}) => ({
  id: `t${++serial}`, family, uid: P[family].uid, ownerId: 'caster', teamId: 'player',
  position, direction: [0, 0, 1], ...extra
});

test('every source engine loads behind the loading veil, never on a cast', () => {
  const app = read('packs/sandbox/src/core/App.js');
  const load = app.slice(app.indexOf('  async load() {'), app.indexOf('  async _precompile('));
  assert.match(load, /Object\.keys\(VENDOR_PACKS\)/);
  assert.match(load, /this\.loadRuntime\(pack, \{ quiet: true \}\)/);
  assert.match(load, /Promise\.allSettled/);
  // The veil lifts only after every engine has settled.
  assert.ok(load.indexOf('Promise.allSettled') < load.indexOf('this.loading.hide()'));
});

test('VFX Shots compile on their own renderer during warm-up', () => {
  const shots = read('packs/sandbox/src/sandbox/shots/createShotRuntime.js');
  assert.match(shots, /runtime\.prewarm = \(id\) =>/);
  assert.match(shots, /layer\.render\(true\)/);
  assert.match(shots, /layer\.markFrame\(\)/);
});

test('the combat arena reaches past the walkable arena', async () => {
  const { settings } = await import('../packs/sandbox/src/config/settings.js');
  const host = read('packs/sandbox/src/combat/ucsm/mechanics/MechanicHost.js');
  assert.match(host, /arenaRadius: mechanicArenaRadius\(\)/);
  assert.match(host, /this\.systems\.b\.arenaRadius = mechanicArenaRadius\(\)/);
  const reach = Number(host.match(/const MECHANIC_REACH = (\d+)/)[1]);
  assert.ok(settings.move.arenaRadius + reach > MECHANIC_BUDGET.arenaRadius);
  const { m, s } = arena();
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [settings.move.arenaRadius, 0, 0] });
  const edge = [settings.move.arenaRadius + 7, 0, 0];
  // The old fixed 48 m boundary refused every mechanic near the walkable edge.
  assert.equal(s.weave.placement(order('weave', edge)).reason, 'outside cast range');
  s.b.arenaRadius = settings.move.arenaRadius + reach;
  assert.equal(s.weave.placement(order('weave', edge)).reason, null);
  assert.equal(s.worldshape.placement(order('worldshape', edge)).reason, undefined);
});

test('strict terrain is the default; the sandbox lets the caster\'s own terrain give way', () => {
  const { s } = arena();
  assert.equal(s.worldshape.activate(order('worldshape', [0, 0, -6])), null);
  assert.equal(s.worldshape.placement(order('worldshape', [0.5, 0, -6])).reason, 'terrain overlap');
  s.worldshape.yieldsOwn = (owner) => owner === 'caster';
  assert.equal(s.worldshape.activate(order('worldshape', [0.5, 0, -6])), null);
  assert.equal(s.worldshape.regions.size, 1, 'the overlapped shape retired');
  // Fill the budget, then one more: the oldest gives way.
  for (let i = 1; i < s.b.maxWorldshapes; i++) {
    const a = (i / s.b.maxWorldshapes) * Math.PI * 2;
    assert.equal(s.worldshape.activate(order('worldshape', [Math.cos(a) * 22, 0, Math.sin(a) * 22])), null);
  }
  assert.equal(s.worldshape.regions.size, s.b.maxWorldshapes);
  const oldest = s.worldshape.regions.keys().next().value;
  assert.equal(s.worldshape.activate(order('worldshape', [0, 0, 10])), null);
  assert.equal(s.worldshape.regions.size, s.b.maxWorldshapes);
  assert.ok(!s.worldshape.regions.has(oldest), 'the oldest shape gave way');
  // Someone else's terrain never yields.
  const { s: duel } = arena();
  duel.worldshape.yieldsOwn = (owner) => owner === 'caster';
  assert.equal(duel.worldshape.activate(order('worldshape', [0, 0, -6], { ownerId: 'enemy', teamId: 'enemy' })), null);
  assert.equal(duel.worldshape.placement(order('worldshape', [0.5, 0, -6])).reason, 'terrain overlap');
});

test('strict anchors are the default; the sandbox lets the caster\'s own anchors give way', () => {
  const { s } = arena();
  const triangle = [[-1.5, 0, -2.8], [1.4, 0, -3], [0, 0, -5.2]];
  for (const p of triangle) assert.equal(s.weave.activate(order('weave', p)), null);
  assert.equal(s.weave.placement(order('weave', [0, 0, -8])).reason, 'anchor limit');
  const other = 'mechanics/weave/cryostasis-mesh';
  s.weave.yieldsOwn = (owner) => owner === 'caster';
  // A fourth anchor rolls the oldest off.
  assert.equal(s.weave.activate(order('weave', [0, 0, -8])), null);
  assert.equal(s.weave.anchors.size, P.weave.maxAnchors);
  // The same triangle again: anchors it would stand on step aside.
  for (const p of triangle) assert.equal(s.weave.activate(order('weave', p)), null);
  assert.equal(s.weave.anchors.size, P.weave.maxAnchors);
  // Changing weave clears the previous weave's anchors instead of refusing.
  assert.equal(s.weave.activate(order('weave', [5, 0, -4], { uid: other })), null);
  assert.deepEqual([...s.weave.anchors.values()].map((a) => a.uid), [other]);
});
