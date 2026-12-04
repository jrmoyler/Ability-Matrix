import {renderHudFrame} from './stance-hud.mjs';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const weave = 'mechanics/weave/sanctum-concord';
const guards = {
  stance: 'mechanics/stance/aegis-exemplar',
  counter: 'mechanics/counter/shatterpoint-reversal',
};
const close = (a, b) => Math.abs(a - b) < 0.00001;
async function arm(d, uid, x, z) {
  await d.select(uid);
  await d.clickArm();
  await d.advance(2);
  await d.aim(x, z);
}
async function build(d) {
  await arm(d, weave, -1.8, 0);
  await d.advance(32);
  await d.aim(1.8, 0);
  await d.advance(32);
  await d.frame.evaluate(() => {
    const h = app.combat.mechanics,
      lane = h.systems.weave.links[0];
    if (!lane) throw Error('Visible shrine controls did not form a link');

  });
  await d.advance(2);
}
async function guard(d, kind) {
  await arm(d, guards[kind], 0, -2);
  if (kind === 'stance') {
    await d.advance(24);
    return;
  }
  for (let i = 0; i < 14; i++) {
    const partial = await d.frame.evaluate(() => {
      const s = app.combat.mechanics.systems,
        w = s.counter.windows.get('caster');
      return w && s.m.tick >= w.perfectUntil;
    });
    if (partial) return;
    await d.advance(1);
  }
  throw Error('Partial counter window did not open');
}
async function state(d) {
  return d.frame.evaluate(() => {
    const s = app.combat.mechanics.systems,
      m = s.m,
      body = m.entities.get('caster');
    return {
      tick: m.tick,
      hp: body.health,
      shields: body.shields,
      bank: s.stance.active.get('caster')?.bank ?? null,
      guard: s.counter.windows.get('caster')?.uid ?? null,
      energy: s.actor('caster').energy,
      anchors: [...m.anchors.values()].map((a) => ({id: a.id, hp: a.health})),
      links: s.weave.links.map((l) => l.id),
      events: m.recentEvents
        .slice(-5)
        .map((e) => ({
          id: e.eventId,
          uid: e.abilityUid,
          type: e.type,
          damage: e.damage,
          perTarget: e.damageByTarget,
          targets: e.targetIds,
        })),
    };
  });
}
async function hostile(d, anchor) {
  await d.frame.evaluate((anchor) => {
    const s = app.combat.mechanics.systems,
      m = s.m,
      source = [...m.entities.values()].find(
        (e) => e.teamId === 'targets' && e.alive,
      );
    if (anchor) {
      const at = [...m.anchors.values()][0].position;
      m.submit({
        type: 'terrain-impact',
        abilityUid: 'practice/weave-breaker',
        ownerId: source.id,
        teamId: 'targets',
        position: at,
        shape: {kind: 'disc', x: at[0], z: at[2], r: 0.25},
        intensity: 2,
        element: 'force',
      });
      return;
    }
    m.submit({
      type: 'hit',
      abilityUid: 'practice/weave-projectile',
      ownerId: source.id,
      teamId: 'targets',
      targetIds: ['caster'],
      damage: 0.2,
      intensity: 1,
      element: 'force',
      tags: ['projectile'],
      sourcePosition: source.position,
    });
  }, anchor);
  await d.advance(1);
}
async function snap(d, stem) {
  await writeFile(join(d.out,stem+'.jpg'), Buffer.from(await renderHudFrame(d),'base64'));
  return {frame: stem + '.jpg', ...(await state(d))};
}
export async function pairs(d) {
  await mkdir(d.out, {recursive: true});
  for (const kind of ['stance', 'counter']) {
    const id = 'weave-' + kind,
      cases = [],
      mult = kind === 'stance' ? 0.35 : 0.5;
    await d.reset(weave, 'pair');
    await build(d);
    await guard(d, kind);
    const pre = await snap(d, id + '-successful-trigger');
    await hostile(d, false);
    const post = await snap(d, id + '-successful-payoff');
    assert.ok(
      close(pre.hp - post.hp, 0.2 * 0.53 * mult),
      JSON.stringify({pre, post}),
    );
    cases.push({
      kind: 'successful',
      inputOrder: [
        'Arm Sanctum Concord',
        'Place two shrines',
        'Stand on link',
        'Arm ' + guards[kind],
        'Take a hostile projectile' +
          (kind === 'counter' ? ' in the partial window' : ''),
      ],
      expected: 0.2 * 0.53 * mult,
      observed: pre.hp - post.hp,
      pre,
      post,
    });
    const beforeBreak = await snap(d, id + '-intact-shrine');
    await hostile(d, true);
    const afterBreak = await snap(d, id + '-shrine-broken');
    if (kind === 'counter') {
      await d.advance(45);
      await guard(d, kind);
    }
    const broken = await snap(d, id + '-contested-trigger');
    await hostile(d, false);
    const solo = await snap(d, id + '-contested-payoff');
    assert.ok(
      !solo.links.length && close(broken.hp - solo.hp, 0.2 * mult),
      JSON.stringify({broken, solo}),
    );
    cases.push({
      kind: 'contested',
      inputOrder: [
        'In the same encounter break a shrine',
        ...(kind === 'counter' ? ['Rearm counter after recovery'] : []),
        'Take the next projectile',
      ],
      expected: 0.2 * mult,
      observed: broken.hp - solo.hp,
      beforeBreak, afterBreak, pre: broken,
      post: solo,
    });
    await d.reset(weave, 'pair');
    await guard(d, kind);
    await d.advance(36);
    await build(d);
    const reverse = await snap(d, id + '-reverse-trigger');
    await hostile(d, false);
    const finish = await snap(d, id + '-reverse-payoff');
    const expected = 0.2 * 0.53 * (kind === 'stance' ? 0.35 : 1);
    assert.ok(
      close(reverse.hp - finish.hp, expected),
      JSON.stringify({reverse, finish}),
    );
    cases.push({
      kind: 'reverse',
      inputOrder: [
        'Activate guard, then build both shrines and stand on the lane',
        'Take projectile',
      ],
      expected,
      observed: reverse.hp - finish.hp,
      pre: reverse,
      post: finish,
    });
    await writeFile(
      join(d.out, id + '.json'),
      JSON.stringify(
        {
          moves: [weave, guards[kind]],
          setup:
            'Three visible practice dummies. Player inputs place both shrines and activate the guard. Player places shrines on opposite sides of their own position. The probe submits labeled hostile shots against caster or shrine. No mechanic event or payoff is injected.',
          cases,
        },
        null,
        2,
      ) + '\n',
    );
  }
}
