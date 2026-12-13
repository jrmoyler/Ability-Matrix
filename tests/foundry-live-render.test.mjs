import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { drawCast } from '../packs/sandbox/src/foundry/liveRender.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { compile } from '../packs/sandbox/src/foundry/compiler.js';

test('all shipped Foundry casts render telegraph, flight, confirmed contact and fade without stale resources', () => {
  const app = { scene: new T.Scene(), camera: new T.PerspectiveCamera() };
  assert.equal(BLUEPRINTS.length, 69);
  for (const blueprint of BLUEPRINTS) {
    const compiled = compile(blueprint);
    const s = { compiled, tick: 0, aim: [1, 0, -3], origin: [0, 0, 0], released: false, bodies: [] };
    const view = drawCast(app, s);
    view.update(s, false);
    const released = { ...s, tick: 12, released: true, bodies: [[0.5, 0, -1.5]] };
    view.update(released, false);
    if (['beam', 'tether'].includes(compiled.definition.delivery)) {
      const link = app.scene.children[0].children.find(m => m.material?.uniforms?.braid);
      assert.ok(link.visible && link.scale.y >= 3);
      assert.ok(link.material.uniforms.gain.value < 0.5);
    }
    const resources = new Set();
    for (const still of [false, true]) {
      for (const age of [0, 6, 17]) {
        view.update(
          { ...released, tick: 15 + age, bodies: [], impact: { tick: 15, position: s.aim } },
          still,
        );
        app.scene.updateMatrixWorld();
        let visible = 0;
        app.scene.traverse((o) => {
          if (!o.isMesh) return;
          resources.add(o.geometry);
          resources.add(o.material);
          if (o.isInstancedMesh) resources.add(o);
          if (!o.visible) return;
          assert.ok(o.matrixWorld.elements.every(Number.isFinite));
          if (o.isInstancedMesh) assert.ok(o.count > 0 && o.count <= o.instanceMatrix.count);
          visible++;
        });
        if (age < 16) assert.ok(visible >= 2, compiled.definition.uid);
      }
    }
    const pending = new Set(resources);
    for (const r of resources) r.addEventListener('dispose', () => assert.ok(pending.delete(r)));
    view.dispose();
    assert.equal(pending.size, 0);
    assert.equal(app.scene.children.length, 0);
  }
});

test('visible receiver mask follows a confirmed contact and clears on retirement', () => {
  const target = {alive:true,position:[2,0,-3]};
  const app = {scene:new T.Scene(),camera:new T.PerspectiveCamera(),combat:{manager:{entities:new Map([['receiver',target]])}}};
  const s = { compiled:compile(BLUEPRINTS[0]), tick:0, aim:[2,0,-3],origin:[0,0,0], released:true,bodies:[[2,0,-3]] };
  const view = drawCast(app,s);
  const impact = {targetId:'receiver',position:s.aim,tick:1};
  view.update({...s,tick:2,impact},false);
  const uniforms = app.scene.children[0].children.map(m=>m.material?.uniforms).filter(u=>u?.protect);
  assert.ok(uniforms.length);
  for (const u of uniforms) assert.deepEqual(u.receiver.value.toArray(),[2,.95,-3]);
  target.alive=false;
  view.update({...s,tick:3,impact},false);
  for (const u of uniforms) assert.equal(u.protect.value,0);
  view.dispose();
});

test('stationary wake presets wrap around the field instead of projecting through the caster',()=>{
  let checked=0;
  for(const blueprint of BLUEPRINTS){
    const compiled=compile(blueprint), d=compiled.definition;
    if(!['field','construct','aura','summon'].includes(d.delivery) || !d.preset.endsWith('-wake')) continue;
    const app={scene:new T.Scene(),camera:new T.PerspectiveCamera()};
    const s={compiled,tick:0,aim:[0,0,3],origin:[0,0,0],released:true,bodies:[[0,0,3]]};
    const view=drawCast(app,s);
    view.update(s,false);
    const mesh=app.scene.children[0].children.find(m=>m.visible && m.material.uniforms?.aperture);
    mesh.geometry.computeBoundingBox();
    const {min,max}=mesh.geometry.boundingBox;
    assert.ok(min.z<0 && max.z>0 && min.z>-1.6,d.uid);
    view.dispose();
    checked++;
  }
  assert.equal(checked,3);
});

test('Sluice Return tapers its wake on contact without shrinking subsequent flights',()=>{
  const compiled=BLUEPRINTS.map(b=>compile(b)).find(c=>c.definition.uid==='foundry/sluice-return');
  const app={scene:new T.Scene(),camera:new T.PerspectiveCamera()};
  const s={compiled,tick:0,aim:[0,0,3],origin:[0,0,0],released:true,bodies:[[0,0,3]]};
  const view=drawCast(app,s);
  view.update(s,false);
  const wake=app.scene.children[0].children.find(m=>m.visible && m.material.uniforms?.aperture);
  const z=wake.scale.z;
  view.update({...s,tick:5,impact:{tick:2,position:s.aim}},false);
  assert.ok(wake.scale.z < .3*z && wake.material.uniforms.coverage.value<.2);
  view.update({...s,tick:20},false);
  assert.equal(wake.scale.z,z);
  view.dispose();
});

test('closely related contacts have distinct geometry at combat distance', () => {
  const pairs = [
    ['dusk-transit', 'apsis-needle'],
    ['red-survey', 'buried-assembly'],
    ['service-swarm', 'switchback-bus'],
    ['mass-pin', 'collapsed-exchange'],
    ['noon-orrery', 'lens-suture'],
  ];
  const casts = new Map(BLUEPRINTS.map(b => {
    const c = compile(b);
    return [c.definition.uid, c];
  }));
  function profile(name) {
    const compiled = casts.get('foundry/' + name);
    const app = { scene: new T.Scene(), camera: new T.PerspectiveCamera() };
    const s = { compiled, tick: 0, aim: [0, 0, 3], origin: [0, 0, 0], released: true, bodies: [] };
    const view = drawCast(app, s);
    view.update({ ...s, tick: 5, impact: { tick: 2, position: s.aim } }, false);
    const crest = app.scene.children[0].children.find(m => m.visible && m.material.uniforms?.aperture);
    const geometry = crest.geometry;
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    const dimensions = box.getSize(new T.Vector3());
    assert.ok(dimensions.toArray().every(Number.isFinite));
    view.dispose();
    return dimensions;
  }
  for (const [a, b] of pairs) assert.ok(profile(a).distanceTo(profile(b)) > .1, a);
});

test('all contact reflections follow confirmed world coordinates and retire with the hit', () => {
  for (const blueprint of BLUEPRINTS) {
    const app = { scene: new T.Scene(), camera: new T.PerspectiveCamera() };
    const compiled = compile(blueprint);
    const s = { compiled, tick: 0, aim: [1, 0, 3], origin: [0, 0, 0], released: true, bodies: [] };
    const view = drawCast(app, s);
    view.update(s, false);
    const spill = app.scene.getObjectByName('Foundry contact reflection');
    assert.equal(spill.visible, false);
    const impact = { position: [-2, 0, 4], tick: 5 };
    const energy = () => spill.material.uniforms.energy.value;
    view.update({ ...s, tick: 5, impact }, false);
    assert.ok(spill.visible);
    assert.deepEqual(spill.position.toArray(), [-2, .025, 4]);
    assert.ok(spill.scale.x > 0 && spill.scale.x <= 2.1);
    const peak = energy();
    assert.ok(peak > 0 && peak < .2);
    view.update({ ...s, tick: 14, impact }, false);
    assert.ok(energy() > 0 && energy() < peak);
    view.update({ ...s, tick: 21, impact }, false);
    assert.equal(spill.visible, false);
    view.dispose();
  }
});

test('Noon Orrery drops the old beam endpoint after a confirmed hit and restores it on seek', () => {
  const compiled = BLUEPRINTS.map(b => compile(b)).find(c => c.definition.uid === 'foundry/noon-orrery');
  const app = { scene: new T.Scene(), camera: new T.PerspectiveCamera() };
  const s = { compiled, tick: 10, aim: [0, 0, 3], origin: [0, 0, 0], released: true, bodies: [[0, 0, 3]] };
  const view = drawCast(app, s);
  view.update(s, false);
  const meshes = app.scene.children[0].children;
  const body = meshes.find(m => m.visible && m.material.uniforms?.aperture);
  assert.ok(body);
  view.update({ ...s, tick: 14, impact: { tick: 11, position: [1, 0, 2] } }, false);
  assert.equal(body.visible, false);
  const crest = meshes.find(m => m.visible && m.material.uniforms?.aperture);
  assert.ok(crest && crest !== body);
  assert.deepEqual(crest.position.toArray(), [1, 0, 2]);
  view.update(s, false);
  assert.equal(body.visible, true);
  assert.equal(crest.visible, false);
  view.dispose();
});

test('Foundry contact attenuates only its own Catalyst event without compounding between ticks', () => {
  const compiled = BLUEPRINTS.map(b => compile(b)).find(c => c.definition.uid === 'foundry/sunken-clock');
  const slot = { mesh: {name: compiled.definition.reaction}, eventId: 'a', baseFade: .75, u: {uFade: {value: .75}} };
  const presentation = {active: new Map([['cell/2,2', slot]])};
  const app = { scene: new T.Scene(), camera: new T.PerspectiveCamera(), combat: {
    manager: {entities: new Map(), catalyst: {presentation}},
  }};
  const s = { compiled, tick: 13, aim: [2, 0, 2], origin: [0, 0, 0], released: true, bodies: [],
    impact: {tick: 10, position: [2, 0, 2]}, reactionSite: {key: 'cell/2,2', eventId: 'a'} };
  const view = drawCast(app, s);
  view.update(s, false);
  const reduced = slot.u.uFade.value;
  assert.ok(reduced > 0 && reduced < slot.baseFade / 2);
  view.update(s, false);
  assert.equal(slot.u.uFade.value, reduced);
  view.update({...s,tick:26}, false);
  assert.equal(slot.u.uFade.value, slot.baseFade);
  slot.eventId = 'b';
  slot.u.uFade.value = .92;
  view.update(s, false);
  assert.equal(slot.u.uFade.value, .92);
  slot.eventId = 'a';
  slot.mesh.name = 'catalyst:wind:scent-shear';
  view.update(s, false);
  assert.equal(slot.u.uFade.value, .92, 'leave Miasma fit intact');
  slot.mesh.name = compiled.definition.reaction;
  view.update(s, false);
  assert.ok(slot.u.uFade.value < .92);
  view.dispose();
  assert.equal(slot.u.uFade.value, .92, 'cancelling restores the prior fade');
});
