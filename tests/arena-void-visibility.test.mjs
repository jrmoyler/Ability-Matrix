import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { frame } from '../packs/sandbox/src/core/FrameUniforms.js';
import { AbsenceLanceAbility } from '../packs/sandbox/src/abilities/codex/AbsenceLanceAbility.js';
import { EventCageAbility } from '../packs/sandbox/src/abilities/codex/EventCageAbility.js';
import { UnspireAbility } from '../packs/sandbox/src/abilities/codex/UnspireAbility.js';
import { HollowVolleyAbility } from '../packs/sandbox/src/abilities/codex/HollowVolleyAbility.js';
import absence from '../packs/sandbox/src/config/codex/absence.js';
import eventcage from '../packs/sandbox/src/config/codex/eventcage.js';
import unspire from '../packs/sandbox/src/config/codex/unspire.js';
import hollowvolley from '../packs/sandbox/src/config/codex/hollowvolley.js';

function capture(t, Klass, id, config, range = 5.4) {
  settings[id] ??= structuredClone(config.settings);
  const camera = new PerspectiveCamera(46, 1.6, .1, 400);
  const target = new Vector3(0, 1.35, 0);
  camera.position.set(-6.5, 6, 9.5).sub(target).setLength(8).add(target);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  const scars = [];
  const ability = new Klass({
    camera,
    particles: { get: () => ({
      uniforms: new Proxy({}, {get: (o, k) => o[k] ??= {value: {set() {}, copy() {}}}}),
      setGradient() {}, emit() {}
    }) },
    decals: { spawn(type, at, options) {
      if (options.height === .02) scars.push({at: at.clone(), radius: options.radius});
    } },
    lights: {acquire: () => ({}), set() {}, release() {}},
    bursts: {spawn() {}}, shake: {add() {}, rumble() {}}, flash: {trigger() {}},
    dummies: {findTargets(x,z,r,out) { out.length = 0; return out; }}
  });
  t.after(() => ability.dispose());
  ability.spawn(new Vector3(), new Vector3(.36, 0, -1).normalize(), range);
  return {ability, camera, scars};
}

for (const [id, Klass, config, pieces] of [
  ['absence', AbsenceLanceAbility, absence, r => [r.lance, ...r.tears]],
  ['eventcage', EventCageAbility, eventcage, r => [r.top, ...r.fangs]],
  ['unspire', UnspireAbility, unspire, r => [r.spire, r.tear, ...r.stubs, ...r.rings]]
]) {
  test(id + ' keeps vertical forms below the arena frame edge and protects actors', t => {
    const {ability, camera} = capture(t, Klass, id, config);
    const rig = ability.voidRig;
    const material = rig.fangMat ?? rig.mat;
    assert.equal(material.uniforms.uSceneDepth, frame.uSceneDepth);
    assert.match(material.fragmentShader, /bodyBehind\(vW - cameraPosition\)/);
    let highest = -Infinity;
    const vertex = new Vector3();
    for (let i = 0; i < 65 && ability.isActive; i++) {
      ability.update(1 / 30);
      ability.group.updateMatrixWorld(true);
      for (const mesh of pieces(rig)) {
        if (!mesh.visible) continue;
        const positions = mesh.geometry.attributes.position;
        for (let j = 0; j < positions.count; j++) {
          vertex.fromBufferAttribute(positions, j).applyMatrix4(mesh.matrixWorld).project(camera);
          highest = Math.max(highest, vertex.y);
        }
      }
      if (id === 'absence') {
        for (const tear of rig.tears.filter(m => m.visible)) {
          const lateral = Math.abs(tear.position.clone().sub(ability.origin).dot(ability.side));
          assert.ok(lateral > tear.scale.x);
        }
      }
    }
    assert.ok(Number.isFinite(highest) && highest < .96, id + ' maximum projected Y ' + highest);
  });
}

test('Hollow Volley leaves isolated scorch footprints for each authored seed at short range', t => {
  const {ability, scars} = capture(t, HollowVolleyAbility, 'hollowvolley', hollowvolley, 4);
  for (let i = 0; i < 90 && ability.isActive; i++) ability.update(1 / 30);
  assert.equal(scars.length, settings.hollowvolley.count);
  for (let i = 1; i < scars.length; i++) {
    const a = scars[i-1], b = scars[i];
    assert.ok(a.at.distanceTo(b.at) > a.radius + b.radius);
  }
});
