# Balance report — collective

- **pack**: collective
- **presets**: 12
- **sampled**: 12
- **skipped**: 0
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack collective --limit 30 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, baseline kit `baseline/strike`.
Median value/s 17 (spread used for z: 1.7), median mirror win 1.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg ratio | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| collective/chain | storm | 16.5 | 16.66 | 20.06 | 24.1 | 1.2 | 0 | 1 (0.89–1) | 3.21 | 1.8 | — |
| collective/swarm | fire | 16.3 | 17.29 | 17.29 | 50.96 | 2.95 | 0 | 1 (0.89–1) | 2.76 | 0.17 | — |
| collective/blink | motion | 11.8 | 17.28 | 17.28 | 50.72 | 2.94 | 0 | 1 (0.89–1) | 2.76 | 0.17 | — |
| collective/chrono | time | 15.3 | 17.19 | 17.19 | 51.67 | 3.01 | 0 | 1 (0.89–1) | 2.78 | 0.11 | — |
| collective/spore | nature | 15.8 | 17.09 | 17.09 | 50.64 | 2.96 | 0 | 1 (0.89–1) | 2.77 | 0.05 | — |
| collective/tempest | wind | 15.3 | 17.03 | 17.03 | 50.9 | 2.99 | 0 | 1 (0.89–1) | 3.49 | 0.02 | — |
| collective/dune | earth | 11.8 | 16.97 | 16.97 | 51.15 | 3.02 | 0 | 1 (0.89–1) | 2.76 | -0.02 | — |
| collective/prism | light | 15.3 | 16.96 | 16.96 | 51.07 | 3.01 | 0 | 1 (0.89–1) | 2.78 | -0.02 | — |
| collective/sonic | sound | 11.8 | 16.94 | 16.94 | 50.72 | 2.99 | 0 | 1 (0.89–1) | 2.78 | -0.03 | — |
| collective/graviton | gravity | 15.3 | 16.76 | 16.76 | 50.91 | 3.04 | 0 | 1 (0.89–1) | 3.14 | -0.14 | — |
| collective/crimson | blood | 15.3 | 16.75 | 16.75 | 51.16 | 3.06 | 0 | 1 (0.89–1) | 2.79 | -0.15 | — |
| collective/aegis | force | 18.4 | 0 | 16.5 | 13.4 | 0.81 | 0 | 1 (0.89–1) | 1.03 | -0.29 | — |

### Flags

No ability crosses a threshold.

## Tuning suggestions (not applied)

None: no ability is flagged.

## Interaction matrix

66 pairs. Element tiers: authored 3, rule 16, generic 46, incompatible 1. Fusions: 19 ok (16 scaled to budget), 47 refused.

Reactions seen in combo sims: Arrest ×2, Bloomlight ×2, Borrowed Pulse ×2, Cauterise ×2, Concussive Gust ×2, Crushing Momentum ×2, Firestorm ×2, Gravity Slingshot ×2, Living Bastion ×2, Magma Seam ×2, Paradox Velocity ×2, Plasma Arc ×2, Searing Light ×2, Stalled Gale ×2, Static Squall ×2, Thornblood ×2, Thunderclap ×2, Tremor ×2, Wildfire ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| collective/spore | collective/swarm | Wildfire (authored) | Wildfire (authored) | Wildfire (authored, scaled) | 1.6 | 9.7 | 10 | 35.9 | 29.9 | 1.81 | combo-overtuned |
| collective/dune | collective/spore | Living Bastion (authored) | Living Bastion (authored) | Living Bastion (authored, scaled) | 1.6 | 10.1 | 9.7 | 31.4 | 30.2 | 1.58 | — |
| collective/dune | collective/sonic | Tremor (rule) | Tremor (rule) | Tremor (rule) | 1.33 | 10.1 | 10.1 | 29.6 | 27 | 1.46 | — |
| collective/dune | collective/swarm | Magma Seam (rule) | Magma Seam (rule) | Magma Seam (rule, scaled) | 1.6 | 10.1 | 10 | 29.3 | 27.9 | 1.46 | — |
| collective/crimson | collective/spore | Thornblood (rule) | Thornblood (rule) | Thornblood (rule, scaled) | 1.6 | 10.7 | 9.7 | 29.4 | 29.3 | 1.44 | — |
| collective/chain | collective/crimson | Arrest (rule) | Arrest (rule) | Arrest (rule, scaled) | 1.6 | 12.5 | 10.7 | 31.3 | 32.7 | 1.41 | — |
| collective/swarm | collective/tempest | Firestorm (rule) | Firestorm (rule) | Firestorm (rule, scaled) | 1.6 | 10 | 10.8 | 29 | 29.3 | 1.41 | — |
| collective/aegis | collective/graviton | Crushing Momentum (rule) | Crushing Momentum (rule) | Crushing Momentum (rule) | 1.14 | 10 | 9.4 | 27.3 | 27 | 1.41 | — |
| collective/prism | collective/spore | Bloomlight (rule) | Bloomlight (rule) | Bloomlight (rule, scaled) | 1.6 | 10.3 | 9.7 | 27.1 | 28.2 | 1.41 | — |
| collective/chrono | collective/tempest | Stalled Gale (rule) | Stalled Gale (rule) | Stalled Gale (rule, scaled) | 1.6 | 10.6 | 10.8 | 29.5 | 27.1 | 1.39 | — |
| collective/chrono | collective/crimson | Borrowed Pulse (rule) | Borrowed Pulse (rule) | Borrowed Pulse (rule, scaled) | 1.6 | 10.6 | 10.7 | 28.7 | 29.5 | 1.38 | — |
| collective/prism | collective/swarm | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 10.3 | 10 | 27.6 | 28 | 1.38 | — |
| collective/blink | collective/graviton | Gravity Slingshot (rule) | Gravity Slingshot (rule) | Gravity Slingshot (rule, scaled) | 1.6 | 10.7 | 9.4 | 26.3 | 27.3 | 1.36 | — |
| collective/aegis | collective/tempest | Concussive Gust (rule) | Concussive Gust (rule) | Concussive Gust (rule) | 1.14 | 10 | 10.8 | 27.5 | 27.5 | 1.33 | — |
| collective/chain | collective/swarm | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 12.5 | 10 | 29.5 | 29 | 1.31 | — |

### Flagged pairs

- collective/spore + collective/swarm: combo-overtuned (synergy 1.81)

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
