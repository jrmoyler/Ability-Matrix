# External API: use the framework in your own game

`packs/sandbox/src/framework/api.js` is the data-driven front door, and `packs/sandbox/src/framework/index.js` re-exports every framework module: schema, modifiers, compiler, graph, graph-editor, fusion, composition, passives, casting, api, ai, net and simulator. Everything is plain ES modules with no three.js, and it runs in node and the browser:

```js
import * as F from './packs/sandbox/src/framework/index.js';
```

Tests: `tests/framework/api.test.mjs`.

## Use it in your game

```js
import { createAbilityKit, AbilityKit } from './framework/index.js';

// 1. Describe abilities as data (defs, repo presets or Ability Graph JSON all work).
const kit = createAbilityKit({ mode: 'realtime', seed: 42, abilities: [
  { id: 'fireball', element: 'fire', targeting: 'enemy', range: 25, radius: 2, cooldown: 2,
    cost: { resource: 'mana', amount: 15 }, effects: [{ op: 'damage', amount: 20 }] },
  { id: 'mend', element: 'holy', targeting: 'ally', cooldown: 4, effects: [{ op: 'heal', amount: 15 }] }
] });
if (kit.errors.length) throw new Error(JSON.stringify(kit.errors));

// 2. Put casters in a session and cast.
const world = kit.session();
world.addCaster({ id: 'hero', team: 'blue', resources: { mana: 60 }, abilities: ['fireball', 'mend'], passives: ['arcane-focus'] });
world.addCaster({ id: 'troll', kind: 'creature', team: 'red', position: [0, 0, 12], health: 80 });
world.on('hit', (e) => console.log(`${e.sourceId} hits ${e.targetId} for ${e.amount}`));
const r = world.cast('hero', 'fireball', { unit: 'troll' });
if (!r.ok) console.log('refused:', r.reason);   // a CAST_ERRORS code
world.step(1 / 30);                              // every frame (turn games: beginTurn()/endTurn())

// 3. Ship the kit as JSON; load it anywhere.
const again = AbilityKit.loadKit(JSON.stringify(kit.toJSON()));
```

Mirror the session's events (`hit`, `heal`, `status`, `kill`, `reaction`…) onto your own entities, or read `world.caster(id)` each frame. To let the AI drive a unit, call `new AbilityAI({ seed }).choose(world.aiContext('troll'))` and pass the result to `world.cast(id, choice.abilityId, choice.target)`.

## `createAbilityKit({ abilities, passives, mode, seed, turnSeconds })` → `AbilityKit`

| Member | |
|---|---|
| `abilities` | `Map<id, CompiledAbility>` (deep-frozen; see `schema.js`). |
| `errors` | `[{ id, errors[], source }]`. A bad or duplicate input is reported here and never thrown. |
| `passives` | `Map<id, passive def>`. Entries can be passive defs or `PASSIVE_LIBRARY` ids. |
| `get(id)`, `ids()` | `ids()` is sorted. |
| `add(input)` | Compile and register one more input. Returns the compiled ability, or `null` (the problem goes to `errors`). |
| `addPassive(p)` | Throws when the passive is invalid. |
| `validate(input)` | `{ ok, id, kind, errors, hash? }`. Nothing is registered. |
| `fuse(idA, idB, { register = true, allowGeneric, budgetMultiplier, seed })` | `{ ok, ability, reaction, tier, reasons }`. The fused def is compiled and, by default, registered as `fusion/<a>+<b>`. |
| `session(opts)` | A `CastingSession` with the kit's mode, seed and turnSeconds, where casters can name abilities and passives by id. Any `opts` override the kit's values. |
| `toJSON()` / `serialize()` | The bundle below. `serialize()` is stable JSON. |
| `AbilityKit.loadKit(json)` | Accepts an object or a string. Rebuilds the kit and reports hash mismatches in `errors`. Also exported as `loadKit(json)`. |

The accepted inputs, detected by `inputKind(input)`, are:

- `'def'`: an AbilityDef. Partial is fine, because defaults come from `DEFAULT_DEF`.
- `'preset'`: `format: 'collective-ability-preset@1'`, converted with `fromPreset`.
- `'graph'`: `format: 'collective-ability-graph@1'`, converted with `graphToDef(AbilityGraph.fromJSON(json))`.
- `'compiled'`: a CompiledAbility. Its def already has its modifiers applied, so it is re-registered with `modifiers: []`. The values are the same, but the hash can differ from the input's.

`toSourceDef(input)` gives the def that will be compiled.

## Bundle: `collective-ability-kit@1`

```json
{
  "format": "collective-ability-kit@1", "version": "1.0.0",
  "mode": "realtime", "seed": 42, "turnSeconds": 1,
  "abilities": [
    { "id": "fireball", "source": "def", "hash": "1a2b3c4d", "def": { "...": "normalized AbilityDef, modifiers still listed" } },
    { "id": "gale", "source": "graph", "hash": "…", "def": { }, "graph": { "format": "collective-ability-graph@1" } }
  ],
  "passives": [{ "id": "frugal", "trigger": "always", "stats": { "cost.scale": 0.5 } }]
}
```

Entries are sorted by id. `def` is the source def before modifiers are applied, so recompiling it reproduces `hash` exactly. Graph entries keep their graph, so an editor can reopen them. `source` is one of `def`, `preset`, `graph`, `compiled` or `fusion`.

## `defineAbility(partial)` and `ABILITY_JSON_SCHEMA`

`defineAbility` fills the defaults, checks that the result compiles (it throws `AbilityCompileError` otherwise) and returns the normalized plain def.

`ABILITY_JSON_SCHEMA` is a frozen JSON-Schema (draft 2020-12) description of an AbilityDef. Its enums are generated from `schema.js`: elements, delivery, targeting, behaviours, caster kinds, resources and effect ops. Use it for editor autocompletion or to validate on the server. The compiler remains the authority, because the schema cannot express cross-field rules such as modifier params.

## What integrators must know

- **Units**: distances are metres, and in turn mode one metre is one tile. Times are seconds. Facing is a yaw in radians, where facing 0 points along +z.
- **Authority**: the session owns health, shield, resources, statuses and cooldowns for its casters. Either treat it as the source of truth or copy your state into it before casting. `CombatStateManager` state stays separate. By default its reaction kills are only reported.
- **Determinism**: give a seed and drive the session with the same calls to get the same `eventHash()`. This is what lockstep networking (`net.js`) relies on.
- **Ids**: ability ids must be unique within a kit. Cast ids are `<casterId>#<n>`.
- **Cost resource `heat` is added, not spent.** Vehicles overheat at max heat.
