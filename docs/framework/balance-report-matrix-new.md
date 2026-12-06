# Balance report — matrix-new

- **pack**: matrix-new
- **presets**: 12
- **sampled**: 12
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 12
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack matrix-new --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `matrix-new/starfall, matrix-new/umbra, matrix-new/aetherblade` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 18.15 (spread used for z: 6.15), median mirror win 0.25.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-new/obsidianwall | earth | 66.8 | 23.57 | 27.97 | 69.81 | 2.5 | 0 | 0.75 (0.3–0.95) | 0.64 | 1.6 | — |
| matrix-new/ionstorm | storm | 84.3 | 21.34 | 22.54 | 68.49 | 3.04 | 0 | 0.75 (0.3–0.95) | 0.62 | 0.71 | — |
| matrix-new/bloodroot | blood | 113.7 | 20.89 | 21.59 | 63.92 | 2.96 | 0 | 0.25 (0.05–0.7) | 0.16 | 0.56 | — |
| matrix-new/voidstep | void | 59.4 | 19.87 | 21.07 | 51.22 | 2.43 | 0 | 0.25 (0.05–0.7) | 0.41 | 0.48 | — |
| matrix-new/gale | wind | 50.2 | 19.21 | 20.51 | 49.35 | 2.41 | 0 | 0.75 (0.3–0.95) | 0.66 | 0.38 | — |
| matrix-new/aetherblade | arcane | 55.3 | 19.25 | 20.45 | 54.58 | 2.67 | 0 | 0.25 (0.05–0.7) | 0.59 | 0.37 | — |
| matrix-new/umbra | shadow | 43.3 | 14.85 | 15.85 | 46.31 | 2.92 | 0 | 0.25 (0.05–0.7) | 0.13 | -0.37 | — |
| matrix-new/starfall | light | 88.9 | 13.45 | 14.25 | 43.02 | 3.02 | 0 | 1 (0.51–1) | 0.66 | -0.63 | — |
| matrix-new/crystallineheart | crystal | 81.4 | 9.03 | 9.53 | 28.42 | 2.98 | 0 | 0.25 (0.05–0.7) | 0.17 | -1.4 | — |
| matrix-new/mirage | illusion | 54.6 | 8.37 | 8.87 | 26.88 | 3.03 | 0 | 0 (0–0.49) | 0 | -1.51 | — |
| matrix-new/geode | crystal | 74 | 8.29 | 8.79 | 27.21 | 3.09 | 0 | 0.25 (0.05–0.7) | 0.17 | -1.52 | — |
| matrix-new/emberveil | fire | 92.8 | 8.42 | 8.72 | 26.85 | 3.08 | 0 | 0.25 (0.05–0.7) | 0.13 | -1.53 | — |

### Flags

No ability crosses a threshold.

## Tuning suggestions (not applied)

None: no ability is flagged.

## Interaction matrix

66 pairs. Element tiers: authored 4, rule 23, generic 36, incompatible 3. Fusions: 27 ok (17 scaled to budget), 39 refused.

Reactions seen in combo sims: Arcane Amplification ×19, Arc Prism ×4, Prism Cathedral ×4, Heat Lens ×3, Arrest ×2, Mirage ×2, Null Sigil ×2, Phantom Theatre ×2, Plasma Arc ×2, Static Squall ×2, Abyss ×1, Cauterise ×1, Firestorm ×1, Magma Seam ×1, Searing Light ×1.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-new/crystallineheart | matrix-new/starfall | Prism Cathedral (authored) | Prism Cathedral (authored) | Prism Cathedral (authored, scaled) | 1.6 | 38.4 | 33.5 | 99.1 | 91.7 | 1.38 | — |
| matrix-new/crystallineheart | matrix-new/ionstorm | Arc Prism (rule) | Arc Prism (rule) | Arc Prism (rule, scaled) | 1.6 | 38.4 | 36 | 100.3 | 93.5 | 1.35 | — |
| matrix-new/aetherblade | matrix-new/voidstep | Null Sigil (authored) | Null Sigil (authored) | Null Sigil (authored, scaled) | 1.6 | 34.2 | 33.5 | 88.2 | 86.1 | 1.3 | — |
| matrix-new/geode | matrix-new/starfall | Prism Cathedral (authored) | Prism Cathedral (authored) | Prism Cathedral (authored, scaled) | 1.6 | 38 | 33.5 | 92.1 | 92.4 | 1.29 | — |
| matrix-new/emberveil | matrix-new/starfall | Searing Light (rule) | Searing Light (rule) | Searing Light (rule, scaled) | 1.6 | 62.3 | 33.5 | 122.7 | 93.7 | 1.28 | — |
| matrix-new/geode | matrix-new/ionstorm | Arc Prism (rule) | Arc Prism (rule) | Arc Prism (rule, scaled) | 1.6 | 38 | 36 | 91.1 | 89.4 | 1.23 | — |
| matrix-new/mirage | matrix-new/umbra | Phantom Theatre (authored) | Phantom Theatre (authored) | Phantom Theatre (authored, scaled) | 1.6 | 37.5 | 28.9 | 79.4 | 81.8 | 1.23 | — |
| matrix-new/bloodroot | matrix-new/ionstorm | Arrest (rule) | Arrest (rule) | Arrest (rule, scaled) | 1.6 | 66.6 | 36 | 112.9 | 125.2 | 1.22 | — |
| matrix-new/crystallineheart | matrix-new/emberveil | Heat Lens (rule) | Heat Lens (rule) | Heat Lens (rule, scaled) | 1.6 | 38.4 | 62.3 | 101.5 | 122.3 | 1.22 | — |
| matrix-new/emberveil | matrix-new/geode | Heat Lens (rule) | Heat Lens (rule) | Heat Lens (rule, scaled) | 1.6 | 62.3 | 38 | 121.2 | 118 | 1.21 | — |
| matrix-new/emberveil | matrix-new/ionstorm | Plasma Arc (rule) | Plasma Arc (rule) | Plasma Arc (rule, scaled) | 1.6 | 62.3 | 36 | 116.6 | 114.2 | 1.19 | — |
| matrix-new/mirage | matrix-new/starfall | Mirage (rule) | Mirage (rule) | Mirage (rule) | 1.58 | 37.5 | 33.5 | 78.3 | 84.3 | 1.19 | — |
| matrix-new/aetherblade | matrix-new/starfall | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.53 | 34.2 | 33.5 | 79.2 | 74.9 | 1.17 | — |
| matrix-new/emberveil | matrix-new/gale | Firestorm (rule) | Firestorm (rule) | Firestorm (rule, scaled) | 1.6 | 62.3 | 29.8 | 107.7 | 94.1 | 1.17 | — |
| matrix-new/ionstorm | matrix-new/voidstep | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 36 | 33.5 | 80.5 | 74.4 | 1.16 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
