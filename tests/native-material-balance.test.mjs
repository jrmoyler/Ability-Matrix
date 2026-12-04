import test from 'node:test';
import assert from 'node:assert/strict';
import { balanceNativeMaterials } from '../packs/sandbox/src/abilities/nativeMaterialBalance.js';

test('pooled hand and ink materials follow each edit without compounding their exposure', () => {
  class Ink {
    constructor() {
      this.handMaterial = material(['uEdgeGlow', 'uRim']);
      this.poolMaterial = material(['uRim']);
    }
  }
  function material(keys) {
    const uniforms = Object.fromEntries(keys.map((key) => [key, { value: 0 }]));
    return { uniforms, userData: { sync(value) {
      for (const uniform of Object.values(uniforms)) uniform.value = value;
    } } };
  }
  const original = { ID: 'umbra', Ability: Ink };
  const entry = balanceNativeMaterials(original);
  const ink = new entry.Ability();
  for (const value of [1, 1, 0, 2]) {
    ink.handMaterial.userData.sync(value);
    ink.poolMaterial.userData.sync(value);
    assert.equal(ink.handMaterial.uniforms.uEdgeGlow.value, value * 1.32);
    assert.equal(ink.poolMaterial.uniforms.uRim.value, value * 0.64);
  }
  assert.ok(ink instanceof Ink);
  assert.equal(original.Ability, Ink);
  const other = { ID: 'unrelated', Ability: Ink };
  assert.equal(balanceNativeMaterials(other), other);
});
