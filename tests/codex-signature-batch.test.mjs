import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';

const casts = {
  overtone: 'OvertoneHalo',
  penumbra: 'PenumbraSheet',
  plumbswing: 'PlumbSwing',
  presslance: 'PressLance',
  raster: 'RasterLance',
  reliclash: 'RelicLash',
  scarp: 'ScarpBreak',
  shearforce: 'ShearForce',
  shearorbit: 'ShearOrbit',
  shearstep: 'ShearStep',
  sigilvolley: 'SigilVolley',
  sinter: 'SinterPlate',
  slingwell: 'SlingWell',
  subtone: 'SubtoneLance',
  tensor: 'TensorCage',
  tickcage: 'TickCage',
  vectorlance: 'VectorLance',
  whisperwell: 'WhisperWell',
  zodiac: 'ZodiacHalo',
  bindrune: 'BindRune',
  caustic: 'CausticLance',
  censers: 'CenserMarch',
  chronowell: 'ChronoWell',
  hymnwell: 'HymnWell',
  manawell: 'ManaWell',
  noonblade: 'NoonBlade',
  photonwell: 'PhotonWell',
  prismfault: 'PrismFault',
  quarkspire: 'QuarkSpire',
  rotor: 'RotorStack',
  shardchoir: 'ShardChoir',
  surgewell: 'SurgeWell',
  tidebar: 'TideBars',
  vowcage: 'VowCage',
  keystone: 'KeystoneDrop'
};

for (const [id, name] of Object.entries(casts)) {
  test(`${name} has a finite, live pose on travel, impact and exit`, async () => {
    const { createSignature } = await import(`../packs/sandbox/src/assets/codex/signatures/${name}.js`);
    const { default: spec } = await import(`../packs/sandbox/src/config/codex/${id}.js`);
    const c = { ...spec.settings };
    const g = { glow: 1, opacity: 1, shaderIntensity: 1 };
    const cast = {
      element: id,
      age: 0.2,
      impactTime: 0,
      fadeTime: 0,
      u: 0.4,
      length: 11,
      origin: new Vector3(4, 0, -7),
      direction: new Vector3(1, 0, 0),
      isActive: true
    };
    const state = { fade: 1, radius: 3, beat: 0, phrase: 0 };
    const signature = createSignature();
    signature.update(cast, state, c, g);
    assert.equal(signature.mesh.visible, true);
    for (const key of ['roughness', 'metalness', 'emissiveIntensity'])
      assert.ok(Number.isFinite(signature.mesh.material[key]), `finite PBR uniform ${key}`);
    if (id === 'photonwell') {
      // Its iris already has a chased-metal patch. Both patches must survive
      // installation and participate in Three's program cache key.
      const shader = {
        vertexShader: '#include <begin_vertex>',
        fragmentShader: '#include <color_fragment>\n#include <roughnessmap_fragment>',
        uniforms: {}
      };
      signature.mesh.material.onBeforeCompile(shader, {});
      assert.match(shader.fragmentShader, /chaseHeat/);
      assert.match(shader.fragmentShader, /finishEngraving/);
      assert.match(signature.mesh.material.customProgramCacheKey(), /chased-.*surface-optical/);
    }
    assert.ok(signature.mesh.position.equals(cast.origin));
    assert.equal(signature.mesh.rotation.y, Math.PI / 2);
    const matrix = new Matrix4();
    signature.mesh.getMatrixAt(0, matrix);
    const travel = matrix.clone();
    cast.age = 1.25;
    cast.impactTime = 0.55;
    cast.u = 1;
    state.beat = 0.9;
    state.phrase = 1;
    signature.update(cast, state, c, g);
    for (let i = 0; i < signature.mesh.count; i++) {
      signature.mesh.getMatrixAt(i, matrix);
      assert.ok(matrix.elements.every(Number.isFinite));
      assert.ok(matrix.determinant() > 0);
    }
    signature.mesh.getMatrixAt(0, matrix);
    assert.ok(!matrix.equals(travel));
    state.fade = 0;
    signature.update(cast, state, c, g);
    assert.equal(signature.mesh.visible, false);
    let disposed = 0;
    const resources = [];
    signature.mesh.traverse((part) => {
      if (part.isInstancedMesh) resources.push(part);
      if (part.isMesh) resources.push(part.geometry, part.material);
    });
    for (const resource of resources) resource.addEventListener('dispose', () => disposed++);
    signature.dispose();
    assert.equal(disposed, resources.length);
  });
}

// Exercise the same owners that the sandbox selects. This also checks that
// each helper gets the current cast, with a fresh pose after pooled reuse.
for (const id of [
  'raster',
  'reliclash',
  'shearforce',
  'shearorbit',
  'shearstep',
  'sigilvolley',
  'sinter',
  'slingwell',
  'subtone',
  'tensor',
  'tickcage',
  'vectorlance',
  'whisperwell',
  'zodiac',
  'bindrune',
  'caustic',
  'censers',
  'chronowell',
  'hymnwell',
  'manawell',
  'noonblade',
  'photonwell',
  'prismfault',
  'quarkspire',
  'rotor',
  'shardchoir',
  'surgewell',
  'tidebar',
  'vowcage',
  'keystone'
]) {
  test(`${id} casts through its sandbox owner at two ranges`, async () => {
    const name = casts[id] + 'Ability';
    const module = await import(`../packs/sandbox/src/abilities/codex/${name}.js`);
    const { settings } = await import('../packs/sandbox/src/config/settings.js');
    const { default: spec } = await import(`../packs/sandbox/src/config/codex/${id}.js`);
    settings[id] ??= structuredClone(spec.settings);
    const uniforms = new Proxy(
      {},
      {
        get(target, key) {
          return (target[key] ??= { value: { set() {}, copy() {} } });
        }
      }
    );
    const ability = new module[name]({
      particles: { get: () => ({ uniforms, setGradient() {}, emit() {} }) },
      lights: { acquire: () => ({}), set() {}, release() {} },
      decals: { spawn() {} },
      bursts: { spawn() {} },
      flash: { trigger() {} },
      shake: { add() {}, rumble() {} },
      dummies: {
        findTargets(x, z, r, out) {
          out.length = 0;
          return out;
        }
      }
    });
    for (const range of [11, 4]) {
      ability.spawn(new Vector3(1, 0, 2), new Vector3(1, 0, 0), range);
      let sawTravel = false,
        sawImpact = false;
      for (let i = 0; ability.isActive && i < 500; i++) {
        ability.update(1 / 30);
        if (ability.signature.mesh.visible) {
          sawTravel ||= ability.phase === 'travel';
          sawImpact ||= ability.phase === 'impact';
          ability.signature.mesh.traverse((m) => {
            if (m.isInstancedMesh) assert.ok(m.instanceMatrix.array.every(Number.isFinite));
            if (m.isMesh) {
              m.updateMatrix();
              assert.ok(m.matrix.elements.every(Number.isFinite));
            }
          });
        }
      }
      assert.ok(sawTravel && sawImpact);
      assert.equal(ability.isActive, false);
      assert.equal(ability.signature.mesh.visible, false);
    }
    ability.dispose();
  });
}

// A planted lance should carry its travel roll into contact. Resetting its
// roll at the phase boundary made the fins jump by about two radians.
test('Vector Lance carries its fin orientation across the contact frame', async () => {
  const { createSignature } = await import('../packs/sandbox/src/assets/codex/signatures/VectorLance.js');
  const { default: preset } = await import('../packs/sandbox/src/config/codex/vectorlance.js');
  const signature = createSignature();
  const cast = {
    origin: new Vector3(), direction: new Vector3(0, 0, 1), age: 0.5, u: 1,
    length: 8, isActive: true, impactTime: 0, fadeTime: 0
  };
  const globals = { opacity: 1, shaderIntensity: 1, glow: 1 };
  const finAxis = (phrase) => {
    signature.update(cast, { fade: 1, phrase }, preset.settings, globals);
    const instance = new Matrix4();
    signature.mesh.getMatrixAt(0, instance);
    return new Vector3(1, 0, 0).transformDirection(instance);
  };
  try {
    assert.ok(finAxis(0).angleTo(finAxis(1)) < 0.6);
  } finally {
    signature.dispose();
  }
});
