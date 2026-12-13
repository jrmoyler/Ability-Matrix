import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';
import { MetamorphosisPresentation, FIELD_SURFACE, PALETTE } from '../packs/sandbox/src/metamorphosis/presentation.js';
import { PROBES, runProbe } from '../packs/sandbox/src/metamorphosis/probes.js';

import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';

const registry = createGenomeRegistry(CASTABLES);

test('Field surfaces cover all elemental palettes', () => {
  assert.deepEqual(Object.keys(FIELD_SURFACE).sort(), Object.keys(PALETTE).sort());
  assert.deepEqual([...new Set(Object.values(FIELD_SURFACE))].sort(), [0, 1, 2, 3, 4, 5]);
});

test('Lab camera bounds include the actual lock target and both focused beam ends', () => {
  const view = new MetamorphosisPresentation(new Scene());
  try {
    for (const id of ['tech/smart-seeker', 'light/sightline-lock', 'light/lens-focus']) {
      const { carrier, successes } = runProbe(id, { registry });
      const sim = createSimulation({ genomes: registry, seed: 7 });
      sim.engine.arm('caster', [id]);
      const uid = sim.cast(carrier.uid, { castId: 'probe', direction: PROBES[id].carrier.direction ?? [0, 1] });
      sim.run(successes[0].tick);
      view.reset();
      view.sync(sim.engine, 1 / 30);
      const rec = view.records.get(uid);
      const points = view.focus();
      const includes = (x, z) => points.some(([px, pz]) => Math.hypot(px - x, pz - z) < .001);
      if (id === 'light/lens-focus') {
        const [x, , z] = rec.inst.origin;
        assert.ok(rec.len > 0 && includes(x, z));
        assert.ok(includes(x + rec.dir.x * rec.len, z + rec.dir.z * rec.len));
      } else {
        const target = view.positionOf(rec.morphInfo.detail.targetId);
        assert.ok(includes(target.x, target.z), id);
      }
    }
  } finally {
    view.dispose();
  }
});

test('Mutation presentation preserves probe hashes and finite bounds in both motion modes', () => {
  const view = new MetamorphosisPresentation(new Scene());
  try {
    for (const id of Object.keys(PROBES)) {
      const { sim, hashes } = runProbe(id, { registry });
      for (const still of [false, true]) {
        view.reset();
        view.reducedMotion = () => still;
        view.accept(sim.lastOutbox.presentation, { reactions: sim.records });
        view.sync(sim.engine, 1 / 30);
        for (const rec of view.records.values()) {
          assert.equal(rec.mesh.material.uniforms.uSurface.value, FIELD_SURFACE[rec.el], id);
        }
        for (const point of view.focus()) assert.ok(point.every(Number.isFinite), id);
        assert.deepEqual(sim.hashes(), hashes, id);
      }
    }
  } finally {
    view.dispose();
  }
});

test('Smart Seeker draws four right angles around the receiver', () => {
  const view = new MetamorphosisPresentation(new Scene());
  try {
    const id = 'tech/smart-seeker';
    const { carrier, successes } = runProbe(id, { registry });
    const sim = createSimulation({ genomes: registry, seed: 7 });
    sim.engine.arm('caster', [id]);
    const uid = sim.cast(carrier.uid, { castId: 'probe', direction: PROBES[id].carrier.direction ?? [0, 1] });
    sim.run(successes[0].tick);
    const edges = [];
    const draw = view.paint.seg.bind(view.paint);
    view.paint.seg = (a, b, ...args) => {
      edges.push([a.clone(), b.clone()]);
      draw(a, b, ...args);
    };
    view.sync(sim.engine, 1 / 30);
    const target = view.positionOf(view.records.get(uid).morphInfo.detail.targetId);
    const corners = edges.filter(([a, b], i) => {
      const next = edges[i + 1];
      if (!next || !b.equals(next[1]) || Math.abs(b.distanceTo(target) - 1.62) > 1e-5) return false;
      const u = a.clone().sub(b), v = next[0].clone().sub(b);
      return u.length() > .5 && v.length() > .5 && Math.abs(u.dot(v)) < 1e-5;
    });
    assert.equal(corners.length, 4);
  } finally {
    view.dispose();
  }
});

test('fully faded instances cannot resurrect previous-frame geometry from a pooled slot', (t) => {
  const view = new MetamorphosisPresentation(new Scene());
  t.after(() => view.dispose());
  const p = view.paint;
  const point = view.root.position;
  const colour = view.pal('tech').a;
  const draw = alpha => {
    p.begin();
    p.glow(point, 1, colour, alpha);
    p.smoke(point, 1, colour, alpha);
    p.seg(point, point, colour, alpha);
    p.blade(point, point, point, colour, colour, alpha);
    p.ring(point, point, 1, .1, colour, alpha);
    p.ring(point, point, 0, .1, colour, 1);
    p.flush();
    return p.counts();
  };
  assert.deepEqual(draw(1), {glows:1, smokes:1, segs:1, blades:1, shards:0, rings:1});
  assert.deepEqual(draw(.001), {glows:0, smokes:0, segs:0, blades:0, shards:0, rings:0});
});

test('short-lived carriers start with a full topology and readable scale at 120 Hz', (t) => {
  const view = new MetamorphosisPresentation(new Scene(), {reducedMotion: () => false});
  t.after(() => view.dispose());
  const id = 'tech/smart-seeker';
  const { carrier, successes } = runProbe(id, { registry });
  const sim = createSimulation({ genomes: registry, seed: 7 });
  sim.engine.arm('caster', [id]);
  const uid = sim.cast(carrier.uid, { castId: 'probe', direction: PROBES[id].carrier.direction ?? [0, 1] });
  sim.run(successes[0].tick);
  view.sync(sim.engine, 1/120);
  const rec = view.records.get(uid);
  assert.equal(rec.shape.reduce((a,b) => a+b), 1);
  assert.ok(rec.mesh.scale.x > .5 * rec.body);
});

test('both lock mutations mark the receiver above the head, including reduced motion', t => {
  const view = new MetamorphosisPresentation(new Scene());
  t.after(() => view.dispose());
  for (const id of ['tech/smart-seeker', 'light/sightline-lock']) {
    const { carrier, successes } = runProbe(id, { registry });
    const sim = createSimulation({ genomes: registry, seed: 7 });
    sim.engine.arm('caster', [id]);
    const uid = sim.cast(carrier.uid, { castId: 'probe', direction: PROBES[id].carrier.direction ?? [0, 1] });
    sim.run(successes[0].tick);
    for (const still of [false, true]) {
      view.reset();
      view.reducedMotion = () => still;
      view.sync(sim.engine, 1 / 30);
      const target = view.positionOf(view.records.get(uid).morphInfo.detail.targetId);
      const rings = view.paint.rings;
      const positions = rings.arrays.aPos;
      const marked = Array.from({ length: rings.n }, (_, i) => 3 * i).some(i =>
        positions[i + 1] > 2 && Math.hypot(positions[i] - target.x, positions[i + 2] - target.z) < .001);
      assert.ok(marked, id);
    }
  }
});

test('large glow sprites stay bounded without changing the field footprint', t => {
  const view = new MetamorphosisPresentation(new Scene());
  t.after(() => view.dispose());
  const paint = view.paint;
  paint.begin();
  paint.glow(view.root.position, 18, view.pal('force').b);
  paint.ring(view.root.position, view.root.up, 9, .06, view.pal('force').a);
  paint.flush();
  assert.equal(paint.rings.arrays.aR[0], 9);
  assert.ok(paint.glows.arrays.aSize[0] > 0 && paint.glows.arrays.aSize[0] < 2);
  assert.ok(paint.glows.arrays.aCol[3] <= .5);
});

test('Rewind opens the overlapping shell near the owner and restores it at distance', t => {
  const view = new MetamorphosisPresentation(new Scene(), { reducedMotion: () => true });
  t.after(() => view.dispose());
  const id = 'time/rewind-loop';
  const { carrier, successes } = runProbe(id, { registry });
  const sim = createSimulation({ genomes: registry, seed: 7 });
  sim.engine.arm('caster', [id]);
  const uid = sim.cast(carrier.uid, { castId: 'probe', direction: PROBES[id].carrier.direction ?? [0, 1] });
  sim.run(successes[0].tick);
  const before = sim.hashes();
  view.sync(sim.engine, 1 / 30);
  const rec = view.records.get(uid);
  const opacity = rec.mesh.material.uniforms.uOpacity;
  assert.ok(opacity.value > 0 && opacity.value < .4);
  assert.equal(rec.r, rec.inst.phenotype.spatial.radius);
  assert.deepEqual(sim.hashes(), before);
  sim.run(6);
  view.sync(sim.engine, 1 / 30);
  assert.equal(opacity.value, .68);
});

test('Orbital Capture marks the simulated bearing while the visible cluster is returning', t => {
  const view = new MetamorphosisPresentation(new Scene());
  t.after(() => view.dispose());
  const id = 'cosmic/orbital-capture';
  const { carrier, successes } = runProbe(id, { registry });
  const sim = createSimulation({ genomes: registry, seed: 7 });
  sim.engine.arm('caster', [id]);
  const uid = sim.cast(carrier.uid, { castId: 'probe', direction: PROBES[id].carrier.direction ?? [0, 1] });
  sim.run(successes[0].tick);
  view.sync(sim.engine, 1 / 30);
  const arcs = [];
  const draw = view.paint.line.bind(view.paint);
  view.paint.line = (points, ...args) => {
    if (points.length === 13) arcs.push(points);
    draw(points, ...args);
  };
  sim.run(1);
  view.sync(sim.engine, 1 / 30);
  const rec = view.records.get(uid);
  const [x, , z] = rec.inst.position;
  assert.ok(Math.abs(rec.pos.x - x) > 5);
  assert.ok(arcs.some(arc => Math.hypot(arc[6].x - x, arc[6].z - z) < .001));
});

test('Leader Fork retains its branch origin when the parent expires before the first render', t => {
  const view = new MetamorphosisPresentation(new Scene());
  t.after(() => view.dispose());
  const id = 'storm/leader-fork';
  const { carrier } = runProbe(id, { registry });
  const sim = createSimulation({ genomes: registry, seed: 7 });
  for (const w of PROBES[id].world) sim.seedWorld(w.element, w.position, { radius: w.radius, intensity: 1.5 });
  sim.engine.arm('caster', [id]);
  const parent = sim.cast(carrier.uid, { castId: 'probe', direction: [0, 1] });
  sim.tick();
  view.accept(sim.lastOutbox.presentation);
  view.sync(sim.engine, 1 / 30);
  assert.equal(view.records.has(parent), false);
  assert.equal(view.records.size, 3);
  for (const rec of view.records.values()) {
    assert.equal(rec.childMorph.motif, 'split');
    assert.equal(rec.birthAt.x, rec.inst.origin[0]);
    assert.equal(rec.birthAt.z, rec.inst.origin[2]);
  }
  sim.tick();
  view.sync(sim.engine, 1 / 30);
  assert.equal(view.paint.counts().smokes, 3);
  for (const rec of view.records.values()) assert.ok(rec.birthAt.distanceTo(rec.pos) > 0);
});
