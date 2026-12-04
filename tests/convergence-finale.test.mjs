import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { CONVERGENCE_FINALE } from '../packs/sandbox/src/combat/ucsm/mechanics/ConvergenceFinale.js';

function encounter(element, before, ingredients) {
  const p = CONVERGENCE_FINALE.find((p) => p.element === element);
  const m = new CombatStateManager(),
    s = new MechanicSystems(m);
  const at = [0, 0, 0];
  m.upsertEntity({ id: 'caster', teamId: 'blue', position: [0, 0, -4], health: 10 });
  for (const [id, position] of [
    ['center', [0, 0, 0]],
    ['left', [-2, 0, 1.35]],
    ['right', [2, 0, 2.2]]
  ]) {
    m.upsertEntity({ id, teamId: 'red', position, health: 10 });
  }
  for (const input of ingredients ?? [p.ingredientExample])
    m.submit({
      type: 'terrain-impact',
      abilityUid: 'fixture/imprint',
      element: input,
      ownerId: 'caster',
      teamId: 'blue',
      position: at,
      shape: { kind: 'disc', x: 0, z: 0, r: 1 },
      durationTicks: 180
    });
  m.advance();
  const c = {
    uid: p.uid,
    family: p.family,
    ownerId: 'caster',
    position: at,
    direction: [0, 0, 1],
    id: 'fusion'
  };
  before?.({ s, m, p });
  assert.equal(s.convergence.activate(c), null);
  const run = (seconds) => {
    for (let i = 0; i < s.t(seconds); i++) m.advance();
  };
  const responses = () =>
    m.recentEvents.filter((e) => e.abilityUid === p.uid && e.castId === c.id && e.depth === 1);
  return { p, s, m, c, run, responses };
}

test('singularity carries its ingredient through progressively smaller moving areas', () => {
  const { run, m, responses } = encounter('gravity');
  m.setPosition('center', 0, 0, 1.4);
  run(1.05);
  const hits = responses().filter((e) => e.tags.includes('echo'));
  assert.equal(hits.length, 2);
  assert.ok(hits[1].shape.z > hits[0].shape.z);
  assert.ok(hits[1].shape.r < hits[0].shape.r);
  assert.ok(hits.every((e) => e.element === 'water'));
});

test('Umbra conceals the stored payload until the offset seam opens', () => {
  const { run, responses } = encounter('shadow');
  run(0.53);
  assert.equal(responses().length, 0);
  run(0.3);
  assert.ok(
    responses().some((e) => e.tags.includes('emerge') && e.element === 'illusion' && e.targetIds.includes('right'))
  );
});

test('annihilation fragments only one eligible hostile construct in the aperture', () => {
  const { run, m } = encounter('void', ({ m }) => {
    for (const [id, tag, team] of [
      ['hostile', 'construct', 'red'],
      ['friendly', 'construct', 'blue'],
      ['natural', 'exposure', 'red']
    ]) {
      m.submit({
        eventId: id,
        abilityUid: 'fixture/device',
        type: 'spawn',
        ownerId: team === 'red' ? 'center' : 'caster',
        teamId: team,
        element: tag === 'construct' ? 'tech' : 'void',
        tags: [tag],
        shape: { kind: 'disc', x: 0, z: 0, r: 0.2 },
        durationTicks: 120
      });
    }
    m.advance();
  });
  const expiry = m.regions.get('rg:hostile').expiresTick;
  run(0.65);
  assert.ok(m.regions.get('rg:hostile').expiresTick < expiry);
  assert.equal(m.regions.get('rg:friendly').expiresTick, expiry);
  assert.equal(m.regions.get('rg:natural').expiresTick, expiry);
});

test('vital covenant repays only spent vitality and only after a successful drain', () => {
  for (const landed of [true, false]) {
    const { m, run } = encounter('blood', ({ m }) => {
      m.entities.get('caster').health = 2.2;
    });
    assert.equal(m.entities.get('caster').health, 2);
    if (!landed) for (const id of ['center', 'left', 'right']) m.setPosition(id, 16, 0, 16);
    run(1.05);
    assert.ok(Math.abs(m.entities.get('caster').health - (landed ? 2.2 : 2)) < 1e-9);
  }
});

test('spellforge compiles distinct ingredient elements into bounded ordered signatures', () => {
  const { run, responses } = encounter('arcane', null, ['water', 'crystal']);
  run(1.4);
  const casts = responses().filter((e) => e.tags.includes('compile'));
  assert.deepEqual(new Set(casts.map((e) => e.element)), new Set(['water', 'crystal']));
  assert.ok(casts[1].damage < casts[0].damage);
});

test('phantasmal copies have separate origins and a strict fraction of the original damage', () => {
  const { p, run, responses } = encounter('illusion');
  run(0.95);
  const copies = responses().filter((e) => e.type === 'hit' && e.tags.includes('copy'));
  assert.equal(copies.length, 2);
  assert.notDeepEqual(copies[0].targetIds, copies[1].targetIds);
  assert.ok(copies.every((e) => e.damage === p.damage * 0.35));
});

test('chrono replay excludes a newcomer and a recorded target who escaped', () => {
  const { run, m, responses } = encounter('time');
  m.setPosition('center', 11, 0, 0);
  m.setPosition('right', 0, 0, 0);
  run(1.4);
  const replays = responses().filter((e) => e.tags.includes('recall'));
  assert.equal(replays.length, 2);
  assert.ok(
    replays.every(
      (e) => e.targetIds.includes('left') && !e.targetIds.includes('center') && !e.targetIds.includes('right')
    )
  );
});

test('vector front carries the captured element, obeys step order and hits each target once', () => {
  const { run, m, responses } = encounter('motion');
  m.setPosition('right', 1.25, 0, 5.15);
  run(0.35);
  assert.ok(!responses().some((e) => e.targetIds.includes('right')));
  run(0.6);
  const front = responses().filter((e) => e.tags.includes('velocity-front'));
  assert.ok(front.every((e) => e.element === 'time'));
  assert.equal(front.filter((e) => e.targetIds.includes('right')).length, 1);
});

test('destroying the deployed relay prevents both bound releases', () => {
  const { m, run, responses } = encounter('tech');
  run(0.31);
  const relay = responses().find((e) => e.type === 'spawn');
  assert.ok(relay);
  m.submit({
    type: 'terrain-impact',
    abilityUid: 'practice/strike',
    element: 'shadow',
    ownerId: 'center',
    teamId: 'red',
    position: [0, 0, 0],
    shape: { kind: 'disc', x: 0, z: 0, r: 0.42 }
  });
  run(0.7);
  assert.equal(m.regions.has('rg:' + relay.eventId), false);
  assert.ok(!responses().some((e) => e.tags.includes('relay')));
});

test('redirected impulse moves a hostile actor and is blocked by intervening cover', () => {
  for (const blocked of [false, true]) {
    const { m, s, run } = encounter('force');
    if (blocked)
      s.worldshape.regions.set('wall', {
        id: 'wall',
        uid: 'mechanics/worldshape/continental-uprising',
        family: 'worldshape',
        ownerId: 'caster',
        expiresTick: 120,
        position: [0, 0, 0.45],
        ridges: [{ kind: 'disc', x: 0, z: 0.45, r: 0.15 }]
      });
    run(0.42);
    assert.equal(m.entities.get('center').position[2] > 0.5, !blocked);
  }
});

test('gallery Cast stages and retires a complete rehearsal in an empty arena for all ten', async () => {
  const { MechanicAutoCast } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  for (const p of CONVERGENCE_FINALE) {
    const m = new CombatStateManager(),
      s = new MechanicSystems(m);
    m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, -3], health: 5 });
    const host = {
      systems: s,
      adapter: { enabled: true },
      app: { character: { position: { x: 0, y: 0, z: -3 } } },
      cast: (family, position, direction, action, uid) => s.command({ family, position, direction, action, uid }),
      clear: () => s.reset()
    };
    const auto = new MechanicAutoCast(host);
    auto.ahead = () => [0, 0, 0];
    auto._frames = async (n) => {
      for (let i = 0; i < n; i++) m.advance();
    };
    auto._seconds = async (t) => auto._frames(s.t(t));
    const outcome = await auto.cast(p.uid);
    assert.ok(outcome.ok, p.name);
    assert.ok(
      m.log.some((rx) => rx.elements.includes(p.ingredientExample) && rx.elements.includes(p.element)),
      p.name
    );
    assert.ok(
      m.recentEvents.some((e) => e.abilityUid === p.uid && e.depth === 1),
      p.name
    );
    assert.equal([...m.entities.keys()].filter((id) => id.startsWith('convergence-practice-')).length, 0, p.name);
    assert.equal(
      [...m.regions.values()].filter((r) => r.sourceUid === 'sandbox/practice-construct').length,
      0,
      p.name
    );
  }
});

for (const [element, action, at] of [['blood','draw',0.35],['force','push',0.33]]) {
  test('a perfect reversal prevents the ' + action + ' contact effect', () => {
    const { s, m, run, responses } = encounter(element);
    m.setPosition('left', -14, 0, 0);
    m.setPosition('right', 14, 0, 0);
    run(at - 1 / m.budget.tickRate);
    const defender = m.entities.get('center');
    const before = [...defender.position];
    const paid = m.entities.get('caster').health;
    s.counter.activate({ id:'block', family:'counter', ownerId:'center', position:before, direction:[0,0,-1] });
    run(0.12);
    const contact = responses().find(e => e.tags.includes(action));
    assert.ok(contact);
    assert.deepEqual(contact.targetIds, []);
    assert.deepEqual(defender.position, before);
    const afterCounter = m.entities.get('caster').health;
    assert.ok(afterCounter < paid);
    if (action === 'draw') {
      run(0.9);
      assert.equal(m.entities.get('caster').health, afterCounter);
    }
  });
}

test('Sacred Concordance one-click shelters the caster inside the shield arch', async () => {
  const { MechanicAutoCast } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  const m = new CombatStateManager(), s = new MechanicSystems(m);
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0,0,0], health: 5 });
  const host = {
    systems: s, adapter: { enabled: true }, app: { character: { position: { x: 0,y: 0,z: 0 } } },
    cast: (family, position, direction, action, uid) => s.command({family,position,direction,action,uid})
  };
  const auto = new MechanicAutoCast(host);
  auto.ahead = (x,z) => [x,0,z];
  auto._frames = async count => { for (let i=0;i<count;i++) m.advance(); };
  const result = await auto.cast('mechanics/convergence/sacred-concordance');
  assert.ok(result.ok);
  await auto._frames(s.t(1));
  assert.equal(m.entities.get('caster').shields,0.75);
});
