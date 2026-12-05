# Universal Casting API

`packs/sandbox/src/framework/casting.js` gives every caster kind (humanoid, card, vehicle, building, creature, civilization, environment) one way to cast, in real-time, turn-based and vehicle play. A `CastingSession` holds a small deterministic entity state (health, shield, resources, statuses, positions, cooldowns). It applies abilities to that state and writes every change to one ordered event log. It also feeds the `PassiveEngine`, an optional `CombatStateManager` and an optional `CompositionLayer`.

Tests: `tests/framework/casting.test.mjs`.

```js
import { CastingSession, createCaster, CAST_ERRORS } from './framework/casting.js';

const s = new CastingSession({ mode: 'realtime', seed: 7 });
s.addCaster(createCaster({ id: 'mage', team: 'blue', resources: { mana: 50 }, abilities: [fireballDef] }));
s.addCaster({ id: 'orc', team: 'red', position: [0, 0, 10] });   // options are passed to createCaster
s.canCast('mage', 'fireball', { unit: 'orc' });                   // { ok: true, reason: null }
const r = s.cast('mage', 'fireball', { unit: 'orc' });           // { ok, castId, pending, events }
s.step(1 / 30);
```

## Casters: `createCaster(opts)`

| Option | Default | Meaning |
|---|---|---|
| `id`, `kind`, `team` | `kind: 'humanoid'`, `team: 'neutral'` | `kind` is one of `CASTER_KINDS`. Casters on different teams are enemies. |
| `position`, `facing` | `[0,0,0]`, `0` | `facing` is a yaw in radians about +Y. Forward is `[sin θ, 0, cos θ]`, so facing 0 points along +z. |
| `health`, `maxHealth` | `100`, `health` | |
| `resources`, `maxResources` | `{}`, `resources` | For example `{ mana: 50 }`. A missing max means no cap. |
| `regen` | `{}` | Amount per second in real-time mode, or per own turn in turn mode. `health` is allowed. |
| `abilities` | `[]` | Each entry is an AbilityDef, a preset, a CompiledAbility, or an id string that is looked up in the session `library`. |
| `passives` | `[]` | Each entry is a passive def or a `PASSIVE_LIBRARY` id. `attach()` throws when the passive does not allow this kind. |
| `mount` | `null` | The id of another caster. This caster's position follows it. |
| `initiative`, `actionPoints` | `0`, session default | Turn order, and the action points this caster gets per turn. |
| `immobile` | `true` for buildings | `move()` refuses with `IMMOBILE`, and knockback/pull do not move it. |

Kind-specific behaviour:

- **vehicle**: `hardpoints: [{ id, abilityIds, arc = 2π, offset = [0,0,0], yaw = 0 }]`. `arc` is the total cone in radians, centred on `facing + yaw`. `offset` is local (x is right, z is forward) and is where casts originate. A vehicle that has hardpoints may only cast abilities that sit on one (otherwise `NO_HARDPOINT`). Self, global and random targets skip the arc test. A vehicle gets `heat` (0 out of a max of 100) and two options: `coolRate` (heat lost per second, or `coolRate × turnSeconds` per own turn) and `overheatLockout` (seconds, rounded up to turns).
- **heat** applies to any caster. A `cost.resource: 'heat'` adds heat instead of spending it. When heat reaches its max the caster is *overheated*, and every hardpoint or heat-costing ability is refused with `OVERHEATED` until the lockout ends.
- **building**: `footprint` (default 1). Range is measured from the footprint edge (`distance - footprint`). Buildings are immobile.
- **card**: `hand` (ability ids, default all of them) and `deck` (ids for `draw(id, n)`). A card must be in the hand to cast. Casting moves it to `discard` unless `def.extra.persistent` is set. In turn mode cards ignore range (no position requirement).
- **civilization**: starts with `influence: 0`. It can target `'global'` (every enemy for harmful abilities, every ally otherwise) or `{ region: id }` (a session region). It ignores range.
- **environment**: `schedule: [{ abilityId, interval (s) | everyTurns, target?, offset? }]`. Real-time schedules fire every `interval` seconds (first at `offset ?? interval`). Turn-mode schedules fire at round starts when `round % everyTurns === 0`. A schedule's default target is `{ point: ownPosition }`. Environment casts are free (cost is ignored), and environment casters are not in the turn order. `session.trigger(id, abilityId, target)` fires one by hand, ignoring turn, cost, cooldown and range.

## Session: `new CastingSession(opts)`

| Option | Default | |
|---|---|---|
| `mode` | `'realtime'` | `'realtime'`, `'turn'` or `'vehicle'`. `'vehicle'` uses the real-time clock. |
| `seed` | `1` | Seeds `random` targeting, graph `random-chance` gates and the PassiveEngine it creates. |
| `combat` | none | A `CombatStateManager` to feed. |
| `passives` | a new `PassiveEngine({seed})` | Its world is set to the session's casters. |
| `composition` | none | A `CompositionLayer`, or `true` for a default one. |
| `turnSeconds`, `actionPointsPerTurn` | `1`, `1` | |
| `turnOrder` | initiative desc, then id | An explicit array of ids. |
| `regions` | `{}` | `{ id: { position, radius } }`. You can also call `addRegion(id, {position, radius})`. |
| `elementalStatuses` | `true` | A harmful hit leaves its element's status (`STATUS_OF`: wet, burning…) on the target for 4 s. |
| `applyCombatKills` | `false` | Whether reaction kills from the combat manager kill session casters. Otherwise they are only logged as `reaction-kill`. |
| `library`, `passiveLibrary` | none | id → CompiledAbility / passive def, so that casters can list ids. `AbilityKit.session()` sets both. |

Methods: `addCaster(caster|opts)`, `removeCaster(id)`, `caster(id)`, `casters()` (sorted by id), `move(id, position, facing?)`, `draw(id, n)`, `addRegion`, `canCast`, `cast`, `trigger`, `release(castId)`, `interrupt(id)`, `step(dt)`, `beginTurn(id?)`, `endTurn()`, `nextTurn()`, `turnOrder` (get/set), `on(type, fn)` (returns an unsubscribe function; use `'*'` for every type), `off`, `effective(id, ability)` (passive-scaled copy), `cooldownsOf(id)`, `view(id)`, `aiContext(id)` (a ready `ctx` for `AbilityAI.choose`), `snapshot()`, `eventHash()`, `log(type?)` and `events` (the live array).

### Targets

| You pass | Means |
|---|---|
| `'id'`, `{ unit: 'id' }`, `{ id }` | A unit. A string that names a region and no caster means that region. |
| `[x,y,z]`, `{ point: [x,y,z] }` | A point. |
| `{ direction: [x,y,z] }`, `{ yaw }` | A direction. With no target, a direction ability fires along `facing`. |
| `'self'`, `'global'`, `{ region: id }` | |
| `{ kind, id?, position?, direction? }` | The AI candidate format (`AbilityAI.choose().target`). |

They are resolved against the ability's `targeting`:

- `self`, or `self`/`aura` delivery: the caster, plus an area of `radius` around it.
- `unit`/`enemy`/`ally`: a living unit of the right side. `ally` defaults to the caster.
- `point`/`area`: a point, which can also come from a unit, the caster or a region.
- `direction`: a ray of length `range` and width `max(radius, 1)`. A projectile stops on the first body. A line (or piercing, up to `count + 1`) hits everything on the ray.
- `all-enemies`/`all-allies`/`global` delivery: everyone on that side.
- `random`: one seeded pick.

Area and global casts hit enemies when the ability has any harmful op (`damage`, `stun`, `slow`, `knockback`, `pull`, or a non-helpful `status`). Otherwise they hit allies. There is no friendly fire. `chain` delivery (`extra.chain {jumps, jumpRange, falloff}`) and the `bouncing` behaviour jump to the nearest unhit unit on the same side, at `(1 - falloff)^k` potency.

### `canCast(casterId, abilityId, target, opts?)` → `{ ok, reason }`

Checks run in this order. The reasons are `CAST_ERRORS` values:

`UNKNOWN_CASTER` · `UNKNOWN_ABILITY` · `DEAD` · `WRONG_KIND` (not in `compiled.casters`) · *(an active toggle is always allowed: casting it again switches it off)* · `STUNNED` (stunned/frozen/suppressed) · `SILENCED` · `ALREADY_CASTING` (a wind-up, channel or charge is in progress) · `NOT_YOUR_TURN` · `NO_ACTION_POINTS` (turn mode; costs `def.extra.actionPoints ?? 1`) · `NOT_IN_HAND` · `ON_COOLDOWN` · `NO_HARDPOINT` · `OVERHEATED` · `INSUFFICIENT_RESOURCE` · `NO_TARGET` / `INVALID_TARGET` · `OUT_OF_RANGE` · `OUT_OF_ARC`.

Cost, range, radius, cooldown, castTime and effect amounts are first scaled by `passives.applyToAbility(casterId, compiled)`. For example, `arcane-focus` adds 20 % range above half mana, and a `cost.scale` stat changes what is checked and what is spent. `opts` may set `ignoreTurn`, `ignoreCost`, `ignoreCooldown` and `ignoreRange`.

### `cast(...)` → `{ ok, reason?, castId, pending, events }`

1. Pay the cost. Health costs need `health > amount`, and heat is added.
2. Spend action points, discard the card, and start the cooldown. The cooldown is in seconds in real-time mode, and in turn mode it is `turn.cooldownTurns` of the caster's own turns (`ceil(cooldown / turnSeconds)`; 0 means it can be cast again this turn).
3. Emit `cast-start`, feed passives `cast-start`, and submit `cast-start` to the combat manager.
4. Wind up: a `castTime` (real-time) or `turn.castTurns` (turn mode) above 0 makes the cast pending (`cast-windup`), and it resolves once time has passed (`cast-complete`). In turn mode it resolves at the start of the caster's turn `castTurns` turns later. A stun interrupts it.
5. Behaviour. The knobs live in `def.extra.behaviorParams`:

| Behaviour | Real-time | Turn mode |
|---|---|---|
| `instant`, `homing`, `piercing`, `bouncing` | resolves once | same |
| `channel {ticks=5, interval=0.5}` | one tick every `interval`; locks the caster; interruptible | `round(turnSeconds/interval)` ticks now and at each later own turn |
| `repeating {count=3, interval=0.5}` | first landing now, the rest every `interval` (does not lock) | all landings now |
| `delayed {delay=1}` | lands after `delay` | at the own turn `ceil(delay/turnSeconds)` turns later |
| `charge {chargeTime=1, maxBonus=0.5}` | `release(castId)` lands with ×(1 + maxBonus·min(1, held/chargeTime)); auto-releases at full charge after `castTime` | turns held / castTurns |
| `toggle {drain=1, interval=1}` | `toggle-on` and one pulse now; every `interval` it drains `drain × interval` of the cost resource, then pulses; casting again gives `toggle-off`; it switches off with `why: 'drained'` when unaffordable | drain and pulse per own turn |

6. Resolve targets and apply effects in order to each target, multiplied by chain falloff and charge. `def.extra.conditions` (graph condition nodes) gate which effect indices apply to each target.

| op | Effect on session state | Event |
|---|---|---|
| `damage` | × target `damageTaken.scale`; shield absorbs first; 0 health → `kill` | `hit` (amount, absorbed) |
| `heal` | capped at maxHealth | `heal` |
| `shield` | adds to the shield pool and adds the `shielded` status; the pool clears when the status expires | `shield`, `status` |
| `status` / `stun` / `slow` / `haste` | adds the status (`stunned`, `slowed`, `hasted`) for `fx.duration ?? def.duration ?? 1` s (turns in turn mode); a stun interrupts | `status` |
| `knockback` / `pull` | moves the target along the ground, up to 20 m (immobile targets do not move) | `knockback` / `pull` |
| `cleanse` | removes `amount` (or all) non-helpful statuses | `cleanse` |
| `resource` | `fx.resource` ± amount, clamped | `resource` |
| `spawn`, `terrain` | logged only; the host spawns | `spawn`, `terrain` |

Real-time statuses count down in `step()`. In turn mode they count down at the end of the affected caster's own turn, so a 1-turn stun cast on an enemy costs that enemy its next turn.

### Passives

Every `cast-start`, `hit`, `status` and `kill` is fed to `passives.emit()` with `{ type, sourceId, targetId, element, elements, abilityTags, amount, status, time }`. The applications it returns are applied through the same op table, and a `passive` event precedes them. `step()` calls `passives.step(dt, time)`. `beginTurn` calls `turnStart` and `endTurn` calls `turnEnd`. Passive damage is not fed back to the engine, because the engine already cascades it internally. Kills are fed back.

### CombatStateManager

When `combat` is set:

- Casters are `upsertEntity`'d with `teamId = team`. This happens again whenever they move.
- Each cast submits `cast-start` (`eventId: <castId>:start`).
- Each landing submits one `hit` (harmful) or `status` (helpful) event with the landed `targetIds`, `castId`, `element`, `abilityUid = ability id`, `mechanic: 'standard'` and `damage` clamped to 0..10.
- The manager is stepped by `step(dt)`, or by `turnSeconds` at `endTurn()`.
- Its outbox is drained. Reaction cues become `reaction` events (`name`, `tier`, `elements`, `reactionId`) and kill effects become `reaction-kill` events.

The manager keeps its own health and statuses. The session never reads them back, except for kills when `applyCombatKills` is set.

### CompositionLayer

The first landing of every cast is observed with the *impact* position, so two casters standing apart who hit the same spot can compose. The layer is pumped after each `cast()`, each `release()`, each `step()` and each turn. A composed reaction is compiled and resolved as an area cast (radius at least 1) from a virtual source `'composition'` on the first caster's team. Its events carry `castId = composition id`. A `composition` event (`reaction`, `from`, `casters`, `position`) precedes them, and `toUcsmEvent()` sends the composition to the combat manager as well.

### Turn mode

`beginTurn(id?)` ends any open turn and then starts `id`, or the next caster in `turnOrder`. It advances `turn` and sets `time = (turn - 1) × turnSeconds`. Wrapping round the order starts a new `round`, which fires environment schedules. It refills action points, regenerates, cools heat, ends overheat lockouts, fires `on-turn-start` passives and advances the caster's pending turn-based casts. `endTurn()` fires `on-turn-end` passives, counts down the caster's statuses, steps the combat manager and pumps composition. `step()` throws in turn mode, and `beginTurn`/`endTurn` throw outside it.

### Determinism

There is no `Math.random` and no wall clock. Iteration is in caster-id order, cast ids are `<casterId>#<n>`, and numbers are rounded to 1e-6. The same seed and the same command sequence give an identical `events` array, `eventHash()` and `snapshot()`. The test drives a scenario that uses random targeting, chains, passives with chance conditions, environment schedules, composition and the combat manager, and compares two runs.

### Event types

`caster-added`, `caster-removed`, `cast-start`, `cast-windup`, `cast-complete`, `cast-delayed`, `impact`, `hit`, `heal`, `shield`, `status`, `status-expire`, `knockback`, `pull`, `cleanse`, `resource`, `spawn`, `terrain`, `kill`, `channel-start`, `channel-tick`, `channel-end`, `charge-start`, `charge-release`, `toggle-on`, `toggle-off`, `interrupt`, `overheat`, `overheat-end`, `passive`, `reaction`, `reaction-kill`, `composition`, `composition-failed`, `trigger-failed`, `card-drawn`, `turn-start`, `turn-end`, `round-start`.

Every event has `seq` and `time` (plus `turn` in turn mode). Gameplay events use the passive-engine names: `sourceId`, `targetId`, `element`, `abilityTags` and `amount`.
