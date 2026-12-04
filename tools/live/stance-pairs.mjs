import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setDrill } from './stance.mjs';
import { renderHudFrame } from './stance-hud.mjs';
const guard = 'mechanics/counter/backdraft-reprisal';
const aegis = 'mechanics/stance/aegis-exemplar';
const ridge = 'mechanics/worldshape/continental-uprising';

async function state(d) {
  return d.frame.evaluate(() => {
    const h = app.combat.mechanics,
      s = h.systems,
      m = s.m;
    return {
      tick: m.tick,
      bank: s.stance.active.get('caster')?.bank ?? null,
      guard: s.counter.windows.get('caster')?.uid ?? null,
      terrain: [...s.worldshape.regions.values()].map((r) => ({
        uid: r.uid,
        id: r.id,
        ridges: r.ridges.length,
        expires: r.expiresTick,
      })),
      health: Object.fromEntries([...m.entities].map(([id, e]) => [id, e.health + (e.shields ?? 0)])),
      threats: h.threats.map((t) => ({ impact: t.impact, id: t.id })),
      energy: s.actor('caster').energy,
      events: m.recentEvents.slice(-18).map((e) => ({
        uid: e.abilityUid,
        cast: e.castId,
        type: e.type,
        targets: e.targetIds,
        damage: e.damage,
        byTarget: e.damageByTarget,
      })),
      results: s.results.slice(-6),
    };
  });
}
async function mark(d, id, label, log) {
  const observed = await state(d),
    file = id + '-' + label + '.jpg';
  const image = await renderHudFrame(d);
  await writeFile(join(d.out, file), Buffer.from(image, 'base64'));

  log.push({ label, image: file, observed });
  return observed;
}
async function use(d, uid, x = 0, z = -2) {
  await d.select(uid);
  await d.clickArm();
  await d.advance(2);
  await d.aim(x, z);
}
async function counters(d) {
  const id = 'aegis-backdraft',
    log = [];
  await d.reset(aegis, 'pair');
  await setDrill(d, false);
  await use(d, aegis);
  await d.advance(38);
  await setDrill(d, true);
  let before;
  for (let i = 0; i < 160; i++) {
    before = await state(d);
    if (before.threats.some((t) => t.impact - before.tick === 7)) break;
    await d.advance(1);
  }
  assert.ok(before.threats.some((t) => t.impact - before.tick === 7));
  await use(d, guard);
  await d.advance(4);
  await mark(d, id, 'guard', log);
  await d.advance(9);
  const perfect = await mark(d, id, 'perfect', log);
  assert.equal(perfect.bank, before.bank);
  assert.ok(
    perfect.events.some(
      (e) => e.uid === guard && e.type === 'hit' && e.targets.some((t) => before.health[t] > perfect.health[t]),
    ),
  );
  await d.advance(54);
  await use(d, guard);
  await d.advance(16);
  assert.equal((await mark(d, id, 'early-guard-expired', log)).guard, null);
  await d.advance(32);
  const late = await mark(d, id, 'unanswered-impact', log);
  assert.ok(late.bank > perfect.bank && late.health.caster < perfect.health.caster);
  await setDrill(d, false);
  return {
    id,
    moves: [aegis, guard],
    input: [
      'Arm Aegis, click arena',
      'Enable incoming drill',
      'Arm Backdraft just before first impact',
      'Arm Backdraft early on second attack',
    ],
    expected:
      'Perfect return damages the attacker and leaves the bank unchanged. When the next guard expires, impact reaches Aegis and increases its bank.',
    log,
  };
}
async function openGround(d) {
  return d.frame.evaluate(() => {
    const h = app.combat.mechanics,
      s = h.systems,
      p = app.character.position;
    for (const z of [-2, -3, -4, -5, -6, -7, -8])
      for (const x of [-1, 1, 0, 2, -2, 3, -3]) {
        const clip = p.clone().set(x, 0, z).project(app.camera);
        if (Math.abs(clip.x) > 0.8 || Math.abs(clip.y) > 0.8) continue;
        const dx = x - p.x,
          dz = z - p.z,
          len = Math.hypot(dx, dz) || 1;
        if (
          !s.worldshape.placement({
            family: 'worldshape',
            uid: 'mechanics/worldshape/continental-uprising',
            position: [x, 0, z],
            direction: [dx / len, 0, dz / len],
          }).reason
        )
          return [x, z];
      }
    throw Error('No visible open ground');
  });
}
async function terrain(d, terrainFirst) {
  const id = 'aegis-ridge-' + (terrainFirst ? 'terrain-first' : 'stance-first'),
    log = [];
  await d.reset(aegis, 'pair');
  await setDrill(d, false);
  const at = await openGround(d);
  for (const uid of terrainFirst ? [ridge, aegis] : [aegis, ridge]) {
    await use(d, uid, ...(uid === ridge ? at : [0, -2]));
    await d.advance(42);
  }
  const together = await mark(d, id, 'coexist', log);
  assert.ok(
    together.bank !== null && together.terrain.length === 1 && together.terrain[0].ridges > 0,
    JSON.stringify(together.results),
  );
  await use(d, ridge, ...at);
  await d.advance(6);
  const refused = await mark(d, id, 'refused-recast', log);
  assert.equal(refused.terrain.length, 1);
  assert.ok(refused.results.some((r) => !r.ok && /cooldown|recover/.test(r.reason)));
  await d.select(aegis);
  await d.clickArm();
  await d.advance(6);
  const finished = await mark(d, id, 'released', log);
  assert.equal(finished.bank, null);
  assert.equal(finished.terrain[0].id, together.terrain[0].id);
  assert.ok(
    finished.events.some(
      (e) => e.uid === aegis && e.type === 'hit' && e.targets.some((t) => refused.health[t] > finished.health[t]),
    ),
  );
  return {
    id,
    moves: [aegis, ridge],
    order: terrainFirst ? 'terrain first' : 'stance first',
    input: ['Arm each move and click arena', 'Retry terrain on cooldown', 'Arm held Aegis again to release'],
    terrainPoint: at,
    expected:
      'Both independent effects coexist. A rapid terrain recast is refused. Releasing the form damages a target while the original terrain persists.',
    log,
  };
}
export async function pairs(d) {
  for (const encounter of [counters, (x) => terrain(x, false), (x) => terrain(x, true)]) {
    const row = await encounter(d);
    await writeFile(join(d.out, row.id + '.json'), JSON.stringify(row, null, 2) + '\n');
  }
}
