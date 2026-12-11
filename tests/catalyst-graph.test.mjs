import assert from 'node:assert/strict';
import test from 'node:test';
import { ELEMENT_IDS, REACTION_GRAPH, createReactionGraph, evaluateGrouping, evaluateReaction } from '../packs/sandbox/src/catalyst/graph.js';
import { resolvePair, TIER } from '../packs/sandbox/src/combat/ucsm/reactions.js';

const KINDS = new Set(['constructive','destructive','catalytic','transformative','suppressive','neutral','conditional','rejection']);
const simultaneous = {mode:'simultaneous'};
test('all individual elements, unordered and ordered pairs preserve the UCSM decision and permutation-invariant simultaneous contact', () => {
  let ordered = 0, distinct = 0;
  for (const a of ELEMENT_IDS) {
    assert.equal(evaluateReaction([a]).classification,'neutral');
    for (const b of ELEMENT_IDS) {
      const expected = resolvePair(a,b);
      const actual = evaluateReaction([a,b]);
      assert.ok(KINDS.has(actual.classification));
      assert.deepEqual(actual.legacy,expected);
      if (expected.tier === TIER.INCOMPATIBLE) assert.equal(actual.classification,'rejection');
      assert.deepEqual(evaluateReaction([a,b],simultaneous),evaluateReaction([b,a],simultaneous));
      if (a < b) distinct++;
      ordered++;
    }
  }
  assert.deepEqual([ELEMENT_IDS.length,distinct,ordered],[23,253,529]);
});

test('every ordered triple folds exactly as explicit left grouping; simultaneous contacts commute over all distinct triples and repeats', () => {
  let ordered = 0, distinct = 0;
  for (const a of ELEMENT_IDS) for (const b of ELEMENT_IDS) for (const c of ELEMENT_IDS) {
    const seq = evaluateReaction([a,b,c]);
    assert.ok(KINDS.has(seq.classification));
    assert.deepEqual(seq,evaluateGrouping([[a,b],c]));
    const s = evaluateReaction([a,b,c],simultaneous);
    assert.ok(KINDS.has(s.classification));
    assert.deepEqual(s,evaluateReaction([c,a,b],simultaneous));
    assert.deepEqual(s,evaluateReaction([b,a,c],simultaneous));
    if (a < b && b < c) distinct++;
    ordered++;
  }
  assert.deepEqual([distinct,ordered],[1771,12167]);
});

test('substrate lineage changes grouping; a simultaneous convergence consumes one contact packet', () => {
  const left = evaluateGrouping([['fire','earth'],'sound']);
  const right = evaluateGrouping(['fire',['earth','sound']]);
  assert.equal(left.reactionId,'catalyst:product:ceramic-reed');
  assert.notEqual(right.reactionId,left.reactionId);
  assert.equal(evaluateReaction(['earth','sound']).products[0].id,'fault-zipper');
  const convergence = ['force','sound','water'];
  assert.equal(evaluateReaction(convergence,simultaneous).classification,'conditional');
  const curtain = evaluateReaction(convergence,{...simultaneous,parameters:{moisture:0.35}});
  assert.equal(curtain.reactionId,'catalyst:convergence:pressure-curtain');
  assert.equal(curtain.products.length,1);
  assert.notEqual(evaluateReaction(convergence).reactionId,curtain.reactionId);
  const steam = evaluateReaction(['fire','water']).legacy;
  assert.equal(steam.name,'Vapor Dominion');
  assert.ok(steam.intensity < evaluateReaction(['water','fire']).legacy.intensity);
});

test('versioned extension validates and freezes declarations; material, target and context gates have independent effects', () => {
  const def = structuredClone(REACTION_GRAPH.lookup('catalyst:fire:kiln-rib'));
  Object.assign(def,{id:'test:gate',ordered:false,element:'future',inputs:['future','water'],
    minQuantities:[0.8,0.4],targetKinds:['equipment'],conditions:{moisture:0.3},catalysts:['holy'],inhibitors:['void']});
  const graph = createReactionGraph([def],[...ELEMENT_IDS,'future']);
  const args = [{element:'water',quantity:0.4},{element:'future',quantity:0.8}];
  const ctx = {targetKind:'equipment',parameters:{moisture:0.3},catalysts:['holy']};
  def.inputs.reverse();
  assert.equal(graph.evaluateReaction(args,ctx).products[0].id,'kiln-rib');
  assert.equal(graph.evaluateReaction([...args].reverse(),ctx).products[0].id,'kiln-rib');
  assert.equal(graph.evaluateReaction([{...args[0],quantity:0.399},args[1]],ctx).reason,'insufficient input');
  for (const patch of [{targetKind:'character'},{parameters:{}},{catalysts:[]},{inhibitors:['void']}]) {
    const result = graph.evaluateReaction(args,{...ctx,...patch});
    assert.equal(result.classification,'conditional');
    assert.deepEqual(result.products,[]);
    assert.equal(result.definition,null);
  }
  const catalyzed = graph.evaluateReaction([...args, 'holy'],{...ctx,mode:'simultaneous',catalysts:[]});
  assert.equal(catalyzed.reactionId,'test:gate');
  assert.equal(catalyzed.consequence.consumed,0.4);
  assert.throws(()=>createReactionGraph([def,def],[...ELEMENT_IDS,'future']),/Duplicate/);
  for (const patch of [{version:2},{family:'bogus'},{transfer:Infinity},{environment:{parameter:'invented',delta:1}},
    {combat:{kind:'unknown',status:'wet',magnitude:1}}, {combat:{kind:'damage',status:'burn',magnitude:NaN}},
    {combat:{kind:'status',status:'',magnitude:0.2}}, {policy:{reducedMotion:'flash',maxInstances:1}},
    {threshold:-1},{minQuantities:[2]},{inputs:['absent','fire']},{durationTicks:-1}]) {
    assert.throws(()=>createReactionGraph([{...def,...patch}],[...ELEMENT_IDS,'future']),/Invalid reaction/);
  }
  assert.throws(()=>graph.lookup(def.id).products.push({}),TypeError);
});

test('reject malformed inputs; zero exposures never activate; read-only evaluation supports deeply frozen input', () => {
  for (const values of [[],['invented'],Array(4).fill('fire'),[{element:'fire',intensity:NaN}],[{}]]) {
    assert.equal(evaluateReaction(values).classification,'rejection');
  }
  assert.equal(evaluateReaction(['fire','earth'],{parameters:{pressure:Infinity}}).classification,'rejection');
  assert.equal(evaluateReaction(['fire','earth'],{targetKind:'asteroid'}).classification,'rejection');
  const legacy = evaluateReaction(['water','fire']).legacy;
  assert.throws(() => { legacy.effect.region.life = 100; }, TypeError);
  assert.equal(resolvePair('water','fire').effect.region.life,4);
  assert.equal(evaluateReaction(['fire','earth'],{intensity:0}).classification,'neutral');
  const frozen = Object.freeze([Object.freeze({element:'fire',intensity:0.5}),'earth']);
  assert.ok(evaluateReaction(frozen).consequence.activated);
});
