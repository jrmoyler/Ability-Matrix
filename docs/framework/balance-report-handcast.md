# Balance report — handcast

- **pack**: handcast
- **presets**: 9
- **sampled**: 9
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 9
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack handcast --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `handcast/toxic, handcast/shard, handcast/phoenix` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 12.88 (spread used for z: 5.55), median mirror win 0.5.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| handcast/flux | blood | 52.5 | 32.7 | 34 | 82.41 | 2.42 | 0 | 1 (0.51–1) | 0.72 | 3.81 | overtuned |
| handcast/glacial | frost | 50.1 | 20.4 | 24.8 | 51.93 | 2.09 | 0 | 1 (0.51–1) | 0.73 | 2.15 | overtuned |
| handcast/voidslash | void | 53.3 | 20.34 | 21.64 | 55.5 | 2.57 | 0 | 1 (0.51–1) | 0.67 | 1.58 | — |
| handcast/phoenix | fire | 115.4 | 14.08 | 14.48 | 43.71 | 3.02 | 0 | 1 (0.51–1) | 0.59 | 0.29 | — |
| handcast/shard | shadow | 87.6 | 12.38 | 12.88 | 35 | 2.72 | 0 | 0.5 (0.15–0.85) | 0.49 | 0 | — |
| handcast/toxic | poison | 80.2 | 10.4 | 10.4 | 31.05 | 2.98 | 0 | 0.25 (0.05–0.7) | 0.46 | -0.45 | — |
| handcast/frost | frost | 79.3 | 7.53 | 9.93 | 29.13 | 2.93 | 0 | 0 (0–0.49) | 0.42 | -0.53 | — |
| handcast/drone | tech | 66.3 | 8.84 | 9.14 | 9.24 | 1.01 | 0 | 0 (0–0.49) | 0.42 | -0.67 | — |
| handcast/monowheel | tech | 66.3 | 8.21 | 8.51 | 9.07 | 1.07 | 0 | 0 (0–0.49) | 0.42 | -0.79 | — |

### Flags

- **handcast/flux** — overtuned: efficiency z=3.808 > 2 (value/s 34.003 vs median 12.881)
- **handcast/glacial** — overtuned: efficiency z=2.149 > 2 (value/s 24.7995 vs median 12.881)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| handcast/flux | cooldown | 1.5 | 3.95 | overtuned: efficiency z=3.808 > 2 (value/s 34.003 vs median 12.881) |
| handcast/flux | effects[0].amount | 32 | 12 | overtuned: efficiency z=3.808 > 2 (value/s 34.003 vs median 12.881) |
| handcast/glacial | cooldown | 1.5 | 2.9 | overtuned: efficiency z=2.149 > 2 (value/s 24.7995 vs median 12.881) |
| handcast/glacial | effects[0].amount | 32 | 16.5 | overtuned: efficiency z=2.149 > 2 (value/s 24.7995 vs median 12.881) |

## Interaction matrix

36 pairs. Element tiers: authored 2, rule 8, generic 26, incompatible 0. Fusions: 10 ok (5 scaled to budget), 26 refused.

Reactions seen in combo sims: Cryo Venom ×4, Thermal Shock ×4, Unmaking ×4, Abyss ×2, Cauterise ×2, Septic Wound ×2, Toxic Fumes ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| handcast/glacial | handcast/phoenix | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 46.5 | 76.6 | 159.5 | 157.7 | 1.3 | — |
| handcast/frost | handcast/phoenix | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 67.7 | 76.6 | 175.8 | 186.7 | 1.29 | — |
| handcast/monowheel | handcast/voidslash | Unmaking (rule) | Unmaking (rule) | Unmaking (rule) | 0.98 | 57.1 | 35.3 | 106.8 | 114.5 | 1.24 | — |
| handcast/glacial | handcast/toxic | Cryo Venom (rule) | Cryo Venom (rule) | Cryo Venom (rule) | 1.57 | 46.5 | 70.6 | 141.2 | 136.7 | 1.21 | — |
| handcast/flux | handcast/phoenix | Cauterise (rule) | Cauterise (rule) | Cauterise (rule, scaled) | 1.6 | 53.7 | 76.6 | 153.3 | 149.9 | 1.18 | — |
| handcast/drone | handcast/voidslash | Unmaking (rule) | Unmaking (rule) | Unmaking (rule) | 0.98 | 59.3 | 35.3 | 101 | 110.4 | 1.17 | — |
| handcast/flux | handcast/toxic | Septic Wound (rule) | Septic Wound (rule) | Septic Wound (rule) | 1.45 | 53.7 | 70.6 | 143.4 | 142.3 | 1.15 | — |
| handcast/phoenix | handcast/toxic | Toxic Fumes (rule) | Toxic Fumes (rule) | Toxic Fumes (rule) | 1.23 | 76.6 | 70.6 | 161.2 | 167.1 | 1.14 | — |
| handcast/frost | handcast/toxic | Cryo Venom (rule) | Cryo Venom (rule) | Cryo Venom (rule, scaled) | 1.6 | 67.7 | 70.6 | 152.3 | 152.7 | 1.1 | — |
| handcast/flux | handcast/monowheel | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 53.7 | 57.1 | 121.3 | 117.1 | 1.1 | — |
| handcast/glacial | handcast/monowheel | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 46.5 | 57.1 | 102 | 112 | 1.08 | — |
| handcast/glacial | handcast/shard | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 46.5 | 47.4 | 93.5 | 101.4 | 1.08 | — |
| handcast/monowheel | handcast/shard | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 57.1 | 47.4 | 107.8 | 112.5 | 1.08 | — |
| handcast/shard | handcast/voidslash | Abyss (rule) | Abyss (rule) | Abyss (rule, scaled) | 1.6 | 47.4 | 35.3 | 86.7 | 88.9 | 1.07 | — |
| handcast/drone | handcast/monowheel | Tech saturation (generic) | Tech saturation (generic) | refused (generic) | — | 59.3 | 57.1 | 119.5 | 124.7 | 1.07 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
