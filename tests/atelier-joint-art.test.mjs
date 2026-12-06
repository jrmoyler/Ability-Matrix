import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {bloodSpells} from '../packs/sandbox/src/atelier/fourth/blood.js';
import {time} from '../packs/sandbox/src/atelier/fifth/time.js';

function dispose(group) {
  const resources = new Set();
  group.traverse(({geometry,material}) => {
    if (geometry) resources.add(geometry);
    if (material) resources.add(material);
  });
  for (const resource of resources) resource.dispose();
}

test('lamprey uncoils from the origin even on a minimum-range cast; the jaw still bites at reach', () => {
  const spell = bloodSpells.find(s => s.id === 'marrow-lamprey');
  const group = new Group(), state = spell.build(group);
  try {
    for (const reach of [.6, 5.4, spell.range]) {
      const contacts = [];
      for (const t of [0,.08,.35,.58,.77,.8,1]) {
        spell.update(state,t,reach,(key,x,z) => contacts.push({key,x,z}));
        for (const joint of state.art.chain) {
          if (joint.visible) assert.ok(joint.position.z >= 0 && joint.position.z <= reach);
        }
      }
      assert.ok(contacts.some(p => p.key === 'bite' && p.x === 0 && p.z === reach));
      assert.ok(state.pieces.every(({mesh}) => !mesh.visible));
    }
  } finally { dispose(group); }
});

test('each camera bellows follows its own shutter and all share one geometry inside the pooled cast', () => {
  const spell = time.find(s => s.id === 'exposure-strip');
  const group = new Group(), state = spell.build(group);
  try {
    assert.equal(state.pieces.length, state.art.length);
    assert.equal(new Set(state.pieces.map(({mesh}) => mesh.geometry)).size, 1);
    spell.update(state,.45,4,() => {});
    for (const [index,{mesh}] of state.pieces.entries()) {
      assert.equal(mesh.parent, state.art[index].g);
      assert.ok(mesh.visible);
    }
    spell.update(state,1,4,() => {});
    spell.update(state,0,7,() => {});
    assert.ok(state.pieces.every(({mesh}) => !mesh.visible));
  } finally { dispose(group); }
});
