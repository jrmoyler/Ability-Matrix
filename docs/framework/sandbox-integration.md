# The Ability Framework in the live sandbox

`packs/sandbox/src/framework/SandboxFramework.js` connects the framework (`framework/index.js`) to the running sandbox. It is created at boot in `main.js` as `app.framework`, stepped by `App.update` right after the combat adapter, and exposed as `window.matrix.framework` by `bridge/FrameworkBridge.js`.

The rule it keeps: **everything that changes play goes through the combat manager** (`combat/ucsm/CombatStateManager.js`). It never kills a dummy, plays a VFX or writes HP itself. It submits events; the manager validates, applies and drains them into the feed, the floor ring and the effect outbox the PackAdapter already applies.

## The kit

| Step | What happens |
|---|---|
| Boot + 1.5 s | `loadBalance()` (staged site only): if the compiler exports a balance setter (`setBalanceData`, `loadBalanceData` or `useBalanceData`) it fetches `../../presets/balance.json` and hands it over. No setter: nothing is fetched. No file, or not JSON: nothing is set. The dev server has no presets folder and skips the fetch. |
| Then, in idle time | `buildKit()` compiles every live castable in chunks of 24 between idle callbacks. A preset comes from `presetForUid(app, uid)`: the live settings block the editor edits (numbers only), the cast shape and the element. |
| Any time | `compiled(uid)` compiles one on demand (so the duel brain and composition never wait for the idle build). |

`state().kit` reports `{ built, total, done, errors, balance, ms }`. In the dev build all 305 castables compile with zero errors; `tests/framework-sandbox.test.mjs` also compiles every live preset in `presets/library.json`.

## Composed casts

1. The manager's new `onEvent(listener)` hands every validated event to the framework.
2. A player `cast-start` opens a record; the cast's first `terrain-impact` or `spawn` is its **landing** (its position is where it composes, not the caster's hand). Self and aura casts land where they are cast.
3. The landing goes to `CompositionLayer.observe`. Two landings from casts whose elements fuse, within `window` seconds and `distance` metres, become a composed def (`fusion.js`).
4. `_submitComposition` submits a `cast-start` carrying a `composition` block. The manager commits it once per cast id on its own tick: a `reaction` cue with `composed: true` (the feed line reads *… · composed*, `data-composed="1"`; the floor ring plays) and a log entry.
5. Bodies of another team inside the fused footprint get one `hit` from `fusion/<a>+<b>`: the fused damage × 0.1 (the manager's scale, clamped 0..10). The manager turns it into outbox damage the PackAdapter applies (a dummy takes `kill`; in a duel the wizard's round HP drops).

The Arch-Wizard's casts never reach the PackAdapter, so `attachDuel(duel)` observes the duel's `cast` event (with its aim point) as team `cpu`: two wizard casts that fuse compose against you.

Controls in *Combat — unified state*: **Compose casts** (default on), **compose window (s)** 0.25–6, **compose distance (m)** 0.5–12, **compositions / tick** 1–6. URL `&compose=0` turns it off. `setCompose({ enabled, window, distance, maxPerTick })` from JS or postMessage.

Composition does not chain: fusion outputs, passive outputs and reactions are not fed back into the layer.

## Passives

Holders: `player` (entity `caster`) and `wizard` (the duel's owner id, attached while a duel or demo runs and detached when it ends). Choose them in *Passives — you* and *Passives — Arch-Wizard*, with `passives.attach(id, holder)`, or `&passives=…` / `&cpuPassives=…`.

The `PassiveEngine` is fed from manager events: `cast-start` → `cast`, `hit` → `hit` (attacker) and `damaged` (target) plus `kill` when the hit carries `sandbox-kill`, `status` → `status`. Health comes from the round when dueling, else the manager entity. Its outputs are applied like this:

| Output | Applied as |
|---|---|
| `damage` | a manager `hit` from `passive/<id>` (× 0.1 scale) |
| `status` | a manager `status` event in the status's element |
| `terrain` | a manager `terrain-impact` disc |
| `shield`, `heal`, `cleanse` | on the manager entity |
| `range.scale` (stat) | `app.aim.rangeScale` (native aims; the reach every clamp uses) |
| `cooldown.scale` (stat) | multiplies the cooldown `App` writes after a player cast, and the wizard brain's cooldowns |

What passives **cannot** touch here, reported per passive by `passives.list()` (`live`, `applies`, `ignored`, `note`) and marked *(no effect here)* in the editor:

- Stats other than the two above (`potency.scale`, `damageTaken.scale`, `haste`): casts and hits here are fixed-shape engine effects.
- `resource` and `spawn` outputs: the sandbox has no resource pools and does not spawn units from passives.
- Turn triggers (`on-turn-start`, `on-turn-end`): the sandbox is real-time.
- Passives whose `holders` exclude humanoids (vehicles, buildings, cards, creatures, civilizations, environments) refuse to attach.
- Passives never fire on their own outputs (no feedback loops); the engine's own cascade depth still applies.

| Live here | Effect |
|---|---|
| Thorns | returns 30% of damage taken as a manager hit |
| Kindling | every third fire hit: a fire burst and `burning` on the target |
| Static Buildup | storm hits, or hits on a wet target, add `charged` (in the storm element) |
| Last Stand | a shield below 30% health (its damage cut is ignored) |
| Scorched Earth | a fire terrain patch where a fire kill lands (not on a wet target) |
| Arcane Focus | aim reach × 1.2 |

## Duel brain

`Duel` reads `options.brain` (`'classic'` default, `'framework'`), the panel's *Brain* row, or `&brain=framework`. The framework brain (`combat/duel/FrameworkBrain.js`) subclasses `DuelBrain`: movement, range keeping, strafing, dodges, the telegraph and the aim are untouched; only `pick()` changes. It builds an `AbilityAI` context from the loadout (each entry compiled with the duel's own reach and cooldown; mechanics as a self shield or a zone), the wizard and its enemies with round HP and the manager's statuses, its cooldowns (an entry the duel vetoes reads as cooling down), and a `canCast` that enforces minimum range. `AbilityAI.choose` at the duel's difficulty with the `aggressive` profile picks; `null` holds and looks again, as the classic brain does.

`ai.explain()` returns the last decision's scoring table. Why classic stays the default: the duel is a showcase of the loadout, and the classic least-recently-used choice guarantees every cast is seen; the framework brain scores from preset numbers that mostly come out equal (damage 10), so it repeats its few best casts. It is the better *opponent* when statuses matter (it plays the wet → storm combo); turn it on for that.

## Bridge

```js
const fw = window.matrix.framework;
fw.compile('codex/maelstrom');              // CompiledAbility
fw.fuse('codex/maelstrom', 'collective/chain'); // { ok, reaction: 'Storm Conduction', tier, def, reasons }
await fw.castFused('codex/maelstrom', 'matrix-new/ionstorm'); // both on one spot; resolves when both are fired
fw.compositions();                           // what composed so far
fw.passives.attach('thorns');                // { player: ['thorns'], wizard: [] }
fw.ai.explain();                             // the duel brain's table
fw.simulate(['codex/maelstrom'], { versus: ['collective/chain'], trials: 12 });
fw.graph('codex/maelstrom');                 // SVG string
fw.wire.decode(fw.wire.encode(event));       // net.js round trip
```

postMessage: `{ matrix: 'framework', op, id, ... }` → `{ matrix: 'framework', op, id, result }` or `{ …, error }`. Ops: `state`, `compile` (`uid` or `def`), `fuse` (`a`, `b`), `castFused` (`a`, `b`, `options`), `compose` (`options`), `compositions`, `passives.list`, `passives.attach` / `passives.detach` (`id`, `holder`), `passives.attached`, `explain` (`limit`), `simulate` (`uids`, `options`), `graph` (`uid` or `def`), `encode` (`event`), `decode` (`bytes`).

## Files

| File | Change |
|---|---|
| `framework/SandboxFramework.js` | new: the host |
| `bridge/FrameworkBridge.js` | new: JS, postMessage and URL |
| `combat/duel/FrameworkBrain.js` | new: the AbilityAI duel brain |
| `combat/ucsm/CombatStateManager.js` | `onEvent`, the `composition` block, `stats.compositions` |
| `combat/ucsm/CombatFeed.js` | *composed* marker |
| `combat/duel/Duel.js`, `DuelAI.js`, `DuelPanel.js`, `DuelBridge.js` | the brain option; `fusion/` and `passive/` damage counts in rounds |
| `input/AimController.js` | `rangeScale` |
| `core/App.js` | steps the framework, scales cooldowns |
| `bridge/MatrixBridge.js` | `cast(uid, { distance })` |

Tests: `tests/framework-sandbox.test.mjs`. Evidence: `evidence/framework/`.
