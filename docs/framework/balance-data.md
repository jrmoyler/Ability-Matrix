# Balance data (`presets/balance.json`)

Presets carry visual settings, not gameplay numbers. `presets/balance.json` supplies the numbers. Every live castable has an entry: those in `presets/catalog.json` (status `live`, kind other than `move`) and the 58 Matrix Expansion casts in `presets/expansion/` (status `live`), 308 in all. `fromPreset` reads the entry instead of inventing effects.

## How it is made

```sh
node tools/measure-balance.mjs [--workers=2] [--only=uid,uid] [--pack=codex] [--raw=raw.json] [--from-raw=raw.json]
```

The tool boots `packs/sandbox` headless. It uses the same Vite and Chromium/SwiftShader boot as `tools/capture-cast.mjs`. Then it measures each castable in the real game:

1. **Standard target set.** 7 Standard dummies stand in a Cluster formation, the sunflower knot from `DummyArchetypes.formationSpot` with separation 2.4. The cluster is centred where the bridge aims, 70 % into the cast's reach, straight up-screen.
2. **Duel blow counting.** Every dummy becomes a body that never falls. A `kill` or `freeze` counts as a blow, at most one per 0.45 s per body (`DuelRound` grace). A blow is worth 10 HP, as in `WizardBody#kill` → `Duel#_struck` → `_hitWizard(10)`. Each counted blow is reported to the unified combat state through `PackAdapter#_hit`, the same way the wizard reports it. The statuses and reactions are therefore the game's own.
3. **One cast.** The tool casts once through `matrix.cast` (the Cast button's path) under a fixed 30 Hz clock with rendering stubbed out. Self buffs use `matrix.runAction(pack, action)`. Summons are cast and then Space is held so they fire. The clock steps until no instance is live, with a 20 s cap.
4. **What it records.** Per body: kill calls, counted blows, time of the first blow, and the `hit.impulse`/`lift`/`spin` it was thrown with. Per cast: bodies hit, time to first hit, active duration, statuses UCSM put on the hit bodies and on the caster, UCSM hit/status submissions, and reactions logged.

VFX Shots (WebGPU) also run headless: their hit pass reads the cast's `origin/position/u` and does not need the GPU layer.

## Entry

```json
"collective/aegis": {
  "source": "measured",
  "effects": [{ "op": "damage", "amount": 100 }, { "op": "knockback", "amount": 7.5 }, { "op": "status", "status": "staggered", "duration": 4 }],
  "cooldown": 1.5, "castTime": 0.37, "range": 16, "radius": 3.2, "duration": 6.1, "targetsHit": 6,
  "measured": { "blowsPerCast": 60, "blowsMaxTarget": 10, "damagePerCast": 600, "timeToFirstHit": 0.367, "...": "..." }
}
```

| field | rule |
|---|---|
| `effects[damage]` | blows on the most-hit body × `hpPerBlow` (10), i.e. what one target (the Arch-Wizard) loses per cast |
| `effects[knockback]` | the `hit.impulse` the field threw bodies with |
| `effects[status]` | each status UCSM left on the hit bodies, lasting UCSM's status life (`budget.exposure`) |
| `effects[spawn]` | summons only, for as long as the summon was out |
| `cooldown` | the duel's cooldown: `max(preset cooldown ?? 3, 1.5)` (`Duel#_entryFor`). The sandbox ignores cooldowns; the duel does not. |
| `castTime` | time from the cast to its first blow (travel, rise, wind-up). `fromPreset` marks the def `extra.uninterruptible`: the duel never cancels a cast, so the simulator does not let a stun or knockback break this delay. |
| `duration` | how long the cast stayed live |
| `targetsHit` | Standard bodies of the Cluster(7) that took at least one blow |
| `radius` | the preset's `zoneRadius`. For a line that hit several bodies, the cluster radius those bodies span. |

`source` is either `measured` or `derived`:

- **measured**: the cast landed blows in the run, or (for self buffs) fired and reported its status.
- **derived**: the run landed nothing or failed. The numbers come from the ability's own settings under the same rules:
  - zone: the bodies of the Cluster(7) inside `zoneRadius`, struck `1 + floor(lifetime / 0.45)` times
  - line: one pass through a capsule
  - plus `STATUS_OF[element]`

  Each derived entry carries `derived.rule` and `notes`.

`rules` in the file records the constants: `hpPerBlow`, `blowInterval`, `duelMinCooldown`, `wizardHp`, formation and clock.

## Using it

```js
import { setBalanceData, fromPreset } from './packs/sandbox/src/framework/compiler.js';
setBalanceData(await (await fetch('presets/balance.json')).json()); // browser
// node: import { loadBalanceData } from './tools/balance-data.mjs'; loadBalanceData();
fromPreset(preset).extra.balanceSource; // 'measured' | 'derived' | 'inferred' (no entry: old fallback)
fromPreset(preset, { balance: table });  // one call with another table; { balance: null } ignores the installed one
```

`setBalanceData` clears the compile cache. `tools/balance-sim.mjs` loads the file by default; pass `--balance none` to get the old inferred numbers.

## Limits

- One cast at one standard formation. A real duel opponent moves and dodges, so measured blows are an upper bound for a target that stands still in the cast.
- Lingering casts hit a standing body once per 0.45 s for as long as they touch it. That is the duel rule, and it is why long-lived zones and capsules measure high.
- Summons stay out until recalled, so their numbers cover the 20 s window with fire held.
- Self buffs (Linear Ext boost/magic/fire) are visual auras. They land no blow and record only their caster status.
