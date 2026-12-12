import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { spells } from '../packs/sandbox/src/atelier/roster.js';
import { AtelierGroundField } from '../packs/sandbox/src/atelier/strokes/AtelierGroundField.js';

test('all 115 Atelier casts select their element print and share one shader', () => {
  const prints = new Map(), sources = new Set();
  for (const spell of spells) {
    const { mesh } = new AtelierGroundField(new Group(), spell);
    const values = mesh.material.uniforms.uImprint.value;
    assert.equal(values.length, 3);
    assert.ok(values.every(Number.isFinite));
    if (prints.has(spell.element)) assert.deepEqual(values, prints.get(spell.element));
    prints.set(spell.element, values);
    sources.add(mesh.material.fragmentShader);
    mesh.material.dispose();
    mesh.geometry.dispose();
  }
  assert.equal(spells.length, 115);
  assert.equal(new Set([...prints.values()].map(String)).size, 23);
  assert.equal(sources.size, 1);
});

test('repeated contact advances the pulse, reduced motion freezes it, reuse clears it', () => {
  const field = new AtelierGroundField(new Group(), spells[0]);
  const u = field.mesh.material.uniforms;
  for (let i = 0; i <= 20; i++) {
    field.strike(i / 60, i, 1, 2);
    field.update(i / 60, 0.4, 8, false);
  }
  assert.ok(u.uPulseAge.value > 0.5 && u.uPulseAge.value < 0.6);
  assert.equal(field.mesh.position.x, 20);
  field.update(0.37, 0.45, 8, true);
  assert.equal(u.uTime.value, 0);
  assert.equal(u.uPulse.value, 0);
  field.reset();
  assert.equal(field.mesh.visible, false);
  field.strike(0.01, 1, 2, 3);
  field.update(0.01, 0.05, 8, false);
  assert.equal(u.uPulse.value, 1);
  field.mesh.geometry.dispose();
  field.mesh.material.dispose();
});

test('all five void casts keep their authored art visible alongside the rift', async () => {
  const { atelierRoster } = await import('../packs/sandbox/src/atelier/roster.js');
  const { settings } = await import('../packs/sandbox/src/config/settings.js');
  const { Vector3 } = await import('three');
  const casts = atelierRoster().filter(c => c.config.meta.element === 'void');
  assert.equal(casts.length, 5);
  for (const { ID, Ability, config } of casts) {
    const previous = settings[ID];
    settings[ID] = config.settings;
    const ability = new Ability({ lights: { acquire: () => null, release() {} } });
    try {
      ability.spawn(new Vector3(), new Vector3(0, 0, -1), 6);
      ability.update(config.settings.lifetime * .53);
      assert.equal(ability.voidRig.masses.length, 0, ID);
      const visible = [];
      for (const child of ability.group.children) {
        if (child === ability.voidRig.root) continue;
        child.traverseVisible(o => { if (o.isMesh && o.layers.mask) visible.push(o); });
      }
      assert.ok(visible.length > 0, ID);
    } finally {
      ability.destroy();
      ability.dispose();
      if (previous) settings[ID] = previous;
      else delete settings[ID];
    }
  }
});
