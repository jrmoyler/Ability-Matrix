# Balance report — linear-ext

- **pack**: linear-ext
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 10
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack linear-ext --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `linear-ext/electrical, linear-ext/earth, linear-ext/kraken` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 71.11 (spread used for z: 98.12), median mirror win 0.43.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-ext/portal | nature | 578.1 | 166.82 | 171.26 | 486.16 | 2.84 | 0 | 0.67 (0.49–0.81) | 0.48 | 1.02 | — |
| linear-ext/firePortal | fire | 583.1 | 151.39 | 152.09 | 474.57 | 3.12 | 0 | 1 (0.89–1) | 0.94 | 0.83 | overtuned |
| linear-ext/aether | water | 494.1 | 131.76 | 132.36 | 145.93 | 1.1 | 0 | 0 (0–0.11) | 0 | 0.62 | undertuned, dead |
| linear-ext/pyre | fire | 264.1 | 105.96 | 107.26 | 305.36 | 2.85 | 0 | 0.65 (0.47–0.79) | 0.59 | 0.37 | — |
| linear-ext/kraken | water | 322.2 | 72.48 | 73.38 | 218.01 | 2.97 | 0 | 0.63 (0.46–0.78) | 0.54 | 0.02 | — |
| linear-ext/earth | earth | 126.3 | 64.15 | 68.85 | 145.14 | 2.11 | 0 | 0.23 (0.12–0.41) | 0.41 | -0.02 | — |
| linear-ext/electrical | storm | 220.1 | 55.35 | 56.35 | 167.45 | 2.97 | 0 | 0.73 (0.56–0.86) | 0.57 | -0.15 | — |
| linear-ext/boost | storm | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.11) | 0 | -0.72 | undertuned |
| linear-ext/fire | fire | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.11) | 0 | -0.72 | undertuned |
| linear-ext/magic | arcane | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.11) | 0 | -0.72 | undertuned |

### Flags

- **linear-ext/aether** — undertuned, dead: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5; never chosen by the ability-ai policy in 30 mirror trials
- **linear-ext/boost** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5
- **linear-ext/fire** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5
- **linear-ext/firePortal** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.9442) is 0.5 above 0.5
- **linear-ext/magic** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| linear-ext/aether | cooldown | 2.8 | 2.25 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5 |
| linear-ext/aether | effects[0].amount | 430 | 537.5 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5 |
| linear-ext/aether | review | — | — | dead: never picked by the policy — check range (2.8s cd, cost 0 none), targeting and effect value |
| linear-ext/boost | cooldown | 1.5 | 0.4 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5 |
| linear-ext/fire | cooldown | 1.5 | 0.4 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5 |
| linear-ext/firePortal | cooldown | 3 | 6.4 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.9442) is 0.5 above 0.5 |
| linear-ext/firePortal | effects[0].amount | 430 | 201 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.9442) is 0.5 above 0.5 |
| linear-ext/magic | cooldown | 1.5 | 0.4 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0) is 0.5 below 0.5 |

## Interaction matrix

45 pairs. Element tiers: authored 14, rule 22, generic 7, incompatible 2. Fusions: 36 ok (15 scaled to budget), 9 refused.

Reactions seen in combo sims: Vapor Dominion ×8, Magma Seam ×4, Mire ×4, Overgrowth ×4, Plasma Arc ×4, Storm Conduction ×4, Wildfire ×4, Living Bastion ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-ext/aether | linear-ext/electrical | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 409.9 | 108.2 | 590.3 | 825.5 | 1.59 | — |
| linear-ext/electrical | linear-ext/firePortal | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 108.2 | 424.5 | 797.8 | 619.8 | 1.5 | — |
| linear-ext/firePortal | linear-ext/portal | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 424.5 | 451.9 | 1149.5 | 1284.8 | 1.47 | — |
| linear-ext/firePortal | linear-ext/kraken | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored, scaled) | 1.6 | 424.5 | 168.6 | 650.3 | 849.3 | 1.43 | — |
| linear-ext/portal | linear-ext/pyre | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 451.9 | 157 | 776.6 | 857.5 | 1.41 | — |
| linear-ext/earth | linear-ext/portal | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored) | 1.51 | 97.7 | 451.9 | 764.2 | 581.1 | 1.39 | — |
| linear-ext/aether | linear-ext/firePortal | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored, scaled) | 1.6 | 409.9 | 424.5 | 1120.2 | 1014.6 | 1.34 | — |
| linear-ext/electrical | linear-ext/kraken | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 108.2 | 168.6 | 361.5 | 368.5 | 1.33 | — |
| linear-ext/aether | linear-ext/pyre | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored, scaled) | 1.6 | 409.9 | 157 | 678.5 | 741.4 | 1.31 | — |
| linear-ext/earth | linear-ext/firePortal | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.59 | 97.7 | 424.5 | 671.9 | 566.4 | 1.29 | — |
| linear-ext/aether | linear-ext/earth | Mire (rule) | Mire (rule) | Mire (rule) | 1.55 | 409.9 | 97.7 | 579 | 637.3 | 1.26 | — |
| linear-ext/kraken | linear-ext/pyre | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored, scaled) | 1.6 | 168.6 | 157 | 400.3 | 404.8 | 1.24 | — |
| linear-ext/electrical | linear-ext/pyre | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 108.2 | 157 | 327 | 322.2 | 1.23 | — |
| linear-ext/earth | linear-ext/pyre | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.4 | 97.7 | 157 | 300 | 287.5 | 1.18 | — |
| linear-ext/aether | linear-ext/portal | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule, scaled) | 1.6 | 409.9 | 451.9 | 903.6 | 1010.1 | 1.17 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
