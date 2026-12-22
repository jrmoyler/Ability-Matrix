import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene, Vector3 } from 'three';
import { AbilityManager } from '../packs/sandbox/src/abilities/AbilityManager.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { SandboxFramework } from '../packs/sandbox/src/framework/SandboxFramework.js';
import { ELEMENT_OF } from '../packs/sandbox/src/config/elements.js';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { installEteru, eteruRow, validPatch } from '../packs/sandbox/src/eteru/registry.js';
import { resolveEteruLanding } from '../packs/sandbox/src/eteru/landing.js';
import { ReactionAccent } from '../packs/sandbox/src/eteru/ReactionAccent.js';
import { prepareEteru } from '../packs/sandbox/src/eteru/EteruVisual.js';
import { actionOf, describeEteru, eteruSettings } from '../presets/eteru/gameplay.js';

function arena(t) {
  const scene = new Scene(), lights = new Set();
  const app = {
    nativePack: new Map(),
    abilities: new AbilityManager({
      scene, character: { position: new Vector3(3, 0, 5) },
      lights: {
        acquire() { const id = {}; lights.add(id); return id; },
        set() {}, release(id) { assert.ok(lights.delete(id)); }
      }
    })
  };
  installEteru(app);
  app.uids = [...app.eteru.rows.keys()];
  t.after(() => {
    app.abilities.dispose();
    app.eteru.dispose();
    assert.equal(lights.size, 0);
    assert.equal(scene.children.length, 0);
    assert.equal(ELEMENT_OF['eteru/1'], undefined);
  });
  return app;
}

test('all 4,930 register and compile without warming a renderer or creating an editor per spell', t => {
  const app = arena(t);
  const framework = new SandboxFramework({ app });
  const kit = framework.buildKitNow();
  assert.equal(kit.errors.length, 0);
  assert.equal(kit.abilities.size, 4930);
  assert.equal(app.abilities.registered.size, 0);
  for (const [uid, row] of app.eteru.rows) {
    assert.equal(settings[row.id], undefined);
    assert.equal(ELEMENT_OF[uid], row.element);
    const { def } = kit.abilities.get(uid);
    assert.equal(def.element, row.element);
    assert.equal(def.effects.some(e => e.op === 'damage'), row.role === 'attack', uid);
    assert.ok(describeEteru(row), uid);
    if (row.cast === 'self') assert.equal(def.targeting, 'self', uid);
    assert.ok(validPatch(row, eteruSettings(row)), uid);
  }
  const row = eteruRow('eteru/952');
  for (const patch of [{ speed: 0 }, { lightIntensity: -1 }, { lifetime: NaN }, { range: 3, minRange: 7 },
    { castAnim: ['cast1'] }, { scale: Infinity }, { zoneRadius: -5 }, { role: 'attack' }]) {
    assert.equal(validPatch(row, patch), false);
  }
});

test('concurrent casts keep independent timelines, bound active lights and retire old meshes', async t => {
  const app = arena(t);
  const m = app.abilities;
  const origin = new Vector3(3,0,5), heading = new Vector3(0,0,-1);
  for (const uid of ['eteru/1','eteru/199','eteru/952','eteru/1083','eteru/4930']) {
    const row = eteruRow(uid);
    await Promise.all([app.eteru.prepareCast(m, row), app.eteru.prepareCast(m, row)]);
    const cast = m.cast(origin, heading, row.range ? 8 : 0.1, row.id);
    assert.equal(cast.handlesOwnHits, row.role !== 'attack');
    if (row.cast === 'zone') assert.deepEqual(cast.group.position.toArray(), [3,0,-3]);
    if (row.cast === 'self') assert.deepEqual(cast.group.position.toArray(), [3,0,5]);
    if (uid === 'eteru/1083') assert.equal(cast.spans, true);
    assert.ok(cast.group.parent);
    m.update(0.05);
    assert.ok(Number.isFinite(cast.lead));
  }
  assert.equal(m.active.length, 4);
  assert.equal(m.ctx.scene.children.length, 4);
  for (let i = 0; i < 180; i++) m.update(0.1);
  assert.equal(m.active.length, 0);
  assert.equal(m.ctx.scene.children.length, 0);
  for (let i = 0; i < 5; i++) m.cast(origin, heading, 8, '952');
  assert.equal(new Set(m.active.map(a => a.fx)).size, 4);
  m.clear();
  assert.equal(m.ctx.scene.children.length, 0);
});

test('healing, shield refresh, focus, movement and debuffs resolve without friendly fire', () => {
  const manager = new CombatStateManager();
  const caster = manager.upsertEntity({id:'caster', teamId:'player'});
  caster.health = 0.5;
  const inside = manager.upsertEntity({id:'a', teamId:'enemy'});
  const outside = manager.upsertEntity({id:'b', teamId:'enemy', position:[3,0,0]});
  const app = {cooldowns: new Map([['eteru/394', 1], ['test/attack', 2]])};
  const adapter = { app, manager, _expansionTargetable: () => true, _byId: new Map([
    ['a',{alive:true, position:new Vector3()}], ['b',{alive:true, position:new Vector3(3,0,0)}]
  ]) };
  const land = id => resolveEteruLanding(adapter, eteruRow('eteru/' + id), {castId:'c'+id}, new Vector3(), 2.5);
  land(1);
  assert.equal(actionOf(eteruRow('eteru/1')), 'haste');
  assert.equal(manager.queue.length, 0);
  land(199);
  const ward = caster.shields;
  assert.ok(ward > 0);
  land(199);
  assert.equal(caster.shields, ward);
  land(918);
  assert.ok(caster.health > 0.5 && caster.health <= 1);
  land(394);
  assert.equal(app.cooldowns.get('test/attack'), 2 - eteruRow('eteru/394').power);
  assert.equal(app.cooldowns.get('eteru/394'), 1);
  assert.equal(land(903), false);
  manager.step(0.1);
  assert.ok(inside.statuses.some(s => s.tag === 'poisoned'));
  assert.equal(outside.statuses.length, 0);
  assert.equal(caster.statuses.length, 0);
  assert.equal(manager.rejected.length, 0);
});

test('reaction details cancel stale loads and retire before a third element replaces them', async () => {
  const scene = { x: 2, z: 1, radius: 3, group: new Scene() };
  let release;
  const accent = new ReactionAccent(scene, () => new Promise(resolve => { release = resolve; }));
  accent.sync(['fire','water']);
  accent.clear();
  let stale = false;
  release(() => { stale = true; });
  await Promise.resolve();
  assert.equal(stale, false);
  const make = await prepareEteru(612);
  accent.prepare = async id => { assert.equal(id, 612); return make; };
  accent.sync(['fire','water']);
  await Promise.resolve();
  accent.update(0.3);
  assert.equal(scene.group.children.length, 1);
  accent.sync(['earth','fire','water']);
  assert.equal(scene.group.children.length, 0);
});
