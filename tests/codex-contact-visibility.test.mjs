import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { AcidChoirAbility } from '../packs/sandbox/src/abilities/codex/AcidChoirAbility.js';
import { QuarkSpireAbility } from '../packs/sandbox/src/abilities/codex/QuarkSpireAbility.js';
import { formationSpot } from '../packs/sandbox/src/combat/DummyArchetypes.js';
import { settings } from '../packs/sandbox/src/config/settings.js';

const particles = { get: () => ({ uniforms: new Proxy({}, { get: () => ({}) }), emit() {} }) };

test('Acid Choir uses its own steam and reaches the cluster by frame 48', () => {
  const c = settings.acidchoir;
  const distance = c.minRange + (c.range - c.minRange) * 0.7;
  const bodies = Array.from({ length: 7 }, (_, i) => {
    const spot = formationSpot('cluster', i, 7, { ...settings.dummies, minRadius: distance - .5, radius: distance + .5 });
    return { position: new Vector3(spot.x, 0, spot.z), alive: true,
      kill() { this.alive = false; }, corrode() {}, bodyPoint() {} };
  });
  const cast = new AcidChoirAbility({ particles, dummies: { findBodies: () => bodies } });
  assert.equal(cast.hasAuthoredContactEffects, true);
  cast.length = distance;
  cast._sing = cast._songFx = cast._sync = () => {};
  cast.phase = 'impact';
  for (let frame = 1; frame <= 48; frame++) {
    cast.age = frame / 30;
    if (cast.u < 1) cast.advance(1 / 30);
    else {
      cast.impactTime += 1 / 30;
      cast.onFade(1 / 30, cast.impactTime / cast.impactDuration);
    }
  }
  assert.equal(bodies.filter(d => d.alive).length, 0);
});

test('Quark Spire lifts only the gas and contracts it without drift during recovery', () => {
  const cast = new QuarkSpireAbility({ particles });
  cast._seed = 1;
  cast._spin = 0;
  const dust = cast.cosmic.dust.material.uniforms;
  cast._write(1, 1, 1, 0, 1, 0);
  const size = dust.uSize.value;
  const height = dust.uCenter.value.y;
  assert.ok(height > cast.cosmic.galaxy.material.uniforms.uCenter.value.y);
  cast._write(1, 1, 1, 0.8, 1, 0);
  assert.ok(dust.uSize.value < size);
  assert.equal(dust.uCenter.value.y, height);
});
