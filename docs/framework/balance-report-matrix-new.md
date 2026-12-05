# Balance report — matrix-new

- **pack**: matrix-new
- **presets**: 12
- **sampled**: 12
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 12
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack matrix-new --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `matrix-new/umbra, matrix-new/voidstep, matrix-new/aetherblade` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 7.13 (spread used for z: 5.12), median mirror win 0.58.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-new/ionstorm | storm | 71.6 | 17.79 | 18.99 | 57.68 | 3.04 | 0 | 1 (0.89–1) | 0.9 | 2.32 | overtuned |
| matrix-new/obsidianwall | earth | 38.2 | 13.09 | 17.49 | 41.31 | 2.36 | 0 | 0.67 (0.49–0.81) | 0.73 | 2.02 | overtuned |
| matrix-new/bloodroot | blood | 84 | 16.62 | 17.32 | 51.36 | 2.97 | 0 | 1 (0.89–1) | 0.71 | 1.99 | overtuned |
| matrix-new/starfall | light | 56.2 | 9.01 | 9.91 | 29.62 | 2.99 | 0 | 1 (0.89–1) | 0.88 | 0.54 | overtuned |
| matrix-new/gale | wind | 20.7 | 6.4 | 7.7 | 18.52 | 2.4 | 0 | 0.93 (0.79–0.98) | 0.82 | 0.11 | overtuned |
| matrix-new/aetherblade | arcane | 21.5 | 6.02 | 7.22 | 19.25 | 2.67 | 0 | 0.83 (0.66–0.93) | 0.79 | 0.02 | overtuned |
| matrix-new/voidstep | void | 21.9 | 5.84 | 7.04 | 17.04 | 2.42 | 0 | 0.5 (0.33–0.67) | 0.48 | -0.02 | — |
| matrix-new/umbra | shadow | 18.4 | 5.12 | 6.12 | 17.93 | 2.93 | 0 | 0.17 (0.07–0.34) | 0.24 | -0.2 | undertuned |
| matrix-new/emberveil | fire | 31.7 | 4.51 | 4.81 | 14.61 | 3.04 | 0 | 0.33 (0.19–0.51) | 0.49 | -0.45 | — |
| matrix-new/crystallineheart | crystal | 28.5 | 2.51 | 3.01 | 8.98 | 2.99 | 0 | 0.17 (0.07–0.34) | 0.34 | -0.8 | undertuned |
| matrix-new/mirage | illusion | 20.1 | 2.46 | 2.96 | 8.96 | 3.03 | 0 | 0.17 (0.07–0.34) | 0.06 | -0.81 | undertuned |
| matrix-new/geode | crystal | 26.6 | 2.37 | 2.87 | 8.84 | 3.08 | 0 | 0.33 (0.19–0.51) | 0.38 | -0.83 | — |

### Flags

- **matrix-new/aetherblade** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.7855) is 0.3333 above 0.5
- **matrix-new/bloodroot** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7148) is 0.5 above 0.5
- **matrix-new/crystallineheart** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3434) is 0.3333 below 0.5
- **matrix-new/gale** — overtuned: mirror win 0.9333 (CI 0.7867–0.9815, damage share 0.8184) is 0.4333 above 0.5
- **matrix-new/ionstorm** — overtuned: efficiency z=2.316 > 2 (value/s 18.9868 vs median 7.13)
- **matrix-new/mirage** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.0559) is 0.3333 below 0.5
- **matrix-new/obsidianwall** — overtuned: efficiency z=2.024 > 2 (value/s 17.494 vs median 7.13)
- **matrix-new/starfall** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8798) is 0.5 above 0.5
- **matrix-new/umbra** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.238) is 0.3333 below 0.5

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| matrix-new/aetherblade | cooldown | 1.5 | 1.5 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.7855) is 0.3333 above 0.5 |
| matrix-new/aetherblade | effects[0].amount | 10 | 10 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.7855) is 0.3333 above 0.5 |
| matrix-new/bloodroot | cooldown | 1.5 | 3.65 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7148) is 0.5 above 0.5 |
| matrix-new/bloodroot | effects[0].amount | 30 | 12.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7148) is 0.5 above 0.5 |
| matrix-new/crystallineheart | cooldown | 1.5 | 0.65 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3434) is 0.3333 below 0.5 |
| matrix-new/crystallineheart | effects[0].amount | 10 | 23.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3434) is 0.3333 below 0.5 |
| matrix-new/gale | cooldown | 1.5 | 1.6 | overtuned: mirror win 0.9333 (CI 0.7867–0.9815, damage share 0.8184) is 0.4333 above 0.5 |
| matrix-new/gale | effects[0].amount | 10 | 9.5 | overtuned: mirror win 0.9333 (CI 0.7867–0.9815, damage share 0.8184) is 0.4333 above 0.5 |
| matrix-new/ionstorm | cooldown | 1.5 | 4 | overtuned: efficiency z=2.316 > 2 (value/s 18.9868 vs median 7.13) |
| matrix-new/ionstorm | effects[0].amount | 30 | 11.5 | overtuned: efficiency z=2.316 > 2 (value/s 18.9868 vs median 7.13) |
| matrix-new/mirage | cooldown | 1.5 | 0.6 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.0559) is 0.3333 below 0.5 |
| matrix-new/mirage | effects[0].amount | 10 | 24 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.0559) is 0.3333 below 0.5 |
| matrix-new/obsidianwall | cooldown | 1.5 | 3.7 | overtuned: efficiency z=2.024 > 2 (value/s 17.494 vs median 7.13) |
| matrix-new/obsidianwall | effects[0].amount | 20 | 8 | overtuned: efficiency z=2.024 > 2 (value/s 17.494 vs median 7.13) |
| matrix-new/starfall | cooldown | 1.5 | 2.1 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8798) is 0.5 above 0.5 |
| matrix-new/starfall | effects[0].amount | 20 | 14.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8798) is 0.5 above 0.5 |
| matrix-new/umbra | cooldown | 1.5 | 1.3 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.238) is 0.3333 below 0.5 |
| matrix-new/umbra | effects[0].amount | 10 | 11.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.238) is 0.3333 below 0.5 |

## Interaction matrix

66 pairs. Element tiers: authored 4, rule 23, generic 36, incompatible 3. Fusions: 27 ok (13 scaled to budget), 39 refused.

Reactions seen in combo sims: Arcane Amplification ×19, Arc Prism ×4, Prism Cathedral ×4, Heat Lens ×3, Arrest ×2, Mirage ×2, Null Sigil ×2, Phantom Theatre ×2, Plasma Arc ×2, Static Squall ×2, Abyss ×1, Cauterise ×1, Firestorm ×1, Magma Seam ×1, Searing Light ×1.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-new/crystallineheart | matrix-new/starfall | Prism Cathedral (authored) | Prism Cathedral (authored) | Prism Cathedral (authored, scaled) | 1.6 | 12.1 | 20.5 | 49.7 | 39.8 | 1.52 | — |
| matrix-new/crystallineheart | matrix-new/ionstorm | Arc Prism (rule) | Arc Prism (rule) | Arc Prism (rule) | 1.39 | 12.1 | 30.3 | 62.9 | 50.2 | 1.48 | — |
| matrix-new/aetherblade | matrix-new/voidstep | Null Sigil (authored) | Null Sigil (authored) | Null Sigil (authored, scaled) | 1.6 | 12.1 | 11.3 | 32.5 | 31.1 | 1.4 | — |
| matrix-new/geode | matrix-new/starfall | Prism Cathedral (authored) | Prism Cathedral (authored) | Prism Cathedral (authored, scaled) | 1.6 | 12.3 | 20.5 | 45 | 39.9 | 1.37 | — |
| matrix-new/geode | matrix-new/ionstorm | Arc Prism (rule) | Arc Prism (rule) | Arc Prism (rule) | 1.39 | 12.3 | 30.3 | 57.6 | 47.7 | 1.35 | — |
| matrix-new/emberveil | matrix-new/starfall | Searing Light (rule) | Searing Light (rule) | Searing Light (rule) | 1.54 | 35.8 | 20.5 | 72.8 | 55.8 | 1.29 | — |
| matrix-new/emberveil | matrix-new/ionstorm | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule) | 1.5 | 35.8 | 30.3 | 81.7 | 73.1 | 1.24 | — |
| matrix-new/bloodroot | matrix-new/ionstorm | Arrest (rule) | Arrest (rule) | Arrest (rule) | 1.56 | 53.8 | 30.3 | 94.4 | 103.3 | 1.23 | — |
| matrix-new/mirage | matrix-new/umbra | Phantom Theatre (authored) | Phantom Theatre (authored) | Phantom Theatre (authored, scaled) | 1.6 | 12.4 | 11.3 | 28.2 | 28.5 | 1.2 | — |
| matrix-new/aetherblade | matrix-new/starfall | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.18 | 12.1 | 20.5 | 39 | 35.2 | 1.2 | — |
| matrix-new/crystallineheart | matrix-new/emberveil | Heat Lens (rule) | Heat Lens (rule) | Heat Lens (rule, scaled) | 1.6 | 12.1 | 35.8 | 48.2 | 56.8 | 1.19 | — |
| matrix-new/emberveil | matrix-new/geode | Heat Lens (rule) | Heat Lens (rule) | Heat Lens (rule, scaled) | 1.6 | 35.8 | 12.3 | 56.9 | 55.8 | 1.18 | — |
| matrix-new/emberveil | matrix-new/gale | Firestorm (rule) | Firestorm (rule) | Firestorm (rule, scaled) | 1.6 | 35.8 | 11.3 | 55.1 | 47.7 | 1.17 | — |
| matrix-new/mirage | matrix-new/starfall | Mirage (rule) | Mirage (rule) | Mirage (rule) | 1.18 | 12.4 | 20.5 | 37.1 | 38 | 1.15 | — |
| matrix-new/ionstorm | matrix-new/voidstep | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 30.3 | 11.3 | 47.7 | 44.1 | 1.15 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
