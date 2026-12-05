# Balance report — atlas

- **pack**: atlas
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 10
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack atlas --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `atlas/stillpoint, atlas/refractor, atlas/parallax` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 5.74 (spread used for z: 2.93), median mirror win 0.33.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| atlas/recall | time | 18.8 | 6.48 | 10.88 | 25.44 | 2.34 | 0 | 1 (0.89–1) | 0.61 | 1.76 | overtuned |
| atlas/polarity | force | 36.8 | 6.85 | 10.87 | 33.07 | 3.04 | 0 | 0.17 (0.07–0.34) | 0.22 | 1.75 | undertuned |
| atlas/chakram | force | 20 | 6.4 | 10.8 | 26.1 | 2.42 | 0 | 0.9 (0.74–0.97) | 0.61 | 1.73 | overtuned |
| atlas/reversal | force | 21.5 | 3.43 | 7.67 | 23.25 | 3.03 | 0 | 0.17 (0.07–0.34) | 0.17 | 0.66 | undertuned |
| atlas/parallax | motion | 20 | 5.15 | 6.15 | 14.45 | 2.35 | 0 | 0.8 (0.63–0.91) | 0.78 | 0.14 | — |
| atlas/refractor | tech | 18.8 | 4.44 | 5.34 | 10.68 | 2 | 0 | 0.52 (0.35–0.68) | 0.57 | -0.14 | — |
| atlas/stillpoint | time | 21.5 | 1.96 | 5.14 | 15.56 | 3.03 | 0 | 0.17 (0.07–0.34) | 0.17 | -0.21 | undertuned |
| atlas/relay | storm | 22.3 | 4.19 | 4.99 | 14.54 | 2.92 | 0 | 0.5 (0.33–0.67) | 0.77 | -0.26 | — |
| atlas/echoes | illusion | 21.5 | 3.12 | 3.72 | 10.92 | 2.94 | 0 | 0.17 (0.07–0.34) | 0.18 | -0.69 | undertuned |
| atlas/sanctuary | holy | 0 | 0 | 0 | 0 | — | 0 | 0.17 (0.07–0.34) | 0 | -1.96 | undertuned, dead |

### Flags

- **atlas/chakram** — overtuned: mirror win 0.9 (CI 0.7438–0.9654, damage share 0.6065) is 0.4 above 0.5
- **atlas/echoes** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1802) is 0.3333 below 0.5
- **atlas/polarity** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.2217) is 0.3333 below 0.5
- **atlas/recall** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6073) is 0.5 above 0.5
- **atlas/reversal** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1735) is 0.3333 below 0.5
- **atlas/sanctuary** — undertuned, dead: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0) is 0.3333 below 0.5; never chosen by the ability-ai policy in 30 mirror trials
- **atlas/stillpoint** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1664) is 0.3333 below 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| atlas/chakram | cooldown | 1.5 | 2.8 | overtuned: mirror win 0.9 (CI 0.7438–0.9654, damage share 0.6065) is 0.4 above 0.5 |
| atlas/chakram | effects[0].amount | 10 | 5.5 | overtuned: mirror win 0.9 (CI 0.7438–0.9654, damage share 0.6065) is 0.4 above 0.5 |
| atlas/echoes | cooldown | 1.5 | 0.95 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1802) is 0.3333 below 0.5 |
| atlas/echoes | effects[0].amount | 10 | 15.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1802) is 0.3333 below 0.5 |
| atlas/polarity | cooldown | 1.5 | 1.2 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.2217) is 0.3333 below 0.5 |
| atlas/polarity | effects[0].amount | 20 | 25 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.2217) is 0.3333 below 0.5 |
| atlas/recall | cooldown | 1.5 | 2.85 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6073) is 0.5 above 0.5 |
| atlas/recall | effects[0].amount | 10 | 5.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6073) is 0.5 above 0.5 |
| atlas/reversal | cooldown | 1.5 | 1.2 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1735) is 0.3333 below 0.5 |
| atlas/reversal | effects[0].amount | 10 | 12.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1735) is 0.3333 below 0.5 |
| atlas/sanctuary | cooldown | 1.5 | 0.4 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0) is 0.3333 below 0.5 |
| atlas/sanctuary | review | — | — | dead: never picked by the policy — check range (1.5s cd, cost 0 none), targeting and effect value |
| atlas/stillpoint | cooldown | 1.5 | 1.35 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1664) is 0.3333 below 0.5 |
| atlas/stillpoint | effects[0].amount | 10 | 11 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1664) is 0.3333 below 0.5 |

## Interaction matrix

45 pairs. Element tiers: authored 5, rule 5, generic 35, incompatible 0. Fusions: 10 ok (6 scaled to budget), 35 refused.

Reactions seen in combo sims: Autonomous Bastion ×6, Paradox Velocity ×3, Overload ×2, Railspark ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| atlas/refractor | atlas/reversal | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored, scaled) | 1.6 | 13 | 25.7 | 45.5 | 49.2 | 1.27 | — |
| atlas/chakram | atlas/refractor | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored, scaled) | 1.6 | 27 | 13 | 49.9 | 46.8 | 1.25 | — |
| atlas/refractor | atlas/relay | Overload (rule) | Overload (rule) | Overload (rule, scaled) | 1.6 | 13 | 12.3 | 30.9 | 30.5 | 1.22 | — |
| atlas/parallax | atlas/refractor | Railspark (rule) | Railspark (rule) | Railspark (rule, scaled) | 1.6 | 11.1 | 13 | 29.4 | 29 | 1.22 | — |
| atlas/polarity | atlas/refractor | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored) | 1.31 | 37 | 13 | 56.8 | 58.7 | 1.18 | — |
| atlas/parallax | atlas/recall | Paradox Velocity (authored) | Paradox Velocity (authored) | Paradox Velocity (authored, scaled) | 1.6 | 11.1 | 25.3 | 42.4 | 39.7 | 1.16 | — |
| atlas/parallax | atlas/sanctuary | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.1 | 0 | 11.9 | 12.7 | 1.14 | — |
| atlas/echoes | atlas/parallax | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.1 | 11.1 | 24 | 24.8 | 1.12 | — |
| atlas/parallax | atlas/stillpoint | Paradox Velocity (authored) | Paradox Velocity (authored) | Paradox Velocity (authored, scaled) | 1.6 | 11.1 | 26.1 | 38.9 | 39.9 | 1.07 | — |
| atlas/echoes | atlas/sanctuary | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.1 | 0 | 11.5 | 11.8 | 1.07 | — |
| atlas/echoes | atlas/recall | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.1 | 25.3 | 38.6 | 35.2 | 1.06 | — |
| atlas/parallax | atlas/reversal | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.1 | 25.7 | 38.3 | 36.3 | 1.04 | — |
| atlas/chakram | atlas/echoes | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 27 | 11.1 | 36.6 | 39.5 | 1.04 | — |
| atlas/parallax | atlas/relay | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.1 | 12.3 | 22.7 | 24.3 | 1.04 | — |
| atlas/recall | atlas/sanctuary | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 25.3 | 0 | 26.1 | 26.2 | 1.04 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
