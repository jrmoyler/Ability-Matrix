# Balance report — collective

- **pack**: collective
- **presets**: 12
- **sampled**: 12
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 12
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack collective --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `collective/dune, collective/prism, collective/sonic` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 21.98 (spread used for z: 7.86), median mirror win 0.75.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| collective/swarm | fire | 76.7 | 29.8 | 30.7 | 90.66 | 2.95 | 0 | 1 (0.51–1) | 0.65 | 1.11 | — |
| collective/crimson | blood | 67.5 | 28.42 | 29.42 | 89.94 | 3.06 | 0 | 1 (0.51–1) | 0.61 | 0.95 | — |
| collective/blink | motion | 48.4 | 23.04 | 24.44 | 50.7 | 2.08 | 0 | 1 (0.51–1) | 0.61 | 0.31 | — |
| collective/chain | storm | 58.9 | 22.53 | 23.93 | 66.85 | 2.79 | 0 | 1 (0.51–1) | 0.62 | 0.25 | — |
| collective/tempest | wind | 73.6 | 22.13 | 23.13 | 68.8 | 2.98 | 0 | 1 (0.51–1) | 0.58 | 0.15 | — |
| collective/sonic | sound | 48.4 | 20.86 | 22.16 | 48.8 | 2.2 | 0 | 0.75 (0.3–0.95) | 0.64 | 0.02 | — |
| collective/prism | light | 70.5 | 20.8 | 21.8 | 65.65 | 3.01 | 0 | 0.75 (0.3–0.95) | 0.56 | -0.02 | — |
| collective/dune | earth | 77 | 12.83 | 16.83 | 49.42 | 2.94 | 0 | 0.25 (0.05–0.7) | 0.4 | -0.66 | — |
| collective/aegis | force | 85.9 | 12.53 | 16.53 | 50.6 | 3.06 | 0 | 0.5 (0.15–0.85) | 0.49 | -0.69 | — |
| collective/chrono | time | 59.8 | 10.72 | 14.76 | 43.84 | 2.97 | 0 | 0.5 (0.15–0.85) | 0.36 | -0.92 | — |
| collective/graviton | gravity | 61.3 | 10.44 | 14.52 | 44.05 | 3.03 | 0 | 0.25 (0.05–0.7) | 0.4 | -0.95 | — |
| collective/spore | nature | 90.1 | 10.74 | 13.94 | 41.8 | 3 | 0 | 0 (0–0.49) | 0.38 | -1.02 | — |

### Flags

No ability crosses a threshold.

## Tuning suggestions (not applied)

None: no ability is flagged.

## Interaction matrix

66 pairs. Element tiers: authored 3, rule 16, generic 46, incompatible 1. Fusions: 19 ok (14 scaled to budget), 47 refused.

Reactions seen in combo sims: Arrest ×2, Bloomlight ×2, Borrowed Pulse ×2, Cauterise ×2, Concussive Gust ×2, Crushing Momentum ×2, Firestorm ×2, Gravity Slingshot ×2, Living Bastion ×2, Magma Seam ×2, Paradox Velocity ×2, Plasma Arc ×2, Searing Light ×2, Stalled Gale ×2, Static Squall ×2, Thornblood ×2, Thunderclap ×2, Tremor ×2, Wildfire ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| collective/spore | collective/swarm | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 67.6 | 69.2 | 173.2 | 172.3 | 1.27 | — |
| collective/swarm | collective/tempest | Firestorm (rule) | Firestorm (rule) | Firestorm (rule, scaled) | 1.6 | 69.2 | 49.4 | 140.9 | 141.8 | 1.2 | — |
| collective/aegis | collective/tempest | Concussive Gust (rule) | Concussive Gust (rule) | Concussive Gust (rule) | 1.53 | 70.5 | 49.4 | 131.5 | 143.1 | 1.19 | — |
| collective/dune | collective/spore | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored, scaled) | 1.6 | 66.5 | 67.6 | 158 | 153 | 1.18 | — |
| collective/prism | collective/swarm | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 45.2 | 69.2 | 132.2 | 133.9 | 1.17 | — |
| collective/crimson | collective/spore | Thornblood (rule) | Thornblood (rule) | Thornblood (rule, scaled) | 1.6 | 65 | 67.6 | 154.2 | 148 | 1.16 | — |
| collective/chain | collective/swarm | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 36.6 | 69.2 | 122.5 | 116.9 | 1.16 | — |
| collective/crimson | collective/swarm | Cauterise (rule) | Cauterise (rule) | Cauterise (rule, scaled) | 1.6 | 65 | 69.2 | 148.9 | 155.2 | 1.16 | — |
| collective/dune | collective/swarm | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule) | 1.13 | 66.5 | 69.2 | 153.7 | 150.4 | 1.13 | — |
| collective/chain | collective/crimson | Arrest (rule) | Arrest (rule) | Arrest (rule, scaled) | 1.6 | 36.6 | 65 | 110.4 | 114 | 1.12 | — |
| collective/blink | collective/chrono | Paradox Velocity (authored) | Paradox Velocity (authored) | Paradox Velocity (authored, scaled) | 1.6 | 36.2 | 52.9 | 99.5 | 92.9 | 1.12 | — |
| collective/chrono | collective/crimson | Borrowed Pulse (rule) | Borrowed Pulse (rule) | Borrowed Pulse (rule, scaled) | 1.6 | 52.9 | 65 | 127.7 | 131.5 | 1.12 | — |
| collective/prism | collective/spore | Bloomlight (rule) | Bloomlight (rule) | Bloomlight (rule) | 1.28 | 45.2 | 67.6 | 123.5 | 124.7 | 1.11 | — |
| collective/dune | collective/sonic | Tremor (rule) | Tremor (rule) | Tremor (rule) | 1.46 | 66.5 | 34.5 | 111.4 | 104.6 | 1.1 | — |
| collective/blink | collective/graviton | Gravity Slingshot (rule) | Gravity Slingshot (rule) | Gravity Slingshot (rule, scaled) | 1.6 | 36.2 | 50 | 94.8 | 94.3 | 1.1 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
