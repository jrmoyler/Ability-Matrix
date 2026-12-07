import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';

// Force is raw kinetic transfer: every Force cast lands with a shock front, a fracture
// star and thrown slabs. The layer is presentation only and must be pooled and finite.
const { createForceImpact, installForceImpact } = await import('../packs/sandbox/src/abilities/force-identity/ForceImpact.js');
const { AbilityPhase } = await import('../packs/sandbox/src/abilities/Ability.js');

function fakeCast() {
  return {
    ctx: {},
    phase: AbilityPhase.TRAVEL,
    isActive: true,
    position: new Vector3(2, 0, 5),
    u: 0.8,
    age: 0.4,
    impactTime: 0,
    impactDuration: 1,
    fadeDuration: 1.5,
    lightBoost: 0
  };
}

test('ForceImpact stays hidden before the beat, gathers during travel, and answers on impact', () => {
  const cast = fakeCast();
  const fx = createForceImpact(cast, { radius: () => 3 });
  fx.update(cast, 1 / 30);
  const visible = () => fx.group.children.filter((m) => m.visible).length;
  assert.equal(visible(), 1, 'only the faint gather ring shows during travel');
  cast.phase = AbilityPhase.IMPACT;
  fx.update(cast, 1 / 30);
  assert.ok(visible() >= 4, 'shock, dust, cracks and slabs all show on the beat');
  for (let i = 0; i < 40; i++) fx.update(cast, 1 / 30);
  const slabs = fx.group.children.find((m) => m.isInstancedMesh);
  const m = slabs.instanceMatrix.array;
  for (let i = 0; i < m.length; i++) assert.ok(Number.isFinite(m[i]), 'slab matrices stay finite');
  // Slabs land on the floor: nothing keeps falling through it.
  for (let i = 0; i < slabs.count; i++) assert.ok(m[i * 16 + 13] > -0.01);
  fx.reset();
  assert.equal(visible(), 0);
  fx.dispose();
});

test('installForceImpact wraps an ability without altering its own methods', () => {
  const calls = [];
  class Fake {
    constructor() {
      this.group = new Group();
      this.ctx = {};
      this.isActive = true;
      this.phase = AbilityPhase.IMPACT;
      this.position = new Vector3();
      this.createShaders();
    }
    createShaders() { calls.push('shaders'); }
    onSpawn() { calls.push('spawn'); }
    update() { calls.push('update'); }
    dispose() { calls.push('dispose'); }
  }
  installForceImpact(Fake, { radius: () => 2 });
  const f = new Fake();
  assert.ok(f.forceImpact && f.group.children.includes(f.forceImpact.group));
  f.onSpawn();
  f.update(1 / 30);
  f.dispose();
  assert.deepEqual(calls, ['shaders', 'spawn', 'update', 'dispose']);
});
