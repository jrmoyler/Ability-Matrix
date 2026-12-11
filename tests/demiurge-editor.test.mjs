import test from 'node:test';
import assert from 'node:assert/strict';
import {blankLayout, fragment, insert, erase} from '../packs/sandbox/src/foundry/editorGraph.js';
import {makeGraph, compile} from '../packs/sandbox/src/foundry/compiler.js';

test('editor copies a two-node sequence, reconnects around deletion and restores the compiled definition',()=>{
  const graph=makeGraph({damage:.4,telegraph:9,charge:8});
  const selected=new Set(['telegraph','charge']);
  const layout=blankLayout();
  layout.groups.push({name:'windup',ids:[...selected]});
  const before=compile(graph).hash;
  const block=fragment(graph,selected);
  erase(graph,layout,selected);
  assert.equal(layout.groups.length,0);
  assert.notEqual(compile(graph).hash,before);
  const ids=insert(graph,block);
  assert.equal(ids.size,2);
  assert.equal(compile(graph).hash,before);
  assert.equal(new Set(graph.nodes.map(n=>n.id)).size,graph.nodes.length);
});

test('duplicate assignments are actionable compiler errors, removable without losing the original',()=>{
  const graph=makeGraph({damage:.2});
  const before=compile(graph).hash;
  const ids=insert(graph,fragment(graph,new Set(['damage'])));
  assert.throws(()=>compile(graph),/Ambiguous assignment/);
  erase(graph,blankLayout(),ids);
  assert.equal(compile(graph).hash,before);
});
test('portable copies keep layout without carrying storage keys or permitting arbitrary coordinates',async()=>{
  const {projectCopy}=await import('../packs/sandbox/src/foundry/storage.js');
  const graph=makeGraph({damage:1}),layout=blankLayout();
  graph.nodes.forEach((n,i)=>layout.positions[n.id]={x:i*50,y:i*10});
  layout.groups.push({ids:['name','uid'],name:'Label',collapsed:true});
  const p=projectCopy(graph,{...layout,history:'unrelated'});
  assert.deepEqual(p.layout,layout);
  assert.throws(()=>projectCopy(graph,{...layout,z:0}));
  layout.groups.push({ids:['name'],name:'Duplicate group'});
  assert.throws(()=>projectCopy(graph,layout));
});
