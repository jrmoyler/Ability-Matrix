# Balance report — vfx-shots

- **pack**: vfx-shots
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 10
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack vfx-shots --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `vfx-shots/banshee, vfx-shots/orbital, vfx-shots/cryo` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 5.47 (spread used for z: 2.36), median mirror win 0.5.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots/solar | fire | 28.5 | 9.1 | 9.7 | 28.81 | 2.97 | 0 | 1 (0.89–1) | 0.82 | 1.79 | overtuned |
| vfx-shots/chrono | time | 28.5 | 4.02 | 8.04 | 24.08 | 3 | 0 | 0.5 (0.33–0.67) | 0.59 | 1.09 | — |
| vfx-shots/djinn | earth | 28.5 | 2.98 | 6.84 | 20.65 | 3.02 | 0 | 0.5 (0.33–0.67) | 0.5 | 0.58 | — |
| vfx-shots/spore | nature | 28.5 | 2.96 | 6.72 | 20.46 | 3.04 | 0 | 0.5 (0.33–0.67) | 0.43 | 0.53 | — |
| vfx-shots/cryo | frost | 28.5 | 2.41 | 6.03 | 18.27 | 3.03 | 0 | 0.5 (0.33–0.67) | 0.47 | 0.24 | — |
| vfx-shots/orbital | tech | 28.5 | 4.11 | 4.91 | 14.36 | 2.93 | 0 | 0.5 (0.33–0.67) | 0.58 | -0.24 | — |
| vfx-shots/banshee | shadow | 28.5 | 3.57 | 4.27 | 12.61 | 2.95 | 0 | 0.5 (0.33–0.67) | 0.45 | -0.51 | — |
| vfx-shots/mercury | water | 28.5 | 3.05 | 3.65 | 10.69 | 2.93 | 0 | 0.5 (0.33–0.67) | 0.51 | -0.77 | — |
| vfx-shots/aurora | cosmic | 28.5 | 2.58 | 3.08 | 8.95 | 2.91 | 0 | 0.5 (0.33–0.67) | 0.37 | -1.01 | — |
| vfx-shots/prism | light | 28.5 | 2.5 | 3 | 8.93 | 2.98 | 0 | 0.5 (0.33–0.67) | 0.57 | -1.04 | — |

### Flags

- **vfx-shots/solar** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8185) is 0.5 above 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| vfx-shots/solar | cooldown | 1.5 | 2.65 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8185) is 0.5 above 0.5 |
| vfx-shots/solar | effects[0].amount | 10 | 5.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8185) is 0.5 above 0.5 |

## Interaction matrix

45 pairs. Element tiers: authored 5, rule 7, generic 32, incompatible 1. Fusions: 12 ok (5 scaled to budget), 33 refused.

Reactions seen in combo sims: Bloomlight ×2, Glacial Bloom ×2, Living Bastion ×2, Magma Seam ×2, Mire ×2, Overgrowth ×2, Permafrost ×2, Searing Light ×2, Starfall Delay ×2, Thermal Shock ×2, Vapor Dominion ×2, Wildfire ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots/cryo | vfx-shots/mercury | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 26 | 13 | 49.8 | 55.3 | 1.42 | — |
| vfx-shots/solar | vfx-shots/spore | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 35.4 | 25.4 | 72.2 | 76.1 | 1.25 | — |
| vfx-shots/prism | vfx-shots/spore | Bloomlight (rule) | Bloomlight (rule) | Bloomlight (rule) | 1.6 | 12.4 | 25.4 | 46.7 | 44.6 | 1.24 | — |
| vfx-shots/cryo | vfx-shots/solar | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 26 | 35.4 | 70.9 | 74.1 | 1.21 | — |
| vfx-shots/prism | vfx-shots/solar | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 12.4 | 35.4 | 54.1 | 57 | 1.19 | — |
| vfx-shots/aurora | vfx-shots/chrono | Starfall Delay (rule) | Starfall Delay (rule) | Starfall Delay (rule, scaled) | 1.6 | 12.5 | 25.1 | 44.3 | 43.6 | 1.18 | — |
| vfx-shots/djinn | vfx-shots/spore | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored) | 1.6 | 25.9 | 25.4 | 59 | 56.7 | 1.15 | — |
| vfx-shots/djinn | vfx-shots/solar | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.6 | 25.9 | 35.4 | 67.5 | 69.5 | 1.13 | — |
| vfx-shots/mercury | vfx-shots/solar | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.6 | 13 | 35.4 | 53.7 | 50.9 | 1.11 | — |
| vfx-shots/mercury | vfx-shots/spore | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule) | 1.6 | 13 | 25.4 | 39.6 | 41 | 1.07 | — |
| vfx-shots/djinn | vfx-shots/mercury | Mire (rule) | Mire (rule) | Mire (rule) | 1.6 | 25.9 | 13 | 41.1 | 41 | 1.06 | — |
| vfx-shots/chrono | vfx-shots/solar | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 25.1 | 35.4 | 59.9 | 63.2 | 1.05 | — |
| vfx-shots/banshee | vfx-shots/solar | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 12.1 | 35.4 | 49.5 | 49.4 | 1.04 | — |
| vfx-shots/chrono | vfx-shots/orbital | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 25.1 | 11.4 | 37.3 | 38 | 1.04 | — |
| vfx-shots/mercury | vfx-shots/orbital | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 13 | 11.4 | 25.3 | 23.8 | 1.04 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
