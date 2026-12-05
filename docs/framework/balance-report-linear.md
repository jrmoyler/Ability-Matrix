# Balance report — linear

- **pack**: linear
- **presets**: 6
- **sampled**: 6
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 6
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack linear --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `linear/beam, linear/snare, linear/meteor` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 65.61 (spread used for z: 35.58), median mirror win 0.67.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear/glacier | frost | 282.9 | 88.01 | 92.65 | 292.1 | 3.15 | 0 | 0.83 (0.66–0.93) | 0.69 | 0.76 | overtuned |
| linear/ice | frost | 162.4 | 81.88 | 86.58 | 181.56 | 2.1 | 0 | 0.67 (0.49–0.81) | 0.57 | 0.59 | — |
| linear/meteor | fire | 128.4 | 72.19 | 73.49 | 167.11 | 2.27 | 0 | 0.67 (0.49–0.81) | 0.57 | 0.22 | — |
| linear/snare | storm | 162.1 | 56.34 | 57.74 | 163.33 | 2.83 | 0 | 0.67 (0.49–0.81) | 0.58 | -0.22 | — |
| linear/beam | light | 63.1 | 25.97 | 27.27 | 65.83 | 2.41 | 0 | 0.17 (0.07–0.34) | 0.34 | -1.08 | undertuned |
| linear/thunder | storm | 48 | 21.13 | 22.53 | 51.07 | 2.27 | 0 | 0 (0–0.11) | 0.31 | -1.21 | undertuned |

### Flags

- **linear/beam** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.341) is 0.3333 below 0.5
- **linear/glacier** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6885) is 0.3333 above 0.5
- **linear/thunder** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.3089) is 0.5 below 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| linear/beam | cooldown | 1.6 | 0.65 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.341) is 0.3333 below 0.5 |
| linear/beam | effects[0].amount | 40 | 96.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.341) is 0.3333 below 0.5 |
| linear/glacier | cooldown | 1.6 | 2.25 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6885) is 0.3333 above 0.5 |
| linear/glacier | effects[0].amount | 140 | 99 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6885) is 0.3333 above 0.5 |
| linear/thunder | cooldown | 1.5 | 0.5 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.3089) is 0.5 below 0.5 |
| linear/thunder | effects[0].amount | 30 | 87.5 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.3089) is 0.5 below 0.5 |

## Interaction matrix

15 pairs. Element tiers: authored 2, rule 7, generic 6, incompatible 0. Fusions: 9 ok (6 scaled to budget), 6 refused.

Reactions seen in combo sims: Superconduct ×8, Plasma Arc ×4, Thermal Shock ×4, Searing Light ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear/ice | linear/meteor | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 133.1 | 119.8 | 330 | 411.4 | 1.63 | — |
| linear/glacier | linear/meteor | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 156.6 | 119.8 | 355.9 | 403.1 | 1.46 | — |
| linear/meteor | linear/thunder | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 119.8 | 34.4 | 154.1 | 193.2 | 1.25 | — |
| linear/beam | linear/meteor | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 42.4 | 119.8 | 202.7 | 177.2 | 1.25 | — |
| linear/ice | linear/thunder | Superconduct (rule) | Superconduct (rule) | Superconduct (rule) | 1.23 | 133.1 | 34.4 | 170.5 | 195.7 | 1.17 | — |
| linear/glacier | linear/snare | Superconduct (rule) | Superconduct (rule) | Superconduct (rule) | 1.32 | 156.6 | 85.2 | 267.6 | 282.1 | 1.17 | — |
| linear/glacier | linear/thunder | Superconduct (rule) | Superconduct (rule) | Superconduct (rule) | 1.02 | 156.6 | 34.4 | 204.3 | 221.6 | 1.16 | — |
| linear/meteor | linear/snare | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 119.8 | 85.2 | 227.3 | 232.8 | 1.14 | — |
| linear/ice | linear/snare | Superconduct (rule) | Superconduct (rule) | Superconduct (rule, scaled) | 1.6 | 133.1 | 85.2 | 233.5 | 236.9 | 1.09 | — |
| linear/beam | linear/ice | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 42.4 | 133.1 | 186.9 | 185.8 | 1.07 | — |
| linear/glacier | linear/ice | Frost saturation (generic) | Frost saturation (generic) | refused (generic) | — | 156.6 | 133.1 | 301.1 | 274.8 | 1.04 | — |
| linear/snare | linear/thunder | Lightning saturation (generic) | Lightning saturation (generic) | refused (generic) | — | 85.2 | 34.4 | 112.9 | 120.9 | 1.01 | — |
| linear/beam | linear/glacier | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 42.4 | 156.6 | 194.2 | 188.3 | 0.98 | — |
| linear/beam | linear/snare | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 42.4 | 85.2 | 124.3 | 124.5 | 0.98 | — |
| linear/beam | linear/thunder | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 42.4 | 34.4 | 68.7 | 74.9 | 0.97 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
