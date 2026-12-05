# Balance report — casting

- **pack**: casting
- **presets**: 9
- **sampled**: 9
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 9
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack casting --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `casting/wolf, casting/shark, casting/reliquary` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 2.48 (spread used for z: 1.01), median mirror win 0.5.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| casting/gyro | storm | 291.5 | 16.06 | 16.36 | 48.37 | 2.96 | 0 | 1 (0.89–1) | 0.91 | 13.7 | overtuned |
| casting/dragon | fire | 176.1 | 8.91 | 9.11 | 28.23 | 3.1 | 0 | 1 (0.89–1) | 0.87 | 6.54 | overtuned |
| casting/tome | cosmic | 163.7 | 6.49 | 6.69 | 18.91 | 2.83 | 0 | 1 (0.89–1) | 0.84 | 4.15 | overtuned |
| casting/reliquary | nature | 21.2 | 1.03 | 2.63 | 7.7 | 2.93 | 0 | 0.5 (0.33–0.67) | 0.44 | 0.14 | — |
| casting/shark | water | 17.4 | 2.08 | 2.48 | 7.2 | 2.9 | 0 | 0.5 (0.33–0.67) | 0.53 | 0 | — |
| casting/wolf | cosmic | 17.4 | 2.07 | 2.47 | 7.17 | 2.9 | 0 | 0.5 (0.33–0.67) | 0.53 | -0.01 | — |
| casting/lance | light | 17.9 | 1.98 | 2.38 | 5.97 | 2.52 | 0 | 0.5 (0.33–0.67) | 0.59 | -0.1 | — |
| casting/amethyst | crystal | 21.8 | 1.5 | 1.8 | 5.37 | 2.99 | 0 | 0.5 (0.33–0.67) | 0.5 | -0.67 | — |
| casting/chains | holy | 17.1 | 1.47 | 1.77 | 5.53 | 3.12 | 0 | 0.5 (0.33–0.67) | 0.5 | -0.7 | — |

### Flags

- **casting/dragon** — overtuned: efficiency z=6.543 > 2 (value/s 9.1103 vs median 2.48)
- **casting/gyro** — overtuned: efficiency z=13.697 > 2 (value/s 16.3595 vs median 2.48)
- **casting/tome** — overtuned: efficiency z=4.152 > 2 (value/s 6.6871 vs median 2.48)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| casting/dragon | cooldown | 9 | 33.05 | overtuned: efficiency z=6.543 > 2 (value/s 9.1103 vs median 2.48) |
| casting/dragon | effects[0].amount | 70 | 19 | overtuned: efficiency z=6.543 > 2 (value/s 9.1103 vs median 2.48) |
| casting/gyro | cooldown | 8 | 32 | overtuned: efficiency z=13.697 > 2 (value/s 16.3595 vs median 2.48) |
| casting/gyro | effects[0].amount | 110 | 27.5 | overtuned: efficiency z=13.697 > 2 (value/s 16.3595 vs median 2.48) |
| casting/tome | cooldown | 8 | 21.55 | overtuned: efficiency z=4.152 > 2 (value/s 6.6871 vs median 2.48) |
| casting/tome | effects[0].amount | 60 | 22 | overtuned: efficiency z=4.152 > 2 (value/s 6.6871 vs median 2.48) |

## Interaction matrix

36 pairs. Element tiers: authored 4, rule 6, generic 26, incompatible 0. Fusions: 10 ok (3 scaled to budget), 26 refused.

Reactions seen in combo sims: Arc Prism ×2, Bloomlight ×2, Overgrowth ×2, Storm Conduction ×2, Heat Lens ×1, Plasma Arc ×1, Prism Cathedral ×1, Searing Light ×1, Vapor Dominion ×1, Wildfire ×1.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| casting/gyro | casting/shark | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored) | 1.33 | 116.7 | 11.2 | 133.9 | 209.6 | 1.64 | — |
| casting/amethyst | casting/gyro | Arc Prism (rule) | Arc Prism (rule) | Arc Prism (rule) | 1.18 | 11.3 | 116.7 | 170.5 | 131.3 | 1.33 | — |
| casting/amethyst | casting/lance | Prism Cathedral (authored) | Prism Cathedral (authored) | Prism Cathedral (authored, scaled) | 1.6 | 11.3 | 12.2 | 30.3 | 22.3 | 1.29 | — |
| casting/dragon | casting/gyro | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule) | 1.56 | 90.3 | 116.7 | 246.1 | 214.6 | 1.19 | — |
| casting/dragon | casting/reliquary | Wildfire (authored) | Wildfire (authored) | Wildfire (authored) | 1.24 | 90.3 | 26.9 | 136.3 | 116.2 | 1.16 | — |
| casting/lance | casting/reliquary | Bloomlight (rule) | Bloomlight (rule) | Bloomlight (rule, scaled) | 1.6 | 12.2 | 26.9 | 45.1 | 43.9 | 1.15 | — |
| casting/dragon | casting/shark | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.08 | 90.3 | 11.2 | 117 | 105.9 | 1.15 | — |
| casting/amethyst | casting/shark | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.3 | 11.2 | 25.7 | 23.1 | 1.14 | — |
| casting/amethyst | casting/dragon | Heat Lens (rule) | Heat Lens (rule) | Heat Lens (rule) | 1.32 | 11.3 | 90.3 | 111.4 | 112.4 | 1.11 | — |
| casting/shark | casting/wolf | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.2 | 11.1 | 24.5 | 24.6 | 1.1 | — |
| casting/amethyst | casting/wolf | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.3 | 11.1 | 24.1 | 24.7 | 1.1 | — |
| casting/dragon | casting/tome | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 90.3 | 65.3 | 166.5 | 167.5 | 1.08 | — |
| casting/lance | casting/wolf | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 12.2 | 11.1 | 24 | 24.9 | 1.07 | — |
| casting/dragon | casting/lance | Searing Light (rule) | Searing Light (rule) | Searing Light (rule) | 1.51 | 90.3 | 12.2 | 109 | 108.7 | 1.06 | — |
| casting/amethyst | casting/chains | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.3 | 12.3 | 23.1 | 24.9 | 1.06 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
