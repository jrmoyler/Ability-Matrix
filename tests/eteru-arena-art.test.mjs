import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Mesh, ShaderMaterial, PlaneGeometry } from 'three';
import { prepareEteru } from '../packs/sandbox/src/eteru/EteruVisual.js';
import { arenaArt } from '../packs/sandbox/src/eteru/ArenaArt.js';
import { renderBudget, trimRings } from '../packs/sandbox/src/core/RenderBudget.js';

test('touch and software budgets keep explicit quality choices', () => {
  assert.equal(renderBudget('', false, 'desktop').lean, false);
  assert.equal(renderBudget('', true, 'mobile').pixels, 560000);
  assert.equal(renderBudget('', false, 'ANGLE SwiftShader Vulkan').pixels, 68000);
  assert.equal(renderBudget('?quality=cinematic', true, 'SwiftShader').lean, false);
  assert.equal(renderBudget('?quality=performance', false, 'desktop').lean, true);
});

test('expired particle slots retire and return after rewind or a ring write', () => {
  const geometry = {isInstancedBufferGeometry:true, attributes:{
    aLife:{array:[1,3,0,2],count:4}, aSpawn:{array:[0,5,0,0]}
  }};
  const uniforms = {uTime:{value:9},uLifeScale:{value:1}};
  const scene = {children:[{name:'Particles:test', geometry, material:{uniforms}}]};
  assert.equal(trimRings(scene), false);
  assert.equal(geometry.instanceCount, 0);
  uniforms.uTime.value = 6;
  assert.equal(trimRings(scene), true);
  assert.equal(geometry.instanceCount, 2);
  geometry.attributes.aSpawn.array[3] = 6;
  trimRings(scene);
  assert.equal(geometry.instanceCount, 4);
});

test('a shared atlas shader is corrected exactly once per material', () => {
  const group = new Group(), geometry = new PlaneGeometry();
  const material = new ShaderMaterial({fragmentShader:'#include <colorspace_fragment>'});
  group.add(new Mesh(geometry,material),new Mesh(geometry,material));
  arenaArt({id:4815},{group});
  assert.equal(material.fragmentShader.match(/float energyAM/g)?.length,1);
  geometry.dispose();
  material.dispose();
});

test('beams stay on the cast line and follow the live front', async () => {
  for (const id of [406,461,502,504,550,608,654,657]) {
    const effect = (await prepareEteru(id))();
    const root = effect.group.children[0];
    for (const reach of [4,13]) {
      effect.fitBeam(reach);
      assert.equal(root.rotation.y,-Math.PI/2);
      assert.equal(root.position.z,reach/2);
      assert.ok(Math.abs(root.scale.x*effect.beamWidth-reach)<1e-6);
    }
    effect.dispose();
  }
});

test('incoming judgments and meteors have a live warning at travel and release it on cancel', async () => {
  for (const id of [4561,4599,4601,4639,971]) {
    const effect = (await prepareEteru(id))({budget:{lean:true,software:true}});
    const marker = effect.group.getObjectByName('Advance warning');
    assert.ok(marker, String(id));
    effect.update(effect.duration*.21);
    assert.ok(Math.abs(marker.material.uniforms.phase.value-.21)<.001);
    effect.dispose();
    assert.equal(marker.parent,null);
  }
});
