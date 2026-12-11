import assert from 'node:assert/strict';
import test from 'node:test';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { compile, makeGraph } from '../packs/sandbox/src/foundry/compiler.js';
import { BLUEPRINTS } from '../packs/sandbox/src/foundry/content.js';
import { simulate, SCENARIOS, measure } from '../packs/sandbox/src/foundry/runtime.js';
import { CastAccount } from '../packs/sandbox/src/foundry/runtimePolicy.js';

const custom = data => compile(makeGraph({damage:.5,...data}));
const collection = BLUEPRINTS.map(compile);
const selected = (element,role) => collection.find(c=>c.definition.element === element && c.definition.role === role);
const results = [];

for (const element of ELEMENT_IDS) {
  test('Demiurge encounter / '+element+' / three isolated compiled trials', () => {
    const row = {};
    for (const [role,scenario] of [['tactical','stationary'],['systemic','integrated'],['signature','multiple']]) {
      const compiled = selected(element, role);
      const d = compiled.definition;
      const result = simulate(compiled,{scenario});
      assert.deepEqual(result,simulate(compiled,{scenario}),d.uid+' replay differs');
      assert.ok(result.activated && result.terminated && !result.cancelled,d.uid);
      assert.ok(result.energy >= d.energy && result.energy <= 100);
      assert.equal(result.frames.length,result.ticks+1);
      assert.ok(result.frames.every((frame,i)=>frame.tick===i && frame.instances.length<=32));
      assert.ok(result.events.every((e,i,a)=>!i || e.tick>=a[i-1].tick));
      assert.ok(result.hits<=d.targets*d.repeat);
      assert.ok(result.damage+result.healing<=d.budget + 1e-6);
      assert.equal(result.activeDescendants,0);
      assert.ok(result.peakOperations<=d.operationLimit);
      assert.ok(result.events.some(e=>e.type==='release'));
      assert.equal(result.events.at(-1).type,'termination');
      if (role==='systemic') {
        assert.ok(result.contact && result.partnerUid && !result.partnerUid.startsWith('foundry/'));
        assert.ok(result.deposits>0 && result.sample && result.finalSample);
        assert.notDeepEqual(result.sample,result.finalSample);
        assert.ok(result.mechanic.accepted && result.mechanic.resolutions.some(r=>r.ok));
        assert.ok(result.events.some(e=>e.type==='reaction'));
      }
      if (role==='signature') {
        assert.ok(result.peakChildren>0);
        assert.ok(result.events.some(e=>e.type==='child' && e.parentId));
      }
      if (role==='tactical' && d.healing) {
        assert.ok(result.healing>0 && result.damage===0);
        assert.ok(result.events.some(e=>e.type==='heal' && e.targetId==='ally' && e.ownerId==='caster'));
      }
      row[role] = result;
    }
    results.push(row);
  });
}

test('Demiurge encounter coverage counts activated outcomes, not configured options', () => {
  assert.equal(results.length,23);
  assert.equal(new Set(results.map(r=>r.systemic.mechanic.family)).size,5);
  assert.ok(results.filter(({systemic:s})=>s.mutations && s.reactions && s.deposits &&
    s.events.some(e=>e.type==='mutation') && s.events.some(e=>e.type==='reaction' && e.active)).length>=12);
  assert.ok(results.filter(r=>r.tactical.healing>0).length>=5);
});

test('Demiurge enforces encounter resource reservations, charges, cooldowns and recovery', () => {
  const c = custom({energy:20,reserve:5,charges:2,recovery:2,cooldown:50,stamina:2});
  const a = new CastAccount(64,10);
  assert.equal(a.authorize(c,0),null);
  assert.equal(a.authorize(c,1),'recovery');
  assert.equal(a.authorize(c,2),null);
  assert.equal(a.authorize(c,4),'cooldown');
  assert.equal(a.authorize(c,50),'resources');
  assert.deepEqual(a.remaining,{energy:24,stamina:6});
  assert.throws(()=>a.authorize(c,40),/clock/);
  assert.throws(()=>a.authorize({...c},52),/Compile/);
  assert.throws(()=>simulate({...c}));
  assert.throws(()=>simulate(c,{seed:Infinity}));
  assert.throws(()=>simulate(c,{scenario:'forged'}));
});

test('Demiurge lab exercises real refusals, delayed arming and accessible replay', () => {
  const c = selected('fire','tactical');
  const r = Object.fromEntries(SCENARIOS.map(s=>[s,simulate(c,{scenario:s})]));
  for (const s of ['immune','invulnerable','interrupted','allied','starved']) assert.equal(r[s].damage,0);
  assert.ok(r.stationary.damage > r.resistant.damage);
  assert.ok(r.hostile.damage>0);
  assert.equal(r.starved.energy,0);
  assert.equal(r.interrupted.cancelled,true);
  assert.equal(r.cancelled.cancelled,true);
  assert.equal(r['manual-arm'].events.at(0).type,'arm');
  assert.ok(r['reaction-rich'].reactions>0);
  assert.ok(r.concurrent.peakInstances>1);
  assert.ok(r.long.ticks>r.stationary.ticks);
  assert.ok(simulate(custom({requireElement:'water'}),{scenario:'incompatible'}).refusal==='environment');
  const {report,elapsedMs} = measure(c);
  assert.deepEqual(report,r.stationary);
  assert.ok(elapsedMs>=0);
  // A consumer may discard, reorder or edit observed frames without mutating the next encounter.
  report.frames[0].actors[0].position[0]=500;
  report.frames.reverse();
  assert.deepEqual(simulate(c),r.stationary);
});

test('Demiurge branches only fire on the selected event, and stop on channel depletion', () => {
  const channel = custom({activation:'channel',delivery:'field',energy:92,channelCost:5,
    interval:5,repeat:6,duration:40,children:1,childDelay:25});
  const r = simulate(channel);
  const stop = r.events.find(e=>e.type==='cancel');
  assert.equal(stop.reason,'channel-depleted');
  assert.equal(r.energy,97);
  assert.ok(!r.events.some(e=>e.type==='child'||(e.type==='damage'&&e.tick>=stop.tick)));
  const after = custom({event:'impact',children:2,childDelay:2});
  assert.equal(simulate(after,{scenario:'immune'}).peakChildren,0);
  assert.ok(simulate(after).peakChildren>0);
  assert.equal(simulate(custom({event:'reaction',children:1})).peakChildren,0);
  assert.ok(simulate(custom({event:'reaction',children:1}),{scenario:'reaction-rich'}).peakChildren>0);
  const mixed = simulate(custom({lifeshare:.5}));
  assert.equal(mixed.healing,.25);
  assert.equal(mixed.damage,.25);
  assert.ok(mixed.events.some(e=>e.type==='heal' && e.targetId==='caster'));
});

test('Demiurge self-support honours protections and event activation waits for a real product', () => {
  const c = custom({target:'self',delivery:'aura',damage:0,healing:1});
  assert.ok(simulate(c).healing>0);
  for (const scenario of ['immune','invulnerable']) assert.equal(simulate(c,{scenario}).healing,0);
  const trigger = custom({activation:'event'});
  assert.equal(simulate(trigger).refusal,'missing-event');
  assert.ok(simulate(trigger,{scenario:'reaction-rich'}).activated);
});
