# Balance report — vfx-shots

- **pack**: vfx-shots
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 10
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack vfx-shots --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `vfx-shots/cryo, vfx-shots/banshee, vfx-shots/spore` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 13.99 (spread used for z: 3.05), median mirror win 0.63.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots/chrono | time | 79.4 | 14.06 | 18.08 | 54.11 | 2.99 | 0 | 1 (0.51–1) | 0.69 | 1.34 | — |
| vfx-shots/solar | fire | 81.4 | 17.07 | 17.67 | 52.02 | 2.94 | 0 | 0.75 (0.3–0.95) | 0.63 | 1.2 | — |
| vfx-shots/orbital | tech | 81.4 | 14.78 | 15.58 | 45.47 | 2.92 | 0 | 1 (0.51–1) | 0.67 | 0.52 | — |
| vfx-shots/djinn | earth | 81.4 | 10.71 | 14.57 | 44.23 | 3.04 | 0 | 0.5 (0.15–0.85) | 0.55 | 0.19 | — |
| vfx-shots/spore | nature | 81.4 | 10.67 | 14.43 | 44.32 | 3.07 | 0 | 0.75 (0.3–0.95) | 0.48 | 0.14 | — |
| vfx-shots/banshee | shadow | 81.4 | 12.86 | 13.56 | 39.95 | 2.95 | 0 | 0.75 (0.3–0.95) | 0.65 | -0.14 | — |
| vfx-shots/cryo | frost | 81.4 | 8.67 | 12.29 | 37.55 | 3.06 | 0 | 0.25 (0.05–0.7) | 0.42 | -0.56 | — |
| vfx-shots/mercury | water | 81.4 | 10.98 | 11.58 | 33.8 | 2.92 | 0 | 0.5 (0.15–0.85) | 0.52 | -0.79 | — |
| vfx-shots/aurora | cosmic | 81.4 | 9.27 | 9.77 | 28.32 | 2.9 | 0 | 0 (0–0.49) | 0.43 | -1.38 | — |
| vfx-shots/prism | light | 81.4 | 9 | 9.5 | 28.26 | 2.97 | 0 | 0.5 (0.15–0.85) | 0.61 | -1.47 | — |

### Flags

No ability crosses a threshold.

## Tuning suggestions (not applied)

None: no ability is flagged.

## Interaction matrix

45 pairs. Element tiers: authored 5, rule 7, generic 32, incompatible 1. Fusions: 12 ok (5 scaled to budget), 33 refused.

Reactions seen in combo sims: Bloomlight ×2, Glacial Bloom ×2, Living Bastion ×2, Magma Seam ×2, Mire ×2, Overgrowth ×2, Permafrost ×2, Searing Light ×2, Starfall Delay ×2, Thermal Shock ×2, Vapor Dominion ×2, Wildfire ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots/cryo | vfx-shots/solar | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 52.1 | 59.8 | 143 | 155.5 | 1.39 | — |
| vfx-shots/cryo | vfx-shots/mercury | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 52.1 | 41.5 | 119.9 | 126.3 | 1.35 | — |
| vfx-shots/solar | vfx-shots/spore | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 59.8 | 49.9 | 139.4 | 145.8 | 1.33 | — |
| vfx-shots/aurora | vfx-shots/chrono | Starfall Delay (rule) | Starfall Delay (rule) | Starfall Delay (rule, scaled) | 1.6 | 39.7 | 47.9 | 111 | 106 | 1.27 | — |
| vfx-shots/prism | vfx-shots/solar | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 39.4 | 59.8 | 111.5 | 122 | 1.23 | — |
| vfx-shots/djinn | vfx-shots/spore | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored) | 1.6 | 51.7 | 49.9 | 121.8 | 119.1 | 1.2 | — |
| vfx-shots/mercury | vfx-shots/solar | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.6 | 41.5 | 59.8 | 120.6 | 110.6 | 1.19 | — |
| vfx-shots/prism | vfx-shots/spore | Bloomlight (rule) | Bloomlight (rule) | Bloomlight (rule) | 1.6 | 39.4 | 49.9 | 104.7 | 102.4 | 1.17 | — |
| vfx-shots/djinn | vfx-shots/solar | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.6 | 51.7 | 59.8 | 123.5 | 125.5 | 1.13 | — |
| vfx-shots/chrono | vfx-shots/orbital | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 47.9 | 35.9 | 91.6 | 89 | 1.09 | — |
| vfx-shots/chrono | vfx-shots/solar | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 47.9 | 59.8 | 110.7 | 117.4 | 1.09 | — |
| vfx-shots/djinn | vfx-shots/mercury | Mire (rule) | Mire (rule) | Mire (rule) | 1.6 | 51.7 | 41.5 | 98.1 | 101 | 1.08 | — |
| vfx-shots/banshee | vfx-shots/solar | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 38.5 | 59.8 | 105.4 | 105.2 | 1.07 | — |
| vfx-shots/cryo | vfx-shots/djinn | Permafrost (rule) | Permafrost (rule) | Permafrost (rule) | 1.6 | 52.1 | 51.7 | 106.7 | 111.3 | 1.07 | — |
| vfx-shots/mercury | vfx-shots/spore | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule) | 1.6 | 41.5 | 49.9 | 95.9 | 97.6 | 1.07 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
