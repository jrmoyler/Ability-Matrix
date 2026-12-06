# Balance report — linear-ext

- **pack**: linear-ext
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 10
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack linear-ext --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `linear-ext/portal, linear-ext/firePortal, linear-ext/pyre` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 17.96 (spread used for z: 8.5), median mirror win 0.5.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-ext/boost | storm | 58 | 0 | 29 | 29 | 1 | 0 | 0.5 (0.15–0.85) | 0 | 1.3 | — |
| linear-ext/fire | fire | 58 | 0 | 29 | 29 | 1 | 0 | 0.5 (0.15–0.85) | 0 | 1.3 | — |
| linear-ext/magic | arcane | 58 | 0 | 29 | 29 | 1 | 0 | 0.5 (0.15–0.85) | 0 | 1.3 | — |
| linear-ext/earth | earth | 48.4 | 22.81 | 27.51 | 59.85 | 2.18 | 0 | 1 (0.51–1) | 0.65 | 1.12 | — |
| linear-ext/pyre | fire | 104.5 | 18.3 | 18.8 | 57.04 | 3.03 | 0 | 0.5 (0.15–0.85) | 0.55 | 0.1 | — |
| linear-ext/firePortal | fire | 69.9 | 16.62 | 17.12 | 53.08 | 3.1 | 0 | 1 (0.51–1) | 0.64 | -0.1 | — |
| linear-ext/portal | nature | 69.3 | 11.98 | 15.98 | 48.59 | 3.04 | 0 | 0.25 (0.05–0.7) | 0.4 | -0.23 | — |
| linear-ext/electrical | storm | 110 | 13.83 | 14.33 | 41.51 | 2.9 | 0 | 0.75 (0.3–0.95) | 0.54 | -0.43 | — |
| linear-ext/kraken | water | 112 | 13.54 | 14.04 | 41.06 | 2.93 | 0 | 0.5 (0.15–0.85) | 0.49 | -0.46 | — |
| linear-ext/aether | water | 59.2 | 10.01 | 10.41 | 12.02 | 1.16 | 0 | 0 (0–0.49) | 0 | -0.89 | — |

### Flags

No ability crosses a threshold.

## Tuning suggestions (not applied)

None: no ability is flagged.

## Interaction matrix

45 pairs. Element tiers: authored 14, rule 22, generic 7, incompatible 2. Fusions: 36 ok (27 scaled to budget), 9 refused.

Reactions seen in combo sims: Vapor Dominion ×8, Magma Seam ×4, Mire ×4, Overgrowth ×4, Plasma Arc ×4, Storm Conduction ×4, Wildfire ×4, Living Bastion ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-ext/portal | linear-ext/pyre | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 64.7 | 75.6 | 198.6 | 177.2 | 1.42 | — |
| linear-ext/electrical | linear-ext/kraken | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 53.2 | 57.2 | 139.8 | 154.4 | 1.4 | — |
| linear-ext/firePortal | linear-ext/portal | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 70.5 | 64.7 | 169.5 | 187.3 | 1.39 | — |
| linear-ext/aether | linear-ext/electrical | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 47.5 | 53.2 | 134.2 | 137.1 | 1.36 | — |
| linear-ext/aether | linear-ext/pyre | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.57 | 47.5 | 75.6 | 161.4 | 147.8 | 1.31 | — |
| linear-ext/electrical | linear-ext/firePortal | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 53.2 | 70.5 | 159 | 149.3 | 1.29 | — |
| linear-ext/aether | linear-ext/firePortal | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored, scaled) | 1.6 | 47.5 | 70.5 | 149.6 | 138.1 | 1.27 | — |
| linear-ext/electrical | linear-ext/pyre | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 53.2 | 75.6 | 154 | 157.4 | 1.22 | — |
| linear-ext/kraken | linear-ext/pyre | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored, scaled) | 1.6 | 57.2 | 75.6 | 160.8 | 159.8 | 1.21 | — |
| linear-ext/firePortal | linear-ext/kraken | Vapor Dominion (authored) | Vapor Dominion (authored) | Vapor Dominion (authored) | 1.55 | 70.5 | 57.2 | 145.3 | 153.7 | 1.2 | — |
| linear-ext/earth | linear-ext/firePortal | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.23 | 45.1 | 70.5 | 137.2 | 133.8 | 1.19 | — |
| linear-ext/aether | linear-ext/earth | Mire (rule) | Mire (rule) | Mire (rule) | 1.23 | 47.5 | 45.1 | 109.5 | 107.7 | 1.18 | — |
| linear-ext/earth | linear-ext/portal | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored) | 1.23 | 45.1 | 64.7 | 129.5 | 116.7 | 1.18 | — |
| linear-ext/earth | linear-ext/pyre | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule, scaled) | 1.6 | 45.1 | 75.6 | 140 | 136.4 | 1.16 | — |
| linear-ext/aether | linear-ext/portal | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule, scaled) | 1.6 | 47.5 | 64.7 | 116.9 | 127 | 1.13 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
