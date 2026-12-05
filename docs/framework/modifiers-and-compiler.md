# Modifiers and the Ability Compiler

Two modules in `packs/sandbox/src/framework/` turn an authored `AbilityDef`
(see `schema.js`) into the frozen `CompiledAbility` every runtime reads.

| File | Role |
| --- | --- |
| `modifiers.js` | Modifier registry, validation, conflict detection, `applyModifiers` |
| `compiler.js` | `compile`, `compileAll`, memo cache, estimates, `fromPreset` |

## Modifiers

A modifier is plain data stored in `def.modifiers`: `{ type, ...params }`.

```js
{ type: 'range.scale', factor: 1.5 }
{ type: 'behavior.set', behavior: 'bouncing', count: 4 }
{ type: 'targeting.set', targeting: 'self', radius: 5 }   // becomes an aura around the caster
```

### Types

| Category | Types |
| --- | --- |
| behavior | `behavior.set` {behavior, ticks, interval, chargeTime, maxBonus, drain, delay, count, turnRate, falloff, bounceRange} |
| targeting | `targeting.set` {targeting, radius}, `targeting.widen` {radius=3}, `targeting.chain` {jumps=3, jumpRange=5, falloff=0.2} |
| range | `range.scale` {factor}, `range.add` {amount}, `range.set` {value}, `range.min` {value}, `range.max` {value}, `range.clamp` {min, max}, `radius.scale`, `radius.add`, `radius.set` |
| duration | `duration.scale` {factor} (effect durations too), `duration.add`, `duration.set`, `duration.extend-per-stack` {amount, maxStacks=3, stacks=0}, `cast-time.scale` |
| potency | `potency.scale` {factor, ops?}, `potency.add-effect` {effect} |
| economy | `cooldown.scale`, `cooldown.add`, `cost.scale`, `cost.swap-resource` {resource, ratio=1} |
| element | `element.infuse` {element, tags?, withStatus=false} |
| caster | `caster.restrict` {casters} (intersection) |

Behaviour side effects: `channel` sets duration ≥ ticks × interval; `charge`
adds `chargeTime` to `castTime`; `homing` forces a projectile at an enemy;
`piercing` turns zones into lines; `bouncing`/`repeating` record their counts.
The knobs live in `def.extra.behaviorParams`. Chains record `def.extra.chain`,
stacking records `def.extra.stacking`.

Targeting fix-ups: `self` sets range 0 and becomes `aura` when a radius is
given or present (otherwise `self`); `point` from self/aura/global becomes a
`zone`; `direction` from a zone becomes a `line`; `all-enemies`/`all-allies`
become `global`; `area` makes sure radius ≥ 3 (or the given radius).

### API

```js
MODIFIER_TYPES            // frozen: type -> { type, category, description, params, apply(def, params), conflictsWith, exclusive }
MODIFIER_CATEGORIES       // ['behavior','targeting','range','duration','potency','economy','element','caster']
applyModifiers(def)       // -> new def; category order, then insertion order; numbers clamped >= 0; def.modifiers kept
orderModifiers(mods)      // the order applyModifiers uses
validateModifier(m)       // -> string[]
modifier(type, params)    // -> { type, ...params }; throws TypeError if invalid
conflicts(mods)           // -> [{ a, b, i, j, reason }]
```

`conflicts` reports an exclusive type (`behavior.set`, `targeting.set`,
`range.set`, `radius.set`, `duration.set`, `cost.swap-resource`) used twice
with different params, and declared pairs (`targeting.widen` ↔ `targeting.chain`).
The later one would win, so the pair is a warning, not an error.

## Compiler

```js
import { compile, compileAll, fromPreset, clearCompileCache, AbilityCompileError } from './framework/compiler.js';

const c = compile({
  id: 'demo/storm-lance', element: 'storm', delivery: 'line', range: 18, cooldown: 3,
  effects: [{ op: 'damage', amount: 40 }],
  modifiers: [{ type: 'behavior.set', behavior: 'repeating', count: 3 }, { type: 'element.infuse', element: 'water' }]
}, { turnSeconds: 1 });
c.hash;               // '42379795' — same input in any key order gives the same hash
c.tags;               // ['conductive', 'electric', 'flow', 'repeating', 'wet']
c.turn;               // { cooldownTurns: 3, durationTurns: 0, castTurns: 0 }
c.estimate.damage;    // 120 (40 × 3 repeats)
```

Pipeline: `normalizeDef` → validate modifiers → check authored numbers →
`applyModifiers` → `validateDef` → tags (`def.tags` ∪ capabilities of every
element, deduped, sorted) → turn view (`ceil(seconds / turnSeconds)`) →
estimate → `hash32(stableStringify(def))` → deep freeze. Any problem throws
`AbilityCompileError` with `.errors` (string[]) and `.id`.

* `compile(input, { turnSeconds = 1 })` also accepts a raw repo preset
  (`format: 'collective-ability-preset@1'`) and runs it through `fromPreset`.
* Results are memoised in `compile.cache` (a Map keyed by `turnSeconds` and
  `stableStringify(input)`); `clearCompileCache()` empties it. Errors are not cached.
* `compileAll(inputs, opts)` takes an iterable or an object of inputs and returns
  `{ abilities: Map<id, CompiledAbility>, errors: [{ id, errors }] }`. A repeated
  id is an error and the first one wins.
* `estimate(def)` and `hitMultiplier(def)` are exported for the AI/simulator.
  Hits per cast: repeating × count, channel × ticks, bouncing 1 + count·(1−falloff),
  charge 1 + maxBonus, chain × (1 + jumps·(1−falloff)). Control is stun seconds,
  slow seconds × 0.5, and 0.5 s per knockback or pull. Power is
  `(damage + heal + 0.8·shield + 8·control) × (1 + min(area,200)/100) × (1 + range/100) × (3 if all-enemies/all-allies)`.

### Presets

`fromPreset(preset)` converts a `collective-ability-preset@1` file (for example
`presets/collective/aegis.json`; the catalog uid `pack/id` maps to
`presets/<pack>/<id>.json`) into a normalized AbilityDef:

| cast | delivery / targeting |
| --- | --- |
| projectile | projectile / direction |
| line, path | line / direction |
| zone, ground, point, gate, scribe | zone / point |
| ring | aura / self |
| self, move | self / self (aura if it has a radius) |
| summon | summon / point |

**Balance data.** Gameplay numbers come from `presets/balance.json` (see [balance-data.md](balance-data.md)), which `tools/measure-balance.mjs` measures in the real sandbox. Install the table with `setBalanceData(json)`. In node, use `loadBalanceData()` from `tools/balance-data.mjs`; in a page, fetch the file. When the preset's uid has an entry, `effects`, `cooldown`, `castTime`, `range`, `radius` and `duration` are taken from it, and `extra.balanceSource` is the entry's `source` (`'measured'` or `'derived'`, with `extra.balance.targetsHit`). Such defs also carry `extra.uninterruptible: true`: the duel never cancels a cast, and their `castTime` is the measured time to the first blow, not a wind-up, so the simulator's stun and knockback do not break it. `fromPreset(preset, { balance })` uses another table for one call; `{ balance: null }` ignores the installed one. `getBalanceData()`, `balanceEntryFor(uid)` and `BALANCE_FORMAT` are exported. `setBalanceData` clears the compile cache.

**Fallback (no entry).** The old inference applies and the def is flagged `extra.balanceSource: 'inferred'`. Numbers come from the top level first, then `settings` (`duration` → `settings.duration` → `settings.lifetime`; `zoneRadius` → `settings.zoneRadius` → `settings.radius`). Effects are inferred: heal or shield words in the label or hint, `kind: buff` → haste, `kind: summon` → spawn, otherwise damage 10, plus knockback from `settings.hit.impulse`.

A preset with no element is given `force` with `extra.elementInferred: true`.
Every preset file in the repo compiles cleanly (see `tests/framework/compiler.test.mjs`).
