# Eteru combat balance

Every [catalog row](../presets/eteru/catalog.json) carries its own power and cooldown. The 3,747 aimed casts also carry travel speed. For the 213 ground effects with upstream contact markers, the visual timeline reaches the first authored contact on landing. Self effects continue to track the caster.

## What changes in a duel

- Both sides use the Eteru recovery timers even when practice has free casting. Attacks, fields and debuffs share recovery with other variants of the same element and action. Fire can still lead directly into Water.
- All 18 ultimates share one timer, including the heal World Reborn. Self actions share recovery by function. Dash and haste share a timer, as do sanctuary and wards.
- A single attack can spend its damage once against the wizard. A parry or protected frame also consumes the contact. A volley keeps its visual sequence.
- Shield refreshes preserve a stronger existing ward. Healing stops at maximum health. Focus cannot refund itself or another focus ability. The strongest active speed bonus and the strongest active reach bonus apply until their respective casts end.
- In [competitive bot duels](eteru-duels.md), the Eteru attack baseline is 10 HP for Apprentice, 20 HP for Adept and 24 HP for Archmage. The CPU multiplies this by the attack’s power divided by 35 and rounds to whole HP. The same amount enters the shield and damage calculation. CPU loadouts continue to use direct attacks.

In the spellbook, search for `#1083` to try Winter’s Point ×3 at 36.3 HP per hit and a 3.30 second cooldown. Compare `#4926` Angel Strike at 72.5 HP and 10.06 seconds. `#962` World Reborn restores up to 24.2 duel HP every 9.90 seconds. These are defaults before passive modifiers, reactions and editor overrides.

## How tuning works

The [offline solver](../scripts/eteru-balance.mjs) reads each upstream recipe’s size, scale, energy and timing. Contact power or volley count and damage refine the weight when present. Matching gameplay inputs can yield matching results. IDs and colors carry no strength bonus. Regeneration uses the same pinned source as the [main catalog](eteru.md).

Each of the 2,868 direct attacks faces 75 trajectories at 60 Hz. Three distances cross five lateral offsets with five movement speeds, including stationary targets. The simulation uses the native ability front, swept capsule or landing disc, body radius and 0.16 second post-landing window. A slower or harder hit can deliver more damage within its Matrix role budget. Every direct hit stays below even the apprentice's 90 HP. The solver prices a longer reach, wider landing circle and more available elemental reactions into recovery.

The table shows the range of **weighted damage per second** on a separate 30 Hz grid with different distances, speeds, offsets and response timing. Each target contributes at most one hit. The model gives equal weight to a clean hit and the grid’s average hit rate, then multiplies by area, reach and reaction factors. Each column uses the same validation paths and weights. The earlier defaults come from commit `4533f9c`. Both columns apply the current element assignments to keep the reaction weights comparable. Reassigning 293 elements since `ec13f1a` changed 233 cooldowns and eight power values through the same solver. Moving #536 Fingertip Sparks from ground targeting to the casting hand recalculated one more cooldown. Its reactive field now starts at the caster.

| Attack group | Casts | Earlier | Tuned | Direct duel HP |
| --- | ---: | ---: | ---: | ---: |
| Line | 1,322 | 5.04–11.29 | 9.62–10.18 | 32.1–43.5 |
| Zone | 1,529 | 10.16–15.50 | 9.71–10.16 | 27.7–51.4 |
| Attack ultimate | 17 | 6.31–13.76 | 8.49–9.00 | 72.1–86 |

The remaining 2,062 abilities use separate utility limits. Ward and healing values use 22 duel HP per combat health unit. Status and field durations round to simulation ticks. The table lists default powers before modifiers.

| Action | Casts | Power | Cooldown in seconds |
| --- | ---: | --- | ---: |
| Haste | 338 | +28–42% movement | 1.50–10.40 |
| Dash | 99 | Dash and +31–39% movement | 5.47–12.43 |
| Empower | 55 | +15–23% reach | 2.69–7.02 |
| Ward | 323 | 9.46–17.16 duel HP | 3.01–5.46 |
| Sanctuary | 168 | 7.26–10.56 duel HP and a field | 3.61–4.82 |
| Heal | 37 | 9.02–24.20 duel HP | 3.69–9.90 |
| Focus | 162 | 0.46–0.73 seconds refunded | 2.76–4.38 |
| Debuff | 213 | 3.12–4.87 seconds of exposure | 3.83–7.15 |
| Terrain | 667 | 1.74–4.42 seconds of reactive terrain | 1.54–4.76 |

## Reproduce the review

Run these from the repository root with dependencies installed. The [CSV report](eteru-review/balance.csv) contains one record per ID. `power` is direct HP for attacks, a fraction for movement or reach, combat health units for wards and heals, and seconds for focus, debuffs and fields. The `hits` column counts contacts out of 75 validation trajectories.

```sh
node tools/check-eteru-balance.mjs
node tools/check-eteru-balance.mjs --csv > eteru-balance.csv
node --test tests/eteru-balance.test.mjs tests/eteru-runtime.test.mjs
node tools/check-eteru-combat.mjs
```

The tests replay all rows through the duel damage or utility landing code, check CPU damage against a shield and check the default values against each vendored recipe. The model measures isolated casts against simulated paths. Cover, team formations, player skill, passives, combinations and repeated casts in a real match can change outcomes. See the [mirrored bot matches](eteru-duels.md) for competitive simulations. Human win rates remain unmeasured.
