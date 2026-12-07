import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BoxGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  ShaderMaterial,
  Vector3
} from 'three';
import { installEcho, IllusionEcho } from '../packs/sandbox/src/abilities/illusion/IllusionEcho.js';
import { settings } from '../packs/sandbox/src/config/settings.js';

const hero = () =>
  new ShaderMaterial({
    uniforms: { uHeat: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform float uHeat; void main(){ gl_FragColor = vec4(vUv, uHeat, 1.0); }'
  });

function fakeAbility() {
  const a = { group: new Group(), side: new Vector3(1, 0, 0), calls: [] };
  a.mesh = new Mesh(new BoxGeometry(1, 1, 1), hero());
  a.inst = new InstancedMesh(new BoxGeometry(1, 1, 1), hero(), 4);
  a.solid = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial());
  for (const m of [a.mesh, a.inst, a.solid]) {
    m.visible = false;
    a.group.add(m);
  }
  a.onTravel = () => a.calls.push('travel');
  a.onFade = () => a.calls.push('fade');
  a.onDestroy = () => a.calls.push('destroy');
  a.dispose = () => a.calls.push('dispose');
  return a;
}

test('the echo gives every hero two ghosts that wrap the hero shader and share its uniforms', () => {
  const a = fakeAbility();
  const echo = installEcho(a, 'echoTestCast', (x) => [x.mesh, x.inst, x.solid]);
  assert.equal(echo.ghosts.length, 6);
  const ghost = echo.ghosts[0];
  const m = ghost.material;
  assert.match(m.vertexShader, /echoSrcVMain\(\)/);
  assert.match(m.fragmentShader, /echoSrcFMain\(\)/);
  assert.equal(m.uniforms.uHeat, a.mesh.material.uniforms.uHeat, 'ghost reads the hero uniforms');
  assert.ok(m.transparent && !m.depthWrite);
  // instanced hero: the ghost is the hero's pose, not a copy of it
  assert.equal(echo.ghosts[2].mesh.instanceMatrix, a.inst.instanceMatrix);
  // a non-shader hero still gets a tinted fallback ghost
  assert.ok(echo.ghosts[4].material.userData.echoBasic);
});

test('ghosts follow the hero, split along the lateral axis and vanish with it', () => {
  const a = fakeAbility();
  settings.echoTestCast = { echoSplit: 1, echoAlpha: 0.5, echoTear: 0.1, echoGlitch: 0 };
  installEcho(a, 'echoTestCast', (x) => [x.mesh]);
  const [cyan, magenta] = a.echo.ghosts;
  a.onTravel(0.03);
  assert.equal(cyan.mesh.visible, false, 'hidden while the hero is hidden');
  a.mesh.visible = true;
  a.mesh.position.set(0, 2, 0);
  a.onFade(0.03, 0.5);
  assert.equal(cyan.mesh.visible, true);
  const c = new Vector3().setFromMatrixPosition(cyan.mesh.matrix);
  const mg = new Vector3().setFromMatrixPosition(magenta.mesh.matrix);
  assert.ok(Math.abs(c.y - 2) < 0.1 && Math.abs(mg.y - 2) < 0.1, 'ghosts ride at the hero height');
  assert.ok(c.x * mg.x <= 0 && Math.abs(c.x - mg.x) >= 0, 'cyan and magenta split to opposite sides');
  assert.ok(cyan.material.uniforms.uEchoAlpha.value <= 0.5);
  a.onDestroy();
  assert.equal(cyan.mesh.visible, false);
  assert.deepEqual(a.calls, ['travel', 'fade', 'destroy']);
  a.dispose();
  assert.equal(a.echo.ghosts.length, 0);
  assert.ok(a.calls.includes('dispose'));
});

test('IllusionEcho ignores empty or multi-material sources', () => {
  const a = fakeAbility();
  const multi = new Mesh(new BoxGeometry(1, 1, 1), [hero(), hero()]);
  const echo = new IllusionEcho(a, 'echoTestCast', [null, undefined, multi]);
  assert.equal(echo.ghosts.length, 0);
});
