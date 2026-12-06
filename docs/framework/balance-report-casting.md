# Balance report — casting

- **pack**: casting
- **presets**: 9
- **sampled**: 9
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 9
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack casting --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `casting/wolf, casting/shark, casting/lance` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 5.39 (spread used for z: 1.66), median mirror win 0.38.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| casting/gyro | storm | 150.9 | 8.03 | 8.33 | 24.64 | 2.96 | 0 | 1 (0.51–1) | 0.63 | 1.77 | — |
| casting/dragon | fire | 133.2 | 7.16 | 7.36 | 22.74 | 3.09 | 0 | 1 (0.51–1) | 0.63 | 1.18 | — |
| casting/tome | cosmic | 140.6 | 5.51 | 5.71 | 16.16 | 2.83 | 0 | 1 (0.51–1) | 0.6 | 0.19 | — |
| casting/lance | light | 38.3 | 5.14 | 5.54 | 13.93 | 2.52 | 0 | 0.75 (0.3–0.95) | 0.55 | 0.09 | — |
| casting/shark | water | 34.9 | 4.99 | 5.39 | 15.6 | 2.89 | 0 | 0.38 (0.09–0.78) | 0.48 | 0 | — |
| casting/wolf | cosmic | 34.9 | 4.97 | 5.37 | 15.52 | 2.89 | 0 | 0.38 (0.09–0.78) | 0.48 | -0.02 | — |
| casting/reliquary | nature | 45.4 | 2.67 | 4.27 | 12.33 | 2.89 | 0 | 0.38 (0.09–0.78) | 0.41 | -0.67 | — |
| casting/amethyst | crystal | 46.8 | 3.89 | 4.19 | 12.52 | 2.99 | 0 | 0.38 (0.09–0.78) | 0.47 | -0.72 | — |
| casting/chains | holy | 34.3 | 3.53 | 3.83 | 12.02 | 3.14 | 0 | 0.38 (0.09–0.78) | 0.44 | -0.94 | — |

### Flags

No ability crosses a threshold.

## Tuning suggestions (not applied)

None: no ability is flagged.

## Interaction matrix

36 pairs. Element tiers: authored 4, rule 6, generic 26, incompatible 0. Fusions: 10 ok (8 scaled to budget), 26 refused.

Reactions seen in combo sims: Arc Prism ×2, Bloomlight ×2, Overgrowth ×2, Storm Conduction ×2, Heat Lens ×1, Plasma Arc ×1, Prism Cathedral ×1, Searing Light ×1, Vapor Dominion ×1, Wildfire ×1.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| casting/gyro | casting/shark | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 59.4 | 24.1 | 99.9 | 126.7 | 1.52 | — |
| casting/amethyst | casting/lance | Prism Cathedral (authored) | Prism Cathedral (authored) | Prism Cathedral (authored, scaled) | 1.6 | 26.2 | 28.4 | 72.4 | 51.6 | 1.33 | — |
| casting/amethyst | casting/gyro | Arc Prism (rule) | Arc Prism (rule) | Arc Prism (rule) | 1.59 | 26.2 | 59.4 | 110.3 | 96.4 | 1.29 | — |
| casting/dragon | casting/shark | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.38 | 73.8 | 24.1 | 118.5 | 102.4 | 1.21 | — |
| casting/amethyst | casting/dragon | Heat Lens (rule) | Heat Lens (rule) | Heat Lens (rule, scaled) | 1.6 | 26.2 | 73.8 | 110 | 120.2 | 1.2 | — |
| casting/dragon | casting/reliquary | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 73.8 | 44.4 | 141.2 | 114.4 | 1.2 | — |
| casting/dragon | casting/gyro | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 73.8 | 59.4 | 154.7 | 138.1 | 1.16 | — |
| casting/amethyst | casting/shark | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 26.2 | 24.1 | 58.1 | 51.7 | 1.16 | — |
| casting/shark | casting/wolf | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 24.1 | 23.9 | 53.1 | 53.5 | 1.11 | — |
| casting/amethyst | casting/wolf | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 26.2 | 23.9 | 54.5 | 55.8 | 1.11 | — |
| casting/dragon | casting/lance | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 73.8 | 28.4 | 112.9 | 107.7 | 1.11 | — |
| casting/lance | casting/reliquary | Bloomlight (rule) | Bloomlight (rule) | Bloomlight (rule, scaled) | 1.6 | 28.4 | 44.4 | 78.2 | 78.3 | 1.08 | — |
| casting/lance | casting/wolf | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 28.4 | 23.9 | 53.9 | 56.1 | 1.07 | — |
| casting/dragon | casting/tome | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 73.8 | 55.8 | 137.6 | 138.6 | 1.07 | — |
| casting/dragon | casting/wolf | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 73.8 | 23.9 | 99.3 | 104.5 | 1.07 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
