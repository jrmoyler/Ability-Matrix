import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { ComboSpectacle } from '../packs/sandbox/src/effects/ComboSpectacle.js';
import { DecalSystem, DecalType } from '../packs/sandbox/src/effects/GroundDecals.js';
import { ParticleEngine } from '../packs/sandbox/src/particles/ParticleEngine.js';
import { resolvePair, TIER } from '../packs/sandbox/src/combat/ucsm/reactions.js';
import { LOOK, planSpectacle } from '../packs/sandbox/src/combat/ucsm/comboPlan.js';

function fixture(t) {
  let seed = 12345;
  const random = Math.random;
  t.after(() => { Math.random = random; });
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const scene = new Group();
  const lights = new Set();
  const app = {
    scene, elapsed: 0, camera: { position: new Vector3(0, 6, 12) },
    particles: new ParticleEngine(scene), decals: new DecalSystem(scene),
    shake: { add() {} }, bursts: { spawn() {} },
    lights: {
      acquire() { const light = {}; lights.add(light); return light; },
      set(light) { assert.ok(lights.has(light)); },
      release(light) { assert.ok(lights.delete(light)); }
    }
  };
  const fx = new ComboSpectacle(app);
  t.after(() => {
    fx.dispose();
    assert.equal(lights.size, 0);
    app.decals.dispose();
    app.particles.dispose();
  });
  return { fx, app, lights };
}

function checkForms(scene, elements) {
  assert.deepEqual(scene.layers.map(l => l.form).sort(), planSpectacle(elements).forms.slice().sort(), elements.join('+'));
}

test('all 253 pairs and all 5,313 distinct third-element arrivals reconcile in the live scene', t => {
  const { fx, app, lights } = fixture(t);
  const elements = Object.keys(LOOK);
  for (const [i, a] of elements.entries()) {
    for (const b of elements.slice(i + 1)) {
      for (const c of elements.filter(e => e !== a && e !== b)) {
        const scene = fx.show([a, b]);
        fx.update(1 / 30);
        checkForms(scene, [a, b]);
        const previous = scene.layers.slice();
        assert.equal(fx.show([c]), scene);
        fx.update(1 / 30);
        checkForms(scene, [a, b, c]);
        for (const layer of previous) {
          if (scene.plan.forms.includes(layer.form)) assert.ok(scene.layers.includes(layer));
          else if (layer.mesh) assert.equal(layer.mesh.parent, null);
        }
        fx.clear();
        app.decals.clear();
        assert.equal(scene.group.children.length, 0);
        assert.equal(lights.size, 0);
      }
    }
  }
});

test('late mud heats continuously in place, keeps its resources, and releases its light', t => {
  const { fx, app, lights } = fixture(t);
  const scene = fx.show(['earth', 'water']);
  const pool = scene.layers[0];
  const { mesh, mat, geo } = pool;
  fx.update(5.8);
  const oldGlow = mat.uniforms.uGlow.value.clone();
  fx.show(['fire']);
  assert.equal(pool.kind, 'lava');
  const start = pool.remaining;
  fx.update(start / 2);
  assert.equal(mat.uniforms.uMolten.value, 0.5);
  assert.ok(!oldGlow.equals(mat.uniforms.uGlow.value));
  fx.show(['fire']);
  assert.equal(pool.remaining, start / 2);
  fx.update(start / 2);
  assert.equal(mat.uniforms.uMolten.value, 1);
  assert.ok(mat.uniforms.uAlpha.value > 0.8);
  assert.ok(lights.has(pool.light));
  assert.ok(scene.layers.includes(pool));
  assert.equal(pool.mesh, mesh);
  assert.equal(pool.mat, mat);
  assert.equal(pool.geo, geo);
  assert.equal(app.particles.systems.size, 8);
  fx.update(20);
  assert.equal(fx.active, 0);
  assert.equal(lights.size, 0);
});

test('melting clears the frost mesh and owned decal before the next frame', t => {
  const { fx, app } = fixture(t);
  const scene = fx.show(['earth', 'frost']);
  const ice = scene.layers[0];
  let disposed = 0;
  ice.mesh.material.addEventListener('dispose', () => disposed++);
  assert.ok(app.decals.active.some(d => d.type === DecalType.FROST));
  fx.show(['fire']);
  checkForms(scene, ['earth', 'frost', 'fire']);
  assert.equal(disposed, 1);
  assert.equal(ice.mesh.parent, null);
  assert.ok(!app.decals.active.some(d => d.type === DecalType.FROST));
});

test('contamination, electrification and rapid reheating keep the same pool and finite colors', t => {
  const { fx } = fixture(t);
  const scene = fx.show(['earth', 'water']);
  const pool = scene.layers[0];
  const u = pool.mat.uniforms;
  fx.show(['poison']);
  fx.update(0.5);
  assert.equal(pool.kind, 'poison');
  const acidGlow = u.uGlow.value.clone();
  fx.show(['storm']);
  fx.update(0.1);
  assert.ok(!acidGlow.equals(u.uGlow.value));
  fx.show(['fire']);
  fx.update(0.5);
  assert.equal(pool.kind, 'lava');
  assert.ok(u.uGlow.value.equals(pool.target.glow));
  assert.ok(scene.layers.includes(pool));
  checkForms(scene, ['earth', 'water', 'poison', 'storm', 'fire']);
});

test('expired decal ownership cannot release a recycled mark', t => {
  const { app } = fixture(t);
  const pos = new Vector3();
  const release = app.decals.spawnOwned(DecalType.FROST, pos, { life: 0.1 });
  const first = app.decals.active[0];
  app.decals.update(0.2);
  assert.equal(app.decals.spawn(DecalType.FROST, pos), first);
  release();
  assert.deepEqual(app.decals.active, [first]);
});

test('a retained bloom, nova and arc each take on the new material identity', t => {
  const { fx } = fixture(t);
  const ice = fx.show(['earth', 'frost']).layers[0];
  const iceMaterial = ice.mesh.material;
  const oldColor = iceMaterial.color.clone();
  fx.show(['crystal']);
  assert.equal(ice.kind, 'crystal');
  assert.equal(ice.mesh.material, iceMaterial);
  assert.ok(!iceMaterial.color.equals(oldColor));
  fx.clear();

  const nova = fx.show(['holy', 'light', 'arcane']).layers[0];
  const sigil = nova.sigil.material;
  fx.show(['void']);
  assert.equal(sigil.uniforms.uMode.value, 1);
  fx.show(['sound']);
  assert.equal(nova.sigil.material, sigil);
  assert.equal(sigil.uniforms.uMode.value, 2);
  assert.ok(nova.novas.includes('sound'));
  fx.clear();

  const arcs = fx.show(['tech', 'water', 'light']).layers.find(l => l.form === 'arcs');
  const edge = arcs.mat.uniforms.uEdge.value.clone();
  fx.show(['storm']);
  assert.ok(!arcs.mat.uniforms.uEdge.value.equals(edge));
});

test('reduced-motion heating finishes in 120 ms and tolerates exhausted lights', t => {
  const { fx, app } = fixture(t);
  fx.ctx.reduced = true;
  app.lights.acquire = () => null;
  const scene = fx.show(['earth', 'water']);
  const pool = scene.layers[0];
  fx.show(['fire']);
  fx.update(0.12);
  assert.equal(pool.mat.uniforms.uMolten.value, 1);
  assert.equal(pool.light, null);
});

test('real landing cues respect refused pairs and same-element fields', t => {
  const { fx, app } = fixture(t);
  const elements = Object.keys(LOOK);
  const land = element => fx.observeRegion({ kind: 'region', element, depth: 0, shape: { kind: 'disc', x: 0, z: 0, r: 2 } });
  for (const a of elements) for (const b of elements) {
    land(a);
    land(b);
    if (a === b || resolvePair(a, b).tier === TIER.INCOMPATIBLE) assert.equal(fx.active, 0);
    else checkForms(fx.scenes[0], [a, b]);
    fx.clear();
    app.decals.clear();
  }
});

test('Permafrost replaces a fire tornado in either landing order without affecting distant scenes', t => {
  const { fx, app } = fixture(t);
  const land = element => fx.observeRegion({ kind: 'region', depth: 0, element,
    shape: { kind: 'disc', x: 0, z: 0, r: 2 } });
  for (const pair of [['frost', 'earth'], ['earth', 'frost']]) {
    const remote = fx.show(['wind', 'earth'], { x: 20 });
    land('wind');
    land('fire');
    fx.update(0.5);
    fx.update(0.3);
    assert.ok(app.decals.active.some(d => d.type === DecalType.SCORCH));
    const tornado = fx.scenes[1];
    assert.equal(tornado.plan.overlay, 'fire');
    pair.forEach(land);
    fx.update(0.7);
    assert.equal(tornado.group.parent, null);
    assert.ok(!app.decals.active.some(d => d.type === DecalType.SCORCH));
    assert.equal(fx.active, 2);
    assert.equal(fx.scenes[0], remote);
    const ice = fx.scenes[1];
    assert.deepEqual(ice.orderedElements, ['earth', 'frost']);
    assert.deepEqual(ice.plan.forms, ['bloom']);
    const { rock, mesh } = ice.layers[0];
    assert.ok(rock.instanceMatrix.array.every(Number.isFinite));
    assert.equal(rock.count, mesh.count);
    assert.ok(app.decals.active.some(d => d.type === DecalType.CRACK));
    fx.reaction({ kind: 'reaction', elements: pair.slice().reverse(), position: [0, 0, 0], radius: 2, intensity: 1 });
    assert.equal(fx.scenes[1], ice);
    fx.clear();
    assert.equal(rock.parent, null);
    app.decals.clear();
  }
});

test('committed pairs cannot inherit a carrier or ignition from a previous scene', t => {
  const { fx, app } = fixture(t);
  const elements = Object.keys(LOOK);
  for (const [i, a] of elements.entries()) for (const b of elements.slice(i + 1)) {
    fx.show(['wind', 'fire']);
    fx.reaction({ kind: 'reaction', elements: [a, b], position: [0, 0, 0], radius: 2, intensity: 1 });
    assert.equal(fx.active, 1);
    assert.deepEqual(fx.scenes[0].plan, planSpectacle([a, b].sort()));
    fx.clear();
    app.decals.clear();
  }
});

test('idle warm-up never presents hidden abilities and restores visibility on a failed draw', async () => {
  const { App } = await import('../packs/sandbox/src/core/App.js');
  const root = new Group();
  root.visible = false;
  const composer = { renderToScreen: true };
  let fail = false;
  const host = {
    renderer: { gl: { shadowMap: {} } },
    contactShadows: { render() {} },
    post: { composer, sync() {}, render() {
      assert.equal(root.visible, true);
      assert.equal(composer.renderToScreen, false);
      if (fail) throw new Error('draw failed');
    } },
    renderLayers() { assert.equal(root.visible, false); }
  };
  const draw = () => App.prototype._warmDraw.call(host, [root]);
  draw();
  fail = true;
  assert.throws(draw, /draw failed/);
  assert.equal(root.visible, false);
  assert.equal(root.frustumCulled, true);
  assert.equal(composer.renderToScreen, true);
});

test('all 529 ordered inputs follow the combat tiers and preserve both materials', t => {
  const { fx, app } = fixture(t);
  const ids = Object.keys(LOOK);
  const totals = [0,0,0,0,0];
  for (const a of ids) for (const b of ids) {
    const r = resolvePair(a,b);
    const plan = planSpectacle([a,b]);
    assert.deepEqual(plan, planSpectacle([b,a]));
    assert.equal(plan.tier, r.tier);
    assert.equal(plan.reaction, r.name);
    const scene = fx.show([a,b]);
    if (a === b) {
      assert.equal(scene, null);
      assert.deepEqual(plan.forms, []);
      continue;
    }
    totals[r.tier]++;
    if (r.tier === TIER.INCOMPATIBLE) assert.deepEqual(plan.forms, ['refusal']);
    if (r.tier === TIER.GENERIC && r.key !== 'earth|wind') assert.deepEqual(plan.forms, ['parallel']);
    if (r.tier <= TIER.RULE) assert.ok(!plan.forms.some(f => ['parallel','refusal'].includes(f)));
    if (plan.forms.includes('vortex')) assert.ok(['earth|wind','fire|wind'].includes(r.key));
    if (plan.overlay === 'fire') assert.equal(r.key,'fire|wind');
    fx.update(.27);
    for (const layer of scene.layers) {
      if (layer.parts) {
        assert.deepEqual(layer.parts.map(p => p.mesh.name.split('/')[1]), [a,b].sort());
        for (const { mesh, ribbon } of layer.parts) {
          assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
          assert.ok(ribbon.geometry.attributes.position.array.every(Number.isFinite));
        }
      }
      if (layer.molten) assert.equal(r.key,'earth|fire');
    }
    if (r.tier >= TIER.GENERIC) assert.equal(scene.pulse, 0);
    fx.clear();
    app.decals.clear();
    assert.equal(scene.group.children.length,0);
  }
  assert.deepEqual(totals, [0,30,140,330,6]);
});

test('air cannot ignite a wet, frozen or unheated mixture', () => {
  for (const third of ['water','frost']) {
    assert.ok(!planSpectacle(['wind','fire',third]).forms.includes('vortex'));
    assert.notEqual(planSpectacle(['wind','earth','fire',third]).overlay, 'fire');
  }
  assert.deepEqual(planSpectacle(['motion','time']).forms, ['echo']);
  assert.deepEqual(planSpectacle(['motion','gravity']).forms, ['orbit']);
  assert.deepEqual(planSpectacle(['wind','poison']).forms, ['sweep','plume']);
  assert.deepEqual(planSpectacle(['wind','frost']).forms, ['sweep','bloom']);
});

test('convergence supplies its own shock while keeping the complete reaction recipe', t => {
  const { fx, app } = fixture(t);
  const shape = { kind: 'disc', x: 0, z: 0, r: 2 };
  const region = element => ({ kind: 'region', element, shape, depth: 0 });
  let shocks = 0;
  const spawn = app.decals.spawn.bind(app.decals);
  app.decals.spawn = (kind, ...args) => {
    if (kind === DecalType.SHOCKWAVE) shocks++;
    return spawn(kind, ...args);
  };
  fx.observeRegion(region('water'));
  fx.observeRegion(region('fire'), 'mechanics/convergence/promethean-ignition');
  const scene = fx.scenes[0];
  assert.ok(scene.framed);
  checkForms(scene, ['fire', 'water']);
  fx.update(1 / 30);
  assert.equal(shocks, 0);
  fx.clear();
  fx.observeRegion(region('water'));
  fx.observeRegion(region('fire'));
  fx.update(1 / 30);
  assert.ok(shocks > 0);
  assert.ok(fx.scenes[0].radius > scene.radius);
});
