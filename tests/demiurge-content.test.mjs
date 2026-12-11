import assert from 'node:assert/strict';
import test from 'node:test';
import { BLUEPRINTS, PRESETS, ROLES, generate, variant, regenerate, compareCandidates } from '../packs/sandbox/src/foundry/content.js';
import { LEGACY, inspectLegacy, snapshotLegacy, inspectSnapshot } from '../packs/sandbox/src/foundry/legacy.js';
import { compile } from '../packs/sandbox/src/foundry/compiler.js';
import { simulate } from '../packs/sandbox/src/foundry/runtime.js';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';

test('Demiurge collection is distinct from 423 public IDs and the template library',()=>{
  const all = [...BLUEPRINTS,...PRESETS].map(g=>compile(g).definition);
  assert.equal(BLUEPRINTS.length,69);
  assert.equal(PRESETS.length,10);
  assert.equal(new Set(all.map(d=>d.uid)).size,79);
  assert.equal(new Set(all.map(d=>d.name)).size,79);
  for (const d of all) {
    assert.ok(!CASTABLES.some(c=>c.uid===d.uid || c.label===d.name),d.uid);
    assert.equal(d.preset.split('-')[0],d.element);
    assert.ok(d.interruptible && d.telegraph>0 && d.energy>0 && d.cooldown>0);
  }
  for (const e of ELEMENT_IDS) {
    const group = all.slice(0,69).filter(d=>d.element===e);
    assert.deepEqual(group.map(d=>d.role),['tactical','systemic','signature']);
    assert.ok(group[1].reaction && group[1].modifier && group[1].deposit>0);
    assert.ok(group[2].children>0 && group[2].repeat>1);
  }
});

for (const graph of BLUEPRINTS) {
  const compiled = compile(graph);
  const d = compiled.definition;
  test('Demiurge replay — '+d.uid,()=>{
    const scenario = d.role==='systemic'?'integrated':'multiple';
    const options = {scenario,seed:7};
    const report = simulate(compiled,options);
    const reload = compile(JSON.stringify(graph));
    assert.equal(compiled.hash,reload.hash);
    assert.deepEqual(simulate(reload,options),report);
    assert.ok(report.activated && report.terminated && !report.cancelled);
    assert.ok(report.energy>=d.energy);
    assert.ok(simulate(reload,{scenario:"stationary",seed:7}).hits>0,"stationary target must receive a payload");
    if (d.role==='systemic') {
      assert.ok(report.deposits>0 && report.partnerUid);
      assert.ok(report.hits || report.reactions || report.mutations);
    } else if (d.healing) {
      assert.ok(report.healing>0);
      assert.equal(report.damage,0);
    } else {
      assert.ok(report.damage>0);
      if (d.role==='signature') assert.ok(report.peakChildren>0);
    }
  });
}

test('Role-based generation across every tier and canonical element, with deterministic seeded candidates',()=>{
  for (const [i,element] of ELEMENT_IDS.entries()) for (const [j,role] of ROLES.entries()) {
    const params = {element,role,seed:i*ROLES.length+j,complexity:['simple','standard','advanced'][(i+j)%3],budget:20};
    const graph = generate(params);
    assert.deepEqual(generate(params),graph);
    const d = compile(graph).definition;
    assert.equal(d.role,role);
    assert.equal(d.element,element);
    assert.ok(d.energy+Math.floor((d.duration-1)/d.interval)*d.channelCost<=params.budget);
  }
  const original = generate({seed:5,role:'burst',element:'frost',delivery:'projectile',mutation:'frost/rime-dendrite'});
  const child = variant(original,{seed:19,preserve:['element','damage','name']});
  const [first,second] = compareCandidates([original,child]);
  assert.notEqual(first.hash,second.hash);
  for (const key of ['element','damage','name']) assert.equal(compile(original).definition[key],compile(child).definition[key]);
  const partial = regenerate(original,{seed:8,types:['energy','telegraph'],complexity:'advanced'});
  assert.deepEqual(original.edges,partial.edges);
  assert.notEqual(compile(partial).definition.energy,compile(original).definition.energy);
  const others = g=>g.nodes.filter(n=>!['energy','telegraph'].includes(n.type));
  assert.deepEqual(others(partial),others(original));
  const structural = compile(generate({source:original,role:'counterplay',seed:7})).definition;
  assert.equal(structural.delivery,'projectile');
  assert.equal(structural.element,'frost');
});

test('Invalid preferences, incompatible selections and excessive candidate sets fail closed',()=>{
  for (const params of [
    {seed:'x'.repeat(257)}, {seed:{}}, {mutation:1}, {reaction:''}, {element:'electric'}, {role:'prototype'}, {complexity:'unknown'},
    {element:'fire',mutation:'storm/arc-relay'}, {element:'tech',reaction:'x'},
    {role:'sustained',budget:1}, {role:'healing',damage:2}, {visual:{damage:1}}, {budget:101}
  ]) assert.throws(()=>generate(params));
  assert.throws(()=>compareCandidates(Array(17).fill(BLUEPRINTS[0])));
  assert.throws(()=>regenerate(BLUEPRINTS[0],{types:['missing']}));
});

test('423 inspection envelopes round-trip without claiming conversion or mutating the catalog',()=>{
  assert.equal(LEGACY.length,423);
  assert.deepEqual(LEGACY.map(d=>d.uid),CASTABLES.map(c=>c.uid));
  for (const record of LEGACY) {
    assert.ok(Object.isFrozen(record.base));
    assert.equal(record.lossless,false);
    assert.ok(['B','C','D','E'].includes(record.classification));
    assert.strictEqual(inspectSnapshot(snapshotLegacy(record.uid)),inspectLegacy(record.uid));
  }
  for (const element of ELEMENT_IDS) {
    const record = LEGACY.find(d=>d.element===element && d.classification==='C' && d.base.radius<=10 && d.base.range<=40 && d.base.speed<=60);
    const seed = generate({source:record.uid,role:'burst'});
    const converted = compile(JSON.stringify(seed)).definition;
    assert.equal(converted.sourceUid,record.uid);
    assert.equal(converted.delivery,record.delivery);
    assert.equal(converted.element,record.element);
    assert.equal(converted.range,record.base.range);
    assert.notEqual(converted.uid,record.uid);
  }
  assert.throws(()=>inspectLegacy('foundry/unknown'));
  assert.throws(()=>inspectSnapshot(snapshotLegacy(LEGACY[0].uid).replace('"lossless":false','"lossless":true')));
});

test('Each role can replace a damage graph with an operational candidate while keeping the element',()=>{
  for (const role of ROLES) {
    const graph = variant(BLUEPRINTS[1],{role,seed:'pilot',preserve:['element']});
    const c = compile(graph);
    const r = simulate(c,{scenario:'stationary'});
    assert.equal(c.definition.role,role);
    assert.equal(c.definition.element,'fire');
    assert.ok(r.activated && r.terminated && r.hits>0,role);
    assert.ok(c.definition.healing ? r.healing>0 : r.damage>0,role);
  }
});
