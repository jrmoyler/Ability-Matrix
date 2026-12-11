import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGNATURE_REACTIONS as signatures } from '../packs/sandbox/src/catalyst/signatures.js';
import { applyFamily, REACTION_FAMILIES } from '../packs/sandbox/src/catalyst/families.js';
import { evaluateReaction, ELEMENT_IDS } from '../packs/sandbox/src/catalyst/graph.js';
import { ReactionEngine } from '../packs/sandbox/src/catalyst/engine.js';

test('canonical elements own three distinct, named contact roles; no signature shadows another', () => {
  assert.equal(signatures.length, 69);
  for (const field of ['id', 'product', 'name']) {
    assert.equal(new Set(signatures.map(def => def[field])).size, signatures.length, field);
  }
  assert.equal(new Set(signatures.map(def => def.presentation.form)).size, signatures.length);
  assert.deepEqual(new Set(signatures.map(def => def.family)), new Set(REACTION_FAMILIES));
  for (const element of ELEMENT_IDS) {
    assert.deepEqual(signatures.filter(def => def.element === element).map(def => def.role),
      ['constructive', 'suppressive', 'cascading']);
  }
});

for (const def of signatures) {
  test(def.id + ' activates on contact, obeys counterplay and expires', () => {
    const context = { mode: 'sequential', parameters: { ...def.conditions } };
    const hit = evaluateReaction(def.inputs, context);
    assert.equal(hit.reactionId, def.id);
    assert.equal(hit.products[0]?.id, def.product);
    assert.equal(hit.consequence.activated, true);
    assert.ok(hit.products.every(p => p.intensity > 0));
    const blocked = evaluateReaction(def.inputs, { ...context, inhibitors: def.inhibitors });
    assert.ok(!blocked.products.length, 'counter-element prevented material conversion');
    const weak = evaluateReaction(def.inputs, { ...context, intensity: def.threshold / 2 });
    assert.ok(!weak.products.length, 'weak contact produced no material');
    if (Object.keys(def.conditions).length) {
      assert.equal(evaluateReaction(def.inputs, {}).classification, 'conditional');
    }
    const engine = new ReactionEngine({ seed: 17 });
    const input = { eventId: 'hit', castId: 'cast', sourceId: 'caster', targetId: 'target', elements: def.inputs, context };
    assert.ok(engine.submit(input).accepted);
    const [event] = engine.step();
    assert.equal(event.castId, 'cast');
    assert.equal(event.sourceId, 'caster');
    assert.deepEqual(event.resolution, hit);
    assert.equal(engine.active.size, def.products.length);
    for (let t = 0; t < def.durationTicks; t++) engine.step();
    assert.equal(engine.active.size, 0);
  });
}
const base = { transfer: 0.8, consumption: 0.6, combat: {status:'marked'} };
const input = {intensity:0.5, quantity:0.8, targetIntensity:0.6, exposure:0.1, resonance:0.5};
const checks = {
  synthesis: o => assert.equal(o.productIntensity, 0.32),
  decomposition: o => assert.equal(o.fragments, 2),
  catalysis: o => assert.equal(o.consumed, 0),
  inhibition: o => assert.equal(o.targetRemaining, 0.36),
  amplification: o => assert.equal(o.productIntensity, 0.55),
  neutralization: o => assert.equal(o.neutralized, 0.4),
  'phase-transition': o => assert.equal(o.converted, 0.4),
  propagation: o => assert.equal(o.spread, 0.26),
  saturation: o => { assert.equal(o.activated, false); assert.equal(o.charge, 0.5); },
  resonance: o => assert.equal(o.gain, 0.09),
  displacement: o => assert.equal(o.displaced, 0.4),
  cascade: o => assert.equal(o.spread, 0.18),
};
for (const family of REACTION_FAMILIES) {
  test('family balance: ' + family, () => {
    const def = { ...base, family };
    checks[family](applyFamily(def, input));
    for (const intensity of [0, 0.01, 0.2, 0.65, 0.99, 1]) {
      const state = { ...input, intensity };
      const out = applyFamily(def, state);
      assert.deepEqual(out, applyFamily(def, state));
      assert.ok(out.productIntensity + out.spread <= out.transfer + out.gain + 0.000002);
      assert.ok(Math.abs(out.remaining + out.consumed - state.quantity) < 0.000002);
      assert.ok(out.productIntensity >= 0 && out.productIntensity <= 1);
      if (out.gain && family !== 'saturation') {
        assert.ok(Math.abs(out.targetRemaining + out.gain - state.targetIntensity) < 0.000002);
      }
    }
  });
}
test('saturation pays accumulated exposure once when the trigger opens', () => {
  const def = { ...base, family: 'saturation' };
  const first = applyFamily(def, input);
  const next = applyFamily(def, { ...input, exposure: first.charge });
  assert.equal(next.charge, 0);
  assert.equal(next.productIntensity, 0.9);
  assert.equal(next.gain, first.charge);
});
