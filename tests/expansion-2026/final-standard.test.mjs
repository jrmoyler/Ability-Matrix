import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { FINAL_STANDARD } from '../../packs/sandbox/src/abilities/expansion-2026/final-standard/index.js';
import {
  constrainEnemyStep,
  crossesExcision,
  illusionTarget,
  interceptLine,
} from '../../packs/sandbox/src/abilities/expansion-2026/final-standard/fields.js';
import { CombatStateManager } from '../../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { ExpansionCombatAdapter } from '../../packs/sandbox/src/combat/ucsm/ExpansionCombatAdapter.js';
import { settings } from '../../packs/sandbox/src/config/settings.js';

function cast(t, id, actors, beforeCast) {
  const m = new CombatStateManager(),
    bridge = new ExpansionCombatAdapter(m),
    native = FINAL_STANDARD.find((x) => x.ID === id);
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0], health: 5 });
  for (const [key, z, x = 0] of actors)
    m.upsertEntity({ id: key, teamId: 'enemy', position: [x, 0, z], health: 5 });
  beforeCast?.(m);
  settings[id] = { ...native.config.settings };
  const ctx = { expansionCombat: bridge, lights: { acquire: () => null, release() {} } };
  const instance = new native.Ability(ctx);
  instance.spawn(new Vector3(), new Vector3(0, 0, 1), 6);
  const advance = (n) => {
    for (let i = 0; i < n; i++) {
      instance.update(1 / 30);
      m.advance();
    }
  };
  t.after(() => {
    instance.destroy();
    instance.dispose();
    bridge.dispose();
    delete settings[id];
  });
  return { m, ctx, advance, instance };
}
test('Lithic Momentum sweeps past the near enemy once and its heavier rim deals more damage farther down the line', (t) => {
  const { m, advance } = cast(t, 'lithicMomentum', [
    ['near', 1],
    ['far', 5.8],
    ['outside', 3, 3],
  ]);
  advance(40);
  assert.ok(m.entities.get('near').health < 5);
  assert.ok(m.entities.get('far').health < m.entities.get('near').health);
  assert.equal(m.entities.get('outside').health, 5);
});
test('Diamond Remembrance replays the observed impact position and leaves an enemy that moved clear untouched', (t) => {
  const { m, advance } = cast(t, 'diamondRemembrance', [
    ['a', 6],
    ['b', 13],
  ]);
  advance(15);
  const afterHit = m.entities.get('a').health;
  assert.ok(afterHit < 5);
  m.entities.get('a').position = [0, 0, 13];
  m.entities.get('b').position = [0, 0, 6];
  advance(55);
  assert.equal(m.entities.get('a').health, afterHit);
  assert.ok(m.entities.get('b').health < 5);
});
test('Antiphase intercepts two real crossing fronts, ignores a missed field and cleans up on clear', (t) => {
  const { ctx, advance, instance } = cast(t, 'antiphase', []);
  advance(20);
  assert.equal(interceptLine(ctx, 5, 0, 5, 12, 0, 12), false);
  for (const expected of [true, true, false]) assert.equal(interceptLine(ctx, 0, 0, 0, 12, 0, 12), expected);
  advance(1);
  assert.ok(instance.response.material.uniforms.contact.value > .8);
  assert.equal(instance.response.material.uniforms.spent.value, 1);
  instance.destroy();
  assert.equal(interceptLine(ctx, 0, 0, 0, 12, 0, 12), false);
});
test('Daybreak Exposure can sort immutable snapshots and selects only the nearest target', (t) => {
  const { m, advance, instance } = cast(t, 'daybreakExposure', [
    ['a', 8.8],
    ['b', 6.25],
  ]);
  advance(45);
  assert.equal(m.entities.get('a').health, 5);
  assert.ok(m.entities.get('b').health < 3.8);
  assert.ok(instance.lastExposure >= 0);
  assert.equal(instance.response.material.uniforms.target.value.z, .25, 'exposure print lands at the selected body');

});
test('Absolution converts three hostile ailments on an ally while preserving self-applied effects', (t) => {
  const { m, advance } = cast(t, 'absolution', [], (m) => {
    const ally = m.upsertEntity({ id: 'ally', teamId: 'player', position: [0, 0, 6] });
    for (const [i, tag] of ['burning', 'poisoned', 'bleeding', 'chilled', 'sanctified'].entries()) {
      ally.statuses.push({ tag, teamId: i === 4 ? 'player' : 'enemy', expiresTick: 300 });
    }
  });
  advance(20);
  const ally = m.entities.get('ally');
  assert.equal(ally.shields, 0.96);
  assert.deepEqual(
    ally.statuses.map((x) => x.tag),
    ['chilled', 'sanctified'],
  );
});
test('Lagrange Trap orbits a captured attack then strikes its real source location', (t) => {
  const { ctx, m, advance, instance } = cast(t, 'lagrangeTrap', [['source', 11]]);
  advance(20);
  assert.ok(interceptLine(ctx, 0, 11, 0, 4, 0, 11));
  assert.equal(m.entities.get('source').health, 5);
  advance(4);
  assert.ok(instance.returnedShots.count > 0);
  advance(12);
  assert.ok(instance.returnedShots.instanceMatrix.array[14] > 9.5, 'return tip approaches the source before the hit');
  advance(9);
  assert.ok(m.entities.get('source').health < 5);
  assert.equal(instance.returnedShots.count, 0);
});
test('Spatial Excision cuts across its placement axis, blocks crossing and expires', (t) => {
  const { ctx, m, advance, instance } = cast(t, 'spatialExcision', [
    ['cross', 6],
    ['beyond', 8],
  ]);
  advance(20);
  assert.ok(m.entities.get('cross').health < 5);
  assert.equal(m.entities.get('beyond').health, 5);
  assert.ok(crossesExcision(ctx, -1, 4, -1, 7));
  assert.ok(interceptLine(ctx, -1, 4, -1, 7, -1, 4));
  assert.equal(interceptLine(ctx, -1, 4, 1, 4, -1, 4), false);
  assert.equal(crossesExcision(ctx, 0, 6, 0, 5), false);
  assert.equal(crossesExcision(ctx, -1, 4, 1, 4), false);
  assert.equal(crossesExcision(ctx, 0, 6, 1, 6), false);
  assert.equal(crossesExcision(ctx, 8, 5, 9, 7), false);
  instance.destroy();
  assert.equal(crossesExcision(ctx, -1, 4, -1, 7), false);
});
test('Paradox Audience draws aim to a visible mask only while the real player stands inside the zone', (t) => {
  const { ctx, advance, instance } = cast(t, 'paradoxAudience', []);
  advance(20);
  const outside = { x: 10, z: 0 },
    inside = { x: 0, z: 6 };
  assert.equal(illusionTarget(ctx, outside), outside);
  const first = illusionTarget(ctx, inside);
  assert.notDeepEqual(first, inside);
  advance(20);
  assert.notDeepEqual(illusionTarget(ctx, inside), first);
  assert.equal(instance.response.material.uniforms.speaker.value, Math.floor(instance.impactTime / instance.config.maskInterval) % 3);
  instance.destroy();
  assert.equal(illusionTarget(ctx, inside), inside);
});
test('Inertia Verdict preserves axial movement, removes lateral movement and strikes a real transverse crossing', (t) => {
  const { ctx, m, advance, instance } = cast(t, 'inertiaVerdict', [['body', 6]]);
  advance(22);
  assert.deepEqual(constrainEnemyStep(ctx, 0, 6, 1, 2), [0, 2]);
  m.entities.get('body').position = [1, 0, 6];
  advance(2);
  assert.ok(m.entities.get('body').health < 5);
  instance.destroy();
  assert.deepEqual(constrainEnemyStep(ctx, 0, 6, 1, 2), [1, 2]);
});

test('a line that reaches a player before the ward still hits at low frame rates', async () => {
  const { beforeBody } = await import('../../packs/sandbox/src/combat/duel/DuelReferee.js');
  assert.equal(beforeBody(0, 0, 0, 10, { x: 0, z: 5 }, 1), 0.4);
  assert.equal(beforeBody(0, 0, 0, 10, { x: 5, z: 5 }, 1), 1);
  assert.equal(beforeBody(0, 0, 0, 10, { x: 0, z: 0 }, 1), 0);
});
test('a live editor change to Antiphase’s cancellation capacity governs the next incoming front', (t) => {
  const { ctx, advance } = cast(t, 'antiphase', []);
  advance(20);
  const config = settings.antiphase;
  let object, key;
  const gui = {
    addFolder: () => gui,
    add(target, field) {
      if (field === 'cancelLimit') {
        object = target;
        key = field;
      }
      return { name() {} };
    },
    addColor() {
      return { name() {} };
    },
  };
  FINAL_STANDARD.find((row) => row.ID === 'antiphase').buildEditor(gui, config);
  assert.equal(object, config);
  object[key] = 1;
  assert.ok(interceptLine(ctx, 0, 0, 0, 10, 0, 10));
  assert.equal(interceptLine(ctx, 0, 0, 0, 10, 0, 10), false);
});

test('every final spellbook entry opens a distinct 96px raster glyph in the shell', () => {
  const catalog = JSON.parse(readFileSync(new URL('../../presets/expansion/catalog.json', import.meta.url)));
  const contents = new Set();
  for (const { uid, config } of FINAL_STANDARD) {
    const src = config.meta.icon;
    const row = catalog.abilities.find((entry) => entry.uid === uid);
    assert.ok(row.glyph.includes(`src="${src}"`));
    const png = readFileSync(new URL('../../' + src, import.meta.url));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), 96);
    assert.equal(png.readUInt32BE(20), 96);
    contents.add(png.toString('base64'));
  }
  assert.equal(contents.size, 9);
});

test('a reused field follows its new aim and hides the previous landing response', (t) => {
  const { instance, advance } = cast(t, 'spatialExcision', []);
  advance(40);
  const field = instance.response;
  assert.equal(field.visible, true);
  assert.ok(field.material.uniforms.reach.value > 0.9);
  settings.spatialExcision.zoneRadius = 2.7;
  advance(1);
  assert.equal(field.material.uniforms.radius.value, 2.7);

  instance.destroy();
  instance.spawn(new Vector3(3, 0, -2), new Vector3(-1, 0, 0), 4);
  assert.equal(field.visible, false);
  assert.deepEqual(field.position.toArray(), [-1, 0, -2]);
  assert.equal(field.rotation.y, -Math.PI / 2);
  advance(30);
  assert.equal(field.visible, true);
  assert.equal(field.material.uniforms.distanceAlong.value, 4);
});
