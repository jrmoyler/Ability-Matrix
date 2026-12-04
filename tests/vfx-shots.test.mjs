// The two VFX Shots packs (achrefelouafi/VFXPlaygroundGen2ThreeJS and
// VFXPlayground2Gen2ThreeJS): twenty WebGPU + TSL shots hosted on the
// sandbox's WebGPU layer. Byte-for-byte vendoring and catalog/preset parity are
// checked with the other source packs in sandbox-integration.test.mjs; this
// file covers what is particular to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const catalog = JSON.parse(read('presets/catalog.json'));

const EXPECTED = {
  'vfx-shots': {
    prism: 'light', mercury: 'water', solar: 'fire', chrono: 'time', aurora: 'cosmic',
    djinn: 'earth', cryo: 'frost', spore: 'nature', orbital: 'tech', banshee: 'shadow'
  },
  'vfx-shots-2': {
    ink: 'water', horizon: 'gravity', tempest: 'storm', paper: 'illusion', blades: 'arcane',
    eclipse: 'blood', glitch: 'tech', sakura: 'nature', starfall: 'cosmic', maelstrom: 'water'
  }
};

test('twenty shots, each catalogued as a zone cast under its element', () => {
  for (const [pack, ids] of Object.entries(EXPECTED)) {
    const entries = catalog.abilities.filter((a) => a.pack === pack);
    assert.deepEqual(entries.map((a) => a.id), Object.keys(ids), pack);
    for (const entry of entries) {
      assert.equal(entry.element, ids[entry.id], entry.uid);
      assert.equal(entry.cast, 'zone', entry.uid);
      assert.equal(entry.status, 'live', entry.uid);
      assert.ok(entry.glyph, `${entry.uid} has its pack's sigil`);
    }
    const info = catalog.packs.find((p) => p.pack === pack);
    assert.equal(info.renderer, 'webgpu', pack);
    assert.equal(info.count, 10, pack);
  }
});

test('the sandbox loads both packs on demand, on the WebGPU layer', () => {
  const vendors = read('packs/sandbox/src/sandbox/vendors.js');
  for (const pack of Object.keys(EXPECTED)) {
    assert.match(vendors, new RegExp(`'${pack}': \\{ title: '[^']+', load: \\(\\) => import\\('../vendor/runtimes/${pack}.js'\\)`));
    const runtime = read(`packs/sandbox/src/vendor/runtimes/${pack}.js`);
    assert.match(runtime, /createShotRuntime/);
    for (const m of runtime.matchAll(/from '\.\.\/([^/.][^/]*)\//g)) assert.equal(m[1], pack, `${pack} runtime imports only its own vendored copy`);
  }
  // The sandbox draws the layer after its own frame, and hands it its canvas.
  const app = read('packs/sandbox/src/core/App.js');
  // In the per-frame loop, not only in the shader warm-up (_warmDraw).
  const frameBody = app.slice(app.indexOf('\n  frame() {'), app.indexOf('\n  }\n', app.indexOf('\n  frame() {')));
  assert.match(frameBody, /this\.post\.render\(\);[^\n]*\n(\s*\/\/[^\n]*\n)*\s+this\.renderLayers\(\);/, 'frame() draws the WebGPU layer');
  const warm = app.slice(app.indexOf('\n  _warmDraw('), app.indexOf('\n  }\n', app.indexOf('\n  _warmDraw(')));
  assert.match(warm, /this\.renderLayers\(\);/, '_warmDraw() draws it too');
  assert.match(app, /canvas: this\.renderer\.gl\.domElement/);
});

test('the VFX Shots models are served by the sandbox', () => {
  const source = read('packs/sandbox/src/vendor/vfx-shots/loaders/ModelCache.js');
  const list = source.slice(source.indexOf('MODEL_KEYS = ['), source.indexOf('];', source.indexOf('MODEL_KEYS = [')));
  const MODEL_KEYS = [...list.matchAll(/'([a-z]+\/[a-z]+)'/g)].map((m) => m[1]);
  assert.deepEqual(MODEL_KEYS.sort(), ['aurora/whale', 'banshee/wraith', 'djinn/djinn', 'prism/cathedral']);
  for (const key of MODEL_KEYS) {
    const served = path.join(root, `packs/sandbox/public/models/${key}.glb`);
    assert.ok(existsSync(served), key);
    assert.ok(readFileSync(served).equals(readFileSync(path.join(root, `packs/vfx-shots/public/models/${key}.glb`))), key);
  }
});

/* ---- ShotDummies: the packs' Dummies API on the sandbox's bodies ---- */

function fakeBody(x, z) {
  return {
    position: { x, y: 0, z },
    alive: true,
    mixer: { timeScale: 1 },
    meshes: [{ id: `${x},${z}` }],
    kills: [],
    skinnedMeshes() { return this.meshes; },
    kill(dx, dz) { this.alive = false; this.kills.push([dx, dz]); return true; },
    bodyPoint() { return null; }
  };
}

function fakeField(bodies) {
  return {
    findTargets(x, z, radius, out) {
      out.length = 0;
      for (const b of bodies) if (b.alive && Math.hypot(b.position.x - x, b.position.z - z) <= radius) out.push(b);
      out.sort((a, b) => Math.hypot(a.position.x - x, a.position.z - z) - Math.hypot(b.position.x - x, b.position.z - z));
      return out;
    }
  };
}

async function setup(bodies, options = {}) {
  const { ShotDummies } = await load('packs/sandbox/src/sandbox/shots/ShotDummies.js');
  const { Vector3 } = await import('three');
  const layer = { skinOf: new WeakMap() };
  const dummies = new ShotDummies({ field: fakeField(bodies), layer, hostSettings: { dummies: { hit: { enabled: true, zoneScale: 1, impulse: 6, lift: 3.4, spin: 1.4 } } }, ...options });
  // Cast from the origin toward -z, landing 10 m out.
  dummies.bind(new Vector3(0, 0, -10), new Vector3(0, 0, -1), 5);
  return { dummies, layer, Vector3 };
}

test('a shot names the bodies nearest its back, left and right ring spots', async () => {
  const back = fakeBody(0, -15);
  const left = fakeBody(-4.3, -7.5);
  const right = fakeBody(4.3, -7.5);
  const far = fakeBody(40, 40);
  const { dummies, layer } = await setup([right, far, back, left]);
  assert.deepEqual(dummies.names, ['back', 'left', 'right']);
  assert.equal(dummies.get('back').position.z, -15);
  assert.equal(dummies.get('left').position.x, -4.3);
  assert.equal(dummies.get('right').position.x, 4.3);
  // Each named body wears a status skin in the layer; the far one does not.
  for (const b of [back, left, right]) assert.ok(layer.skinOf.get(b.meshes[0]));
  assert.equal(layer.skinOf.get(far.meshes[0]), undefined);
  // The packs' 0..1.764 mannequin height maps onto the sandbox body.
  const p = dummies.getWorldPosition('back', undefined, 1.764);
  assert.equal(p.z, -15);
  assert.ok(Math.abs(p.y - 1.8) < 1e-9);
});

test('a name with no body near enough keeps its spot on the ring', async () => {
  const { dummies } = await setup([fakeBody(0, -15)]);
  const left = dummies.get('left').position;
  assert.ok(Math.abs(Math.hypot(left.x, left.z + 10) - 4.95) < 1e-6, 'left stays on the 4.95 m ring');
  assert.ok(left.x < 0, 'left is on the caster\'s left');
  dummies.setStatus('left', 'frost', 1); // no body: a no-op, not a throw
});

test('the first lethal blow throws every body inside the circle, once', async () => {
  const inside = [fakeBody(0, -12), fakeBody(3, -9)];
  const outside = fakeBody(0, -20);
  const { dummies } = await setup([...inside, outside]);
  dummies.update(0.1);
  dummies.hit('back', { strength: 0.3, time: 0.1 });
  assert.ok(inside.every((b) => b.alive), 'a light blow kills nobody');
  dummies.hit('all', { strength: 0.9, time: 0.5 }); // scheduled ahead
  assert.ok(inside.every((b) => b.alive), 'not before its time');
  dummies.update(0.5);
  assert.ok(inside.every((b) => !b.alive), 'every body inside the circle falls');
  assert.ok(outside.alive, 'outside the circle stands');
  // Thrown outward from the middle of the circle.
  assert.ok(inside[0].kills[0][1] < 0);
  dummies.hit('all', { strength: 0.9, time: 0.6 });
  assert.equal(inside[1].kills.length, 1);
});

test('VFX Shots 2 keeps its own lethal moment (onSpellHit), not the blow', async () => {
  const body = fakeBody(0, -12);
  const { dummies } = await setup([body], { killOnLethal: false });
  dummies.hit('all', { strength: 1.2, time: 0 });
  dummies.update(0.2);
  assert.ok(body.alive);
  dummies.killZone();
  assert.ok(!body.alive);
});

test('a full freeze stops the body where it stands, and lets go on reset', async () => {
  const body = fakeBody(0, -15);
  const { dummies } = await setup([body]);
  dummies.setFreeze('back', 1);
  assert.equal(body.mixer.timeScale, 0);
  dummies.setFreeze('back', 0.5);
  assert.equal(body.mixer.timeScale, 1);
  dummies.setFreeze('all', 1);
  dummies.resetAll();
  assert.equal(body.mixer.timeScale, 1);
});

test('statuses, tints, rims and flashes land on the named body and clear on release', async () => {
  const body = fakeBody(0, -15);
  const { dummies, layer } = await setup([body]);
  const skin = dummies._entries.get('back').skin;
  dummies.setStatus('back', 'coat', 0.8, { color: '#c0c8d0', metalness: 1 });
  dummies.setStatus('back', 'burn', 0.5);
  dummies.setTint('back', '#ff0000', 0.4);
  dummies.setRim('back', '#00ffff', 2.15);
  assert.equal(skin.u.coat.value, 0.8);
  assert.equal(skin.u.coatMetal.value, 1);
  assert.equal(skin.u.burn.value, 0.5);
  assert.equal(skin.u.burnGlow.value, 0.5);
  assert.equal(skin.u.tint.value, 0.4);
  assert.ok(Math.abs(skin.u.rim.value - 0.7) < 1e-9);
  dummies.hit('back', { strength: 0.4, time: 1, flashColor: '#ffffff' });
  dummies.update(1);
  assert.ok(skin.u.flash.value > 0.4);
  dummies.update(1.5);
  assert.ok(skin.u.flash.value < 0.01, 'the flash decays');
  dummies.release();
  assert.equal(skin.u.coat.value, 0);
  assert.equal(layer.skinOf.get(body.meshes[0]), undefined);
});

test('overlapping shots keep their own hit regions and kill guards', async () => {
  const atA = [fakeBody(0, -12), fakeBody(2, -9)];
  const atB = [fakeBody(30, -12), fakeBody(32, -9)];
  const { dummies, Vector3 } = await setup([...atA, ...atB], { killOnLethal: false });
  const zoneA = dummies.zone;
  // A second cast lands 30 m away while the first is still in the air.
  const zoneB = dummies.bind(new Vector3(30, 0, -10), new Vector3(0, 0, -1), 5);
  assert.notEqual(zoneA, zoneB);
  // The first cast's lethal moment (VFX Shots 2: onSpellHit with its ability).
  dummies.killZone(undefined, zoneA);
  assert.ok(atA.every((b) => !b.alive), 'the first cast kills where it landed');
  assert.ok(atB.every((b) => b.alive), 'not where the later cast is landing');
  // …and has not used up the later cast's one kill.
  dummies.killZone(undefined, zoneB);
  assert.ok(atB.every((b) => !b.alive));
});

test('a lethal blow lands in the zone of the cast that struck it', async () => {
  const atA = [fakeBody(0, -12)];
  const atB = [fakeBody(30, -12)];
  const { dummies, Vector3 } = await setup([...atA, ...atB]);
  const zoneA = dummies.zone;
  const zoneB = dummies.bind(new Vector3(30, 0, -10), new Vector3(0, 0, -1), 5);
  // The runtime marks the first cast active around its own update.
  const previous = dummies.useZone(zoneA);
  dummies.hit('all', { strength: 0.9, time: 0 });
  dummies.useZone(previous);
  assert.ok(!atA[0].alive && atB[0].alive);
  // A blow scheduled ahead by the later cast waits on that cast's own clock.
  dummies.useZone(zoneB);
  dummies.hit('all', { strength: 0.9, time: 0.5 });
  dummies.useZone(null);
  dummies.stepZone(zoneB, 0.4);
  assert.ok(atB[0].alive, 'not before its time');
  dummies.stepZone(zoneB, 0.5);
  assert.ok(!atB[0].alive);
});

test('a dressed body keeps an opaque depth proxy under its status skin', async () => {
  const { GpuLayer } = await load('packs/sandbox/src/sandbox/shots/GpuLayer.js');
  const { Mesh, BoxGeometry, MeshBasicMaterial } = await import('three');
  const added = new Set();
  const depthOnly = { name: 'depth', transparent: false };
  const fake = Object.assign(Object.create(GpuLayer.prototype), {
    _proxies: new Map(),
    _overlays: new Map(),
    _seen: new Set(),
    skinOf: new WeakMap(),
    depthOnly,
    host: {},
    scene: { add: (o) => added.add(o), remove: (o) => added.delete(o) }
  });
  const body = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
  body.updateMatrixWorld();
  const skin = { name: 'skin', transparent: true };
  fake.skinOf.set(body, skin);
  fake._mirror(body);
  const depth = fake._proxies.get(body);
  const overlay = fake._overlays.get(body);
  assert.equal(depth.material, depthOnly, 'the depth proxy stays depth-only and opaque');
  assert.equal(overlay.material, skin);
  assert.ok(added.has(depth) && added.has(overlay));
  assert.ok(depth.renderOrder < overlay.renderOrder);
  // Undressed: the overlay goes, the occluder stays.
  fake.skinOf.delete(body);
  fake._seen.clear();
  fake._mirror(body);
  fake._dropUnseen();
  assert.ok(added.has(depth));
  assert.ok(!added.has(overlay));
});

test('updating or disposing the second shot pack preserves the first pack’s arena light', async () => {
  const { GpuLayer } = await load('packs/sandbox/src/sandbox/shots/GpuLayer.js');
  const { PointLight } = await import('three');
  const used = new Set();
  const host = { lights: {
    acquire() { const handle = { light: new PointLight() }; used.add(handle); return handle; },
    release(handle) { used.delete(handle); }
  }};
  const layer = Object.assign(Object.create(GpuLayer.prototype), { host, _hostLights: new Map() });
  const first = { lights: [{ light: new PointLight(0xff4040, 5) }] };
  const second = { lights: [{ light: new PointLight(0x30aacc, 0) }] };
  layer.mirrorLights(first);
  const firstHandle = [...used][0];
  layer.mirrorLights(second);
  assert.ok(used.has(firstHandle));
  second.lights[0].light.intensity = 3;
  layer.mirrorLights(second);
  assert.equal(used.size, 2);
  layer.releaseLights(second);
  assert.deepEqual([...used], [firstHandle]);
  first.lights[0].light.intensity = 0;
  layer.mirrorLights(first);
  assert.equal(used.size, 0);
});
