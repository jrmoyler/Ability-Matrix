# Balance report — collective

- **pack**: collective
- **presets**: 12
- **sampled**: 12
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 12
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack collective --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `collective/prism, collective/spore, collective/crimson` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 36.43 (spread used for z: 23.09), median mirror win 0.88.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| collective/aegis | force | 159.4 | 70.01 | 74.71 | 158.74 | 2.13 | 0 | 1 (0.89–1) | 0.78 | 1.66 | overtuned |
| collective/dune | earth | 134.1 | 58.34 | 62.82 | 142.8 | 2.27 | 0 | 1 (0.89–1) | 1 | 1.14 | overtuned |
| collective/sonic | sound | 112.9 | 52.15 | 53.45 | 117.65 | 2.2 | 0 | 1 (0.89–1) | 0.72 | 0.74 | overtuned |
| collective/tempest | wind | 113.5 | 45.83 | 47.13 | 140.45 | 2.98 | 0 | 1 (0.89–1) | 0.66 | 0.46 | overtuned |
| collective/blink | motion | 86 | 43.19 | 44.59 | 92.44 | 2.07 | 0 | 1 (0.89–1) | 0.61 | 0.35 | overtuned |
| collective/crimson | blood | 67.5 | 37.19 | 38.49 | 117.18 | 3.04 | 0 | 0.5 (0.33–0.67) | 0.5 | 0.09 | — |
| collective/spore | nature | 164.5 | 30.56 | 34.36 | 101.96 | 2.97 | 0 | 0.17 (0.07–0.34) | 0.16 | -0.09 | undertuned |
| collective/prism | light | 67.5 | 25.86 | 27.16 | 69.23 | 2.55 | 0 | 0.83 (0.66–0.93) | 0.83 | -0.4 | overtuned |
| collective/swarm | fire | 55.5 | 21.51 | 22.31 | 65.72 | 2.95 | 0 | 0.93 (0.79–0.98) | 0.6 | -0.61 | — |
| collective/chain | storm | 22.3 | 6.83 | 8.23 | 22.91 | 2.78 | 0 | 0 (0–0.11) | 0.17 | -1.22 | undertuned |
| collective/chrono | time | 21.5 | 3.06 | 7.1 | 21.18 | 2.98 | 0 | 0 (0–0.11) | 0.18 | -1.27 | undertuned |
| collective/graviton | gravity | 21.5 | 2.9 | 6.98 | 21.08 | 3.02 | 0 | 0 (0–0.11) | 0.17 | -1.27 | undertuned |

### Flags

- **collective/aegis** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7759) is 0.5 above 0.5
- **collective/blink** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6122) is 0.5 above 0.5
- **collective/chain** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1742) is 0.5 below 0.5
- **collective/chrono** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1774) is 0.5 below 0.5
- **collective/dune** — overtuned: mirror win 1 (CI 0.8865–1, damage share 1) is 0.5 above 0.5
- **collective/graviton** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1724) is 0.5 below 0.5
- **collective/prism** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.8331) is 0.3333 above 0.5
- **collective/sonic** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7208) is 0.5 above 0.5
- **collective/spore** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1631) is 0.3333 below 0.5
- **collective/tempest** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6555) is 0.5 above 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| collective/aegis | cooldown | 1.5 | 3.1 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7759) is 0.5 above 0.5 |
| collective/aegis | effects[0].amount | 100 | 49 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7759) is 0.5 above 0.5 |
| collective/blink | cooldown | 1.5 | 1.85 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6122) is 0.5 above 0.5 |
| collective/blink | effects[0].amount | 60 | 49 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6122) is 0.5 above 0.5 |
| collective/chain | cooldown | 1.5 | 0.4 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1742) is 0.5 below 0.5 |
| collective/chain | effects[0].amount | 10 | 40 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1742) is 0.5 below 0.5 |
| collective/chrono | cooldown | 1.5 | 0.4 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1774) is 0.5 below 0.5 |
| collective/chrono | effects[0].amount | 10 | 40 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1774) is 0.5 below 0.5 |
| collective/dune | cooldown | 1.5 | 2.6 | overtuned: mirror win 1 (CI 0.8865–1, damage share 1) is 0.5 above 0.5 |
| collective/dune | effects[0].amount | 90 | 52 | overtuned: mirror win 1 (CI 0.8865–1, damage share 1) is 0.5 above 0.5 |
| collective/graviton | cooldown | 1.5 | 0.4 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1724) is 0.5 below 0.5 |
| collective/graviton | effects[0].amount | 10 | 40 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.1724) is 0.5 below 0.5 |
| collective/prism | cooldown | 1.5 | 1.9 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.8331) is 0.3333 above 0.5 |
| collective/prism | effects[0].amount | 40 | 32 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.8331) is 0.3333 above 0.5 |
| collective/sonic | cooldown | 1.5 | 2.2 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7208) is 0.5 above 0.5 |
| collective/sonic | effects[0].amount | 80 | 54.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7208) is 0.5 above 0.5 |
| collective/spore | cooldown | 1.5 | 1.4 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1631) is 0.3333 below 0.5 |
| collective/spore | effects[0].amount | 100 | 106 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1631) is 0.3333 below 0.5 |
| collective/tempest | cooldown | 1.5 | 1.95 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6555) is 0.5 above 0.5 |
| collective/tempest | effects[0].amount | 70 | 54 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6555) is 0.5 above 0.5 |

## Interaction matrix

66 pairs. Element tiers: authored 3, rule 16, generic 46, incompatible 1. Fusions: 19 ok (9 scaled to budget), 47 refused.

Reactions seen in combo sims: Arrest ×2, Bloomlight ×2, Borrowed Pulse ×2, Cauterise ×2, Concussive Gust ×2, Crushing Momentum ×2, Firestorm ×2, Gravity Slingshot ×2, Living Bastion ×2, Magma Seam ×2, Paradox Velocity ×2, Plasma Arc ×2, Searing Light ×2, Stalled Gale ×2, Static Squall ×2, Thornblood ×2, Thunderclap ×2, Tremor ×2, Wildfire ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| collective/spore | collective/swarm | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 113.5 | 56.1 | 198.3 | 235 | 1.39 | — |
| collective/swarm | collective/tempest | Firestorm (rule) | Firestorm (rule) | Firestorm (rule, scaled) | 1.6 | 56.1 | 77.4 | 167.9 | 147.6 | 1.26 | — |
| collective/aegis | collective/tempest | Concussive Gust (rule) | Concussive Gust (rule) | Concussive Gust (rule, scaled) | 1.6 | 120.8 | 77.4 | 217.8 | 243.1 | 1.23 | — |
| collective/blink | collective/graviton | Gravity Slingshot (rule) | Gravity Slingshot (rule) | Gravity Slingshot (rule, scaled) | 1.6 | 66.1 | 25.4 | 85.7 | 110.4 | 1.21 | — |
| collective/prism | collective/swarm | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 43.2 | 56.1 | 113.1 | 119.1 | 1.2 | — |
| collective/crimson | collective/spore | Thornblood (rule) | Thornblood (rule) | Thornblood (rule) | 1.57 | 65 | 113.5 | 213.6 | 193.8 | 1.2 | — |
| collective/chain | collective/swarm | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule) | 1.48 | 12.5 | 56.1 | 81.3 | 73.2 | 1.19 | — |
| collective/dune | collective/spore | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored, scaled) | 1.6 | 107 | 113.5 | 260.9 | 259.2 | 1.18 | — |
| collective/crimson | collective/swarm | Cauterise (rule) | Cauterise (rule) | Cauterise (rule, scaled) | 1.6 | 65 | 56.1 | 131 | 141.5 | 1.17 | — |
| collective/aegis | collective/graviton | Crushing Momentum (rule) | Crushing Momentum (rule) | Crushing Momentum (rule) | 1.25 | 120.8 | 25.4 | 144.6 | 168.4 | 1.15 | — |
| collective/blink | collective/chrono | Paradox Velocity (authored) | Paradox Velocity (authored) | Paradox Velocity (authored) | 1.56 | 66.1 | 26.6 | 92.7 | 105.7 | 1.14 | — |
| collective/dune | collective/swarm | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.59 | 107 | 56.1 | 178.9 | 185.6 | 1.14 | — |
| collective/dune | collective/sonic | Tremor (rule) | Tremor (rule) | Tremor (rule, scaled) | 1.6 | 107 | 83.1 | 216.1 | 196.7 | 1.14 | — |
| collective/chain | collective/crimson | Arrest (rule) | Arrest (rule) | Arrest (rule) | 1.13 | 12.5 | 65 | 87.7 | 84.5 | 1.13 | — |
| collective/chrono | collective/tempest | Stalled Gale (rule) | Stalled Gale (rule) | Stalled Gale (rule) | 1 | 26.6 | 77.4 | 116.4 | 98 | 1.12 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
