# Balance report — atlas

- **pack**: atlas
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 10
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack atlas --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `atlas/refractor, atlas/reversal, atlas/relay` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 14.61 (spread used for z: 6.04), median mirror win 0.38.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| atlas/chakram | force | 48.5 | 19.21 | 23.61 | 55.31 | 2.34 | 0 | 0.75 (0.3–0.95) | 0.62 | 1.49 | — |
| atlas/recall | time | 44.3 | 18.81 | 23.21 | 51.18 | 2.21 | 0 | 0.75 (0.3–0.95) | 0.56 | 1.42 | — |
| atlas/sanctuary | holy | 63.8 | 0 | 18.72 | 18.72 | 1 | 0 | 0.5 (0.15–0.85) | 0 | 0.68 | — |
| atlas/polarity | force | 62.9 | 12.68 | 16.7 | 50.92 | 3.05 | 0 | 0.25 (0.05–0.7) | 0.23 | 0.35 | — |
| atlas/relay | storm | 60.5 | 14.23 | 15.03 | 43.66 | 2.9 | 0 | 0.75 (0.3–0.95) | 0.73 | 0.07 | — |
| atlas/reversal | force | 50.6 | 9.95 | 14.19 | 43.26 | 3.05 | 0 | 0 (0–0.49) | 0.09 | -0.07 | — |
| atlas/refractor | tech | 44.3 | 12.87 | 13.77 | 27.54 | 2 | 0 | 0.5 (0.15–0.85) | 0.56 | -0.14 | — |
| atlas/echoes | illusion | 55.2 | 9.98 | 10.58 | 30.97 | 2.93 | 0 | 0 (0–0.49) | 0.06 | -0.67 | — |
| atlas/stillpoint | time | 61.3 | 7.04 | 10.22 | 31.2 | 3.05 | 0 | 0.25 (0.05–0.7) | 0.14 | -0.73 | — |
| atlas/parallax | motion | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.49) | 0 | -2.42 | undertuned, dead |

### Flags

- **atlas/parallax** — undertuned, dead: efficiency z=-2.421 < -2 (value/s 0 vs median 14.61); never chosen by the ability-ai policy in 4 mirror trials

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| atlas/parallax | cooldown | 2.8 | 0.7 | undertuned: efficiency z=-2.421 < -2 (value/s 0 vs median 14.61) |
| atlas/parallax | review | — | — | dead: never picked by the policy — check range (2.8s cd, cost 14 mana), targeting and effect value |

## Interaction matrix

45 pairs. Element tiers: authored 5, rule 5, generic 35, incompatible 0. Fusions: 10 ok (3 scaled to budget), 35 refused.

Reactions seen in combo sims: Autonomous Bastion ×6, Paradox Velocity ×3, Overload ×2, Railspark ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| atlas/parallax | atlas/recall | Paradox Velocity (authored) | Paradox Velocity (authored) | Paradox Velocity (authored) | 0.69 | 0 | 42.9 | 60 | 50.3 | 1.4 | — |
| atlas/parallax | atlas/refractor | Railspark (rule) | Railspark (rule) | Railspark (rule) | 0.89 | 0 | 33.8 | 45.4 | 35.1 | 1.34 | — |
| atlas/refractor | atlas/relay | Overload (rule) | Overload (rule) | Overload (rule, scaled) | 1.6 | 33.8 | 36.9 | 90.7 | 85.8 | 1.28 | — |
| atlas/refractor | atlas/reversal | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored, scaled) | 1.6 | 33.8 | 44 | 87.6 | 97.2 | 1.25 | — |
| atlas/chakram | atlas/refractor | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored, scaled) | 1.6 | 48.9 | 33.8 | 100.1 | 92.7 | 1.21 | — |
| atlas/polarity | atlas/refractor | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored) | 1.56 | 54.8 | 33.8 | 99.6 | 98.3 | 1.12 | — |
| atlas/echoes | atlas/parallax | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 31 | 0 | 33 | 34.3 | 1.11 | — |
| atlas/echoes | atlas/recall | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 31 | 42.9 | 80.8 | 74.6 | 1.09 | — |
| atlas/parallax | atlas/reversal | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 0 | 44 | 43.1 | 46.7 | 1.06 | — |
| atlas/chakram | atlas/echoes | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 48.9 | 31 | 79.7 | 84.7 | 1.06 | — |
| atlas/recall | atlas/stillpoint | Time saturation (generic) | Time saturation (generic) | refused (generic) | — | 42.9 | 52.5 | 99.7 | 85.1 | 1.05 | — |
| atlas/echoes | atlas/reversal | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 31 | 44 | 77.9 | 77.1 | 1.04 | — |
| atlas/echoes | atlas/sanctuary | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 31 | 41.6 | 74 | 75.1 | 1.03 | — |
| atlas/recall | atlas/sanctuary | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 42.9 | 41.6 | 87 | 87.2 | 1.03 | — |
| atlas/parallax | atlas/relay | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 0 | 36.9 | 34.7 | 38.1 | 1.03 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
