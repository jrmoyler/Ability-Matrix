import test from 'node:test';
import assert from 'node:assert/strict';
import { ReactionEngine } from '../packs/sandbox/src/catalyst/engine.js';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';

// Independent mixed-encounter probe. It operates on serializable public inputs;
// replay may not consult an external clock, a fixture's object identity or Math.random.
test('mixed queued contacts, overload and cancellation replay across repeated checkpoint boundaries', () => {
  for (const seed of [1, 4021, 0xffffffff]) {
    let n = seed;
    const pick = max => {
      n = (Math.imul(1664525, n) + 1013904223) >>> 0;
      return n % max;
    };
    const engine = new ReactionEngine({seed, budgets:{
      maxInputs: 7, maxTrace: 12, maxProducts: 9, maxQueue: 3, perRegion: 1,
      maxEventsPerTick: 2, maxReceipts: 12, receiptTicks: 7
    }});
    const resolvedIds = new Set();
    for (let tick = 0; tick < 80; tick++) {
      const additions = 1 + pick(5);
      for (let i = 0; i < additions; i++) {
        const def = SIGNATURE_REACTIONS[pick(SIGNATURE_REACTIONS.length)];
        engine.submit({eventId: 'event-'+tick+'-'+i, castId: 'cast-'+pick(9),
          targetId:'hero-'+pick(4), regionId:'ridge-'+pick(3), elements:def.inputs,
          delayTicks:pick(4), context:{parameters:def.conditions}});
      }
      if (pick(5) === 0) engine.cancel('cast-'+pick(9));
      const records = engine.step();
      assert.ok(records.length <= 2);
      for (const record of records) {
        assert.ok(!resolvedIds.has(record.eventId),record.eventId);
        resolvedIds.add(record.eventId);
        if (record.resolution.classification === 'rejection') {
          assert.equal(record.resolution.consequence, null);
          assert.deepEqual(record.resolution.products, []);
        }
      }
      const replay = JSON.parse(JSON.stringify(engine.exportReplay()));
      assert.equal(ReactionEngine.replay(replay).stateHash(),engine.stateHash(), 'tick '+tick+' seed '+seed);
    }
    assert.ok(resolvedIds.size >= 10);
    assert.ok(engine.metrics().stops['queue-full'] > 0);
    assert.ok(engine.products().length <= 9);
  }
});

import { Time } from '../packs/sandbox/src/core/Time.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { ElementalWorldEngine, CastableWorldBridge } from '../packs/sandbox/src/world/genesis/index.js';
import { CombatWorldBridge } from '../packs/sandbox/src/catalyst/CombatWorldBridge.js';

test('the real frame clock, combat, terrain and reaction damage agree across 60 Hz, 144 Hz and a dropped frame', () => {
  function run(intervals) {
    let now = 0;
    const original = Object.getOwnPropertyDescriptor(globalThis, 'performance');
    Object.defineProperty(globalThis, 'performance', {configurable:true, value:{now:() => now}});
    try {
      const clock = new Time();
      const manager = new CombatStateManager();
      const world = new ElementalWorldEngine();
      const genesis = new CastableWorldBridge({manager,engine:world,emitFeedback:false});
      const catalyst = new CombatWorldBridge({manager,world,genesisBridge:genesis});
      manager.upsertEntity({id:'player',teamId:'blue'});
      manager.upsertEntity({id:'opponent',teamId:'red',health:5});
      for (const [tick,element] of [[0,'arcane'],[3,'tech']]) {
        manager.submit({tick,type:'hit',abilityUid:'qa/'+element,element,
          ownerId:'player',castId:'qa-'+element,teamId:'blue',targetIds:['opponent']});
      }
      for (const dt of intervals) {
        now += dt * 1000;
        const visualDelta = clock.tick();
        assert.ok(visualDelta <= 1/20);
        manager.step(clock.wallDelta);
      }
      return { tick:manager.tick, worldTick:world.tick, reaction:catalyst.engine.stateHash(),
        damage:manager.effects.filter(e => e.kind==='damage' && e.reaction), health:manager.entities.get('opponent').health };
    } finally { Object.defineProperty(globalThis,'performance',original); }
  }
  const reference = run(Array(60).fill(1/60));
  assert.equal(reference.tick,30);
  assert.equal(reference.worldTick,30);
  assert.equal(reference.damage.length,1);
  assert.ok(reference.health < 5);
  assert.deepEqual(run(Array(144).fill(1/144)),reference);
  assert.deepEqual(run([.175,...Array(33).fill(.025)]),reference);
});
