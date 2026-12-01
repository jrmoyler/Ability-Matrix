import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { MournHaloAbility, buildEditor as mournEditor } from '../packs/sandbox/src/abilities/codex/MournHaloAbility.js';
import mournhalo from '../packs/sandbox/src/config/codex/mournhalo.js';
import { NullWellAbility, buildEditor as nullEditor } from '../packs/sandbox/src/abilities/codex/NullWellAbility.js';
import nullwell from '../packs/sandbox/src/config/codex/nullwell.js';

settings.mournhalo ??= structuredClone(mournhalo.settings);
settings.nullwell ??= structuredClone(nullwell.settings);

const box = () => ({ value: { set() {}, copy() {} } });
function arena(Klass, bodies) {
  const counter = { emits: 0, decals: 0 };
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
    shake: { add() {}, rumble() {} },
    flash: { trigger() {} },
    dummies: {
      findTargets(x, z, r, out) {
        out.length = 0;
        for (const b of bodies) if (b.alive && Math.hypot(b.position.x - x, b.position.z - z) <= r) out.push(b);
        return out;
      }
    }
  };
  const a = new Klass(ctx);
  return { a, counter };
}
function body(x, z) {
  return {
    alive: true,
    position: new Vector3(x, 0, z),
    kill() {
      if (!this.alive) return false;
      this.alive = false;
      return true;
    },
    corrode() {},
    carry() {},
    release() {}
  };
}
function run(a, probe) {
  let frames = 0;
  while (a.isActive && frames < 600) {
    a.update(1 / 30);
    a.group.updateMatrixWorld(true);
    probe?.(a);
    frames++;
  }
  return frames / 30;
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
function finite(obj) {
  return [...obj.position.toArray(), ...obj.quaternion.toArray(), ...obj.scale.toArray()].every(Number.isFinite);
}
const _m = new Matrix4();
const _p = new Vector3();
const MOURN_KEY = /^(halo|colorHalo|flame|colorFlame|snuff|smoke|land|pool|colorPool)/;

test('mournhalo: the crown is thrown, opens over the heads, tightens, is snuffed, drops and sinks; hits bounded; reuse resets', () => {
  const bodies = [body(0, 10), body(1.5, 10.5), body(-1.2, 9.4), body(9, 1)];
  const { a } = arena(MournHaloAbility, bodies);
  for (let round = 0; round < 2; round++) {
    a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
    let flying = 0;
    let high = 0;
    let lit = 0;
    let dark = 0;
    let landed = false;
    let minR = Infinity;
    const secs = run(a, (x) => {
      if (!x.links.visible) return;
      for (let i = 0; i < x.links.count; i++) {
        x.links.getMatrixAt(i, _m);
        assert.ok(_m.elements.every(Number.isFinite), 'link matrix finite');
      }
      x.links.getMatrixAt(0, _m);
      _p.setFromMatrixPosition(_m);
      if (x.phase === 'travel') flying++;
      if (_p.y > 2) high++;
      if (x.phase !== 'travel') minR = Math.min(minR, x._crown.r);
      if (x.flames.visible) lit++;
      else if (x.phase !== 'travel') dark++;
      if (x._crown.landed && _p.y < 0.6) landed = true;
    });
    assert.ok(secs > 1.5 && secs < 4.5, `screen time ${secs}`);
    assert.ok(flying > 3, 'the crown is seen in flight');
    assert.ok(high > 5, 'the crown hangs over the heads');
    assert.ok(minR < settings.mournhalo.zoneRadius * 0.6, 'the crown tightens');
    assert.ok(lit > 10 && dark > 10, 'the candles burn, then are snuffed');
    assert.ok(landed, 'the dead crown drops to the floor');
    assert.ok(a.instanceCount <= 3, 'only bodies in the circle are hit');
    a.destroy();
    assert.ok(!a.links.visible && !a.flames.visible && !a.pool.visible);
  }
  const keys = editorKeys(mournEditor, settings.mournhalo);
  for (const k of Object.keys(mournhalo.settings)) if (MOURN_KEY.test(k)) assert.ok(keys.has(k), `editor exposes ${k}`);
  a.dispose();
});

const NULL_KEY = /^(core|colorCore|collapse|halo|siphon|drain|colorDrain)/;

test('nullwell: the bead flies, the null point opens over the eye, drains the floor, shuts; the floor stays dark; hits bounded; reuse resets', () => {
  const bodies = [body(0, 10), body(1.5, 10.5), body(-1.2, 9.4), body(9, 1)];
  const { a } = arena(NullWellAbility, bodies);
  for (let round = 0; round < 2; round++) {
    a.spawn(new Vector3(), new Vector3(0, 0, 1), 10);
    let flying = 0;
    let open = 0;
    let siphon = 0;
    let shutSeen = false;
    let darkAfter = 0;
    const secs = run(a, (x) => {
      assert.ok([...x.core.position.toArray(), ...x.core.scale.toArray()].every(Number.isFinite), 'core finite');
      if (x.phase === 'travel' && x.core.visible) flying++;
      if (x.core.visible && x.core.scale.x > settings.nullwell.coreRadius * 0.8) open++;
      if (x.siphon.visible) siphon++;
      if (x._null.done) {
        shutSeen = true;
        if (!x.core.visible && x.drain.visible) darkAfter++;
      }
    });
    assert.ok(secs > 1.5 && secs < 4.5, `screen time ${secs}`);
    assert.ok(flying > 3, 'the bead is seen in flight');
    assert.ok(open > 10, 'the null point opens to full size');
    assert.ok(siphon > 10, 'the siphon climbs');
    assert.ok(shutSeen && darkAfter > 5, 'it shuts and the floor stays drained');
    assert.ok(a.instanceCount <= 3, 'only bodies in the circle are hit');
    a.destroy();
    assert.ok(!a.core.visible && !a.halo.visible && !a.siphon.visible && !a.drain.visible);
  }
  const keys = editorKeys(nullEditor, settings.nullwell);
  for (const k of Object.keys(nullwell.settings)) if (NULL_KEY.test(k)) assert.ok(keys.has(k), `editor exposes ${k}`);
  a.dispose();
});
