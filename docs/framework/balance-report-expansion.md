# Balance report — expansion

- **pack**: expansion
- **presets**: 58
- **sampled**: 58
- **skipped**: 1
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 58
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack expansion --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `matrix-expansion/photon-doppel, matrix-expansion/prism-choir, matrix-expansion/countermand-sigil` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 3.03 (spread used for z: 2), median mirror win 0.5.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-expansion/pressure-inversion | wind | 123.7 | 14.87 | 15.27 | 44.56 | 2.92 | 0 | 1 (0.89–1) | 0.85 | 6.13 | overtuned |
| matrix-expansion/equivalence-engine | gravity | 40.8 | 5.04 | 9.04 | 26.86 | 2.97 | 0 | 0.77 (0.59–0.88) | 0.69 | 3.01 | overtuned |
| matrix-expansion/cinder-crown | fire | 42.6 | 8.12 | 8.52 | 25.35 | 2.98 | 0 | 1 (0.89–1) | 0.76 | 2.75 | overtuned |
| matrix-expansion/borrowed-tomorrow | time | 23.6 | 2.96 | 7.26 | 21.99 | 3.03 | 0 | 0.5 (0.33–0.67) | 0.55 | 2.12 | overtuned |
| matrix-expansion/winters-borrowed-breath | frost | 38.6 | 3.88 | 7.08 | 21.47 | 3.03 | 0 | 0.5 (0.33–0.67) | 0.59 | 2.03 | overtuned |
| matrix-expansion/absolute-zero-thread | frost | 12.8 | 2.59 | 6.59 | 19.54 | 2.97 | 0 | 0.5 (0.33–0.67) | 0.51 | 1.78 | — |
| matrix-expansion/vector-breakwater | force | 18 | 2.52 | 6.52 | 16.77 | 2.57 | 0 | 0.5 (0.33–0.67) | 0.51 | 1.75 | — |
| matrix-expansion/faultwake-bastion | earth | 17.7 | 2.52 | 6.52 | 19.68 | 3.02 | 0 | 0.5 (0.33–0.67) | 0.5 | 1.75 | — |
| matrix-expansion/temporal-mortgage | time | 22.1 | 2.47 | 6.47 | 19.35 | 2.99 | 0 | 0.5 (0.33–0.67) | 0.52 | 1.72 | — |
| matrix-expansion/hematite-arsenal | blood | 21.1 | 5.15 | 5.55 | 16.43 | 2.96 | 0 | 0.58 (0.41–0.74) | 0.66 | 1.26 | — |
| matrix-expansion/combustion-debt | fire | 21.8 | 5.06 | 5.36 | 15.92 | 2.97 | 0 | 0.5 (0.33–0.67) | 0.66 | 1.17 | — |
| matrix-expansion/impact-dividend | force | 21.5 | 2.06 | 5.26 | 15.63 | 2.97 | 0 | 0.5 (0.33–0.67) | 0.37 | 1.12 | — |
| matrix-expansion/symbiotic-exchange | nature | 24.8 | 2.03 | 5.23 | 15.58 | 2.98 | 0 | 0.5 (0.33–0.67) | 0.46 | 1.1 | — |
| matrix-expansion/glacier-bell | frost | 24.8 | 2 | 5.2 | 15.62 | 3.01 | 0 | 0.5 (0.33–0.67) | 0.42 | 1.09 | — |
| matrix-expansion/strata-exchange | earth | 18.4 | 1.97 | 5.17 | 15.64 | 3.02 | 0 | 0.5 (0.33–0.67) | 0.44 | 1.08 | — |
| matrix-expansion/lithic-momentum | earth | 26.6 | 1.96 | 5.16 | 15.4 | 2.99 | 0 | 0.5 (0.33–0.67) | 0.44 | 1.07 | — |
| matrix-expansion/venom-mimicry | poison | 21.8 | 4.46 | 4.76 | 14.58 | 3.06 | 0 | 0.5 (0.33–0.67) | 0.67 | 0.87 | — |
| matrix-expansion/ashen-doppelganger | fire | 21.1 | 4.22 | 4.52 | 13.68 | 3.03 | 0 | 0.5 (0.33–0.67) | 0.62 | 0.75 | — |
| matrix-expansion/vacuum-genesis | cosmic | 38.3 | 4.11 | 4.51 | 13.1 | 2.91 | 0 | 0.5 (0.33–0.67) | 0.58 | 0.74 | — |
| matrix-expansion/hydraulic-marionette | water | 38 | 4.08 | 4.48 | 13.33 | 2.98 | 0 | 0.5 (0.33–0.67) | 0.63 | 0.73 | — |
| matrix-expansion/overtone-spiral | sound | 40.1 | 3.81 | 4.21 | 13.44 | 3.19 | 0 | 0.5 (0.33–0.67) | 0.62 | 0.6 | — |
| matrix-expansion/toxin-evolution | poison | 22.9 | 3.65 | 3.95 | 12.09 | 3.06 | 0 | 0.5 (0.33–0.67) | 0.61 | 0.46 | — |
| matrix-expansion/predatory-canopy | nature | 24.8 | 1.54 | 3.94 | 11.83 | 3.01 | 0 | 0.5 (0.33–0.67) | 0.36 | 0.46 | — |
| matrix-expansion/mass-weft | gravity | 17.1 | 1.52 | 3.92 | 11.73 | 2.99 | 0 | 0.5 (0.33–0.67) | 0.35 | 0.45 | — |
| matrix-expansion/false-victory | illusion | 21.9 | 2.98 | 3.58 | 10.63 | 2.97 | 0 | 0.5 (0.33–0.67) | 0.56 | 0.28 | — |
| matrix-expansion/adaptive-fabricator | tech | 60.3 | 2.95 | 3.25 | 10.15 | 3.12 | 0 | 0.5 (0.33–0.67) | 0.53 | 0.11 | — |
| matrix-expansion/spellwrights-gambit | arcane | 24.8 | 2.59 | 3.09 | 8.91 | 2.88 | 0 | 0.5 (0.33–0.67) | 0.52 | 0.03 | — |
| matrix-expansion/fulminant-relay | storm | 23.8 | 2.56 | 3.06 | 8.97 | 2.93 | 0 | 0.5 (0.33–0.67) | 0.51 | 0.02 | — |
| matrix-expansion/countermand-sigil | arcane | 22.9 | 2.54 | 3.04 | 9.02 | 2.96 | 0 | 0.5 (0.33–0.67) | 0.48 | 0.01 | — |
| matrix-expansion/prism-choir | crystal | 20.3 | 2.51 | 3.01 | 9.19 | 3.05 | 0 | 0.5 (0.33–0.67) | 0.51 | -0.01 | — |
| matrix-expansion/mirage-procession | illusion | 18 | 2.47 | 2.97 | 7.81 | 2.63 | 0 | 0.5 (0.33–0.67) | 0.52 | -0.03 | — |
| matrix-expansion/photon-doppel | light | 21.8 | 2.47 | 2.97 | 8.93 | 3.01 | 0 | 0.5 (0.33–0.67) | 0.51 | -0.03 | — |
| matrix-expansion/tidal-memory | water | 18 | 2.45 | 2.95 | 8.93 | 3.03 | 0 | 0.5 (0.33–0.67) | 0.51 | -0.04 | — |
| matrix-expansion/trajectory-hijack | motion | 25.2 | 2.4 | 2.9 | 9.05 | 3.13 | 0 | 0.5 (0.33–0.67) | 0.52 | -0.07 | — |
| matrix-expansion/heliostat-verdict | light | 24.8 | 2.05 | 2.45 | 7.13 | 2.91 | 0 | 0.5 (0.33–0.67) | 0.41 | -0.29 | — |
| matrix-expansion/refraction-tribunal | crystal | 24.4 | 2.03 | 2.43 | 7.28 | 3 | 0 | 0.5 (0.33–0.67) | 0.46 | -0.3 | — |
| matrix-expansion/spatial-excision | void | 24 | 2.02 | 2.42 | 7.2 | 2.97 | 0 | 0.5 (0.33–0.67) | 0.43 | -0.3 | — |
| matrix-expansion/diamond-remembrance | crystal | 22.9 | 2.02 | 2.42 | 7.24 | 2.99 | 0 | 0.5 (0.33–0.67) | 0.43 | -0.3 | — |
| matrix-expansion/momentum-ledger | motion | 25.2 | 2 | 2.4 | 7.19 | 3 | 0 | 0.5 (0.33–0.67) | 0.33 | -0.31 | — |
| matrix-expansion/skyhook-draft | wind | 17.4 | 1.95 | 2.35 | 7.17 | 3.05 | 0 | 0.5 (0.33–0.67) | 0.4 | -0.34 | — |
| matrix-expansion/daybreak-exposure | light | 22.5 | 1.95 | 2.35 | 7.37 | 3.14 | 0 | 0.5 (0.33–0.67) | 0.44 | -0.34 | — |
| matrix-expansion/umbra-exchange | shadow | 26.1 | 1.57 | 1.87 | 5.38 | 2.88 | 0 | 0.5 (0.33–0.67) | 0.4 | -0.58 | — |
| matrix-expansion/signal-jack | tech | 26.6 | 1.56 | 1.86 | 5.39 | 2.91 | 0 | 0.5 (0.33–0.67) | 0.4 | -0.59 | — |
| matrix-expansion/resonance-theft | sound | 24 | 1.55 | 1.85 | 5.3 | 2.86 | 0 | 0.5 (0.33–0.67) | 0.39 | -0.59 | — |
| matrix-expansion/martyrs-accord | holy | 24.8 | 1.53 | 1.83 | 5.34 | 2.92 | 0 | 0.5 (0.33–0.67) | 0.38 | -0.6 | — |
| matrix-expansion/celestial-cartography | cosmic | 25.7 | 1.49 | 1.79 | 5.52 | 3.08 | 0 | 0.5 (0.33–0.67) | 0.33 | -0.62 | — |
| matrix-expansion/existence-tax | void | 22.1 | 1.49 | 1.79 | 5.34 | 2.98 | 0 | 0.5 (0.33–0.67) | 0.4 | -0.62 | — |
| matrix-expansion/vigil-of-embers | holy | 24.8 | 1.44 | 1.74 | 5.29 | 3.04 | 0 | 0.5 (0.33–0.67) | 0.36 | -0.64 | — |
| matrix-expansion/synaptic-override | storm | 23.2 | 1.39 | 1.69 | 5.37 | 3.17 | 0 | 0.5 (0.33–0.67) | 0.4 | -0.67 | — |
| matrix-expansion/hollow-meridian | void | 17.5 | 1.36 | 1.66 | 5.41 | 3.25 | 0 | 0.5 (0.33–0.67) | 0.36 | -0.68 | — |
| matrix-expansion/absolution | holy | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |
| matrix-expansion/antiphase | sound | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |
| matrix-expansion/inertia-verdict | force | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |
| matrix-expansion/lagrange-trap | gravity | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |
| matrix-expansion/nightshade-inheritance | shadow | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |
| matrix-expansion/paradox-audience | illusion | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |
| matrix-expansion/pulse-covenant | blood | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |
| matrix-expansion/thunderhead-parasite | storm | 0 | 0 | 0 | 0 | — | 0 | 0.5 (0.33–0.67) | 0 | -1.51 | — |

### Flags

- **matrix-expansion/borrowed-tomorrow** — overtuned: efficiency z=2.12 > 2 (value/s 7.2625 vs median 3.026)
- **matrix-expansion/cinder-crown** — overtuned: efficiency z=2.748 > 2 (value/s 8.5156 vs median 3.026)
- **matrix-expansion/equivalence-engine** — overtuned: efficiency z=3.008 > 2 (value/s 9.0352 vs median 3.026)
- **matrix-expansion/pressure-inversion** — overtuned: efficiency z=6.126 > 2 (value/s 15.265 vs median 3.026)
- **matrix-expansion/winters-borrowed-breath** — overtuned: efficiency z=2.028 > 2 (value/s 7.0769 vs median 3.026)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| matrix-expansion/borrowed-tomorrow | cooldown | 3.5 | 8.4 | overtuned: efficiency z=2.12 > 2 (value/s 7.2625 vs median 3.026) |
| matrix-expansion/borrowed-tomorrow | effects[0].amount | 10 | 4 | overtuned: efficiency z=2.12 > 2 (value/s 7.2625 vs median 3.026) |
| matrix-expansion/cinder-crown | cooldown | 6 | 16.9 | overtuned: efficiency z=2.748 > 2 (value/s 8.5156 vs median 3.026) |
| matrix-expansion/cinder-crown | effects[0].amount | 20 | 7 | overtuned: efficiency z=2.748 > 2 (value/s 8.5156 vs median 3.026) |
| matrix-expansion/equivalence-engine | cooldown | 4 | 11.95 | overtuned: efficiency z=3.008 > 2 (value/s 9.0352 vs median 3.026) |
| matrix-expansion/equivalence-engine | effects[0].amount | 20 | 6.5 | overtuned: efficiency z=3.008 > 2 (value/s 9.0352 vs median 3.026) |
| matrix-expansion/pressure-inversion | cooldown | 6 | 24 | overtuned: efficiency z=6.126 > 2 (value/s 15.265 vs median 3.026) |
| matrix-expansion/pressure-inversion | effects[0].amount | 70 | 17.5 | overtuned: efficiency z=6.126 > 2 (value/s 15.265 vs median 3.026) |
| matrix-expansion/winters-borrowed-breath | cooldown | 6 | 14.05 | overtuned: efficiency z=2.028 > 2 (value/s 7.0769 vs median 3.026) |
| matrix-expansion/winters-borrowed-breath | effects[0].amount | 20 | 8.5 | overtuned: efficiency z=2.028 > 2 (value/s 7.0769 vs median 3.026) |

## Interaction matrix

1653 pairs. Element tiers: authored 95, rule 434, generic 1100, incompatible 24. Fusions: 529 ok (257 scaled to budget), 1124 refused.

Reactions seen in combo sims: Arcane Amplification ×178, Unmaking ×36, Crush Shatter ×24, Shatter Rush ×24, Splinter Break ×24, Heat Lens ×18, Magma Seam ×18, Permafrost ×18, Prism Cathedral ×18, Searing Light ×18, Thermal Shock ×18, Abyss ×12, Arc Prism ×12, Blizzard Front ×12, Firestorm ×12, Fracture Chorus ×12, Glacial Bloom ×12, Mirage ×12, Mire ×12, Null Sigil ×12, Plasma Arc ×12, Resonance Fracture ×12, Starless ×12, Superconduct ×12, Tremor ×12, Vapor Dominion ×12, Bloomlight ×11, Living Bastion ×11, Wildfire ×11, Cryo Venom ×10, Toxic Fumes ×10, Blight ×8, Celestial Orbit ×8, Concussive Gust ×8, Contaminated Tide ×8, Crushing Momentum ×8, Dispel Shade ×8, Gravity Slingshot ×8, Miasma Corridor ×8, Overgrowth ×8, Paradox Velocity ×8, Phantom Theatre ×8, Purge ×8, Railspark ×8, Squall ×8, Stalled Gale ×8, Starfall Delay ×8, Static Squall ×8, Storm Conduction ×8, Thunderclap ×8, Undertow ×8, Aegis ×7, Autonomous Bastion ×6, Cauterise ×6, Overload ×6, Arrest ×4, Borrowed Pulse ×4, Sacrificial Sanctuary ×4, Septic Wound ×4, Thornblood ×4.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-expansion/overtone-spiral | matrix-expansion/refraction-tribunal | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 22.9 | 12.8 | 40.6 | 58.8 | 1.65 | — |
| matrix-expansion/nightshade-inheritance | matrix-expansion/spellwrights-gambit | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 0.51 | 0 | 11 | 14.1 | 17.6 | 1.6 | — |
| matrix-expansion/countermand-sigil | matrix-expansion/nightshade-inheritance | Arcane Amplification (rule) | Arcane Amplification (rule) | Arcane Amplification (rule) | 0.57 | 11.1 | 0 | 17.5 | 13.6 | 1.57 | — |
| matrix-expansion/diamond-remembrance | matrix-expansion/overtone-spiral | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 12.8 | 22.9 | 55.3 | 42.3 | 1.55 | — |
| matrix-expansion/nightshade-inheritance | matrix-expansion/vigil-of-embers | Dispel Shade (rule) | Dispel Shade (rule) | Dispel Shade (rule) | 0.78 | 0 | 11.6 | 14 | 17.5 | 1.51 | — |
| matrix-expansion/glacier-bell | matrix-expansion/tidal-memory | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 25.1 | 12.2 | 47.6 | 56.1 | 1.51 | — |
| matrix-expansion/countermand-sigil | matrix-expansion/existence-tax | Null Sigil (authored) | Null Sigil (authored) | Null Sigil (authored) | 1.46 | 11.1 | 12 | 34.8 | 28.4 | 1.5 | — |
| matrix-expansion/mirage-procession | matrix-expansion/nightshade-inheritance | Phantom Theatre (authored) | Phantom Theatre (authored) | Phantom Theatre (authored) | 1.24 | 11.1 | 0 | 16.6 | 16 | 1.5 | — |
| matrix-expansion/pressure-inversion | matrix-expansion/venom-mimicry | Miasma Corridor (authored) | Miasma Corridor (authored) | Miasma Corridor (authored) | 0.97 | 73.7 | 31 | 117.3 | 155.5 | 1.48 | — |
| matrix-expansion/overtone-spiral | matrix-expansion/prism-choir | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 22.9 | 12.9 | 44.5 | 52.7 | 1.47 | — |
| matrix-expansion/existence-tax | matrix-expansion/spellwrights-gambit | Null Sigil (authored) | Null Sigil (authored) | Null Sigil (authored) | 1.33 | 12 | 11 | 29.1 | 33.9 | 1.47 | — |
| matrix-expansion/martyrs-accord | matrix-expansion/nightshade-inheritance | Dispel Shade (rule) | Dispel Shade (rule) | Dispel Shade (rule) | 0.73 | 11.9 | 0 | 17.1 | 15.2 | 1.43 | — |
| matrix-expansion/countermand-sigil | matrix-expansion/spatial-excision | Null Sigil (authored) | Null Sigil (authored) | Null Sigil (authored) | 1.6 | 11.1 | 12.5 | 33.7 | 28.8 | 1.43 | — |
| matrix-expansion/tidal-memory | matrix-expansion/winters-borrowed-breath | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 12.2 | 36.8 | 69.4 | 56.7 | 1.42 | — |
| matrix-expansion/prism-choir | matrix-expansion/resonance-theft | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 12.9 | 11.6 | 34.7 | 32.6 | 1.42 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
