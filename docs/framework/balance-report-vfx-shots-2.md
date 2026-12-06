# Balance report — vfx-shots-2

- **pack**: vfx-shots-2
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 10
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack vfx-shots-2 --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `vfx-shots-2/ink, vfx-shots-2/maelstrom, vfx-shots-2/blades` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 15.38 (spread used for z: 2.14), median mirror win 0.38.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots-2/paper | illusion | 82.2 | 23.21 | 24.51 | 71.48 | 2.92 | 0 | 1 (0.51–1) | 0.69 | 4.26 | overtuned |
| vfx-shots-2/eclipse | blood | 82.2 | 22.69 | 23.99 | 71.85 | 3 | 0 | 1 (0.51–1) | 0.67 | 4.01 | overtuned |
| vfx-shots-2/tempest | storm | 82.2 | 15.56 | 16.46 | 50.35 | 3.06 | 0 | 1 (0.51–1) | 0.7 | 0.5 | — |
| vfx-shots-2/starfall | cosmic | 82.2 | 15.55 | 16.45 | 50.46 | 3.07 | 0 | 1 (0.51–1) | 0.71 | 0.5 | — |
| vfx-shots-2/blades | arcane | 84.3 | 14.63 | 15.43 | 45.5 | 2.95 | 0 | 0 (0–0.49) | 0.35 | 0.02 | — |
| vfx-shots-2/maelstrom | water | 84.3 | 14.53 | 15.33 | 45.54 | 2.97 | 0 | 0 (0–0.49) | 0.36 | -0.02 | — |
| vfx-shots-2/ink | water | 84.3 | 13.81 | 14.61 | 45.59 | 3.12 | 0 | 0.75 (0.3–0.95) | 0.7 | -0.36 | — |
| vfx-shots-2/sakura | nature | 84.3 | 12.87 | 13.57 | 40.52 | 2.99 | 0 | 0 (0–0.49) | 0.41 | -0.84 | — |
| vfx-shots-2/horizon | gravity | 84.3 | 10.79 | 11.39 | 34.12 | 3 | 0 | 0 (0–0.49) | 0.41 | -1.86 | — |
| vfx-shots-2/glitch | tech | 84.3 | 10.74 | 11.34 | 34.49 | 3.04 | 0 | 0 (0–0.49) | 0.45 | -1.88 | — |

### Flags

- **vfx-shots-2/eclipse** — overtuned: efficiency z=4.012 > 2 (value/s 23.9861 vs median 15.383)
- **vfx-shots-2/paper** — overtuned: efficiency z=4.257 > 2 (value/s 24.5121 vs median 15.383)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| vfx-shots-2/eclipse | cooldown | 1.5 | 2.35 | overtuned: efficiency z=4.012 > 2 (value/s 23.9861 vs median 15.383) |
| vfx-shots-2/eclipse | effects[0].amount | 35 | 22.5 | overtuned: efficiency z=4.012 > 2 (value/s 23.9861 vs median 15.383) |
| vfx-shots-2/paper | cooldown | 1.5 | 2.4 | overtuned: efficiency z=4.257 > 2 (value/s 24.5121 vs median 15.383) |
| vfx-shots-2/paper | effects[0].amount | 35 | 22 | overtuned: efficiency z=4.257 > 2 (value/s 24.5121 vs median 15.383) |

## Interaction matrix

45 pairs. Element tiers: authored 3, rule 16, generic 26, incompatible 0. Fusions: 19 ok (5 scaled to budget), 26 refused.

Reactions seen in combo sims: Arcane Amplification ×18, Overgrowth ×4, Storm Conduction ×4, Undertow ×4, Arrest ×2, Celestial Orbit ×2, Overload ×2, Thornblood ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots-2/horizon | vfx-shots-2/starfall | Celestial Orbit (authored) | Celestial Orbit (authored) | Celestial Orbit (authored, scaled) | 1.6 | 38.4 | 34.7 | 93.7 | 102.6 | 1.4 | — |
| vfx-shots-2/ink | vfx-shots-2/tempest | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 35.1 | 39.5 | 104.3 | 89.8 | 1.4 | — |
| vfx-shots-2/glitch | vfx-shots-2/tempest | Overload (rule) | Overload (rule) | Overload (rule, scaled) | 1.6 | 35.5 | 39.5 | 104.5 | 96.2 | 1.39 | — |
| vfx-shots-2/eclipse | vfx-shots-2/sakura | Thornblood (rule) | Thornblood (rule) | Thornblood (rule, scaled) | 1.6 | 34.6 | 40.4 | 94.3 | 96.1 | 1.28 | — |
| vfx-shots-2/maelstrom | vfx-shots-2/tempest | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 41 | 39.5 | 99.7 | 93 | 1.24 | — |
| vfx-shots-2/horizon | vfx-shots-2/ink | Undertow (rule) | Undertow (rule) | Undertow (rule) | 1.6 | 38.4 | 35.1 | 85.6 | 89 | 1.21 | — |
| vfx-shots-2/ink | vfx-shots-2/sakura | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule) | 1.6 | 35.1 | 40.4 | 87.8 | 91 | 1.21 | — |
| vfx-shots-2/eclipse | vfx-shots-2/tempest | Arrest (rule) | Arrest (rule) | Arrest (rule) | 1.6 | 34.6 | 39.5 | 86.2 | 88.6 | 1.2 | — |
| vfx-shots-2/ink | vfx-shots-2/starfall | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 35.1 | 34.7 | 78.4 | 80.6 | 1.16 | — |
| vfx-shots-2/glitch | vfx-shots-2/ink | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 35.5 | 35.1 | 73.5 | 81.4 | 1.16 | — |
| vfx-shots-2/eclipse | vfx-shots-2/starfall | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 34.6 | 34.7 | 79.9 | 71 | 1.15 | — |
| vfx-shots-2/blades | vfx-shots-2/glitch | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.6 | 40.7 | 35.5 | 87.2 | 81.6 | 1.15 | — |
| vfx-shots-2/blades | vfx-shots-2/horizon | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.6 | 40.7 | 38.4 | 89.7 | 82.8 | 1.14 | — |
| vfx-shots-2/blades | vfx-shots-2/eclipse | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.58 | 40.7 | 34.6 | 77.5 | 85.4 | 1.14 | — |
| vfx-shots-2/eclipse | vfx-shots-2/glitch | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 34.6 | 35.5 | 79.4 | 75.8 | 1.13 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
