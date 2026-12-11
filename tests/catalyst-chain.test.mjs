import test from 'node:test';
import assert from 'node:assert/strict';
import { ReactionEngine } from '../packs/sandbox/src/catalyst/engine.js';

const fixture = {
  eventId: 'arc/contact', sourceId: 'mage', castId: 'cast-1', targetId: 'rod', regionId: 'A',
  elements: ['storm', 'water'], attribution: { ownerId: 'mage', teamId: 'blue', castId: 'cast-1' },
  network: { A: ['C','B','B'], B: ['D','A'], C: ['D'], D: ['A'] },
  regions: { B: { elements: ['water'], targetId: 'armor' }, C: { elements: ['water'] }, D: { elements: ['water'] } }
};
// A predictable conductor that spends half its arriving energy on outgoing fronts.
function conductor(elements) {
  const energy = elements[0]?.intensity ?? 1;
  return {
    classification: 'transformative', reactionId: 'test.arc', products: [{ id: 'arc', element: 'storm', intensity: energy / 2 }],
    consequence: { activated: true, spread: energy / 2 },
    definition: { durationTicks: 6, secondary: true, decay: .6, propagation: { depth: 5, delayTicks: 2 } }
  };
}
const fresh = (budgets = {}) => new ReactionEngine({ evaluate: conductor, budgets });

test('delayed branching conserves energy, keeps attribution, and visits the diamond join once', () => {
  const e = fresh();
  assert.equal(e.submit(fixture).accepted, true);
  const [root] = e.step();
  assert.equal(root.eventId, fixture.eventId);
  assert.deepEqual(e.step(), []);
  const front = e.step();
  assert.deepEqual(front.map(x => x.regionId), ['B','C']);
  assert.equal(front[0].targetId, 'armor');
  for (const event of front) {
    assert.equal(event.parentId, root.eventId);
    assert.equal(event.rootId, root.eventId);
    assert.equal(event.scope, 'propagated');
    assert.deepEqual(event.attribution, fixture.attribution);
    assert.equal(event.intensity, .25);
  }
  assert.deepEqual(e.step(), []);
  const [last] = e.step();
  assert.equal(last.regionId, 'D');
  assert.equal(last.depth, 2);
  assert.equal(last.intensity, .125);
  assert.ok(e.metrics().stops.visited >= 1);
  assert.equal(e.metrics().queued, 0);
  assert.ok(e.products().find(p => p.regionId === 'A').intensity < .5);
  assert.deepEqual(e.advance(1), []);
  assert.deepEqual(e.products(), []);
});

test('busy regions defer in deterministic event order and independent regions keep service', () => {
  const e = fresh({ perRegion: 1, maxEventsPerTick: 2 });
  const put = (eventId, regionId, priority = 0) => e.submit({ eventId, regionId, priority, elements: ['fire','earth'] });
  put('z','A',2); put('b','A'); put('a','A'); put('d','B');
  assert.deepEqual(e.step().map(x => x.eventId), ['z','d']);
  assert.deepEqual(e.step().map(x => x.eventId), ['a']);
  assert.deepEqual(e.step().map(x => x.eventId), ['b']);
  assert.equal(e.metrics().deferred, 3);
});

test('depth, branch count, queue and receipt admission have observable termination reasons', () => {
  for (const [budgets,reason] of [[{maxDepth:0},'max-depth'],[{maxChainEvents:1},'chain-budget'],[{maxQueue:1},'queue-full']]) {
    const e = fresh(budgets);
    e.submit(fixture); e.advance(1);
    assert.ok(e.metrics().stops[reason] > 0, reason);
    assert.equal(e.metrics().activeChains,0);
  }
  const e = fresh({maxReceipts:1,receiptTicks:3});
  e.submit({...fixture,network:{}});
  assert.equal(e.submit(fixture).reason,'duplicate');
  e.step();
  assert.equal(e.submit({...fixture,eventId:'next'}).reason,'receipt-capacity');
  e.step(); e.step(); e.step();
  assert.ok(e.submit({...fixture,eventId:'next'}).accepted);
});

test('cancellation purges active products and pending descendants without touching unidentified casts', () => {
  const e = fresh();
  e.submit(fixture);
  e.submit({ elements: ['storm','water'] });
  e.submit({ elements: ['storm','water'] });
  const records = e.step();
  assert.equal(new Set(records.map(event => event.castId)).size,3);
  assert.equal(e.cancel('cast-1'),3);
  assert.equal(e.metrics().queued,0);
  assert.equal(e.products().length,2);
  assert.equal(e.suppress('local'),2);
});

test('in-progress snapshot and bounded replay survive checkpoint rollover and verify hashes', () => {
  const e = fresh({maxInputs:2,maxTrace:3});
  e.submit(fixture); e.step();
  const resumed = fresh({maxInputs:2,maxTrace:3}).restore(JSON.parse(JSON.stringify(e.snapshot())));
  assert.deepEqual(resumed.advance(.15),e.advance(.15));
  assert.equal(resumed.stateHash(),e.stateHash());
  e.submit({eventId:'late',elements:['fire','earth'],delayTicks:4});
  e.suppress('B');
  e.cancel('unknown-cast');
  e.advance(.25);
  const log = JSON.parse(JSON.stringify(e.exportReplay()));
  assert.ok(log.inputs.length <= 2);
  assert.ok(log.initial.tick > 0);
  assert.equal(ReactionEngine.replay(log,{evaluate:conductor}).stateHash(),e.stateHash());
  assert.throws(() => ReactionEngine.replay({...log,finalHash:'wrong'},{evaluate:conductor}),/hash mismatch/);
  assert.ok(e.trace().length <= 3);
});

test('30 Hz, 60 Hz, 144 Hz and one dropped presentation frame yield identical gameplay and events', () => {
  const run = dts => {
    const e = fresh(); e.submit(fixture);
    const events = dts.flatMap(dt => e.advance(dt));
    return { hash: e.stateHash(), events, tick: e.tick };
  };
  const reference = run([1]);
  assert.equal(reference.tick,30);
  for (const hz of [30,60,144]) assert.deepEqual(run(Array(hz).fill(1/hz)),reference);
  assert.deepEqual(run([.175,.015,.63,.18]),reference);
});

test('the live registry emits Stepping Arc and resolves a conductive contact across entities', () => {
  const e = new ReactionEngine();
  const context = { parameters: { conductivity: 1, moisture: 1, saturation: 1, resonance: 1 } };
  e.submit({...fixture, context, network:{A:['B']}, regions:{B:{ elements:['water'],targetId:'armor',context }}});
  const events = e.advance(1);
  assert.equal(events[0].resolution.name, 'Stepping Arc');
  assert.ok(events[0].resolution.products.length);
  assert.equal(events[1].targetId,'armor');
  assert.equal(events[1].parentId,fixture.eventId);
  assert.ok(events[1].intensity < events[0].intensity);
});

test('rejects oversized input and invalid delay/IDs before allocating a root', () => {
  const e = fresh();
  for (const extra of [{context:{payload:'x'.repeat(16384)}},{regionId:3},{delayTicks:1.5},{eventId:'@front/1/1'}]) {
    assert.throws(() => e.submit({...fixture,...extra}));
  }
  assert.equal(e.metrics().queued,0);
});

test('late contact completion starts the receipt window and capacity rejects the entire product effect', () => {
  const e = fresh({receiptTicks:2,maxProducts:1});
  e.submit({...fixture,delayTicks:5,network:{}});
  for (let n = 0; n < 4; n++) e.step();
  assert.equal(e.submit(fixture).reason, 'duplicate');
  assert.equal(e.step().length,1);
  assert.equal(e.submit(fixture).reason, 'duplicate');
  e.submit({eventId:'overflow',elements:['fire','earth']});
  const [rejected] = e.step();
  assert.equal(rejected.resolution.reason,'persistent product capacity');
  assert.equal(rejected.resolution.consequence,null);
  assert.deepEqual(rejected.resolution.products,[]);
  assert.equal(e.products().length,1);
  e.step();
  assert.ok(e.submit(fixture).accepted);
});
