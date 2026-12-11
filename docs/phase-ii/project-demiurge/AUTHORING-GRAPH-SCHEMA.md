# Authoring graph v1

`ability-matrix/graph@1` contains arrays of nodes and edges. A scalar node has `{id,type,value}`. The nine required types are uid, name, element, delivery, damage, energy, cooldown, duration and output. A single enabled output consumes all reachable dependencies. A type may have one connected assignment per graph. Extra nodes are checked and warned about. Layout coordinates never enter compiled data.

Execution wires use `{from,to,out:"next",in:"exec"}`. Data wires use value at both ends and override the receiving literal after dimensional checks. Dependencies resolve in stable order. No edge runs a script. Independent writes have no implicit left-to-right priority.

A fragment instance has `{id,type:"fragment",ref,args}`. The ref indexes the graph’s fragments object. Each value declares nodes, edges, entry and exit node IDs. Args maps local parameter IDs to literal overrides. Expansion scopes names by instance. Dependencies optionally pin genesis, catalyst, metamorphosis and ucsm to contract revision 1. Mutations are optional validated session definitions. Timeline tracks hold pairs of tick and multiplier.

Example using the exported JS builder in `packs/sandbox/src/foundry`:

```js
const graph = makeGraph({
  uid:'foundry/ember-relay',name:'Ember Relay',element:'fire',damage:.45,
  energy:22,cooldown:90,duration:85,children:2,childDelay:5,
  event:'impact',predicate:'energy',comparison:'gte',thresholdValue:80,
  otherwise:'residue',deposit:.3
})
```

On the first impact the controller reads remaining energy. At 80 or more it schedules two children. Otherwise it requests a Genesis deposit instead. Repetition and fan-out are numeric bounds. This version supports one such branch per ability.
