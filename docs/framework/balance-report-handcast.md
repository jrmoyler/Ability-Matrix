# Balance report — handcast

- **pack**: handcast
- **presets**: 9
- **sampled**: 9
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 9
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack handcast --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `handcast/shard, handcast/flux, handcast/voidslash` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 45.63 (spread used for z: 18.57), median mirror win 0.5.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| handcast/drone | tech | 207.6 | 65.89 | 66.59 | 68.68 | 1.03 | 0 | 1 (0.89–1) | 0.71 | 1.13 | overtuned |
| handcast/monowheel | tech | 186.2 | 56.9 | 57.6 | 59.48 | 1.03 | 0 | 1 (0.89–1) | 0.69 | 0.64 | overtuned |
| handcast/glacial | frost | 116.8 | 51 | 55.4 | 112.12 | 2.02 | 0 | 0.97 (0.83–0.99) | 0.63 | 0.53 | overtuned |
| handcast/voidslash | void | 109.5 | 44.49 | 45.79 | 117.49 | 2.57 | 0 | 0.83 (0.66–0.93) | 0.61 | 0.01 | overtuned |
| handcast/flux | blood | 78.7 | 44.33 | 45.63 | 110.14 | 2.41 | 0 | 0.5 (0.33–0.67) | 0.52 | 0 | — |
| handcast/shard | shadow | 161.4 | 32.41 | 33.11 | 93.09 | 2.81 | 0 | 0.17 (0.07–0.34) | 0.36 | -0.67 | undertuned |
| handcast/toxic | poison | 196.3 | 21.13 | 21.13 | 62.99 | 2.98 | 0 | 0 (0–0.11) | 0.34 | -1.32 | undertuned |
| handcast/phoenix | fire | 183 | 20.22 | 20.62 | 62.28 | 3.02 | 0 | 0 (0–0.11) | 0.28 | -1.35 | undertuned |
| handcast/frost | frost | 174.5 | 16.57 | 18.97 | 55.45 | 2.92 | 0 | 0 (0–0.11) | 0.3 | -1.44 | undertuned |

### Flags

- **handcast/drone** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7075) is 0.5 above 0.5
- **handcast/frost** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2954) is 0.5 below 0.5
- **handcast/glacial** — overtuned: mirror win 0.9667 (CI 0.8333–0.9941, damage share 0.6263) is 0.4667 above 0.5
- **handcast/monowheel** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6852) is 0.5 above 0.5
- **handcast/phoenix** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2824) is 0.5 below 0.5
- **handcast/shard** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.362) is 0.3333 below 0.5
- **handcast/toxic** — undertuned: mirror win 0 (CI 0–0.1135, damage share 0.3395) is 0.5 below 0.5
- **handcast/voidslash** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6119) is 0.3333 above 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| handcast/drone | cooldown | 2.5 | 3.65 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7075) is 0.5 above 0.5 |
| handcast/drone | effects[0].amount | 190 | 130 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7075) is 0.5 above 0.5 |
| handcast/frost | cooldown | 7 | 2.9 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2954) is 0.5 below 0.5 |
| handcast/frost | effects[0].amount | 110 | 264.5 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2954) is 0.5 below 0.5 |
| handcast/glacial | cooldown | 1.5 | 1.8 | overtuned: mirror win 0.9667 (CI 0.8333–0.9941, damage share 0.6263) is 0.4667 above 0.5 |
| handcast/glacial | effects[0].amount | 80 | 66 | overtuned: mirror win 0.9667 (CI 0.8333–0.9941, damage share 0.6263) is 0.4667 above 0.5 |
| handcast/monowheel | cooldown | 2.5 | 3.15 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6852) is 0.5 above 0.5 |
| handcast/monowheel | effects[0].amount | 170 | 134.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6852) is 0.5 above 0.5 |
| handcast/phoenix | cooldown | 5 | 2.25 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2824) is 0.5 below 0.5 |
| handcast/phoenix | effects[0].amount | 80 | 177 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.2824) is 0.5 below 0.5 |
| handcast/shard | cooldown | 3 | 2.2 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.362) is 0.3333 below 0.5 |
| handcast/shard | effects[0].amount | 90 | 124 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.362) is 0.3333 below 0.5 |
| handcast/toxic | cooldown | 8 | 3.7 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.3395) is 0.5 below 0.5 |
| handcast/toxic | effects[0].amount | 120 | 259 | undertuned: mirror win 0 (CI 0–0.1135, damage share 0.3395) is 0.5 below 0.5 |
| handcast/voidslash | cooldown | 1.5 | 1.5 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6119) is 0.3333 above 0.5 |
| handcast/voidslash | effects[0].amount | 70 | 70 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6119) is 0.3333 above 0.5 |

## Interaction matrix

36 pairs. Element tiers: authored 2, rule 8, generic 26, incompatible 0. Fusions: 10 ok (8 scaled to budget), 26 refused.

Reactions seen in combo sims: Cryo Venom ×4, Thermal Shock ×4, Unmaking ×4, Abyss ×2, Cauterise ×2, Septic Wound ×2, Toxic Fumes ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| handcast/glacial | handcast/phoenix | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 92.3 | 108.7 | 263.2 | 286.9 | 1.43 | — |
| handcast/frost | handcast/phoenix | Thermal Shock (authored) | Thermal Shock (authored) | Thermal Shock (authored, scaled) | 1.6 | 129.7 | 108.7 | 286.3 | 330.6 | 1.39 | — |
| handcast/monowheel | handcast/voidslash | Unmaking (rule) | Unmaking (rule) | Unmaking (rule, scaled) | 1.6 | 163.5 | 74.9 | 270.9 | 295.7 | 1.24 | — |
| handcast/glacial | handcast/toxic | Cryo Venom (rule) | Cryo Venom (rule) | Cryo Venom (rule) | 1.55 | 92.3 | 143.9 | 291 | 280.7 | 1.23 | — |
| handcast/flux | handcast/phoenix | Cauterise (rule) | Cauterise (rule) | Cauterise (rule, scaled) | 1.6 | 71.5 | 108.7 | 214.5 | 206.9 | 1.19 | — |
| handcast/flux | handcast/toxic | Septic Wound (rule) | Septic Wound (rule) | Septic Wound (rule, scaled) | 1.6 | 71.5 | 143.9 | 254 | 241.8 | 1.18 | — |
| handcast/drone | handcast/voidslash | Unmaking (rule) | Unmaking (rule) | Unmaking (rule, scaled) | 1.6 | 189.8 | 74.9 | 273.2 | 306.2 | 1.16 | — |
| handcast/phoenix | handcast/toxic | Toxic Fumes (rule) | Toxic Fumes (rule) | Toxic Fumes (rule) | 1.54 | 108.7 | 143.9 | 280.4 | 282.4 | 1.12 | — |
| handcast/frost | handcast/toxic | Cryo Venom (rule) | Cryo Venom (rule) | Cryo Venom (rule, scaled) | 1.6 | 129.7 | 143.9 | 304.6 | 301.3 | 1.11 | — |
| handcast/flux | handcast/monowheel | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 71.5 | 163.5 | 261.4 | 254.7 | 1.11 | — |
| handcast/glacial | handcast/monowheel | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 92.3 | 163.5 | 254 | 279.2 | 1.09 | — |
| handcast/monowheel | handcast/shard | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 163.5 | 89 | 262.1 | 275.2 | 1.09 | — |
| handcast/glacial | handcast/shard | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 92.3 | 89 | 183.5 | 197.1 | 1.09 | — |
| handcast/shard | handcast/voidslash | Abyss (rule) | Abyss (rule) | Abyss (rule, scaled) | 1.6 | 89 | 74.9 | 172.8 | 175.7 | 1.07 | — |
| handcast/drone | handcast/monowheel | Tech saturation (generic) | Tech saturation (generic) | refused (generic) | — | 189.8 | 163.5 | 363.1 | 378.1 | 1.07 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
