# Balance report — vfx-shots-2

- **pack**: vfx-shots-2
- **presets**: 10
- **sampled**: 10
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 10
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack vfx-shots-2 --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `vfx-shots-2/ink, vfx-shots-2/maelstrom, vfx-shots-2/blades` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 4.85 (spread used for z: 0.79), median mirror win 0.5.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots-2/paper | illusion | 29.5 | 6.63 | 7.93 | 23.21 | 2.93 | 0 | 1 (0.89–1) | 0.64 | 3.88 | overtuned |
| vfx-shots-2/eclipse | blood | 29.5 | 6.48 | 7.78 | 23.31 | 3 | 0 | 1 (0.89–1) | 0.64 | 3.69 | overtuned |
| vfx-shots-2/tempest | storm | 29.5 | 4.45 | 5.35 | 16.31 | 3.05 | 0 | 0.5 (0.33–0.67) | 0.65 | 0.63 | — |
| vfx-shots-2/starfall | cosmic | 29.5 | 4.44 | 5.34 | 16.34 | 3.06 | 0 | 0.5 (0.33–0.67) | 0.67 | 0.62 | — |
| vfx-shots-2/blades | arcane | 29.5 | 4.06 | 4.86 | 14.37 | 2.95 | 0 | 0.5 (0.33–0.67) | 0.43 | 0.02 | — |
| vfx-shots-2/maelstrom | water | 29.5 | 4.04 | 4.84 | 14.38 | 2.97 | 0 | 0.5 (0.33–0.67) | 0.43 | -0.02 | — |
| vfx-shots-2/ink | water | 29.5 | 3.84 | 4.64 | 14.4 | 3.11 | 0 | 0.5 (0.33–0.67) | 0.64 | -0.27 | — |
| vfx-shots-2/sakura | nature | 29.5 | 3.58 | 4.28 | 12.77 | 2.99 | 0 | 0.5 (0.33–0.67) | 0.37 | -0.72 | — |
| vfx-shots-2/horizon | gravity | 29.5 | 3 | 3.6 | 10.78 | 3 | 0 | 0.5 (0.33–0.67) | 0.47 | -1.58 | — |
| vfx-shots-2/glitch | tech | 29.5 | 2.98 | 3.58 | 10.88 | 3.04 | 0 | 0.5 (0.33–0.67) | 0.48 | -1.59 | — |

### Flags

- **vfx-shots-2/eclipse** — overtuned: efficiency z=3.69 > 2 (value/s 7.7818 vs median 4.851)
- **vfx-shots-2/paper** — overtuned: efficiency z=3.879 > 2 (value/s 7.932 vs median 4.851)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| vfx-shots-2/eclipse | cooldown | 1.5 | 2.4 | overtuned: efficiency z=3.69 > 2 (value/s 7.7818 vs median 4.851) |
| vfx-shots-2/eclipse | effects[0].amount | 10 | 6 | overtuned: efficiency z=3.69 > 2 (value/s 7.7818 vs median 4.851) |
| vfx-shots-2/paper | cooldown | 1.5 | 2.45 | overtuned: efficiency z=3.879 > 2 (value/s 7.932 vs median 4.851) |
| vfx-shots-2/paper | effects[0].amount | 10 | 6 | overtuned: efficiency z=3.879 > 2 (value/s 7.932 vs median 4.851) |

## Interaction matrix

45 pairs. Element tiers: authored 3, rule 16, generic 26, incompatible 0. Fusions: 19 ok (5 scaled to budget), 26 refused.

Reactions seen in combo sims: Arcane Amplification ×18, Overgrowth ×4, Storm Conduction ×4, Undertow ×4, Arrest ×2, Celestial Orbit ×2, Overload ×2, Thornblood ×2.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vfx-shots-2/horizon | vfx-shots-2/starfall | Celestial Orbit (authored) | Celestial Orbit (authored) | Celestial Orbit (authored, scaled) | 1.6 | 12.1 | 11.3 | 31.8 | 35.3 | 1.51 | — |
| vfx-shots-2/eclipse | vfx-shots-2/sakura | Thornblood (rule) | Thornblood (rule) | Thornblood (rule, scaled) | 1.6 | 11.3 | 12.7 | 33.7 | 34.3 | 1.43 | — |
| vfx-shots-2/ink | vfx-shots-2/tempest | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 11.2 | 12.7 | 34.2 | 29.3 | 1.43 | — |
| vfx-shots-2/eclipse | vfx-shots-2/tempest | Arrest (rule) | Arrest (rule) | Arrest (rule) | 1.6 | 11.3 | 12.7 | 33.2 | 33.9 | 1.41 | — |
| vfx-shots-2/ink | vfx-shots-2/sakura | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule) | 1.6 | 11.2 | 12.7 | 31.6 | 32.5 | 1.36 | — |
| vfx-shots-2/glitch | vfx-shots-2/tempest | Overload (rule) | Overload (rule) | Overload (rule, scaled) | 1.6 | 11.3 | 12.7 | 32.4 | 29.9 | 1.35 | — |
| vfx-shots-2/horizon | vfx-shots-2/ink | Undertow (rule) | Undertow (rule) | Undertow (rule) | 1.6 | 12.1 | 11.2 | 29.5 | 30.5 | 1.31 | — |
| vfx-shots-2/maelstrom | vfx-shots-2/tempest | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored, scaled) | 1.6 | 12.8 | 12.7 | 32.9 | 30.2 | 1.29 | — |
| vfx-shots-2/maelstrom | vfx-shots-2/sakura | Overgrowth (rule) | Overgrowth (rule) | Overgrowth (rule) | 1.6 | 12.8 | 12.7 | 32.3 | 32.4 | 1.27 | — |
| vfx-shots-2/horizon | vfx-shots-2/maelstrom | Undertow (rule) | Undertow (rule) | Undertow (rule) | 1.6 | 12.1 | 12.8 | 29.8 | 30 | 1.21 | — |
| vfx-shots-2/ink | vfx-shots-2/starfall | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.2 | 11.3 | 24.9 | 25.6 | 1.14 | — |
| vfx-shots-2/glitch | vfx-shots-2/ink | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.3 | 11.2 | 23.3 | 25.5 | 1.14 | — |
| vfx-shots-2/eclipse | vfx-shots-2/starfall | Independent lawful effects (generic) | Independent lawful effects (generic) | refused (generic) | — | 11.3 | 11.3 | 25.7 | 23.1 | 1.13 | — |
| vfx-shots-2/blades | vfx-shots-2/glitch | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.6 | 12.7 | 11.3 | 27.1 | 25.6 | 1.13 | — |
| vfx-shots-2/blades | vfx-shots-2/horizon | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 1.6 | 12.7 | 12.1 | 27.8 | 25.9 | 1.12 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
