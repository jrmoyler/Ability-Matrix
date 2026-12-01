import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { LatticeFlareAbility, buildEditor as latticeEditor } from '../packs/sandbox/src/abilities/codex/LatticeFlareAbility.js';
import { LensWellAbility, buildEditor as lensEditor } from '../packs/sandbox/src/abilities/codex/LensWellAbility.js';
import latticeflare from '../packs/sandbox/src/config/codex/latticeflare.js';
import lensewell from '../packs/sandbox/src/config/codex/lensewell.js';

settings.latticeflare ??= structuredClone(latticeflare.settings);
settings.lensewell ??= structuredClone(lensewell.settings);

const box = () => ({ value: { set() {}, copy() {} } });
function arena(Ability, bodies = []) {
  const counter = { emits: 0, decals: 0, shakes: 0 };
  const ctx = {
    particles: {
      get() {
        const uniforms = new Proxy({}, { get: (t, k) => (t[k] ??= box()) });
        return { uniforms, setGradient() {}, emit: (n) => (counter.emits += n) };
      }
    },
    lights: { acquire: () => ({}), set() {}, release() {} },
    decals: { spawn: () => counter.decals++ },
    bursts: { spawn() {} },
    shake: { add: () => counter.shakes++, rumble() {} },
    flash: { trigger() {} },
    dummies: {
      findTargets(x, z, r, out) {
        out.length = 0;
        for (const b of bodies) if (b.alive && Math.hypot(b.position.x - x, b.position.z - z) <= r) out.push(b);
        return out;
      }
    }
  };
  return { a: new Ability(ctx), counter };
}

function body(x, z) {
  return {
    alive: true,
    finished: false,
    position: new Vector3(x, 0, z),
    kills: 0,
    kill() {
      if (!this.alive) return false;
      this.alive = false;
      this.kills++;
      return true;
    },
    corrode() {},
    carry() {},
    release() {}
  };
}

function run(a, frames = 600, each = () => {}) {
  let n = 0;
  while (a.isActive && n < frames) {
    a.update(1 / 30);
    n++;
    each(n);
  }
  return n;
}

function editorKeys(build, c) {
  const keys = new Set();
  const folder = () => ({
    addFolder: () => folder(),
    add: (_c, k) => (keys.add(k), { name: () => ({}) }),
    addColor: (_c, k) => (keys.add(k), { name: () => ({}) }),
    close() {}
  });
  const Editor = {
    range: (_f, _c, k) => keys.add(k),
    castAnimation: () => keys.add('castAnim'),
    gradient: (_f, _c, prefix) => ['A', 'B', 'C', 'D'].forEach((s) => keys.add(prefix + s))
  };
  build(folder(), c, Editor);
  return keys;
}

test('latticeflare: stakes spring along the line, posts stand, bars lock, crowns bloom open and the lattice leans out; hits unchanged', () => {
  const c = settings.latticeflare;
  const bodies = [body(0, 12), body(2, 12.5), body(-2.5, 11.5), body(9, 12)];
  const { a, counter } = arena(LatticeFlareAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
  const m = new Matrix4();
  let stakes = 0;
  let struts = 0;
  let maxTop = 0;
  let first = null;
  let last = null;
  run(a, 600, () => {
    if (a.phase === 'travel') stakes = Math.max(stakes, a.stakes.count);
    struts = Math.max(struts, a.struts.count);
    if (a.blades.visible && a.blades.count > 0 && a.phase !== 'travel') {
      a.blades.getMatrixAt(0, m);
      // y of the petal's long axis: 1 closed, falls as it opens
      const up = m.elements[5] / Math.hypot(m.elements[4], m.elements[5], m.elements[6]);
      first ??= up;
      last = Math.min(last ?? up, up);
    }
    if (a.posts.visible) {
      for (let i = 0; i < a.posts.count; i++) maxTop = Math.max(maxTop, a._foot[i].y + a._tall[i] + c.bladeLength);
    }
  });
  assert.ok(stakes >= 3, `stakes spring along the line (${stakes})`);
  assert.equal(a.posts.count, Math.round(c.latticeColumns));
  assert.equal(struts, Math.round(c.latticeColumns) * 3, 'every bay locks two braces and a top bar');
  assert.ok(last < first - 0.2, `the crowns open (${first} → ${last})`);
  assert.ok(maxTop <= c.heroMaxHeight + 0.6, `the lattice stays in frame (${maxTop})`);
  assert.equal(bodies.slice(0, 3).reduce((n, b) => n + b.kills, 0), 3);
  assert.equal(bodies[3].kills, 0);
  assert.ok(counter.decals >= 2);
  a.destroy();
  assert.ok(!a.posts.visible && !a.blades.visible && !a.struts.visible && !a.stakes.visible && !a.floor.visible);
});

test('lensewell: a shard flies in, the lens charges as the circle is drunk, the column fires and thins; hits unchanged', () => {
  const c = settings.lensewell;
  const bodies = [body(0, 12), body(2, 12.5), body(-2.5, 11.5), body(9, 12)];
  const { a } = arena(LensWellAbility, bodies);
  a.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
  let seedFrames = 0;
  let maxCharge = 0;
  let colMax = 0;
  let colEnd = Infinity;
  let shardsMax = 0;
  run(a, 600, () => {
    if (a.phase === 'travel' && a.seed.visible) seedFrames++;
    maxCharge = Math.max(maxCharge, a._charge);
    if (a.column.visible) {
      colMax = Math.max(colMax, a.column.scale.y);
      colEnd = a.column.scale.x;
    }
    shardsMax = Math.max(shardsMax, a.shards.count);
  });
  assert.ok(seedFrames > 3, 'a crystal flies from the hand');
  assert.ok(maxCharge > 0.95, 'the lens charges');
  assert.ok(colMax > 3, `the column of glare stands tall (${colMax})`);
  assert.ok(colMax <= c.heroMaxHeight + 1.01, 'and stays in frame');
  assert.equal(shardsMax, Math.round(c.bezelShards));
  assert.equal(bodies.slice(0, 3).reduce((n, b) => n + b.kills, 0), 3);
  assert.equal(bodies[3].kills, 0);
  a.destroy();
  assert.ok(!a.seed.visible && !a.lensMesh.visible && !a.shards.visible && !a.column.visible && !a.core.visible && !a.well.visible);
});

test('latticeflare and lensewell: reuse resets, every key is a live slider, dispose frees', () => {
  for (const [Ability, build, cfg, parts] of [
    [LatticeFlareAbility, latticeEditor, latticeflare, (a) => [a.postGeometry, a.bladeGeometry, a.strutGeometry, a.postMaterial, a.bladeMaterial, a.strutMaterial, a.stakeMaterial, a.floorMaterial]],
    [LensWellAbility, lensEditor, lensewell, (a) => [a.lensGeometry, a.shardGeometry, a.columnGeometry, a.crystalMaterial, a.shardMaterial, a.seedMaterial, a.columnMaterial, a.coreMaterial, a.wellMaterial]]
  ]) {
    const { a } = arena(Ability);
    a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
    for (let i = 0; i < 50; i++) a.update(1 / 30);
    a.destroy();
    a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
    assert.equal(a._since, -1, `${cfg.id} clock resets`);

    const keys = editorKeys(build, settings[cfg.id]);
    for (const k of Object.keys(cfg.settings)) assert.ok(keys.has(k), `${cfg.id} editor exposes ${k}`);

    let disposed = 0;
    const res = parts(a);
    for (const r of res) r.addEventListener('dispose', () => disposed++);
    a.destroy();
    a.dispose();
    assert.equal(disposed, res.length, `${cfg.id} frees its own resources`);
  }
});
