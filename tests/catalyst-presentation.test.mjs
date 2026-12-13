import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Color, Group} from 'three';
import {LAYER} from '../packs/sandbox/src/core/Layers.js';
import {LOOK} from '../packs/sandbox/src/combat/ucsm/comboPlan.js';
import {SIGNATURE_REACTIONS} from '../packs/sandbox/src/catalyst/signatures.js';
import {ReactionPresentation} from '../packs/sandbox/src/catalyst/presentation.js';

const event = (def, key = 'region') => ({
  key,
  id: def.id,
  element: def.element,
  form: def.presentation.form,
  role: def.role,
  x: 1,
  z: 2,
  tick: 3,
  durationTicks: def.durationTicks,
  intensity: 0.8,
});

test('all 69 authored form names select a distinct finite rendered mesh', (t) => {
  const fx = new ReactionPresentation(new Group(), {capacity: 1, reducedMotion: () => false});
  t.after(() => fx.dispose());
  const shapes = new Set();
  for (const def of SIGNATURE_REACTIONS) {
    assert.equal(fx.accept(event(def)), true, def.id);
    const slot = fx.active.get('region'),
      geometry = slot.mesh.geometry;
    const {position, aLayer, aFront, aCenter} = geometry.attributes;
    assert.equal(aLayer.count, position.count);
    assert.equal(aCenter.count, position.count);
    assert.equal(aFront.count, position.count);
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(aLayer.array.some((value) => value > 0));
    shapes.add(createHash('sha256').update(position.array).digest('hex'));
    assert.ok(geometry.boundingSphere.radius > 0);
    fx.advance(3 + def.durationTicks);
    assert.equal(fx.active.size, 0);
  }
  assert.equal(shapes.size, 69);
});

test('retargeting a region immediately releases obsolete forms and retains pooled materials', () => {
  const fx = new ReactionPresentation(new Group(), {capacity: 1});
  try {
    fx.accept(event(SIGNATURE_REACTIONS[0]));
    fx.advance(8);
    const slot = fx.active.get('region'),
      material = slot.mesh.material;
    const oldGeometry = slot.mesh.geometry,
      oldColor = slot.u.uBody.value.clone();
    fx.accept({...event(SIGNATURE_REACTIONS[3]), tick: 9});
    assert.equal(fx.active.size, 1);
    assert.deepEqual(slot.u.uBody.value, oldColor);
    assert.notEqual(slot.mesh.geometry, oldGeometry);
    assert.equal(slot.mesh.material, material);
    fx.advance(14);
    assert.equal(slot.u.uBody.value.equals(oldColor), false);
    assert.equal(slot.u.uBody.value.equals(slot.target), true);
    fx.reset();
    assert.equal(slot.mesh.visible, false);
    assert.equal(slot.foot.visible, false);
  } finally {
    fx.dispose();
  }
});

test('reduced motion holds static material, does not change duration or consume simulation events', () => {
  let reduced = true;
  const fx = new ReactionPresentation(new Group(), {capacity: 2, reducedMotion: () => reduced});
  try {
    fx.accept(event(SIGNATURE_REACTIONS[0]));
    const slot = fx.active.get('region');
    const opacity = slot.u.uFade.value;
    fx.advance(27);
    assert.equal(slot.u.uStill.value, 1);
    assert.equal(slot.u.uFade.value, opacity);
    reduced = false;
    fx.advance(28);
    assert.equal(slot.u.uStill.value, 0);
    fx.accept(event(SIGNATURE_REACTIONS[1], 'B'));
    fx.accept(event(SIGNATURE_REACTIONS[2], 'C'));
    assert.equal(fx.evictions, 1);
    assert.equal(fx.active.size, 2);
    assert.equal(fx.active.has('B'), false);
    assert.equal(fx.accept({...event(SIGNATURE_REACTIONS[0]), tick: NaN}), false);
    assert.equal(fx.accept({...event(SIGNATURE_REACTIONS[0]), form: 'unregistered'}), false);
  } finally {
    fx.dispose();
  }
});

test('shared form resources survive another lab closing and release once on final disposal', () => {
  const scene = new Group();
  const a = new ReactionPresentation(scene),
    b = new ReactionPresentation(scene);
  a.accept(event(SIGNATURE_REACTIONS[0]));
  b.accept(event(SIGNATURE_REACTIONS[0]));
  const geom = a.active.get('region').mesh.geometry;
  assert.equal(geom, b.active.get('region').mesh.geometry);
  let disposals = 0,
    materialDisposals = 0;
  geom.addEventListener('dispose', () => disposals++);
  b.active.get('region').mesh.material.addEventListener('dispose', () => materialDisposals++);
  a.dispose();
  assert.equal(disposals, 0);
  b.dispose();
  b.dispose();
  assert.equal(disposals, 1);
  assert.equal(materialDisposals, 1);
  assert.equal(scene.children.length, 0);
  assert.equal(b.accept(event(SIGNATURE_REACTIONS[0])), false);
});

test('the declared per-signature instance limit is independent of the global pool', () => {
  const fx = new ReactionPresentation(new Group(), {capacity: 8});
  try {
    const definition = SIGNATURE_REACTIONS[0];
    for (let i = 0; i <= definition.policy.maxInstances; i++) {
      fx.accept({...event(definition, 'cell-' + i), tick: i});
    }
    assert.equal(fx.active.size, definition.policy.maxInstances);
    assert.equal(fx.active.has('cell-0'), false);
    assert.equal(fx.evictions, 1);
  } finally {
    fx.dispose();
  }
});

test('skipping intermediate visual frames preserves the sampled product and termination state', () => {
  const full = new ReactionPresentation(new Group(), {reducedMotion: () => false});
  const sparse = new ReactionPresentation(new Group(), {reducedMotion: () => false});
  try {
    const def = SIGNATURE_REACTIONS[6];
    full.accept(event(def));
    sparse.accept(event(def));
    for (let i = 3; i <= 20; i++) full.advance(i);
    sparse.advance(20);
    for (const field of ['uAge', 'uRole', 'uFade', 'uEnergy', 'uStill']) {
      assert.equal(full.active.get('region').u[field].value, sparse.active.get('region').u[field].value);
    }
    assert.equal(full.active.get('region').mesh.geometry, sparse.active.get('region').mesh.geometry);
    const expiry = 3 + def.durationTicks;
    for (let i = 21; i <= expiry; i++) full.advance(i);
    sparse.advance(expiry);
    assert.equal(full.active.size, 0);
    assert.equal(sparse.active.size, 0);
  } finally {
    full.dispose();
    sparse.dispose();
  }
});

test('propagated accents follow their live parent and clear on pooled reuse', (t) => {
  const fx = new ReactionPresentation(new Group(), {capacity: 2, reducedMotion: () => false});
  t.after(() => fx.dispose());
  const primary = SIGNATURE_REACTIONS.find(d => d.product === 'wick-bridge');
  const secondary = SIGNATURE_REACTIONS.find(d => d.product === 'grounding-comb');
  fx.accept({...event(primary, 'west'), eventId:'origin'});
  fx.accept({...event(secondary, 'east'), eventId:'hop', parentId:'origin', x:3, tick:4});
  const origin = fx.active.get('west'), child = fx.active.get('east');
  assert.ok(child.mesh.scale.x < origin.mesh.scale.x);
  assert.equal(child.mesh.rotation.y, Math.PI / 2);
  assert.equal(child.foot.rotation.z, child.mesh.rotation.y);
  assert.ok(child.u.uMovement.value > 0);
  assert.equal(child.accent.material.uniforms.uLink, child.u.uLink);
  assert.ok(Math.abs(child.u.uLink.value * child.mesh.scale.x - 2) < 1e-6);
  fx.accept({...event(primary, 'east'), eventId:'new', x:3, tick:5});
  assert.equal(child.u.uLink.value, 0);
  assert.equal(child.u.uMovement.value, 0);
  assert.equal(child.mesh.scale.x, origin.mesh.scale.x);
  fx.end('west');
  fx.accept({...event(secondary, 'east'), parentId:'origin', x:3, tick:6});
  assert.equal(child.u.uLink.value, 0);
});

test('pooled reactions expose the resolved product palette on both mesh and floor', (t) => {
  const fx = new ReactionPresentation(new Group(), {capacity: 1});
  t.after(() => fx.dispose());
  for (const def of SIGNATURE_REACTIONS) {
    assert.ok(fx.accept(event(def)));
    const {u, foot} = fx.active.get('region');
    const product = LOOK[def.products[0].element];
    assert.ok(u.uProduct.value.equals(new Color(product.mid)), def.id);
    assert.ok(u.uProductHot.value.equals(new Color(product.hot)), def.id);
    assert.ok(u.uProductDark.value.equals(new Color(product.dark)), def.id);
    assert.equal(foot.material.uniforms.uProduct, u.uProduct);
  }
});

test('foreground clearance follows only the live receiver and resets when a region reuses the slot', (t) => {
  const fx = new ReactionPresentation(new Group(), {capacity: 1, reducedMotion: () => true});
  t.after(() => fx.dispose());
  const def = SIGNATURE_REACTIONS.find(d => d.product === 'tide-lens');
  const body = {alive: true, position: [1, 0, 2]};
  const entities = new Map([['target', body]]);
  fx.accept(event(def, 'body/target'));
  fx.advance(4, entities);
  const slot = fx.active.get('body/target');
  const centre = slot.u.uReceiver.value;
  assert.equal(slot.accent.material.uniforms.uReceiver.value, centre);
  assert.deepEqual(centre.toArray(), [1, 0, 2, 1]);
  body.position = [2, 1, 4];
  fx.advance(5, entities);
  assert.deepEqual(centre.toArray(), [2, 1, 4, 1]);
  assert.deepEqual(slot.mesh.position.toArray(), [1, 0, 2]);
  body.pendingKill = true;
  fx.advance(6, entities);
  assert.equal(centre.w, 0);
  body.pendingKill = false;
  fx.advance(7, entities);
  assert.equal(centre.w, 1);
  fx.accept({...event(def, 'cell/target'), tick: 8});
  assert.equal(centre.w, 0);
  fx.advance(9, entities);
  assert.equal(centre.w, 0);
});

test('coincident field reactions leave space only for nearby living recipients',t=>{
  const fx = new ReactionPresentation(new Group(), {capacity:1, reducedMotion:()=>true});
  t.after(()=>fx.dispose());
  fx.accept(event(SIGNATURE_REACTIONS[0], 'cell/1'));
  const entities = new Map([
    ['prop',{kind:'prop',alive:true,position:[1,0,2]}],
    ['far',{alive:true,position:[2,0,2]}],
    ['near',{alive:true,position:[1.2,0,2]}]
  ]);
  const center = fx.active.get('cell/1').u.uReceiver.value;
  fx.advance(4,entities);
  assert.deepEqual(center.toArray(),[1.2,0,2,1]);
  entities.delete('near');
  fx.advance(5,entities);
  assert.equal(center.w,0);
});

test('distinctive reaction profiles survive pooled retargeting and reduced motion', (t) => {
  const fx = new ReactionPresentation(new Group(), {capacity: 1, reducedMotion: () => true});
  t.after(() => fx.dispose());
  function inspect(product) {
    const def = SIGNATURE_REACTIONS.find(d => d.product === product);
    assert.ok(fx.accept(event(def)), product);
    const {mesh, u} = fx.active.get('region');
    mesh.traverse(node => assert.equal(node.layers.mask, 1 << LAYER.VFX, 'exclude raw geometry from the world depth pass'));
    mesh.geometry.computeBoundingBox();
    assert.equal(u.uStill.value, 1);
    return {height: mesh.geometry.boundingBox.max.y, movement: u.uMovement.value};
  }
  // Two tall arcane seals must remain distinguishable from the flat via array.
  const relay = inspect('relay-script'), trace = inspect('trace-via');
  assert.ok(relay.height > trace.height * 2);
  assert.ok(inspect('hoar-ladder').height > 1);
  assert.ok(inspect('seed-lattice').height > inspect('capillary-stitch').height);
  const lens = inspect('tide-lens'), pinion = inspect('tidal-pinion');
  assert.ok(lens.movement && pinion.movement);
  assert.notEqual(lens.movement, pinion.movement);
  assert.equal(inspect('wick-bridge').movement, 0);
});

test('only live overlapping Miasma lowers Scent Shear and repeated draws preserve the original fade', t => {
  const fx = new ReactionPresentation(new Group(), { capacity: 2, reducedMotion: () => false });
  t.after(() => fx.dispose());
  const wind = SIGNATURE_REACTIONS.find(def => def.id === 'catalyst:wind:scent-shear');
  fx.accept(event(wind));
  fx.accept(event(SIGNATURE_REACTIONS[0], 'other'));
  const slot = fx.active.get('region');
  const other = fx.active.get('other');
  const height = slot.mesh.scale.y;
  const opacity = slot.u.uFade.value;
  const field = {
    position: [1, 0, 2], state: 'active',
    presentation: { morph: { mutationId: 'poison/miasma' } },
    phenotype: { spatial: { radius: 3 } }
  };
  const active = new Map([['miasma', field]]);
  fx.fitMiasma(active);
  const lower = slot.u.uFade.value;
  assert.ok(lower > 0 && lower < opacity);
  assert.ok(slot.mesh.scale.y < height);
  assert.equal(slot.mesh.scale.x, height);
  assert.equal(slot.foot.scale.x, height);
  assert.equal(other.mesh.scale.y, other.mesh.scale.x);
  fx.fitMiasma(active);
  assert.equal(slot.u.uFade.value, lower);
  field.position[0] = 12;
  fx.fitMiasma(active);
  assert.equal(slot.mesh.scale.y, height);
  assert.equal(slot.u.uFade.value, opacity);
  field.position[0] = 1;
  field.state = 'terminated';
  fx.fitMiasma(active);
  assert.equal(slot.mesh.scale.y, height);
  field.state = 'active';
  fx.fitMiasma(active);
  fx.fitMiasma(null);
  assert.equal(slot.mesh.scale.y, height);
  assert.equal(slot.u.uFade.value, opacity);
});
