# Balance data (`presets/balance.json`)

Presets carry visual settings, not gameplay numbers. `presets/balance.json` supplies the numbers. Every live castable has an entry: the catalog, the Matrix Expansion casts, and the 115 Elemental Atelier casts, 423 in all. `fromPreset` reads the entry instead of inventing effects. Raw blow counts are the stationary measurement. `governance` is the role budget applied on top.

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
| `effects[damage]` | governed stationary damage on the most-hit body. Raw blows × 10 stay in `measured.damage` / `governance.rawStationaryDamage`. The duel spends the governed number, not the raw count. |
| `effects[knockback]` | the `hit.impulse` the field threw bodies with |
| `effects[status]` | each status UCSM left on the hit bodies, lasting UCSM's status life (`budget.exposure`) |
| `effects[spawn]` | summons only, for as long as the summon was out |
| `effects[heal]` / `effects[shield]` | support and defense. These casts do not invent damage. |
| `cooldown` | the duel's cooldown for the cast's role (`cooldownFor`). Floors: strike 1.5, zone 2, persistent 4.5, summon 7, defense 2.4, support 2.2, conditional 2.8, ultimate 8. The sandbox ignores cooldowns; the duel does not. |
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

## Role budgets (2026-12-06)

`node tools/rebalance-roster.mjs` keeps every raw blow count and writes `governance` on each entry. `node tools/measure-balance.mjs` applies the same function after a fresh measurement.

A stationary number is what one target loses if it never leaves the volume. A competitive number is that upper bound times the role's movement factor (dodge, telegraph, stepping out). They are not two measurements of the same thing, and neither is a duel win rate.

| role | stationary band | damage window | what it is for |
|---|---|---|---|
| strike | 22–44 | 1.35 s | one contact, or a short cluster of them |
| zone | 18–58 | 2.4 s | a disc that several bodies can share |
| persistent | 16–68 | 3.6 s | a volume that keeps its visual life; damage stops at the window |
| summon | 18–76 | 6 s | fire held, then the window ends even if the body is not recalled |
| defense | 0 | — | shield. Not a damage cast |
| support | 0 | — | heal. Not a damage cast |
| conditional | 0 until primed | 1.8 s | nothing on an empty field |
| ultimate | 36–96 | 2.25 s | a committed cast. Still short of 150 |

No role's stationary total reaches an Archmage (150). The old one-casts (430 from a gate that was still live at 20 s, 190 from a summon) keep their meshes and their ids. The extra blows after the window no longer move the HP bar. Shape — targets, impulse, radius, travel — keeps two casts with the same raw blow count from coming out identical.

## Limits

- One cast at one standard formation. A real duel opponent moves and dodges, so measured blows are an upper bound for a target that stands still in the cast. `governance.competitiveDamage` is the moving-target expectation, not a second sandbox run.
- Lingering casts used to hit a standing body once per 0.45 s for as long as they touched it. That raw count is still in `measured`. The HP that lands is the role window.
- Summons stay out until recalled. Their damage does not. The window is 6 s.
- Self buffs (Linear Ext boost/magic/fire) are visual auras. They land no blow and record a heal-side value instead of invented damage.
- Conditional casts (antiphase, lagrange-trap, and the others that need an incoming attack) deal 0 on the standard cluster. Their primed value is a scenario, labeled as such.

