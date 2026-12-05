# Balance report — linear-extended

- **pack**: linear-extended
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 10
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack linear-extended --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `linear-extended/rend, linear-extended/astral, linear-extended/ink` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 42.59 (spread used for z: 27.21), median mirror win 0.65.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-extended/quake | earth | 231.8 | 116.98 | 121.68 | 249.6 | 2.05 | 0 | 1 (0.89–1) | 0.82 | 2.91 | overtuned |
| linear-extended/venom | poison | 177 | 102.3 | 103.7 | 209.64 | 2.02 | 0 | 1 (0.89–1) | 0.65 | 2.25 | overtuned |
| linear-extended/acid | poison | 308.8 | 79.72 | 79.72 | 241.83 | 3.03 | 0 | 1 (0.89–1) | 0.81 | 1.36 | overtuned |
| linear-extended/ward | fire | 308.5 | 71.94 | 72.84 | 219.01 | 3.01 | 0 | 1 (0.89–1) | 0.68 | 1.11 | overtuned |
| linear-extended/ink | water | 304.9 | 54.96 | 54.96 | 172 | 3.13 | 0 | 0.83 (0.66–0.93) | 0.62 | 0.45 | overtuned |
| linear-extended/astral | cosmic | 299.9 | 29.73 | 30.23 | 90.16 | 2.98 | 0 | 0.47 (0.3–0.64) | 0.47 | -0.45 | — |
| linear-extended/rend | holy | 309.9 | 28.31 | 28.31 | 82.8 | 2.92 | 0 | 0.2 (0.1–0.37) | 0.4 | -0.52 | — |
| linear-extended/growth | nature | 159.3 | 23.67 | 27.67 | 84.19 | 3.04 | 0 | 0.33 (0.19–0.51) | 0.34 | -0.55 | — |
| linear-extended/cyber | tech | 63.1 | 25.93 | 27.23 | 65.27 | 2.4 | 0 | 0.3 (0.17–0.48) | 0.4 | -0.56 | — |
| linear-extended/cascade | arcane | 137.9 | 20.65 | 21.25 | 64.76 | 3.05 | 0 | 0 (0–0.11) | 0.28 | -0.78 | undertuned |

### Flags

- **linear-extended/acid** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.809) is 0.5 above 0.5
- **linear-extended/cascade** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2781) is 0.5 below 0.5
- **linear-extended/ink** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6242) is 0.3333 above 0.5
- **linear-extended/quake** — overtuned: efficiency z=2.906 > 2 (value/s 121.6763 vs median 42.594)
- **linear-extended/venom** — overtuned: efficiency z=2.245 > 2 (value/s 103.7008 vs median 42.594)
- **linear-extended/ward** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6777) is 0.5 above 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| linear-extended/acid | cooldown | 2.2 | 4.1 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.809) is 0.5 above 0.5 |
| linear-extended/acid | effects[0].amount | 160 | 85.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.809) is 0.5 above 0.5 |
| linear-extended/cascade | cooldown | 3.4 | 1.7 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2781) is 0.5 below 0.5 |
| linear-extended/cascade | effects[0].amount | 70 | 140.5 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2781) is 0.5 below 0.5 |
| linear-extended/ink | cooldown | 2.8 | 3.6 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6242) is 0.3333 above 0.5 |
| linear-extended/ink | effects[0].amount | 140 | 108.5 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6242) is 0.3333 above 0.5 |
| linear-extended/quake | cooldown | 1.5 | 4.3 | overtuned: efficiency z=2.906 > 2 (value/s 121.6763 vs median 42.594) |
| linear-extended/quake | effects[0].amount | 170 | 59.5 | overtuned: efficiency z=2.906 > 2 (value/s 121.6763 vs median 42.594) |
| linear-extended/venom | cooldown | 1.5 | 3.65 | overtuned: efficiency z=2.245 > 2 (value/s 103.7008 vs median 42.594) |
| linear-extended/venom | effects[0].amount | 130 | 53.5 | overtuned: efficiency z=2.245 > 2 (value/s 103.7008 vs median 42.594) |
| linear-extended/ward | cooldown | 2.4 | 4.1 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6777) is 0.5 above 0.5 |
| linear-extended/ward | effects[0].amount | 140 | 82 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6777) is 0.5 above 0.5 |

## Interaction matrix

45 pairs. Element tiers: authored 3, rule 20, generic 22, incompatible 0. Fusions: 23 ok (8 scaled to budget), 22 refused.

Reactions seen in combo sims: Arcane Amplification ×17, Blight ×4, Contaminated Tide ×4, Purge ×4, Toxic Fumes ×4, Living Bastion ×2, Magma Seam ×2, Mire ×2, Overgrowth ×2, Vapor Dominion ×2, Wildfire ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-extended/growth | linear-extended/ward | Wildfire (authored) | Wildfire (authored) | Wildfire (authored) | 1.48 | 100 | 160.1 | 378.8 | 292.2 | 1.46 | — |
| linear-extended/cascade | linear-extended/quake | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.37 | 68.7 | 169.8 | 316 | 275.9 | 1.33 | — |
| linear-extended/growth | linear-extended/quake | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored) | 1.55 | 100 | 169.8 | 355.8 | 321.3 | 1.32 | — |
| linear-extended/ink | linear-extended/quake | Mire (rule) | Mire (rule) | Mire (rule, scaled) | 1.6 | 133.7 | 169.8 | 366 | 380.4 | 1.25 | — |
| linear-extended/acid | linear-extended/ink | Contaminated Tide (rule) | Contaminated Tide (rule) | Contaminated Tide (rule) | 1.5 | 179.3 | 133.7 | 364.7 | 390.3 | 1.25 | — |
| linear-extended/quake | linear-extended/ward | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule, scaled) | 1.6 | 169.8 | 160.1 | 373.8 | 404.8 | 1.23 | — |
| linear-extended/ink | linear-extended/ward | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.48 | 133.7 | 160.1 | 354 | 359.6 | 1.22 | — |
| linear-extended/acid | linear-extended/growth | Blight (rule) | Blight (rule) | Blight (rule) | 1 | 179.3 | 100 | 276.6 | 338.3 | 1.21 | — |
| linear-extended/growth | linear-extended/ink | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule) | 1.17 | 100 | 133.7 | 273.8 | 244.3 | 1.17 | — |
| linear-extended/acid | linear-extended/cascade | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 0.92 | 179.3 | 68.7 | 264 | 289 | 1.17 | — |
| linear-extended/acid | linear-extended/ward | Toxic Fumes (rule) | Toxic Fumes (rule) | Toxic Fumes (rule, scaled) | 1.6 | 179.3 | 160.1 | 395.3 | 389.2 | 1.17 | — |
| linear-extended/cascade | linear-extended/ink | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.08 | 68.7 | 133.7 | 221.4 | 231.3 | 1.14 | — |
| linear-extended/growth | linear-extended/venom | Blight (rule) | Blight (rule) | Blight (rule, scaled) | 1.6 | 100 | 163.7 | 299.9 | 269.7 | 1.14 | — |
| linear-extended/cascade | linear-extended/cyber | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule, scaled) | 1.6 | 68.7 | 41 | 124.3 | 121.3 | 1.13 | — |
| linear-extended/ink | linear-extended/venom | Contaminated Tide (rule) | Contaminated Tide (rule) | Contaminated Tide (rule, scaled) | 1.6 | 133.7 | 163.7 | 316.2 | 335.1 | 1.13 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
