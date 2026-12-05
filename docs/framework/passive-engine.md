# Passive Engine

`packs/sandbox/src/framework/passives.js` gives every caster kind (humanoid, card, vehicle, building, creature, civilization, environment) conditional and persistent powers. Passives are plain data. The engine is deterministic and never mutates the world. It returns the effects that fire and on whom, and the stat multipliers that apply to an owner. The host applies them.

Tests: `tests/framework/passives.test.mjs`.

## Passive definition

```js
{
  id: 'last-stand', name: 'Last Stand',
  trigger: 'threshold',                    // PASSIVE_TRIGGERS
  condition: { type: 'health-below', fraction: 0.3 },
  effects: [{ op: 'shield', amount: 20, target: 'self' }],
  stats: { 'damageTaken.scale': 0.6 },     // multiplicative
  buffDuration: 5,                         // triggered stats last 5 s
  cooldown: 30,                            // seconds (cooldownTurns: N for turn mode)
  priority: 10
}
```

| Field | Meaning |
|---|---|
| `trigger` | `always`, `on-cast`, `on-hit`, `on-damaged`, `on-kill`, `on-status`, `on-turn-start`, `on-turn-end`, `interval`, `threshold`, `aura` |
| `condition` | One condition, or a combination built with `{all:[…]}`, `{any:[…]}` and `{not:c}` |
| `effects[]` | `{op, amount, status?, duration?, resource?, element?, target, scaleBy?, radius?}`. `op` is one of `EFFECT_OPS`. `target` is one of `self`, `source`, `target`, `allies`, `enemies`. Other fields pass through to the output. |
| `scaleBy` | Multiplies `amount` by one of: `stacks`, `allies` (count in radius), `enemies` (count in radius), `event-amount` (`event.amount`) |
| `stats` | Free keys such as `range.scale`, `radius.scale`, `duration.scale`, `cooldown.scale`, `castTime.scale`, `cost.scale`, `potency.scale`, `<op>.scale` and `damageTaken.scale`, each multiplied in |
| `maxStacks`, `stackMode` | `accumulate` (the default): effects fire on every trigger, and stats scale as `1 + (v-1)·stacks`. `burst`: stacks build silently, and the effects fire and the stacks reset when they reach `maxStacks`. |
| `stackDecay` | Seconds after the last gain before one stack is lost (repeats) |
| `interval` | Pulse period for `interval` passives, and for `aura` passives that have effects (default 1) |
| `radius` | Aura radius, and the default radius for `allies`/`enemies` effect targets |
| `auraTargets`, `auraSelf` | `allies` (the default, includes the owner unless `auraSelf:false`), `enemies` or `all` |
| `duration` | Lifetime of the attached instance in seconds. `onExpire: [effects]` fires when it ends. |
| `subject` | For event triggers, whose side the owner must be on: `source`, `target` or `any`. Defaults: on-cast, on-hit and on-kill use `source`; on-damaged and on-status use `target`. Use `subject:'target'` on `on-kill` for deathrattles. |
| `casters` | Allowed owner kinds. `attach()` throws for any other kind. |

`validatePassive(p)` returns a list of problems. It is empty when the passive is valid.

## Conditions (`CONDITIONS`, extensible with `registerCondition`)

- `resource-above` / `resource-below` take `{resource, fraction | amount}`. A resource can be a plain number (with `maxResources[name]`) or `{value|current, max}`.
- `health-below` / `health-above` take `{fraction | amount}`.
- `has-status` (the owner), `target-has-status` (`event.targetId`) and `event-status` (`event.status`) take `{status}`.
- `element-is` takes `{element}` or `{elements:[…]}` and checks `event.element` or `event.elements`.
- `ability-tag` takes `{tag}` or `{tags}` and checks `event.abilityTags`.
- `caster-kind` takes `{kind}` or `{kinds}`.
- `ally-count` / `enemy-count` take `{radius, min?, max?}`. `stack-count` takes `{min?, max?}`.
- `chance` takes `{p}` and draws from the engine's seeded `rng`.
- `turn-mod` takes `{every, offset?}` and fires when `turn % every === offset`. Turns count from 1.

## Engine

```js
const engine = new PassiveEngine({ seed: 1, cascade: true, maxDepth: 3 });
engine.setWorld(id => entity, { nearby?: (id, r) => ids, ids?: () => allIds });
const inst = engine.attach(ownerId, passive, { ownerKind, source });
engine.emit({ type, sourceId, targetId, element, abilityTags, amount, status, time });
engine.step(dt, now?);  engine.turnStart(ownerId);  engine.turnEnd(ownerId);
engine.statsFor(ownerId);              // { 'potency.scale': 1.25, … }
engine.applyToAbility(ownerId, compiled);  // a scaled copy; the input is untouched
engine.snapshot();  engine.restore(snap);  // plain JSON
engine.detach(inst); engine.detachAll(ownerId); engine.inspect(inst); engine.instances(owner?);
engine.nearby(ownerId, radius, 'allies'|'enemies'|'all'); engine.turnOf(ownerId);
```

The entity shape is `{health, maxHealth, resources, maxResources?, statuses (array | Set | object), position ([x,y,z] | [x,z] | {x,z}), team, kind}`. Distance is planar. Without `nearby`, the engine scans `ids()`, or every owner and event id it has seen.

Each call returns applications in the form `[{instanceId, passiveId, ownerId, trigger, time, effects:[{op, amount, targetId, …}]}]`.

- **Event mapping.** `cast-start` and `cast` map to on-cast. `hit` and `damage` map to on-hit (source) and on-damaged (target). `kill` and `death` map to on-kill. `status` maps to on-status. Other event types, such as `spawn`, `terrain-impact`, `expire` and `interrupt`, only re-evaluate thresholds.
- **Order.** Applications are ordered by priority (highest first), then by attach order. Cascades are processed breadth-first.
- **Re-entrancy.** With `cascade`, `damage` and `status` effects are re-emitted as `hit` and `status` events, so thorns can answer thorns. Each instance fires at most once per `emit`, `step` or turn call, and cascades stop at depth `MAX_DEPTH` (3). If the host re-feeds effects itself, it should pass `event.chain = [instanceIds]` and `event.depth` to keep the guard.
- **Thresholds** are edge-triggered. They fire on the false→true transition and re-arm on true→false. They are evaluated after every emit, step and turn call. A crossing that happens during the cooldown is consumed.
- **Intervals and auras.** Pulses run from the attach time. An instance pulses at most once per `step`, so a large catch-up `dt` does not burst.
- **Stats.** `always` and `aura` stats apply while their condition holds. Triggered stats apply for `buffDuration` after firing. Accumulating stacked stats apply while `stacks > 0`. Every contribution is multiplied together, including overlapping auras.
- **`applyToAbility`** scales the following on a copy and never mutates the input: range, radius, duration, cooldown, castTime, cost.amount, effect `amount` (`potency.scale × <op>.scale`), effect `duration`, and `turn.cooldownTurns` and `turn.durationTurns` (rounded up). It does not recompute `hash` or `estimate`.

## Library (`PASSIVE_LIBRARY`)

| Passive | Holder | Behaviour |
|---|---|---|
| kindling | any | Burst-stacks on fire hits and releases damage plus burning at 3 stacks |
| last-stand | any | At under 30% health: a shield, then `damageTaken` ×0.6 for 5 s. Cooldown 30. |
| thorns | any | Reflects 30% of the damage taken back at the source |
| overclock | vehicle | With heat above 80%: `potency` ×1.25 and `cooldown` ×0.85 |
| garrison | building | Aura of 8 m: allies take `damageTaken` ×0.85 |
| tithe | civilization | On turn start: +2 influence per ally within 50 |
| deathrattle | card, creature | When the holder dies: spawns a unit and hits the killer |
| storm-conduit | any | When the holder is charged: gains energy and haste |
| tidal-memory | any | Every 3rd turn: heals and cleanses |
| bloodlust | creature, humanoid | `potency` +8% per kill, up to 5 stacks, decaying |
| monsoon | environment | Every 3 s, 50% chance: makes enemies within 12 wet |
| arcane-focus | any | With mana above 50%: `range` ×1.2 |
| quickdraw | card | When casting a spell: +1 mana, once per turn |
| pack-tactics | creature | With 2 or more allies within 6: `potency` ×1.15 |
| reactive-plating | vehicle, building | 25% chance when hit: a shield. Cooldown 3. |
| sanctuary | building | Aura pulse every 2 s: heals allies within 10 |
| war-economy | civilization | On turn end: +1 influence per enemy within 30 |
| gale-ward | environment | Aura on enemies within 15: `range` ×0.8 |
| scorched-earth | any | A fire kill on a target that is not wet scorches the terrain |
| static-buildup | any | A storm hit, or a hit on a wet target, makes the target charged |
