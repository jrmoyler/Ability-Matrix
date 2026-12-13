import { ELEMENT_GROUPS } from '../packs/sandbox/src/config/elements.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactMark } from '../packs/sandbox/src/foundry/contactMarks.js';

test('receiver imprints use bounded, deterministic and distinct ground triangles', () => {
  const profiles = new Set();
  for (const { id: element } of ELEMENT_GROUPS) {
    const geo = contactMark(element),
      copy = contactMark(element);
    const p = geo.attributes.position;
    assert.deepEqual(p.array, copy.attributes.position.array);
    assert.ok(p.count > 0 && p.count <= 384 && p.count % 3 === 0);
    for (let i = 0; i < p.count; i++) {
      assert.equal(p.getY(i), 0);
      assert.ok(Math.hypot(p.getX(i), p.getZ(i)) < 2);
    }
    profiles.add(p.array.join(','));
    geo.dispose();
    copy.dispose();
  }
  assert.equal(profiles.size, 23);
  assert.equal(contactMark('unknown'), null);
});
