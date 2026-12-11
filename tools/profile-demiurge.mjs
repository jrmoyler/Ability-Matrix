import {makeGraph,compile} from '../packs/sandbox/src/foundry/compiler.js';
import {NODES,DEFAULTS} from '../packs/sandbox/src/foundry/nodes.js';
import {simulate} from '../packs/sandbox/src/foundry/runtime.js';
import {BLUEPRINTS} from '../packs/sandbox/src/foundry/content.js';
import {cpus} from 'node:os';
const summary=(times)=>{
  times.sort((a,b)=>a-b);
  return Object.fromEntries([50,95,99,100].map(p=>['p'+p,+times[Math.ceil(p*times.length/100)-1].toFixed(3)]));
};
const small=makeGraph({damage:1}),medium=BLUEPRINTS[0],large=makeGraph({...DEFAULTS,damage:1});
const maximum=structuredClone(large);
// Unreachable nodes still incur full validation and cycle checks.
while(maximum.nodes.length<192)maximum.nodes.push({id:'orphan'+maximum.nodes.length,type:'name',value:'Unused'});
const results=[];
for(const graph of [small,medium,large,maximum]){
  const samples=[];
  for(let i=0;i<110;i++){
    const t=performance.now();
    compile(graph);
    if(i>=10)samples.push(performance.now()-t);
  }
  results.push({nodes:graph.nodes.length,edges:graph.edges.length,compileMs:summary(samples)});
}
const encounters=[];
for(const scenario of ['integrated','concurrent','long']){
  const c=compile(BLUEPRINTS[1]),samples=[];
  const heap=process.memoryUsage().heapUsed;
  let r;
  for(let i=0;i<30;i++){
    const t=performance.now();r=simulate(c,{scenario});samples.push(performance.now()-t);
  }
  const {ticks,peakChildren,peakInstances,peakOperations,reactions,mutations,terminated}=r;
  encounters.push({scenario,ticks,peakChildren,peakInstances,peakOperations,reactions,mutations,terminated,
    totalReplayMs:summary(samples),heapDelta:process.memoryUsage().heapUsed-heap});
}
console.log(JSON.stringify({cpu:cpus()[0].model,node:process.version,types:Object.keys(NODES).length,results,encounters},null,2));
