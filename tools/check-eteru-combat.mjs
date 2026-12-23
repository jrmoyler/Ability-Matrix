// Full accelerated sweep using the native cast path. Replaces only the DOM,
// assets, animation mixer and WebGL context. See check-eteru-arena.mjs and
// check-eteru-webgl.mjs for production browser and pixel checks.
import assert from 'node:assert/strict';
import { Scene, PerspectiveCamera, Vector3 } from 'three';
import { App } from '../packs/sandbox/src/core/App.js';
import { AimController } from '../packs/sandbox/src/input/AimController.js';
import { AbilityManager } from '../packs/sandbox/src/abilities/AbilityManager.js';
import { registerHooks } from 'node:module';
registerHooks({ load(url, context, next) {
  return url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context);
} });
const { PackAdapter } = await import('../packs/sandbox/src/combat/ucsm/PackAdapter.js');
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { installEteru } from '../packs/sandbox/src/eteru/registry.js';

globalThis.window = { addEventListener() {} };
globalThis.location = { search: '' };
const { installMatrixBridge } = await import('../packs/sandbox/src/bridge/MatrixBridge.js');
const scene = new Scene();
const camera = new PerspectiveCamera(45, 1.5, 0.1, 200);
camera.position.set(0, 8, 9);
camera.lookAt(0, 0, -4);
camera.updateMatrixWorld();
const character = {position: new Vector3(), faceQuickly(){}, playCast(anim){ this.anim = anim; }, castLunge(){}};
const lights = { acquire(){}, release(){} };
const app = Object.assign(Object.create(App.prototype), {
  character, camera, aim: new AimController(camera),
  nativePack: new Map(), runtimes: new Map(), cooldowns: new Map(), freeCast: true,
  abilities: new AbilityManager({ scene, lights, character }), dummies: {slots:[]},
  editor: { _hidden: true }, hud: { setElement(){} }, locomotion: { requestDash(){} }
});
const combat = app.combat = Object.assign(Object.create(PackAdapter.prototype), {
  app, mechanics: { systems: { worldshape: { regions: new Map() } } },
  manager: new CombatStateManager(), _meta: new WeakMap(), _tracked: new Set(),
  _wrapped: new WeakSet(), _byId: new Map(), _ids: new WeakMap()
});
combat.manager.upsertEntity({id:'caster',teamId:'player'});
combat._install();
app.aim.on('cast', (...args) => app._cast(...args));
installEteru(app);
const api = installMatrixBridge(app);
const rows = app.eteru.rows;
assert.equal(rows.size, 4930);
let contacts = 0;
for (const [uid, row] of rows) {
  assert.equal(await api.cast(uid), true, uid);
  const cast = app.abilities.active[0];
  const meta = combat._meta.get(cast);
  assert.equal(meta.uid, uid);
  assert.equal(meta.element, row.element);
  assert.equal(character.anim, row.castAnim);
  assert.equal(app.cooldowns.get(uid), row.cooldown);
  assert.ok(cast.fx?.group, uid);
  for (let i = 0; cast.u < 1 && i < 50; i++) app.abilities.update(0.1);
  assert.equal(cast.u, 1, uid);
  assert.ok(cast.group.matrix.elements.every(Number.isFinite), uid);
  combat._land(cast, meta);
  combat.manager.step(0.1);
  assert.equal(combat.manager.rejected.length, 0, uid);
  combat.manager.drain();
  combat.manager.clearTerrainEffects();
  combat._tracked.delete(cast);
  app.abilities.clear();
  assert.equal(scene.children.length, 0, uid);
  if (++contacts % 500 === 0) console.log('Contacts checked:', contacts);
}
assert.equal(api.castCount, 4930);
console.log('All', contacts, 'casts selected, armed, fired, reached contact and retired.');
app.abilities.dispose();
app.aim.dispose();
app.eteru.dispose();
