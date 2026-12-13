import test from 'node:test';
import assert from 'node:assert/strict';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';
import { attachFoundry, fixtures, liveCatalog, liveSlots } from '../packs/sandbox/src/foundry/live.js';
import { createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';
import { TerritoryHost } from '../packs/sandbox/src/sovereignty/host.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { compile } from '../packs/sandbox/src/foundry/compiler.js';

function arena(slots = fixtures) {
  const { manager: m, world, catalyst } = createSimulation({ genomes: new Map() });
  const territory = new TerritoryHost(m, world);
  const systems = new MechanicSystems(m);
  m.setPosition('dummy-a', 0, 0, 3);
  const enemy = m.entities.get('dummy-a');
  const ally = m.entities.get('ally');
  m.submit({
    type: 'hit',
    ownerId: 'rival',
    teamId: 'opponents',
    abilityUid: 'test/wound',
    element: 'force',
    targetIds: ['ally'],
    damage: 3,
    tags: ['world-state'],
  });
  m.advance();
  m.drain();
  const live = attachFoundry(m, { slots });
  const step = (n) => {
    while (n-- > 0) m.advance();
  };
  return { m, territory, systems, live, world, enemy, ally, step, catalyst };
}

test('all 69 picker entries cast through the unrestricted shipped catalog', () => {
  const catalog = BLUEPRINTS.map((b) => compile(b).definition);
  assert.equal(new Set(catalog.map((d) => d.uid)).size, 69);
  assert.deepEqual(new Set(liveSlots), new Set(catalog.map(d => d.uid)));
  assert.equal(liveCatalog.length, 69);
  for (const { uid } of liveCatalog) {
    const { live, step, m, ally } = arena(liveSlots);
    const d = catalog.find((d) => d.uid === uid);
    assert.ok(live.cast(uid).ok, uid);
    step(250);
    const effects = m.effects.filter((f) => f.abilityUid === uid && !f.reaction);
    const kind = d.healing ? 'heal' : 'damage';
    assert.ok(
      effects.some((f) => f.kind === kind && f.amount > 0),
      uid,
    );
    assert.equal(new Set(effects.map((f) => f.effectId)).size, effects.length, uid);
    if (d.healing) assert.ok(ally.health > 2 && ally.health <= 5, uid);
    assert.equal(live.trace().filter((e) => e.type === 'release').length, 1, uid);
    assert.equal(live.view().length, 0, uid);
    live.dispose();
  }
});

test('slot gate, single writer, target teams, shared energy, recovery and two-charge cooldown', () => {
  const { live, systems, m, step } = arena();
  assert.throws(() => attachFoundry(m));
  assert.equal(live.cast('foundry/brine-stitch').reason, 'ineligible');
  assert.equal(live.cast(fixtures[0], 'ally').reason, 'target');
  const actor = systems.actor('caster');
  actor.energy = 1;
  assert.equal(live.cast(fixtures[0]).reason, 'resources');
  actor.energy = 100;
  assert.ok(live.cast(fixtures[0]).ok);
  assert.equal(live.cast(fixtures[1]).reason, 'winding up');
  step(4);
  assert.equal(actor.energy, 88);
  assert.equal(live.cast(fixtures[0]).reason, 'recovery');
  step(8);
  assert.ok(live.cast(fixtures[0]).ok);
  step(12);
  assert.equal(live.cast(fixtures[0]).reason, 'cooldown');
  step(23);
  assert.ok(live.cast(fixtures[0]).ok);
});

test('no forged hit, stale life, cover penetration or interrupted windup', () => {
  for (const action of ['forge', 'generation', 'cover', 'interrupt', 'cancel', 'range', 'immune']) {
    const { live, step, enemy, m, systems, catalyst } = arena();
    if (action === 'forge')
      m.submit({
        type: 'hit',
        abilityUid: fixtures[0],
        ownerId: 'caster',
        teamId: 'player',
        element: 'storm',
        targetIds: [enemy.id],
        damage: 5,
        tags: ['foundry'],
      });
    else assert.ok(live.cast(fixtures[0], enemy.id).ok);
    if (action === 'generation') catalyst.generation = () => 2;
    if (action === 'cover') systems.worldshape.blocked = () => true;
    if (action === 'interrupt')
      m.submit({
        type: 'interrupt',
        abilityUid: 'test/stop',
        ownerId: enemy.id,
        teamId: enemy.teamId,
        element: 'storm',
        targetIds: ['caster'],
      });
    if (action === 'range') m.setPosition(enemy.id, 0, 0, 50);
    if (action === 'immune') enemy.tags.push('immune:storm');
    if (action === 'cancel') live.cancel();
    step(90);
    assert.equal(enemy.health, 5, action);
    assert.equal(systems.actor('caster').energy, 100, action);
    assert.equal(live.view().length, 0);
  }
});

test('Shatterpoint can counter an incoming Foundry projectile', () => {
  const { live, systems, enemy, step, m } = arena();
  assert.ok(systems.command({ ownerId: enemy.id, family: 'counter', position: enemy.position }).ok);
  live.cast(fixtures[0], enemy.id);
  step(10);
  assert.equal(enemy.health, 5);
  assert.ok(m.entities.get('caster').health < 5);
});

test('territory discounts the shared actor debit', () => {
  const { territory, live, step } = arena();
  assert.ok(territory.place({ ...DOMAINS.find((d) => d.element === 'arcane'), formation: 0 }).ok);
  step(2);
  live.cast(fixtures[0]);
  step(4);
  assert.equal(live.trace().find((e) => e.type === 'release').energy, 100 - 12 * 0.83);
});

test('overlapping casts share the world, mutation graph and Catalyst, replay is input-only', () => {
  function run(commands) {
    const { live, step, m, world, catalyst } = arena();
    for (let i = 0; i < 100; i++) {
      if (commands)
        for (const command of commands.filter((c) => c.tick === m.tick)) live.replay(command);
      else {
        if (i === 0) assert.ok(live.cast(fixtures[2]).ok);
        if (i === 30) assert.ok(live.cast(fixtures[1]).ok);
        if (i === 35) assert.equal(live.view().length, 2);
        if (i === 65) live.cancel();
      }
      step(1);
    }
    assert.ok(live.trace().some((e) => e.type === 'mutation'));
    assert.ok(catalyst.engine.counts.resolved > 0);
    assert.ok(catalyst.genesisBridge.stats.ingestedImpacts > 0);
    return {
      commands: live.commands(),
      events: live.trace(),
      world: world.stateHash(),
      effects: m.effects,
      counts: catalyst.engine.counts,
    };
  }
  const a = run();
  assert.deepEqual(run(a.commands), a);
  assert.throws(() => arena().live.replay({ ...a.commands[0], hash: 'tampered' }), /blueprint/);
});

test('simultaneous Proof Mark and Copper Tap contacts become a single attributed Grounding Comb', () => {
  const { live, step, enemy } = arena();
  live.cast(fixtures[3], enemy.id);
  step(43);
  live.cast(fixtures[0], enemy.id);
  step(10);
  const hits = live.trace().filter((e) => e.type === 'damage');
  assert.equal(hits.length, 2);
  assert.equal(hits[0].tick, hits[1].tick);
  const records = live.trace().filter((e) => e.type === 'reaction');
  assert.equal(records.length, 1);
  assert.equal(records[0].reaction, 'catalyst:storm:grounding-comb');
  assert.deepEqual(records[0].contributors.sort(), [fixtures[0], fixtures[3]]);
});

test('replacement during the commit tick invalidates a queued hit', () => {
  const { m, live, step, enemy, catalyst } = arena();
  let generation = 1;
  catalyst.generation = () => generation;
  m.onEvent((event) => {
    if (event.abilityUid === 'test/replace') generation++;
  });
  live.cast(fixtures[0], enemy.id);
  step(4);
  m.submit({ type: 'cast-start', abilityUid: 'test/replace', element: 'earth', ownerId: 'rival' });
  step(2);
  assert.equal(enemy.health, 5);
  assert.equal(live.trace().at(-1).reason, 'stale target');
});

test('cancel after release removes the projectile and preserves the debit', () => {
  const { live, step, enemy, systems } = arena();
  live.cast(fixtures[0], enemy.id);
  step(4);
  live.cancel();
  assert.equal(systems.actor('caster').energy, 88);
  step(12);
  assert.equal(enemy.health, 5);
  assert.deepEqual(live.view(), []);
});

test('the default roster preserves a pending cast, cooldown and replay across picker changes', () => {
  const { m, live: restricted, step } = arena();
  restricted.dispose();
  const live = attachFoundry(m);
  const support = 'foundry/brine-stitch';
  const quick = fixtures[0];
  assert.equal(live.cast('foundry/unshipped').reason, 'ineligible');
  assert.ok(live.cast(quick).ok);
  step(12);
  assert.ok(live.cast(quick).ok);
  step(12);
  assert.ok(live.cast(support).ok);
  assert.ok(live.view().some(c => c.compiled.definition.uid === support));
  live.cancel();
  assert.equal(live.cast(quick).reason, 'cooldown');
  assert.deepEqual(live.commands().filter(c => !c.cancel).map(c => c.uid), [quick, quick, support]);
  live.dispose();
});

test('orbit casts begin on the targeted side of the caster', () => {
  for (const uid of ['foundry/borrowed-angle', 'foundry/apsis-needle']) {
    for (const [x, z] of [[0, 3], [0, -3], [3, 0], [-3, 0]]) {
      const { live, m, enemy, step } = arena(liveSlots);
      m.setPosition(enemy.id, x, 0, z);
      assert.ok(live.cast(uid, enemy.id).ok);
      step(30);
      assert.ok(enemy.health < 5, uid + ' at ' + [x, z]);
    }
  }
});
