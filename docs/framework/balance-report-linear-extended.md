# Balance report — linear-extended

- **pack**: linear-extended
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 10
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack linear-extended --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `linear-extended/ink, linear-extended/astral, linear-extended/quake` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 14.75 (spread used for z: 3.66), median mirror win 0.63.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-extended/cyber | tech | 51.6 | 20.74 | 22.04 | 52.84 | 2.4 | 0 | 1 (0.51–1) | 0.62 | 1.99 | — |
| linear-extended/ward | fire | 124.3 | 18.77 | 19.27 | 57.95 | 3.01 | 0 | 1 (0.51–1) | 0.59 | 1.24 | — |
| linear-extended/venom | poison | 68.7 | 16.51 | 17.01 | 50.62 | 2.98 | 0 | 0.75 (0.3–0.95) | 0.53 | 0.62 | — |
| linear-extended/acid | poison | 100.4 | 16.95 | 16.95 | 52.2 | 3.08 | 0 | 1 (0.51–1) | 0.6 | 0.6 | — |
| linear-extended/quake | earth | 69.3 | 11.88 | 15.88 | 48.13 | 3.03 | 0 | 0 (0–0.49) | 0.44 | 0.31 | — |
| linear-extended/astral | cosmic | 137.8 | 13.13 | 13.63 | 40.66 | 2.98 | 0 | 0.5 (0.15–0.85) | 0.5 | -0.31 | — |
| linear-extended/ink | water | 113.3 | 12.87 | 12.87 | 39.39 | 3.06 | 0 | 0.75 (0.3–0.95) | 0.52 | -0.52 | — |
| linear-extended/growth | nature | 94.8 | 8.87 | 12.07 | 37.41 | 3.1 | 0 | 0 (0–0.49) | 0.43 | -0.73 | — |
| linear-extended/rend | holy | 117.3 | 10.72 | 10.72 | 31.34 | 2.92 | 0 | 0 (0–0.49) | 0.42 | -1.1 | — |
| linear-extended/cascade | arcane | 91.3 | 8.77 | 9.17 | 27.91 | 3.04 | 0 | 0 (0–0.49) | 0.42 | -1.52 | — |

### Flags

No ability crosses a threshold.

## Tuning suggestions (not applied)

None: no ability is flagged.

## Interaction matrix

45 pairs. Element tiers: authored 3, rule 20, generic 22, incompatible 0. Fusions: 23 ok (10 scaled to budget), 22 refused.

Reactions seen in combo sims: Arcane Amplification ×17, Blight ×4, Contaminated Tide ×4, Purge ×4, Toxic Fumes ×4, Living Bastion ×2, Magma Seam ×2, Mire ×2, Overgrowth ×2, Vapor Dominion ×2, Wildfire ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-extended/growth | linear-extended/ward | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 64.3 | 77.7 | 193.1 | 163.7 | 1.36 | — |
| linear-extended/acid | linear-extended/ink | Contaminated Tide (rule) | Contaminated Tide (rule) | Contaminated Tide (rule) | 1.6 | 71.8 | 49.7 | 145.3 | 152.8 | 1.26 | — |
| linear-extended/growth | linear-extended/quake | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored, scaled) | 1.6 | 64.3 | 59.4 | 141.5 | 154.7 | 1.25 | — |
| linear-extended/ink | linear-extended/quake | Mire (rule) | Mire (rule) | Mire (rule) | 1.54 | 49.7 | 59.4 | 126.2 | 134.8 | 1.24 | — |
| linear-extended/cascade | linear-extended/quake | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule, scaled) | 1.6 | 44.9 | 59.4 | 128.9 | 122.3 | 1.24 | — |
| linear-extended/quake | linear-extended/ward | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.51 | 59.4 | 77.7 | 156.3 | 163.6 | 1.19 | — |
| linear-extended/ink | linear-extended/ward | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.57 | 49.7 | 77.7 | 150.6 | 151.9 | 1.19 | — |
| linear-extended/acid | linear-extended/growth | Blight (rule) | Blight (rule) | Blight (rule) | 1.54 | 71.8 | 64.3 | 141.6 | 160.6 | 1.18 | — |
| linear-extended/cascade | linear-extended/ink | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.49 | 44.9 | 49.7 | 101.8 | 110.6 | 1.17 | — |
| linear-extended/acid | linear-extended/ward | Toxic Fumes (rule) | Toxic Fumes (rule) | Toxic Fumes (rule) | 1.57 | 71.8 | 77.7 | 173.7 | 170.9 | 1.16 | — |
| linear-extended/ink | linear-extended/venom | Contaminated Tide (rule) | Contaminated Tide (rule) | Contaminated Tide (rule) | 1.54 | 49.7 | 74.3 | 136 | 143 | 1.15 | — |
| linear-extended/cascade | linear-extended/cyber | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule, scaled) | 1.6 | 44.9 | 33.2 | 89.4 | 85.8 | 1.14 | — |
| linear-extended/growth | linear-extended/ink | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule) | 1.51 | 64.3 | 49.7 | 129.1 | 118.6 | 1.13 | — |
| linear-extended/astral | linear-extended/cascade | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.46 | 54.5 | 44.9 | 112.2 | 109.6 | 1.13 | — |
| linear-extended/growth | linear-extended/venom | Blight (rule) | Blight (rule) | Blight (rule, scaled) | 1.6 | 64.3 | 74.3 | 156.3 | 150.3 | 1.13 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
