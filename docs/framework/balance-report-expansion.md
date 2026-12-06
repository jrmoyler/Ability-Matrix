# Balance report — expansion

- **pack**: expansion
- **presets**: 58
- **sampled**: 58
- **skipped**: 1
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 58
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack expansion --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `matrix-expansion/hydraulic-marionette, matrix-expansion/momentum-ledger, matrix-expansion/mirage-procession` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 7.52 (spread used for z: 3.12), median mirror win 0.25.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-expansion/borrowed-tomorrow | time | 69.2 | 10.96 | 15.26 | 46.51 | 3.05 | 0 | 1 (0.51–1) | 0.68 | 2.48 | overtuned |
| matrix-expansion/equivalence-engine | gravity | 71.4 | 9.57 | 13.57 | 40.24 | 2.97 | 0 | 1 (0.51–1) | 0.64 | 1.94 | — |
| matrix-expansion/temporal-mortgage | time | 63.3 | 8.89 | 12.89 | 38.45 | 2.98 | 0 | 1 (0.51–1) | 0.57 | 1.72 | — |
| matrix-expansion/cinder-crown | fire | 69.2 | 11.16 | 11.56 | 34.34 | 2.97 | 0 | 1 (0.51–1) | 0.61 | 1.3 | — |
| matrix-expansion/vector-breakwater | force | 42.4 | 7.31 | 11.31 | 28.86 | 2.55 | 0 | 1 (0.51–1) | 0.6 | 1.22 | — |
| matrix-expansion/false-victory | illusion | 61.1 | 10.43 | 11.03 | 32.7 | 2.96 | 0 | 1 (0.51–1) | 0.62 | 1.13 | — |
| matrix-expansion/faultwake-bastion | earth | 39.1 | 6.8 | 10.8 | 32.73 | 3.03 | 0 | 1 (0.51–1) | 0.53 | 1.05 | — |
| matrix-expansion/absolute-zero-thread | frost | 33.4 | 6.72 | 10.72 | 31.61 | 2.95 | 0 | 0.25 (0.05–0.7) | 0.48 | 1.03 | — |
| matrix-expansion/impact-dividend | force | 59.8 | 7.19 | 10.39 | 30.7 | 2.96 | 0 | 0.25 (0.05–0.7) | 0.48 | 0.92 | — |
| matrix-expansion/hematite-arsenal | blood | 55.7 | 9.81 | 10.21 | 29.89 | 2.93 | 0 | 0.75 (0.3–0.95) | 0.51 | 0.86 | — |
| matrix-expansion/winters-borrowed-breath | frost | 64.3 | 6.98 | 10.18 | 30.96 | 3.04 | 0 | 0.5 (0.15–0.85) | 0.51 | 0.85 | — |
| matrix-expansion/symbiotic-exchange | nature | 67.4 | 6.91 | 10.11 | 29.92 | 2.96 | 0 | 0.25 (0.05–0.7) | 0.48 | 0.83 | — |
| matrix-expansion/absolution | holy | 91.7 | 0 | 10 | 10 | 1 | 0 | 0.5 (0.15–0.85) | 0 | 0.79 | — |
| matrix-expansion/glacier-bell | frost | 67.4 | 6.79 | 9.99 | 30.06 | 3.01 | 0 | 0 (0–0.49) | 0.45 | 0.79 | — |
| matrix-expansion/pressure-inversion | wind | 80.2 | 9.34 | 9.74 | 28.45 | 2.92 | 0 | 1 (0.51–1) | 0.54 | 0.71 | — |
| matrix-expansion/countermand-sigil | arcane | 65.3 | 9.15 | 9.65 | 28.56 | 2.96 | 0 | 0.5 (0.15–0.85) | 0.54 | 0.68 | — |
| matrix-expansion/trajectory-hijack | motion | 75.7 | 9.1 | 9.6 | 30.18 | 3.14 | 0 | 1 (0.51–1) | 0.61 | 0.67 | — |
| matrix-expansion/fulminant-relay | storm | 64.6 | 8.7 | 9.2 | 26.89 | 2.92 | 0 | 1 (0.51–1) | 0.58 | 0.54 | — |
| matrix-expansion/photon-doppel | light | 60.8 | 8.63 | 9.13 | 27.5 | 3.01 | 0 | 1 (0.51–1) | 0.61 | 0.52 | — |
| matrix-expansion/lithic-momentum | earth | 62.6 | 5.69 | 8.89 | 26.43 | 2.97 | 0 | 0.25 (0.05–0.7) | 0.49 | 0.44 | — |
| matrix-expansion/spellwrights-gambit | arcane | 63.8 | 8.3 | 8.8 | 25.2 | 2.86 | 0 | 0.75 (0.3–0.95) | 0.58 | 0.41 | — |
| matrix-expansion/combustion-debt | fire | 57.7 | 8.5 | 8.8 | 25.83 | 2.94 | 0 | 1 (0.51–1) | 0.56 | 0.41 | — |
| matrix-expansion/strata-exchange | earth | 42 | 5.53 | 8.73 | 26.51 | 3.04 | 0 | 0 (0–0.49) | 0.45 | 0.39 | — |
| matrix-expansion/venom-mimicry | poison | 59.3 | 7.98 | 8.28 | 25.8 | 3.12 | 0 | 1 (0.51–1) | 0.56 | 0.24 | — |
| matrix-expansion/pulse-covenant | blood | 78.5 | 0 | 8.25 | 8.25 | 1 | 0 | 0.5 (0.15–0.85) | 0 | 0.23 | — |
| matrix-expansion/prism-choir | crystal | 49.3 | 7.53 | 8.03 | 24.57 | 3.06 | 0 | 1 (0.51–1) | 0.53 | 0.16 | — |
| matrix-expansion/vacuum-genesis | cosmic | 63.8 | 7.39 | 7.79 | 22.62 | 2.9 | 0 | 0.25 (0.05–0.7) | 0.52 | 0.09 | — |
| matrix-expansion/ashen-doppelganger | fire | 52.8 | 7.42 | 7.72 | 23.51 | 3.05 | 0 | 0 (0–0.49) | 0.47 | 0.06 | — |
| matrix-expansion/mirage-procession | illusion | 42.4 | 7.15 | 7.65 | 20.18 | 2.64 | 0 | 1 (0.51–1) | 0.72 | 0.04 | — |
| matrix-expansion/momentum-ledger | motion | 70.2 | 7 | 7.4 | 22.17 | 3 | 0 | 0.25 (0.05–0.7) | 0.41 | -0.04 | — |
| matrix-expansion/hydraulic-marionette | water | 60.1 | 6.93 | 7.33 | 21.82 | 2.98 | 0 | 0.5 (0.15–0.85) | 0.5 | -0.06 | — |
| matrix-expansion/tidal-memory | water | 39.8 | 6.61 | 7.11 | 21.56 | 3.03 | 0 | 0.75 (0.3–0.95) | 0.51 | -0.13 | — |
| matrix-expansion/refraction-tribunal | crystal | 64.5 | 6.69 | 7.09 | 21.28 | 3 | 0 | 0.75 (0.3–0.95) | 0.53 | -0.14 | — |
| matrix-expansion/overtone-spiral | sound | 65.2 | 6.68 | 7.08 | 22.61 | 3.2 | 0 | 1 (0.51–1) | 0.53 | -0.14 | — |
| matrix-expansion/predatory-canopy | nature | 55 | 4.15 | 6.55 | 19.71 | 3.01 | 0 | 0 (0–0.49) | 0.32 | -0.31 | — |
| matrix-expansion/mass-weft | gravity | 38 | 4.12 | 6.52 | 19.44 | 2.98 | 0 | 0 (0–0.49) | 0.32 | -0.32 | — |
| matrix-expansion/toxin-evolution | poison | 49 | 5.97 | 6.27 | 19.42 | 3.1 | 0 | 0 (0–0.49) | 0.43 | -0.4 | — |
| matrix-expansion/martyrs-accord | holy | 74.5 | 5.81 | 6.11 | 17.77 | 2.91 | 0 | 0.25 (0.05–0.7) | 0.47 | -0.45 | — |
| matrix-expansion/resonance-theft | sound | 70.3 | 5.75 | 6.05 | 17.18 | 2.84 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.47 | — |
| matrix-expansion/heliostat-verdict | light | 55 | 5.54 | 5.94 | 17.2 | 2.9 | 0 | 0 (0–0.49) | 0.39 | -0.51 | — |
| matrix-expansion/skyhook-draft | wind | 39.7 | 5.47 | 5.87 | 17.92 | 3.05 | 0 | 0 (0–0.49) | 0.38 | -0.53 | — |
| matrix-expansion/spatial-excision | void | 53.2 | 5.47 | 5.87 | 17.39 | 2.97 | 0 | 0 (0–0.49) | 0.41 | -0.53 | — |
| matrix-expansion/daybreak-exposure | light | 51.5 | 5.46 | 5.86 | 18.49 | 3.16 | 0 | 0.25 (0.05–0.7) | 0.46 | -0.54 | — |
| matrix-expansion/diamond-remembrance | crystal | 50.7 | 5.45 | 5.85 | 17.52 | 2.99 | 0 | 0 (0–0.49) | 0.42 | -0.54 | — |
| matrix-expansion/signal-jack | tech | 74 | 5.45 | 5.75 | 16.63 | 2.89 | 0 | 0.25 (0.05–0.7) | 0.41 | -0.57 | — |
| matrix-expansion/vigil-of-embers | holy | 69.2 | 5.03 | 5.33 | 16.26 | 3.05 | 0 | 0 (0–0.49) | 0.36 | -0.7 | — |
| matrix-expansion/umbra-exchange | shadow | 67.2 | 5.02 | 5.32 | 15.23 | 2.86 | 0 | 0 (0–0.49) | 0.43 | -0.71 | — |
| matrix-expansion/synaptic-override | storm | 66.4 | 5.02 | 5.32 | 17 | 3.2 | 0 | 0.25 (0.05–0.7) | 0.48 | -0.71 | — |
| matrix-expansion/adaptive-fabricator | tech | 83 | 4.28 | 4.58 | 14.31 | 3.12 | 0 | 0 (0–0.49) | 0.32 | -0.94 | — |
| matrix-expansion/celestial-cartography | cosmic | 56.9 | 4.03 | 4.33 | 13.37 | 3.09 | 0 | 0 (0–0.49) | 0.31 | -1.02 | — |
| matrix-expansion/existence-tax | void | 47.4 | 3.88 | 4.18 | 12.45 | 2.97 | 0 | 0 (0–0.49) | 0.37 | -1.07 | — |
| matrix-expansion/hollow-meridian | void | 37.6 | 3.54 | 3.84 | 12.63 | 3.29 | 0 | 0 (0–0.49) | 0.32 | -1.18 | — |
| matrix-expansion/antiphase | sound | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.49) | 0 | -2.41 | undertuned, dead |
| matrix-expansion/inertia-verdict | force | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.49) | 0 | -2.41 | undertuned, dead |
| matrix-expansion/lagrange-trap | gravity | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.49) | 0 | -2.41 | undertuned, dead |
| matrix-expansion/nightshade-inheritance | shadow | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.49) | 0 | -2.41 | undertuned, dead |
| matrix-expansion/paradox-audience | illusion | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.49) | 0 | -2.41 | undertuned, dead |
| matrix-expansion/thunderhead-parasite | storm | 0 | 0 | 0 | 0 | — | 0 | 0 (0–0.49) | 0 | -2.41 | undertuned, dead |

### Flags

- **matrix-expansion/antiphase** — undertuned, dead: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525); never chosen by the ability-ai policy in 4 mirror trials
- **matrix-expansion/borrowed-tomorrow** — overtuned: efficiency z=2.483 > 2 (value/s 15.2612 vs median 7.525)
- **matrix-expansion/inertia-verdict** — undertuned, dead: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525); never chosen by the ability-ai policy in 4 mirror trials
- **matrix-expansion/lagrange-trap** — undertuned, dead: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525); never chosen by the ability-ai policy in 4 mirror trials
- **matrix-expansion/nightshade-inheritance** — undertuned, dead: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525); never chosen by the ability-ai policy in 4 mirror trials
- **matrix-expansion/paradox-audience** — undertuned, dead: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525); never chosen by the ability-ai policy in 4 mirror trials
- **matrix-expansion/thunderhead-parasite** — undertuned, dead: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525); never chosen by the ability-ai policy in 4 mirror trials

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| matrix-expansion/antiphase | cooldown | 5.5 | 1.4 | undertuned: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525) |
| matrix-expansion/antiphase | review | — | — | dead: never picked by the policy — check range (5.5s cd, cost 14 mana), targeting and effect value |
| matrix-expansion/borrowed-tomorrow | cooldown | 3.5 | 7.1 | overtuned: efficiency z=2.483 > 2 (value/s 15.2612 vs median 7.525) |
| matrix-expansion/borrowed-tomorrow | effects[0].amount | 37 | 18 | overtuned: efficiency z=2.483 > 2 (value/s 15.2612 vs median 7.525) |
| matrix-expansion/inertia-verdict | cooldown | 5.5 | 1.4 | undertuned: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525) |
| matrix-expansion/inertia-verdict | review | — | — | dead: never picked by the policy — check range (5.5s cd, cost 14 mana), targeting and effect value |
| matrix-expansion/lagrange-trap | cooldown | 5.5 | 1.4 | undertuned: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525) |
| matrix-expansion/lagrange-trap | review | — | — | dead: never picked by the policy — check range (5.5s cd, cost 14 mana), targeting and effect value |
| matrix-expansion/nightshade-inheritance | cooldown | 9 | 2.25 | undertuned: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525) |
| matrix-expansion/nightshade-inheritance | review | — | — | dead: never picked by the policy — check range (9s cd, cost 14 mana), targeting and effect value |
| matrix-expansion/paradox-audience | cooldown | 5.5 | 1.4 | undertuned: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525) |
| matrix-expansion/paradox-audience | review | — | — | dead: never picked by the policy — check range (5.5s cd, cost 14 mana), targeting and effect value |
| matrix-expansion/thunderhead-parasite | cooldown | 7 | 1.75 | undertuned: efficiency z=-2.415 < -2 (value/s 0 vs median 7.525) |
| matrix-expansion/thunderhead-parasite | review | — | — | dead: never picked by the policy — check range (7s cd, cost 14 mana), targeting and effect value |

## Interaction matrix

1653 pairs. Element tiers: authored 95, rule 434, generic 1100, incompatible 24. Fusions: 529 ok (269 scaled to budget), 1124 refused.

Reactions seen in combo sims: Arcane Amplification ×198, Unmaking ×42, Crush Shatter ×36, Splinter Break ×36, Shatter Rush ×24, Arc Prism ×18, Crushing Momentum ×18, Fracture Chorus ×18, Heat Lens ×18, Magma Seam ×18, Mirage ×18, Permafrost ×18, Plasma Arc ×18, Prism Cathedral ×18, Resonance Fracture ×18, Searing Light ×18, Superconduct ×18, Thermal Shock ×18, Tremor ×18, Abyss ×12, Blizzard Front ×12, Celestial Orbit ×12, Concussive Gust ×12, Firestorm ×12, Glacial Bloom ×12, Gravity Slingshot ×12, Mire ×12, Null Sigil ×12, Phantom Theatre ×12, Starless ×12, Static Squall ×12, Storm Conduction ×12, Thunderclap ×12, Undertow ×12, Vapor Dominion ×12, Aegis ×11, Bloomlight ×11, Living Bastion ×11, Wildfire ×11, Autonomous Bastion ×10, Cryo Venom ×10, Overload ×10, Toxic Fumes ×10, Blight ×8, Contaminated Tide ×8, Dispel Shade ×8, Miasma Corridor ×8, Overgrowth ×8, Paradox Velocity ×8, Purge ×8, Railspark ×8, Squall ×8, Stalled Gale ×8, Starfall Delay ×8, Arrest ×6, Cauterise ×6, Borrowed Pulse ×4, Sacrificial Sanctuary ×4, Septic Wound ×4, Thornblood ×4.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-expansion/inertia-verdict | matrix-expansion/lagrange-trap | Crushing Momentum (rule) | Crushing Momentum (rule) | Crushing Momentum (rule) | — | 0 | 0 | 9 | 9 | Infinity | combo-overtuned |
| matrix-expansion/nightshade-inheritance | matrix-expansion/paradox-audience | Phantom Theatre (authored) | Phantom Theatre (authored) | Phantom Theatre (authored) | — | 0 | 0 | 6.3 | 4.3 | Infinity | combo-overtuned |
| matrix-expansion/inertia-verdict | matrix-expansion/signal-jack | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored) | 0.91 | 0 | 34.4 | 65.9 | 46.5 | 1.92 | combo-overtuned |
| matrix-expansion/signal-jack | matrix-expansion/thunderhead-parasite | Overload (rule) | Overload (rule) | Overload (rule) | 1.06 | 34.4 | 0 | 42.7 | 63.6 | 1.85 | combo-overtuned |
| matrix-expansion/antiphase | matrix-expansion/refraction-tribunal | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored) | 1.1 | 0 | 37.8 | 69 | 45.7 | 1.83 | combo-overtuned |
| matrix-expansion/adaptive-fabricator | matrix-expansion/inertia-verdict | Autonomous Bastion (authored) | Autonomous Bastion (authored) | Autonomous Bastion (authored) | 0.92 | 31.3 | 0 | 41.1 | 54.5 | 1.74 | — |
| matrix-expansion/antiphase | matrix-expansion/prism-choir | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored) | 1.38 | 0 | 34.6 | 58.2 | 36.7 | 1.68 | — |
| matrix-expansion/adaptive-fabricator | matrix-expansion/thunderhead-parasite | Overload (rule) | Overload (rule) | Overload (rule) | 1.08 | 31.3 | 0 | 34.2 | 52 | 1.66 | — |
| matrix-expansion/antiphase | matrix-expansion/glacier-bell | Fracture Chorus (rule) | Fracture Chorus (rule) | Fracture Chorus (rule) | 1.13 | 0 | 46.9 | 77.8 | 53.9 | 1.66 | — |
| matrix-expansion/lagrange-trap | matrix-expansion/prism-choir | Crush Shatter (rule) | Crush Shatter (rule) | Crush Shatter (rule) | 1.33 | 0 | 34.6 | 56.7 | 37.1 | 1.64 | — |
| matrix-expansion/inertia-verdict | matrix-expansion/prism-choir | Splinter Break (rule) | Splinter Break (rule) | Splinter Break (rule) | 1.3 | 0 | 34.6 | 56.5 | 40.4 | 1.63 | — |
| matrix-expansion/celestial-cartography | matrix-expansion/lagrange-trap | Celestial Orbit (authored) | Celestial Orbit (authored) | Celestial Orbit (authored) | 1.41 | 27.5 | 0 | 40.9 | 44.6 | 1.62 | — |
| matrix-expansion/lagrange-trap | matrix-expansion/refraction-tribunal | Crush Shatter (rule) | Crush Shatter (rule) | Crush Shatter (rule) | 1.04 | 0 | 37.8 | 61.1 | 39.9 | 1.62 | — |
| matrix-expansion/glacier-bell | matrix-expansion/lagrange-trap | Crush Shatter (rule) | Crush Shatter (rule) | Crush Shatter (rule) | 1.13 | 46.9 | 0 | 58.4 | 74.7 | 1.6 | — |
| matrix-expansion/lagrange-trap | matrix-expansion/vacuum-genesis | Celestial Orbit (authored) | Celestial Orbit (authored) | Celestial Orbit (authored) | 1.32 | 0 | 35.4 | 55.8 | 50.9 | 1.58 | — |

### Flagged pairs

- matrix-expansion/antiphase + matrix-expansion/refraction-tribunal: combo-overtuned (synergy 1.83)
- matrix-expansion/inertia-verdict + matrix-expansion/lagrange-trap: combo-overtuned (synergy Infinity)
- matrix-expansion/inertia-verdict + matrix-expansion/signal-jack: combo-overtuned (synergy 1.92)
- matrix-expansion/nightshade-inheritance + matrix-expansion/paradox-audience: combo-overtuned (synergy Infinity)
- matrix-expansion/signal-jack + matrix-expansion/thunderhead-parasite: combo-overtuned (synergy 1.85)

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
