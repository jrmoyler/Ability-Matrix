import assert from 'node:assert/strict';
import test from 'node:test';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MECHANIC_PRESETS, MECHANIC_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';
import { WeavePlacementPreview } from '../packs/sandbox/src/combat/ucsm/mechanics/WeavePlacementPreview.js';

const presets = [MECHANIC_PRESETS.weave, ...Object.values(MECHANIC_VARIANTS).filter((p) => p.family === 'weave')];

for (const p of presets) {
  test(`${p.name}: prospective rails match active links in a crowded arena`, () => {
    const m = new CombatStateManager();
    const s = new MechanicSystems(m);
    const preview = new WeavePlacementPreview();
    m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0] });
    const submit = (id, position) => ({ id, position, ownerId: 'caster', family: 'weave', uid: p.uid });
    const a = submit('a', [1, 0, 0]), b = submit('b', [9, 0, 0]), c = submit('c', [5, 0, 6]);
    for (const [n, cast] of [a, b, c].entries()) {
      const placement = s.weave.placement(cast);
      preview.aim(cast.position, p, placement);
      assert.equal(placement.reason, null);
      assert.equal(preview.geometry.drawRange.count, 8 + 4 * n);
      assert.ok(preview.geometry.getAttribute('position').array.every(Number.isFinite));
      assert.equal(s.weave.activate(cast), null);
    }
    const extra = submit('d', [6, 0, 7]);
    const invalid = s.weave.placement(extra);
    assert.equal(invalid.reason, s.weave.activate(extra));
    preview.aim(extra.position, p, invalid);
    assert.equal(preview.geometry.drawRange.count, 4);
    const total = s.b.maxTargets + 2;
    for (let i = 0; i < total; i++)
      m.upsertEntity({ id: 'enemy' + String(i).padStart(2, '0'), teamId: 'enemy', position: [5, 0, 0], health: 10 });
    m.advance();
    assert.equal(s.weave.links.length, 3);
    m.advance();
    // Legacy crossing attacks cycle through the entire crowd; network moves have
    // independent targets and triggers covered in weave-network.test.mjs.
    if (!p.wave) for (const e of m.entities.values())
      if (e.teamId === 'enemy') assert.ok(e.health < 10, e.id);
    preview.dispose();
  });
}

test('terrain-obstructed link placement is refused after anticipation with its cost refunded', () => {
  const m = new CombatStateManager(), s = new MechanicSystems(m), p = presets[0];
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0] });
  s.weave.activate({ id: 'a', ownerId: 'caster', position: [-4, 0, 6], family: 'weave', uid: p.uid });
  s.worldshape.activate({ id: 'ridge', ownerId: 'caster', position: [0, 0, 6], direction: [0, 0, 1], family: 'worldshape' });
  const cast = { family: 'weave', uid: p.uid, position: [4, 0, 6], ownerId: 'caster' };
  assert.equal(s.weave.placement(cast).reason, 'link blocked by terrain');
  const energy = s.actor('caster').energy;
  const { id } = s.command(cast);
  for (let i = 0; i <= s.t(p.anticipation); i++) m.advance();
  assert.equal(s.results.find((r) => r.id === id).reason, 'link blocked by terrain');
  assert.equal(s.actor('caster').energy, energy);
  assert.equal(m.anchors.size, 1);
});

test('Tectonic shockwaves respect target immunity when a fresh foe enters the link', () => {
  const m = new CombatStateManager(), s = new MechanicSystems(m);
  const uid = presets.find((p) => p.behavior === 'quake').uid;
  m.upsertEntity({ id: 'caster', position: [0, 0, 0], teamId: 'player' });
  for (const [id, position] of [['a', [1, 0, 0]], ['b', [9, 0, 0]]])
    s.weave.activate({ id, position, ownerId: 'caster', family: 'weave', uid });
  const enemy = (id, position) => m.upsertEntity({ id, position, teamId: 'enemy', health: 10 });
  enemy('crossing', [4, 0, 0]); enemy('nearby', [4, 0, 1.6]);
  m.advance();
  const after = m.entities.get('nearby').health;
  assert.ok(after < 10);
  enemy('fresh', [4, 0, 0]);
  m.advance();
  assert.ok(m.entities.get('fresh').health < 10);
  assert.equal(m.entities.get('nearby').health, after);
});

test('armed weave replaces the generic aim and retracts on missed aim, family switch or clear', async () => {
  const { register } = await import('node:module');
  register('data:text/javascript,' + encodeURIComponent(
    "export async function load(url, context, next) { return url.endsWith('.css') ? {format:'module',source:'',shortCircuit:true} : next(url,context); }"
  ), import.meta.url);
  const { MechanicHost } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicHost.js');
  const { Group, Vector3 } = await import('three');
  const m = new CombatStateManager();
  let hitGround = true;
  const host = {
    systems: new MechanicSystems(m), app: {character: {position: new Vector3()}},
    presentation: {update(){}, clear(){}}, controls: {update(){}},
    selected: 'weave', selectedUid: null, preview: new Group(),
    weavePreview: new WeavePlacementPreview(), target: new Vector3(),
    ray: {setFromCamera(){}, ray: {intersectPlane(_plane, target){return hitGround ? target.set(2,0,4) : null;}}}
  };
  const update = () => MechanicHost.prototype.update.call(host);
  update();
  assert.equal(host.weavePreview.visible, true);
  assert.equal(host.preview.visible, false);
  assert.deepEqual(host.weavePlacement, {links: [], reason: null});
  hitGround = false; update();
  assert.equal(host.weavePreview.visible, false);
  assert.equal(host.weavePlacement, null);
  hitGround = true; host.selected = 'stance'; update();
  assert.equal(host.weavePreview.visible, false);
  assert.equal(host.preview.visible, true);
  host.selected = 'weave'; update();
  MechanicHost.prototype.clear.call(host);
  assert.equal(host.weavePreview.visible, false);
  host.weavePreview.dispose();
});
