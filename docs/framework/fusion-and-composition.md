# Fusion Engine and Composition Layer

Modules: `packs/sandbox/src/framework/fusion.js`, `packs/sandbox/src/framework/composition.js`.
Tests: `tests/framework/fusion.test.mjs`, `tests/framework/composition.test.mjs`.

Both are pure, deterministic, node-only (no three.js). Neither imports the compiler; fused defs are
checked with `schema.validateDef` (and do compile with `compiler.compile`).

## Fusion: `fuse(a, b, opts)`

```js
import { fuse, canFuse, fusionTable, powerOf, reactionEffects, FUSION_PRECEDENCE, FUSION_FORMULAS } from './fusion.js';
fuse(a, b, { seed, allowGeneric = false, budgetMultiplier = 1.6 })
// → { ok, def?, reaction, tier, tierName, reasons: string[] }
```

1. Both parents are normalized (`normalizeDef`) and validated; problems come back as `a (<id>): …` / `b (<id>): …`.
2. Parents are put in **canonical order** (by id, then stable JSON), so `fuse(a,b)` and `fuse(b,a)` give the
   identical def. Id: `fusion/<lo.id>+<hi.id>`.
3. The element pair is resolved with UCSM `resolvePair`, order-independently: elements in id order, and for
   an authored pair the driver is placed second (intensity 1.25 — a fusion is a deliberate combo).

| Tier | Result |
|---|---|
| 1 AUTHORED (15 pairs) | fuses; name = reaction name |
| 2 RULE (tag rules) | fuses; name = rule name |
| 3 GENERIC (same element / no rule) | `ok:false` unless `allowGeneric`; then an amplified stack ("Amplified Fire saturation", "Fire–Tech Stack"), amounts × 1.15, no reaction effect |
| 4 INCOMPATIBLE | `ok:false`, reason `incompatible: <ucsm reason>` |

`casters` = intersection (kept in `CASTER_KINDS` order). Empty → `ok:false`, reason `no caster can cast both`.

### Primary element

- AUTHORED: the reaction's `driver`.
- RULE: the reaction's region element if it is one of the two parents, else the id-first element.
- GENERIC: the id-first element.

`elements` = `[primary, secondary]` (just `[element]` for a same-element stack). The compiler dedupes.

### Precedence tables (`FUSION_PRECEDENCE`) — earlier wins

| Field | Order (winner first) |
|---|---|
| delivery | global, zone, aura, chain, line, projectile, summon, self |
| targeting | all-enemies, area, point, direction, enemy, unit, random, all-allies, ally, self |
| behavior | channel, repeating, delayed, charge, homing, piercing, bouncing, toggle, instant |
| cost resource (tie only) | health, influence, mana, energy, heat, stamina, ammo, none |

Every schema enum value appears exactly once (tested).

### Numbers (`FUSION_FORMULAS`)

| Field | Formula |
|---|---|
| range | max(a, b) |
| radius | max(a, b) + 1 |
| duration | max(a, b, reaction region life) |
| cooldown | (a + b) × 0.75 |
| castTime | max(a, b) + 0.1 |
| cost.resource | the dearer parent's resource (tie → resource table) |
| cost.amount | max(a, b) × 1.25, at least max + 1; 0 when resource is `none` |
| tags | sorted union ∪ `fusion`, `reaction:<slug>` |
| modifiers | union (deduped by stable JSON), lo first |

### Effects

Parent effects are concatenated (lo then hi) and merged: same `op`+`status`+`target`+`source` collapse,
amounts add, durations take the max. Then the reaction's UCSM effect becomes effects tagged `source: 'reaction'`
(`reactionEffects(reaction, parentEffects)`):

| UCSM effect | Fused effect |
|---|---|
| `kill` | `damage` = 0.3 × parent damage × intensity (`maxTargets` kept) |
| `lift` > 0 | `knockback` amount = lift |
| `purge: [tags]` | one `cleanse` per tag |
| `status`, `statusLife` | `status` (duration = statusLife), `target:'ally'` when `ally` |
| `region` | `terrain` { status: region tag, element, duration: life, scale } |

### Power budget

`powerOf(def) = Σ(damage + heal amounts) × max(1, radius) / max(cooldown, 0.5)`.
If `powerOf(fused) > budgetMultiplier × max(powerOf(a), powerOf(b))`, all damage/heal amounts are scaled down
(floored to 3 dp) to fit and `reasons` gets `'scaled to budget'`. Parents with zero power are never scaled.

Lineage is recorded at `def.extra.fusion = { parents, reaction, key, tier, tierName, rule, intensity, power, budget, seed? }`.
`seed` is recorded only; fusion uses no randomness.

### Helpers

- `canFuse(a, b, opts)` → `{ ok, reasons, tier }`.
- `fusionTable(defs, opts)` → every unordered pair of the defs sorted by id, rows `{ a, b, ...fuseResult }`, i<j row-major.

## Composition: `CompositionLayer`

Two live casts close together in time and space combine into a new reaction (a fused def).

```js
const layer = new CompositionLayer({ window = 0.75, distance = 3, maxPerTick = 4,
  allowCrossTeam = false, allowSameCaster = true, fuseOptions = {} });
layer.observe({ castId, casterId, team, def, position: [x, y, z], time });   // → true | false
layer.step(now)   // → [{ id, from: [castIdA, castIdB], casters, team, def, position, time, reaction, tier, intensity, reasons }]
layer.toUcsmEvent(composed, { type, targetIds, ownerId, mechanic, tick })
```

Rules, per `step(now)`:

1. Casts with `now - time > window` that never composed **expire** (removed; their ids are spent).
2. Casts with `time > now` wait.
3. Remaining casts are sorted by `(time, castId)`. Greedy: each cast, earliest first, pairs with the earliest
   later cast that is within `window` seconds, within `distance` metres (3D), on the same team (unless
   `allowCrossTeam`), from a different caster if `allowSameCaster` is false, and that `fuse()` accepts.
4. **Each cast composes at most once**; composed and expired castIds are rejected by later `observe` calls.
5. At most `maxPerTick` compositions per step; the rest wait for the next step (while still in window).
6. `id = comp:<hex hash32(sorted castIds)>`, `position` = midpoint, `time` = the later cast's time,
   `reaction` = reaction name, `tier` = UCSM tier. Output is independent of observation order.

### Feeding the combat manager

`toUcsmEvent(composed, { type = 'cast-start' | 'hit' | 'spawn' | 'terrain-impact', targetIds, ownerId })`
returns a descriptor for `CombatStateManager.submit()`: `eventId = <id>:<type>`, `abilityUid = def.id`,
`castId = composed.id`, `element = def.element`, `teamId`, `ownerId` (first caster by default), `position`,
`tags`, `intensity`, `shape = { kind: 'disc', x, z, r: def.radius }`, and for `hit` a `damage` clamped to 0..10.
`hit` needs `targetIds` the manager knows.
