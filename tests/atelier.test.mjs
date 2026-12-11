import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Vector3 } from 'three';
import { spells, atelierRoster } from '../packs/sandbox/src/atelier/roster.js';
import { abilityFor } from '../packs/sandbox/src/atelier/AtelierAbility.js';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { ELEMENT_GROUPS } from '../packs/sandbox/src/config/elements.js';

test('five authored casts per element with unique names and portable live presets', () => {
  const read = f => JSON.parse(readFileSync(new URL('../presets/' + f, import.meta.url)));
  const names = new Set(['catalog.json','expansion/catalog.json','mechanics/catalog.json']
    .flatMap(f => read(f).abilities.map(a => a.label?.toLowerCase())));
  const rows = read('atelier/catalog.json').abilities;
  assert.equal(spells.length, 115);
  assert.equal(rows.length, 115);
  const files = readdirSync(new URL('../presets/atelier/', import.meta.url)).sort();
  assert.deepEqual(files, ['catalog.json', ...spells.map(s => s.id + '.json')].sort());
  assert.equal(new Set(spells.map(s => s.id)).size, 115);
  for (const { id } of ELEMENT_GROUPS) assert.equal(spells.filter(s => s.element === id).length, 5, id);
  for (const [i, c] of atelierRoster().entries()) {
    const row = rows[i], name = row.label.toLowerCase();
    assert.match(c.uid, /^matrix-atelier\/[a-z0-9-]+$/);
    assert.ok(!names.has(name), row.label);
    names.add(name);
    assert.equal(row.uid, c.uid);
    const preset = read('atelier/' + c.ID + '.json');
    assert.deepEqual(preset.settings, c.config.settings);
    assert.equal(row.element, c.config.meta.element);
    assert.equal(row.status, 'live');
  }
});

test('a rotated, scaled zone hits at its drawn contact and resets deduplication when reused', () => {
  const body = { position: new Vector3(12, 0, -6), kill() { hits++; } };
  let hits = 0;
  const spell = { id: 'test-atelier', element:'water', accent:'#95f7dd', cast:'zone', radius:1, build:()=>({}),
    update(art,t,reach,strike) { if (t > 0.2 && t < 0.8) strike('crest',1,0,0.4); } };
  const context = { expansionOwnerId:'wizard', lights:{acquire:()=>null,release(){}}, dummies: {
    slots:[{ dummy:body, external:true }],
    findTargets(x,z,radius,out) { out.length = 0; if (Math.hypot(body.position.x-x,body.position.z-z) <= radius) out.push(body); }
  } };
  settings[spell.id] = { lifetime:1, zoneRadius:2 };
  const ability = new (abilityFor(spell))(context);
  try {
    for (let i = 0; i < 2; i++) {
      ability.spawn(new Vector3(2,0,-4),new Vector3(1,0,0),10);
      ability.update(0.5);
      assert.equal(hits, i+1);
      assert.ok(ability.touchesBody({x:12,z:-6,r:0.3}));
      assert.ok(!ability.touchesBody({x:9,z:-4,r:0.3}));
      ability.update(0.5);
      assert.ok(ability.isFinished);
      ability.destroy();
    }
  } finally { ability.dispose(); delete settings[spell.id]; }
});

test('a reflected Atelier light cast keeps its artwork and real hit discs on the reflected path', async () => {
  const { bindGlassReflection } = await import('../packs/sandbox/src/combat/ucsm/mechanics/GlassReflection.js');
  const spell = { id:'atelier-reflection-test', element:'light', accent:'#fff7aa', cast:'line',
    build:()=>({}), update(art,t,reach,strike) { if(t>0.3) strike('ray',0,Math.min(1,t/0.8)*reach,0.1); } };
  const ability = new (abilityFor(spell))({ expansionOwnerId:'wizard', lights:{acquire:()=>null,release(){}} });
  const ridge = { x:0, z:4, r:1 };
  const terrain = { solidRidges:()=>[ridge], blocked:()=>false,
    regions:new Map([['mirror',{ uid:'mechanics/worldshape/the-glass-labyrinth',ridges:[ridge] }]]) };
  const record = {};
  settings[spell.id] = { lifetime:1 };
  try {
    ability.spawn(new Vector3(),new Vector3(0,0,1),10);
    bindGlassReflection(ability,()=>terrain,record);
    ability.update(0.56);
    assert.ok(record.reflection);
    assert.ok(ability.direction.z < -0.99);
    assert.ok(ability.touchesBody({x:0,z:-1,r:0.2}));
    assert.ok(!ability.touchesBody({x:0,z:7,r:0.2}));
  } finally { ability.destroy(); ability.dispose(); delete settings[spell.id]; }
});

test('all Atelier strokes have distinct paths, finite meshes and reusable contact effects', async () => {
  const { Group } = await import('three');
  const { paths } = await import('../packs/sandbox/src/atelier/strokes/paths.js');
  const { Gesture } = await import('../packs/sandbox/src/atelier/strokes/Gesture.js');
  const { ContactVolume } = await import('../packs/sandbox/src/atelier/strokes/ContactVolume.js');
  assert.deepEqual(Object.keys(paths).sort(), spells.map(spell => spell.id).sort());
  assert.equal(new Set(Object.values(paths).map(path => JSON.stringify(path.stations))).size, spells.length);
  for (const spell of spells) {
    const group = new Group();
    const gesture = new Gesture(group, spell);
    const volume = new ContactVolume(group, spell);
    gesture.reset(5.4, false);
    gesture.update(.5);
    assert.equal(gesture.mesh.visible, true, spell.id);
    const geometry = gesture.mesh.geometry;
    assert.ok(geometry.attributes.position.array.every(Number.isFinite), spell.id);
    assert.ok(geometry.index.count > 0);
    gesture.reset(5.4, false);
    assert.equal(gesture.mesh.geometry, geometry);
    gesture.reset(5.4, true);
    gesture.update(.5);
    assert.equal(gesture.mesh.visible, false);
    volume.strike(.25, 1.5, -2, 1);
    volume.update(.4);
    assert.equal(volume.mesh.visible, true);
    assert.deepEqual(volume.mesh.position.toArray(), [1.5, .07, -2]);
    volume.update(.8);
    assert.equal(volume.mesh.visible, false);
    volume.reset();
    volume.update(0);
    assert.equal(volume.mesh.visible, false);
    group.traverse(node => { node.geometry?.dispose(); node.material?.dispose(); });
  }
});

test('sustained strikes reuse terrain, distinct hit sites leave separate relief, and pooling clears it', async () => {
  const { Group, Matrix4 } = await import('three');
  const { ImpactRelief } = await import('../packs/sandbox/src/atelier/strokes/ImpactRelief.js');
  const relief = new ImpactRelief(new Group(), spells.find(s => s.id === 'rochelimit'));
  try {
    relief.strike(.1, -2, 3, 1);
    relief.strike(.11, -2.1, 3, 1);
    relief.strike(.11, 2, 3, 1);
    relief.update(.25, .4);
    assert.equal(relief.mesh.count, 2);
    assert.equal(relief.mesh.visible, true);
    const transform = new Matrix4();
    for (const [index, x] of [-2, 2].entries()) {
      relief.mesh.getMatrixAt(index, transform);
      const position = new Vector3().setFromMatrixPosition(transform);
      assert.equal(position.x, x);
      assert.equal(position.z, 3);
    }
    for (let i=0; i<30; i++) relief.strike(.12+i*.001, 5+i, 3, .3);
    assert.equal(relief.mesh.count, 6);
    relief.update(2, .95);
    assert.equal(relief.mesh.visible, false);
    relief.reset();
    assert.equal(relief.mesh.count, 0);
    relief.strike(.01, -2, 3, 1);
    assert.equal(relief.mesh.count, 1);
  } finally {
    relief.mesh.geometry.dispose();
    relief.mesh.material.dispose();
  }
});

test('side impacts light the struck surface without moving the combat front, including on pooled reuse', () => {
  const spell = {
    id: 'offset-lamp-test', element: 'water', accent: '#95f7dd', cast: 'zone', radius: 2,
    build() { return {}; },
    update(art, t, reach, strike) { if (t > 0.2) strike('bank', 1.5, 0, 0.5); }
  };
  const lamp = new Vector3();
  const lights = { acquire: () => ({}), release() {}, set(handle, at) { lamp.copy(at); } };
  const cast = new (abilityFor(spell))({ lights });
  settings[spell.id] = { lifetime: 1, zoneRadius: 2, lightColor: '#95f7dd', lightRadius: 5, lightIntensity: 2 };
  try {
    for (const x of [2, -7]) {
      cast.spawn(new Vector3(x, 0, -4), new Vector3(1, 0, 0), 6);
      cast.update(0.1);
      assert.deepEqual(lamp.toArray(), [x + 6, 0.65, -4]);
      cast.update(0.12);
      assert.ok(lamp.z < -5.3);
      assert.ok(lamp.y > 0.6);
      assert.deepEqual(cast.position.toArray(), [x + 6, 0, -4]);
      cast.destroy();
    }
  } finally { cast.dispose(); delete settings[spell.id]; }
});

test('a pooled Atelier cast follows the motion preference for ambient emissions on each spawn', t => {
  let reduced;
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  Object.defineProperty(globalThis, 'matchMedia', { configurable: true, value: () => ({ matches: reduced }) });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'matchMedia', previous);
    else delete globalThis.matchMedia;
  });
  let emitted = 0;
  const spell = { id: 'atelier-motion-preference-test', element: 'water', accent: '#95f7dd',
    cast: 'line', build: () => ({}), update() {} };
  settings[spell.id] = { lifetime: 1 };
  const ability = new (abilityFor(spell))({
    lights: { acquire: () => null, release() {} },
    particles: { get: () => ({ setGradient() {}, emit(n) { emitted += n; } }) }
  });
  try {
    for (reduced of [true, false, true]) {
      emitted = 0;
      ability.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
      ability.update(0.25);
      assert.ok(ability.u > 0);
      if (reduced) assert.equal(emitted, 0);
      else assert.ok(emitted > 0);
      ability.destroy();
    }
  } finally { ability.dispose(); delete settings[spell.id]; }
});
