import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { Color, Group } from 'three';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { buildMantle, mantleMaterial, PRESENTATION_PRESETS } from '../packs/sandbox/src/foundry/previewPresets.js';
import { ReactionPresentation } from '../packs/sandbox/src/catalyst/presentation.js';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';
import { LOOK } from '../packs/sandbox/src/combat/ucsm/comboPlan.js';

test('46 distinct, deterministic mantle surfaces at both quality levels', () => {
  for (const quality of [true, false]) {
    const hashes = new Set();
    for (const element of ELEMENT_IDS) {
      for (const mode of ['crest', 'wake']) {
        const preset = PRESENTATION_PRESETS[element + '-' + mode];
        assert.ok(Object.isFrozen(preset));
        const geometry = buildMantle(preset, quality),
          other = buildMantle(preset, quality);
        const p = geometry.attributes.position;
        assert.ok(p.count > 0 && p.count < 3200 && p.array.every(Number.isFinite));
        assert.equal(geometry.attributes.uv.count, p.count);
        assert.ok(geometry.index.array.every((i) => i < p.count));
        assert.deepEqual(p.array, other.attributes.position.array);
        hashes.add(createHash('sha256').update(p.array).digest('hex'));
        geometry.dispose();
        other.dispose();
      }
    }
    assert.equal(hashes.size, 46);
  }
});

test('author material choices bind uniforms without substituting shader code', () => {
  const accent = new Color('#00D9B5');
  const make = (material, texture) => mantleMaterial({ color: '#ff4400', material, texture, glow: 0.4 }, accent);
  const a = make('metal', 'bands'),
    b = make('glass', 'veins');
  assert.equal(a.vertexShader, b.vertexShader);
  assert.equal(a.fragmentShader, b.fragmentShader);
  assert.equal(a.uniforms.finish.value, 2);
  assert.equal(b.uniforms.finish.value, 0);
  assert.equal(a.uniforms.style.value, 2);
  assert.equal(b.uniforms.style.value, 0);
  a.dispose();
  b.dispose();
});

test('Catalyst retargeting updates partner pigment even when the slot is pooled', () => {
  const view = new ReactionPresentation(new Group(), { capacity: 1, reducedMotion: () => true });
  try {
    for (const d of SIGNATURE_REACTIONS) {
      assert.ok(view.accept({ key: 'a', id: d.id, element: d.element, role: d.role, tick: 1, durationTicks: 42 }));
      const partner = d.inputs.find((e) => e !== d.element) ?? d.element;
      assert.equal(view.active.get('a').u.uReagent.value.getHex(), new Color(LOOK[partner].mid).getHex());
    }
  } finally {
    view.dispose();
  }
});
