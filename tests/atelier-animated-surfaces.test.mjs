import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { spells } from '../packs/sandbox/src/atelier/roster.js';

const elements = new Set(['nature','poison','light','holy','cosmic','gravity','shadow','void']);

test('the 40 animated surfaces reuse their mesh on replay and respect a changed motion preference', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis,'matchMedia');
  let reduced = false;
  Object.defineProperty(globalThis,'matchMedia',{configurable:true,value:() => ({matches:reduced})});
  try {
    const selected = spells.filter(spell => elements.has(spell.element));
    assert.equal(selected.length,40);
    for (const spell of selected) {
      const group = new Group();
      const art = spell.build(group);
      const surface = group.getObjectByName(spell.label+' animated surface');
      assert.ok(surface,spell.id);
      const geometry = surface.geometry;
      const uniforms = surface.material.uniforms;
      const strike = () => {};
      for (const setting of [false,true,false]) {
        reduced = setting;
        spell.update(art,0,8,strike);
        assert.equal(surface.visible,false,spell.id);
        spell.update(art,.5,8,strike);
        assert.equal(surface.visible,!reduced,spell.id);
        assert.equal(surface.geometry,geometry,spell.id);
        assert.equal(uniforms.clock.value,.5,spell.id);
        assert.equal(uniforms.reach.value,8,spell.id);
        spell.update(art,1,8,strike);
        assert.equal(surface.visible,false,spell.id);
      }
      const resources = new Set();
      group.traverse(node => {
        if(node.geometry) resources.add(node.geometry);
        if(node.material) resources.add(node.material);
      });
      for(const resource of resources) resource.dispose();
    }
  } finally {
    if(previous) Object.defineProperty(globalThis,'matchMedia',previous);
    else delete globalThis.matchMedia;
  }
});
