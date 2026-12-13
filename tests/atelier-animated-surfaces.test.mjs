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

test('Missing Carriage enters ahead of the caster before reaching full size, even on a short cast', () => {
  const carriage=spells.find(spell => spell.id==='missing-carriage');
  const group=new Group(),state=carriage.build(group);
  const coach=group.getObjectByName('Missing Carriage coach');
  const strike=()=>{};
  for(const reach of [.6,5.4,16]){
    carriage.update(state,0,reach,strike);
    carriage.update(state,.1,reach,strike);
    assert.ok(coach.position.z>0 && coach.position.z<reach);
    assert.ok(coach.scale.x<.5);
    carriage.update(state,.30,reach,strike);
    assert.ok(coach.scale.x>.9);
    carriage.update(state,.73,reach,strike);
    assert.ok(Math.abs(coach.position.z-reach)<1e-9);
  }
  const resources=new Set();
  group.traverse(node=>{
    if(node.geometry)resources.add(node.geometry);
    if(node.material)resources.add(node.material);
  });
  for(const resource of resources)resource.dispose();
});

test('shadow figures retain local silver detail through contact without lifting the floor or mist', async () => {
  const { Color } = await import('three');
  const luminance = new Color();
  const valueAt = (mesh, index) => {
    mesh.getColorAt(index, luminance);
    return luminance.r * .2126 + luminance.g * .7152 + luminance.b * .0722;
  };
  for (const [id, darkShape] of [['gloammoth', 'wingprint'], ['longhound', 'veil'], ['thornstitch', 'abyss']]) {
    const spell = spells.find(s => s.id === id);
    const group = new Group();
    const state = spell.build(group);
    const brush = state.art;
    try {
      for (let repeat = 0; repeat < 2; repeat++) {
        spell.update(state, 0, 8, () => {});
        spell.update(state, .93, 8, () => {});
        const bars = brush.batches.get('bar');
        const accents = Array.from({length:bars.count}, (_, i) => valueAt(bars, i));
        assert.ok(accents.filter(v => v > .4).length >= 3, id);
        const dark = brush.batches.get(darkShape);
        assert.ok(dark.count > 0 && valueAt(dark, 0) < .01, id);
        assert.ok(brush.material.uniforms.alpha.value > .9, id);
        spell.update(state, 1, 8, () => {});
        assert.equal(brush.material.uniforms.alpha.value, 0, id);
      }
    } finally {
      const materials = new Set();
      group.traverse(mesh => {
        if (mesh.material) materials.add(mesh.material);
        if (mesh.geometry && !mesh.userData.sharedAtelierGeometry) mesh.geometry.dispose();
      });
      for (const material of materials) material.dispose();
    }
  }
});
