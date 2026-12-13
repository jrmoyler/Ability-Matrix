import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVoidLanceMaterial } from '../packs/handcast/src/materials/VoidSlashMaterials.js';
import { HorizonAbility } from '../packs/vfx-shots-2/src/abilities/shots/HorizonAbility.js';
import { StarfallAbility } from '../packs/vfx-shots-2/src/abilities/shots/StarfallAbility.js';

function spawn(Ability) {
  const cast = new Ability({ lights: { acquire() {}, set() {}, release() {} } });
  cast.onSpawn();
  return cast;
}

test('Void Slash keeps solid depth while the shattered glass contracts and retains its tint', () => {
  const mat = createVoidLanceMaterial({});
  assert.equal(mat.depthWrite, true);
  assert.match(mat.vertexShader, /0\.46 \* smoothstep\(0\.0, 0\.12, uBurstTime\)/);
  assert.match(mat.fragmentShader, /clamp\(flash \* uBurstHeat, 0\.0, 0\.62\)/);
  mat.dispose();
});

test('Horizon strands regain full strength as they move beyond the centre', () => {
  const cast = spawn(HorizonAbility);
  cast.onUpdate(98 / 30, 1 / 30);
  const opacity = cast.floatRingMat.uniforms.uOpacity;
  assert.ok(opacity.value > 0.45 && opacity.value < 0.65);
  cast.onUpdate(4.25, 1 / 30);
  assert.ok(opacity.value > 0.95);
  cast.dispose();
});

test('Starfall lifts the central fireball above the floor while retaining the wake', () => {
  const cast = spawn(StarfallAbility);
  const { start, vel, params, extra } = cast._fireballs;
  for (let i = 0; i < params.length / 4; i++) {
    const speed = vel[i * 3 + 1];
    if (i < 20) {
      assert.ok(speed < 1.6);
      continue;
    }
    const age = 98 / 30 - params[i * 4];
    const drag = extra[i * 4 + 1];
    const y = start[i * 3 + 1] + speed * (1 - Math.exp(-drag * age)) / drag + age * age * 0.34;
    assert.ok(y > 1.4, 'lobe ' + i + ' at ' + y);
  }
  cast.dispose();
});

test('the arena uses the same three effects as the standalone packs', () => {
  for (const file of ['handcast/src/materials/VoidSlashMaterials.js',
    'vfx-shots-2/src/abilities/shots/HorizonAbility.js', 'vfx-shots-2/src/abilities/shots/StarfallAbility.js']) {
    const source = path => readFileSync(new URL('../packs/' + path, import.meta.url), 'utf8');
    assert.equal(source(file), source('sandbox/src/vendor/' + file.replace('/src/', '/')));
  }
});
