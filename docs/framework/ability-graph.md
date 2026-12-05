# Ability Graph — node-based authoring

`packs/sandbox/src/framework/graph.js` (model + compiler) and
`packs/sandbox/src/framework/graph-editor.js` (headless editor + SVG). Plain
data, with no DOM or three.js. Everything runs in node.

An Ability Graph is a set of typed nodes joined by typed edges that compiles to an
`AbilityDef` (see `schema.js`). It is another way to author the same contract,
so its output goes straight into the compiler, fusion and the other framework modules.

## Node types (`NODE_TYPES`)

| type | category | ports | params (default) | def fields |
|---|---|---|---|---|
| `root` | core | in `config` (config, multi) · out `effects` (flow, multi) | `id` (''), `name` (''), `element` (force), `casters` (all), `extra` (null) | id, name, element, casters, extra |
| `trigger` | config | out `root` (config, required) | `behavior` (instant), `castTime` (0) | behavior, castTime |
| `delivery` | config | out `root` | `delivery` (projectile), `range` (20), `radius` (0), `duration` (0) | delivery, range, radius, duration |
| `targeting` | config | out `root` | `targeting` (direction) | targeting |
| `cost` | config | out `root` | `resource` (none), `amount` (0) | cost |
| `cooldown` | config | out `root` | `cooldown` (1) | cooldown |
| `effect` | flow | in `in` (flow, required) · out `next` (flow) | `op` (damage), `amount` (10), `status`, `duration`, `extra` | one entry of effects |
| `condition` | flow | in `in` (flow, required) · out `then` (flow) | `kind` (random-chance), `status`, `resource`, `amount`, `chance` (0.5), `extra` | one entry of `extra.conditions` |
| `modifier` | meta | out `root` | `type` (potency.scale), `args` ({}) | one entry of modifiers: `{ type, ...args }` |
| `element` | meta | out `root` | `element` (fire) | one entry of elements |
| `tag` | meta | out `root` | `tag` ('') | one entry of tags |

Each node type has its own `params` key, and a `null` value means the key is unset and left out of the output. Trigger, delivery,
targeting, cost and cooldown are singletons: at most one of each may attach to the root.
When one is missing, the `DEFAULT_DEF` value applies.

## Compilation rules (`graphToDef`)

- **Effect order** is the topological order of the flow sub-graph, made up of the root,
  effects and conditions. Ties go to the lower node id in natural order, so `n2` comes before `n10`.
- **List attachments** (modifiers, secondary elements, tags) are emitted in node-id order.
- **Conditions** gate every effect reachable downstream of their `then` port.
  They are emitted to `def.extra.conditions` in node-id order:
  `{ kind, <fields for kind>, ...extra, effects: [effectIndex…] }`. The fields for each kind are
  `target-has-status → status`, `caster-resource-above → resource, amount` and
  `random-chance → chance`.
- Effect params `extra` and condition params `extra` are spread into the emitted object, which preserves unknown keys.
- The output goes through `normalizeDef`, so the result is a canonical AbilityDef.

## API

```js
import { AbilityGraph, GraphHistory, validateGraph, graphToDef, defToGraph } from './framework/graph.js';
import { GraphEditorModel, renderGraphSVG } from './framework/graph-editor.js';
```

**graph.js**
- `NODE_TYPES`, `NODE_CATEGORIES`, `PORT_TYPES`, `CONDITION_KINDS`, `GRAPH_FORMAT` (`'collective-ability-graph@1'`), `LAYOUT`
- `class AbilityGraph`
  - `addNode(type, params?, { id?, x?, y? }) → id`. Auto ids are `n1, n2…`.
  - `removeNode(id)` also removes the node's edges.
  - `connect(fromId, fromPort, toId, toPort, { id?, force? }) → edgeId`. It throws when `checkConnection` rejects the connection. `force` stores it anyway, and `validateGraph` then reports it.
  - `disconnect(edgeId)` or `disconnect(fromId, fromPort, toId, toPort)`
  - `setParams(id, patch, { replace? })` merges the patch. A key set to `undefined` goes back to its default.
  - `moveNode(id, x, y)`, `nodes`, `edges`, `getNode`, `getEdge`, `hasNode` and `edgesOf`. These getters return copies.
  - `toJSON()`, `static fromJSON(json|string)` and `clone()`. Ids and id counters are kept.
- `checkConnection(graph, fromId, fromPort, toId, toPort) → reason | null`. It checks direction, port type, single-connection ports, duplicates, self-loops and flow cycles.
- `validateGraph(graph) → [{ code, message, nodeId?, edgeId? }]`. The codes are `root-count`, `unknown-node`, `bad-port`, `port-mismatch`,
  `multi-connection`, `cycle`, `dangling`, `duplicate-config`, `unknown-param`, `bad-param` and `def`. A `def` problem is a message from `validateDef`.
- `graphToDef(graph) → AbilityDef`. It throws if there is no root. If there are several roots, it uses the one with the lowest id.
- `defToGraph(def) → AbilityGraph`. It also runs auto layout. It guarantees
  `graphToDef(defToGraph(d))` deep-equals `normalizeDef(d)`. An `extra.conditions` entry already in the
  emitted shape (sorted unique effect indices in range) becomes a condition node. Anything else stays opaque in `root.extra`.
- `autoLayout(graph)` lays the graph out in columns: config nodes in column 0, the root in column 1, and flow nodes by depth after that.
- `class GraphHistory(graph?, { limit })` provides `do(op, ...args)`, where `op` is a method name or a `(graph) => …` batch. It also has `undo()`,
  `redo()`, `canUndo`, `canRedo` and `clear()`, plus proxies `addNode`, `removeNode`, `connect`, `disconnect`, `setParams` and `moveNode`.
  Each `do` call is one snapshot step. An op that throws is rolled back.
- `compareIds(a, b)` compares ids in natural order. `getPort(type, name, 'in'|'out')` looks up a port.

**graph-editor.js**
- `class GraphEditorModel(graph | history)`
  - `palette()` returns the node types grouped by category.
  - Selection: `select(id, { additive })`, `clearSelection()` and `selected`.
  - Creating and editing: `addFromPalette(type, x, y, params)`, `deleteSelection()` and `setParams`.
  - Dragging: `beginDrag(id, px, py)`, `dragTo(px, py)` (returns live positions without touching the graph), `endDrag({ snap })` (one undo step) and `cancelDrag()`.
  - Wiring: `canConnect({nodeId, port}, {nodeId, port}) → { ok, reason?, from, to }`. Either end can be the output. Then `startConnection`, `finishConnection` (sets `lastError` on failure) and `cancelConnection`.
  - `undo()`, `redo()`, `onChange(fn)` and `render()`.
- `renderGraphSVG(graph, { selected?, padding? }) → string` draws node boxes (type header plus a `nodeLabel` footer),
  port dots and bezier edges. Flow edges are red and config edges are blue. A mismatched edge is drawn as a dashed magenta line.
  Elements carry the attributes `data-node`, `data-edge` and `data-port` for hit-testing.
- `nodeLabel(node)`, `nodeGeometry(node)` and `paletteGroups()`

## Example

```js
const g = new AbilityGraph();
const root = g.addNode('root', { id: 'shatter', name: 'Shatter', element: 'frost' });
const attach = (type, p) => g.connect(g.addNode(type, p), 'root', root, 'config');
attach('delivery', { delivery: 'zone', range: 15, radius: 4, duration: 0 });
attach('cost', { resource: 'mana', amount: 25 });
attach('modifier', { type: 'potency.scale', args: { factor: 1.2 } });

const hit = g.addNode('effect', { op: 'damage', amount: 10 });
const gate = g.addNode('condition', { kind: 'target-has-status', status: 'chill' });
const big = g.addNode('effect', { op: 'damage', amount: 40 });
g.connect(root, 'effects', hit, 'in');
g.connect(hit, 'next', gate, 'in');
g.connect(gate, 'then', big, 'in');

validateGraph(g);           // []
const def = graphToDef(g);  // effects: [{op:'damage',amount:10},{op:'damage',amount:40}]
                            // extra.conditions: [{kind:'target-has-status',status:'chill',effects:[1]}]
document.body.innerHTML = renderGraphSVG(g);
```

## Integrator notes

- Downstream consumers (the compiler and the runtime) need to read `def.extra.conditions` to honour gates.
  The graph only emits them.
- Modifier `type` strings are not validated here (`modifiers.js` owns them). Only the shape is checked.
- `fromJSON` does not run `checkConnection`, so imported graphs can hold bad edges. Run `validateGraph` after loading.
