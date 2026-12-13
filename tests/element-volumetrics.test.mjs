// Volumetric layers: every element has its own, and every cast reaches them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ElementVolumetrics } from '../packs/sandbox/src/effects/ElementVolumetrics.js';
import { ELEMENT_GROUPS } from '../packs/sandbox/src/config/elements.js';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { VOLUME_PROFILES, VOLUME_KIND, volumeLayers, EVENT_RADIUS } from '../packs/sandbox/src/config/volumeProfiles.js';

const HEX = /^#[0-9a-f]{6}$/i;
const KINDS = new Set(Object.values(VOLUME_KIND));
const EVENTS = ['cast', 'trail', 'hit', 'impact'];

test('every element has a volumetric profile, and only elements do', () => {
  const elements = new Set([...ELEMENT_GROUPS.map((g) => g.id), ...ELEMENT_IDS]);
  assert.equal(elements.size, 23);
  assert.deepEqual(new Set(Object.keys(VOLUME_PROFILES)), elements);
});

test('every event of every element resolves to well-formed layers', () => {
  for (const element of Object.keys(VOLUME_PROFILES)) {
    for (const event of EVENTS) {
      const layers = volumeLayers(element, event);
      assert.ok(layers.length >= 1, `${element}/${event}`);
      for (const l of layers) {
        assert.ok(KINDS.has(l.kind), `${element}/${event} kind`);
        assert.match(l.core, HEX, `${element}/${event} core`);
        assert.match(l.edge, HEX, `${element}/${event} edge`);
        assert.ok(l.absorb >= 0 && l.absorb <= 1, `${element}/${event} absorb`);
        assert.ok(l.density > 0 && l.life > 0 && l.grow > 0, `${element}/${event} density/life/grow`);
        assert.equal(l.size.length, 3);
        assert.equal(l.flow.length, 3);
        for (const n of [...l.size, ...l.flow, l.lift, l.rise, l.noise, l.swirl]) assert.ok(Number.isFinite(n), `${element}/${event} numbers`);
      }
    }
  }
  for (const event of [...EVENTS, 'reaction']) assert.ok(EVENT_RADIUS[event] > 0, event);
});

test('every landing stacks at least three distinct volumes', () => {
  for (const element of Object.keys(VOLUME_PROFILES)) {
    const layers = volumeLayers(element, 'impact');
    assert.ok(layers.length >= 3, element);
    assert.ok(new Set(layers.map((l) => l.kind)).size >= 2, `${element} varies its shapes`);
  }
});

test('unknown elements fall back instead of throwing', () => {
  assert.ok(volumeLayers('nope', 'impact').length >= 3);
  assert.ok(volumeLayers('fire', 'nope').length >= 1);
});

test('the combat adapter feeds the volumes from every cast and every event', () => {
  const src = readFileSync(new URL('../packs/sandbox/src/combat/ucsm/PackAdapter.js', import.meta.url), 'utf8');
  assert.match(src, /new ElementVolumetrics\(/);
  assert.match(src, /this\.volumes\?\.observe\(event\)/, 'manager events (mechanics, expansion)');
  assert.match(src, /this\.volumes\?\.track\(ability/, 'tagged casts (native and hosted engines)');
  assert.match(src, /this\.volumes\?\.reaction\(/, 'reactions');
  assert.match(src, /this\.volumes\?\.update\(dt\)/);
  const app = readFileSync(new URL('../packs/sandbox/src/core/App.js', import.meta.url), 'utf8');
  assert.match(app, /this\.combat\?\.volumes\?\.clear\(\)/, 'Clear removes them');
});

test('anonymous hits remain visible while identified casts each have three hit puffs', () => {
  const fx = new ElementVolumetrics({});
  const bursts = [];
  fx.burst = (...args) => bursts.push(args);
  for (let i = 0; i < 5; i++) {
    for (const castId of [null, 'a', undefined, 'b']) {
      fx.observe({ type: 'hit', element: 'fire', position: [0, 0, 0], castId });
    }
  }
  assert.equal(bursts.length, 16);
  assert.deepEqual([...fx.hitsPerCast], [['a', 3], ['b', 3]]);
  fx.dispose();
});

test('a cancelled cast clears its budget without drawing an endpoint; a finished cast lands once', () => {
  const fx = new ElementVolumetrics({});
  const impacts = [];
  fx.burst = (_, kind, x, z) => { if (kind === 'impact') impacts.push([x, z]); };
  const cast = { origin: { x: 0, z: 0 }, u: 0.4, isActive: true, pointAt: (u, out) => out.set(10 * u, 0, 0) };
  const track = castId => fx.track(cast, { element: 'fire', castId, isLine: true });
  track('cancelled');
  fx.observe({ type: 'hit', element: 'fire', position: [4, 0, 0], castId: 'cancelled' });
  fx.update(0.1);
  cast.isActive = false;
  fx.update(0.1);
  assert.deepEqual(impacts, []);
  assert.equal(fx.tracked.size + fx.own.size + fx.hitsPerCast.size, 0);
  for (const activeAtEndpoint of [true, false]) {
    cast.isActive = true;
    cast.u = 0;
    track('finished');
    cast.isActive = activeAtEndpoint;
    cast.u = 1;
    fx.update(0.1);
    cast.isActive = false;
    fx.update(0.1);
  }
  assert.deepEqual(impacts, [[10, 0], [10, 0]]);
  fx.dispose();
});

test('wide reaction layers share exposure and release it on reuse for all ordered pairs', () => {
  const fx = new ElementVolumetrics({});
  for (const a of ELEMENT_IDS) for (const b of ELEMENT_IDS) {
    if (a === b) continue;
    fx.reaction([a, b], 0, 0, 4);
    const gain = fx.live.reduce((sum, v) => sum + v.mesh.material.uniforms.uIntensity.value, 0);
    assert.ok(gain > 0 && gain <= .2, a + '/' + b);
    fx.clear();
    const small = fx.spawn(volumeLayers(a, 'impact')[0], 0, 0, .1);
    assert.equal(small.mesh.material.uniforms.uIntensity.value, 1);
    fx.clear();
  }
  fx.dispose();
});

test('overlap attenuates a local cluster without dimming a distant cast or compounding', () => {
  const fx = new ElementVolumetrics({});
  const layer = volumeLayers('water', 'impact')[0];
  const near = fx.spawn(layer, 0, 0, .5);
  const far = fx.spawn(layer, 12, 0, .5);
  fx.spawn(layer, 0, 0, .5);
  fx.update(.25);
  const intensity = v => v.mesh.material.uniforms.uIntensity.value;
  const first = intensity(near);
  assert.ok(first > 0 && first < intensity(far));
  assert.equal(intensity(far), 1);
  fx.update(0);
  assert.equal(intensity(near), first);
  fx.dispose();
});

test('launch volumes clear the caster’s knees and full-height impact shells remain available', () => {
  const fx = new ElementVolumetrics({});
  for (const reduced of [false, true]) {
    fx.reduced = reduced;
    for (const element of ['force', 'sound', 'time', 'motion', 'illusion']) {
      fx.burst(element, 'cast', 0, 0, EVENT_RADIUS.cast);
      assert.ok(fx.live.length > 0);
      for (let tick = 0; tick < 90 && fx.live.length; tick++) {
        fx.update(1 / 60);
        for (const { mesh } of fx.live) {
          assert.ok(mesh.position.y + mesh.scale.y < 0.5, element + ' launch height');
        }
      }
      assert.equal(fx.live.length, 0, element + ' launch expires');
    }
  }
  for (const element of ['force', 'sound', 'time']) {
    const impact = volumeLayers(element, 'impact')[0];
    assert.equal(impact.kind, VOLUME_KIND.SHELL);
    assert.ok(impact.size[1] * EVENT_RADIUS.impact > 1);
  }
  fx.dispose();
});

test('counter returns keep overlapping vapour below the knees and respect displaced footprints', () => {
  const fx = new ElementVolumetrics({});
  const layers = [];
  fx.spawn = (layer, x, z, radius) => layers.push({ layer, x, z, radius });
  for (const element of Object.keys(VOLUME_PROFILES)) {
    const event = { mechanic: 'counter', element, position: [1, 0, -3] };
    layers.length = 0;
    fx.observe({ ...event, type: 'hit' });
    assert.ok(layers.length > 0);
    assert.deepEqual([layers[0].x, layers[0].z], [1, -3]);
    fx.observe({ ...event, type: 'terrain-impact', shape: { kind: 'disc', x: 0, z: -5, r: 4 } });
    assert.deepEqual([layers.at(-1).x, layers.at(-1).z], [0, -5]);
    for (const { layer, radius } of layers) {
      const top = radius * layer.size[1] * (layer.lift + layer.grow) + Math.max(0, layer.rise) * layer.life;
      assert.ok(top < 0.5 && layer.gain <= 0.34, element);
    }
    layers.length = 0;
    fx.observe({ ...event, mechanic: 'stance', type: 'hit' });
    assert.deepEqual(layers.map(l => l.layer), volumeLayers(element, 'hit'));
  }
  fx.dispose();
});

test('authored crystal and convergence silhouettes stay clear on every mechanic beat', () => {
  const fx = new ElementVolumetrics({});
  const layers = [];
  fx.spawn = (layer, x, z, radius) => layers.push({ layer, radius });
  for (const [abilityUid, element] of [
    ['mechanics/stance/diamond-sovereign', 'crystal'],
    ['mechanics/counter/facet-reprisal', 'crystal'],
    ['mechanics/convergence/storm-catalyst', 'storm'],
    ['mechanics/convergence/promethean-ignition', 'fire'],
    ['mechanics/convergence/hydrodynamic-synthesis', 'water'],
    ['mechanics/convergence/elemental-lithification', 'earth'],
    ['mechanics/convergence/prismatic-multiplication', 'crystal']
  ]) {
    for (const type of ['cast-start', 'terrain-impact', 'hit', 'discharge']) {
      layers.length = 0;
      fx.observe({ abilityUid, mechanic: abilityUid.split('/')[1], type, element, position: [0, 0, 0] });
      assert.ok(layers.length > 0);
      for (const { layer, radius } of layers) {
        assert.ok(layer.size[1] * radius <= 0.201 && layer.gain <= 0.34, abilityUid + ' ' + type);
      }
    }
  }
  fx.dispose();
});
