# Balance report — atelier

- **pack**: atelier
- **presets**: 115
- **sampled**: 115
- **skipped**: 1
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 115
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack atelier --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `matrix-atelier/royal-imprimatur, matrix-atelier/venetian-wink, matrix-atelier/dustwing-migration` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 11.13 (spread used for z: 2.56), median mirror win 0.25.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-atelier/chimneycoil | fire | 51.2 | 18.14 | 18.84 | 55.57 | 2.95 | 0 | 1 (0.51–1) | 0.64 | 3.01 | overtuned |
| matrix-atelier/ruby-diving-bell | blood | 51.7 | 17.58 | 18.28 | 54.06 | 2.96 | 0 | 1 (0.51–1) | 0.63 | 2.79 | overtuned |
| matrix-atelier/carmine-pennon | blood | 55.9 | 17.54 | 18.24 | 55.33 | 3.03 | 0 | 1 (0.51–1) | 0.65 | 2.77 | overtuned |
| matrix-atelier/adder-fan | poison | 55.8 | 16.81 | 17.51 | 52.47 | 3 | 0 | 1 (0.51–1) | 0.6 | 2.49 | overtuned |
| matrix-atelier/pick-and-place | tech | 70.8 | 16.8 | 17.4 | 50.3 | 2.89 | 0 | 1 (0.51–1) | 0.65 | 2.45 | overtuned |
| matrix-atelier/red-seamstress | blood | 46.9 | 16.55 | 17.25 | 51.1 | 2.96 | 0 | 1 (0.51–1) | 0.59 | 2.39 | overtuned |
| matrix-atelier/marrow-lamprey | blood | 43.2 | 16.49 | 17.19 | 52.34 | 3.04 | 0 | 1 (0.51–1) | 0.63 | 2.36 | overtuned |
| matrix-atelier/kilnshutters | fire | 60.8 | 16.28 | 16.88 | 51.6 | 3.06 | 0 | 1 (0.51–1) | 0.65 | 2.24 | overtuned |
| matrix-atelier/ventricle-bellows | blood | 62.6 | 16.02 | 16.62 | 49.59 | 2.99 | 0 | 1 (0.51–1) | 0.67 | 2.14 | overtuned |
| matrix-atelier/bitter-capsule | poison | 61.2 | 15.82 | 16.42 | 50.37 | 3.07 | 0 | 1 (0.51–1) | 0.62 | 2.06 | overtuned |
| matrix-atelier/matchbook | fire | 53.4 | 15.43 | 16.03 | 48.23 | 3.01 | 0 | 1 (0.51–1) | 0.62 | 1.91 | — |
| matrix-atelier/torsion-release | force | 58.6 | 11.32 | 15.84 | 48.93 | 3.09 | 0 | 1 (0.51–1) | 0.54 | 1.84 | — |
| matrix-atelier/brandskipper | fire | 41.8 | 15.04 | 15.64 | 46.98 | 3 | 0 | 1 (0.51–1) | 0.6 | 1.76 | — |
| matrix-atelier/sundew-palms | nature | 59.5 | 11.19 | 15.59 | 45.56 | 2.92 | 0 | 0.25 (0.05–0.7) | 0.5 | 1.74 | — |
| matrix-atelier/slagladle | fire | 51.1 | 14.96 | 15.56 | 47.81 | 3.07 | 0 | 1 (0.51–1) | 0.61 | 1.73 | — |
| matrix-atelier/recoil-brake | force | 53.9 | 11.14 | 15.42 | 46.67 | 3.03 | 0 | 0.75 (0.3–0.95) | 0.54 | 1.67 | — |
| matrix-atelier/vesper-pomander | poison | 53.7 | 14.65 | 15.25 | 45.82 | 3 | 0 | 1 (0.51–1) | 0.58 | 1.61 | — |
| matrix-atelier/coldpleat | frost | 58.8 | 10.37 | 15.01 | 45.34 | 3.02 | 0 | 0.75 (0.3–0.95) | 0.54 | 1.51 | — |
| matrix-atelier/mortarwheel | earth | 63.1 | 10.56 | 14.96 | 44.44 | 2.97 | 0 | 0.25 (0.05–0.7) | 0.48 | 1.5 | — |
| matrix-atelier/leap-second | time | 45.8 | 10.38 | 14.78 | 43.24 | 2.93 | 0 | 0.25 (0.05–0.7) | 0.5 | 1.42 | — |
| matrix-atelier/exposure-strip | time | 45.1 | 10.33 | 14.61 | 43.21 | 2.96 | 0 | 0.75 (0.3–0.95) | 0.52 | 1.36 | — |
| matrix-atelier/brinicles | frost | 56.8 | 9.97 | 14.37 | 43.09 | 3 | 0 | 0.25 (0.05–0.7) | 0.49 | 1.26 | — |
| matrix-atelier/meridian-trial | time | 64.1 | 10.25 | 14.35 | 42.44 | 2.96 | 0 | 0.75 (0.3–0.95) | 0.52 | 1.25 | — |
| matrix-atelier/fulcrum-flip | force | 55.3 | 9.84 | 14.24 | 43.92 | 3.09 | 0 | 0.5 (0.15–0.85) | 0.5 | 1.21 | — |
| matrix-atelier/escapement-bite | time | 49.6 | 9.55 | 13.95 | 42.66 | 3.06 | 0 | 0.5 (0.15–0.85) | 0.49 | 1.1 | — |
| matrix-atelier/cairnfall | earth | 60.1 | 9.5 | 13.8 | 40.81 | 2.96 | 0 | 0.25 (0.05–0.7) | 0.49 | 1.04 | — |
| matrix-atelier/screeabacus | earth | 58.1 | 9.38 | 13.78 | 40.87 | 2.97 | 0 | 0.25 (0.05–0.7) | 0.48 | 1.03 | — |
| matrix-atelier/inversionrain | gravity | 56.6 | 9.23 | 13.63 | 42.55 | 3.12 | 0 | 0 (0–0.49) | 0.45 | 0.97 | — |
| matrix-atelier/rimedial | frost | 60.3 | 9.44 | 13.54 | 41.77 | 3.09 | 0 | 0.5 (0.15–0.85) | 0.51 | 0.94 | — |
| matrix-atelier/monolithcascade | gravity | 44.7 | 9 | 13.4 | 39.19 | 2.92 | 0 | 0 (0–0.49) | 0.42 | 0.89 | — |
| matrix-atelier/samara-return | nature | 46.1 | 9.07 | 13.37 | 39.82 | 2.98 | 0 | 0.25 (0.05–0.7) | 0.48 | 0.88 | — |
| matrix-atelier/taluszipper | earth | 41.1 | 8.59 | 12.99 | 38.56 | 2.97 | 0 | 0 (0–0.49) | 0.43 | 0.73 | — |
| matrix-atelier/bramble-shuttle | nature | 40.6 | 8.58 | 12.98 | 35.08 | 2.7 | 0 | 0 (0–0.49) | 0.42 | 0.72 | — |
| matrix-atelier/iceauger | frost | 46.5 | 8.76 | 12.96 | 40.05 | 3.09 | 0 | 0 (0–0.49) | 0.46 | 0.71 | — |
| matrix-atelier/almanac-fall | time | 45.5 | 8.66 | 12.86 | 39.36 | 3.06 | 0 | 0.25 (0.05–0.7) | 0.46 | 0.67 | — |
| matrix-atelier/cradle-transfer | force | 54.8 | 8.7 | 12.8 | 38.34 | 3 | 0 | 0 (0–0.49) | 0.46 | 0.65 | — |
| matrix-atelier/lemniscate-silk | motion | 62 | 12.09 | 12.79 | 38 | 2.97 | 0 | 1 (0.51–1) | 0.53 | 0.65 | — |
| matrix-atelier/luxweaver | light | 45.1 | 11.77 | 12.57 | 36.94 | 2.94 | 0 | 1 (0.51–1) | 0.53 | 0.56 | — |
| matrix-atelier/caustic-hammer | force | 40.7 | 8.54 | 12.54 | 37.11 | 2.96 | 0 | 0 (0–0.49) | 0.45 | 0.55 | — |
| matrix-atelier/masscalipers | gravity | 51 | 8.53 | 12.53 | 36.81 | 2.94 | 0 | 0 (0–0.49) | 0.47 | 0.55 | — |
| matrix-atelier/slug-script | poison | 44.9 | 11.95 | 12.45 | 37.13 | 2.98 | 0 | 1 (0.51–1) | 0.54 | 0.52 | — |
| matrix-atelier/gall-retort | poison | 40.1 | 11.74 | 12.24 | 36.78 | 3.01 | 0 | 1 (0.51–1) | 0.54 | 0.43 | — |
| matrix-atelier/blank-monument | void | 53.6 | 11.5 | 12.2 | 35.81 | 2.94 | 0 | 0.5 (0.15–0.85) | 0.5 | 0.42 | — |
| matrix-atelier/oakfall-cache | nature | 51.5 | 8.07 | 12.07 | 36.02 | 2.98 | 0 | 0 (0–0.49) | 0.42 | 0.37 | — |
| matrix-atelier/skipjack-trio | motion | 54.8 | 11.23 | 11.93 | 35.37 | 2.97 | 0 | 1 (0.51–1) | 0.53 | 0.31 | — |
| matrix-atelier/raincomb | water | 61.8 | 11.18 | 11.88 | 35.48 | 2.99 | 0 | 0.75 (0.3–0.95) | 0.53 | 0.29 | — |
| matrix-atelier/folio-falcon | arcane | 49.5 | 11.1 | 11.8 | 35.45 | 3 | 0 | 1 (0.51–1) | 0.53 | 0.26 | — |
| matrix-atelier/tidalterrace | gravity | 49.9 | 7.65 | 11.49 | 34.29 | 2.99 | 0 | 0 (0–0.49) | 0.44 | 0.14 | — |
| matrix-atelier/lantern-husks | nature | 45.3 | 7.62 | 11.46 | 33.94 | 2.96 | 0 | 0 (0–0.49) | 0.43 | 0.13 | — |
| matrix-atelier/jacobslift | storm | 53.4 | 10.7 | 11.4 | 35.27 | 3.09 | 0 | 0.75 (0.3–0.95) | 0.51 | 0.11 | — |
| matrix-atelier/gloammoth | shadow | 48.9 | 10.67 | 11.37 | 33.96 | 2.99 | 0 | 0.75 (0.3–0.95) | 0.51 | 0.09 | — |
| matrix-atelier/opal-stairwell | crystal | 61.4 | 10.72 | 11.32 | 34.5 | 3.05 | 0 | 0 (0–0.49) | 0.46 | 0.07 | — |
| matrix-atelier/heliograph | light | 45.5 | 10.59 | 11.29 | 32.82 | 2.91 | 0 | 0.25 (0.05–0.7) | 0.49 | 0.06 | — |
| matrix-atelier/borrowed-faces | illusion | 46.6 | 10.54 | 11.24 | 33.5 | 2.98 | 0 | 0.5 (0.15–0.85) | 0.49 | 0.04 | — |
| matrix-atelier/casting-bones | arcane | 53.6 | 10.61 | 11.21 | 31.49 | 2.81 | 0 | 0 (0–0.49) | 0.45 | 0.03 | — |
| matrix-atelier/chromafold | light | 48.5 | 10.49 | 11.19 | 33.51 | 3 | 0 | 1 (0.51–1) | 0.54 | 0.02 | — |
| matrix-atelier/dustwing-migration | wind | 63.7 | 10.58 | 11.18 | 32.89 | 2.94 | 0 | 0.5 (0.15–0.85) | 0.49 | 0.02 | — |
| matrix-atelier/venetian-wink | illusion | 46.7 | 10.43 | 11.13 | 33.55 | 3.01 | 0 | 0.25 (0.05–0.7) | 0.49 | 0 | — |
| matrix-atelier/royal-imprimatur | arcane | 47.1 | 10.43 | 11.13 | 33.8 | 3.04 | 0 | 0.75 (0.3–0.95) | 0.52 | 0 | — |
| matrix-atelier/trilithon | earth | 40.1 | 7.12 | 11.12 | 32.95 | 2.96 | 0 | 0 (0–0.49) | 0.39 | 0 | — |
| matrix-atelier/vaulting-spar | motion | 48.1 | 10.39 | 11.09 | 33.24 | 3 | 0 | 0.75 (0.3–0.95) | 0.54 | -0.02 | — |
| matrix-atelier/relay-handoff | motion | 45.5 | 10.37 | 11.07 | 32.34 | 2.92 | 0 | 0.75 (0.3–0.95) | 0.52 | -0.02 | — |
| matrix-atelier/optical-checksum | tech | 41.4 | 10.33 | 11.03 | 28.71 | 2.6 | 0 | 0 (0–0.49) | 0.47 | -0.04 | — |
| matrix-atelier/skin-and-rim | sound | 60.8 | 10.42 | 11.02 | 33.88 | 3.08 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.04 | — |
| matrix-atelier/oubliette-reel | void | 58.4 | 10.36 | 10.96 | 32.95 | 3.01 | 0 | 0.75 (0.3–0.95) | 0.51 | -0.07 | — |
| matrix-atelier/rest-scissors | sound | 52.1 | 10.26 | 10.96 | 33.84 | 3.09 | 0 | 0 (0–0.49) | 0.47 | -0.07 | — |
| matrix-atelier/missing-carriage | void | 43.6 | 10.23 | 10.93 | 32.95 | 3.02 | 0 | 0 (0–0.49) | 0.46 | -0.08 | — |
| matrix-atelier/snowshoeprints | frost | 40.7 | 7.09 | 10.85 | 33.03 | 3.05 | 0 | 0 (0–0.49) | 0.41 | -0.11 | — |
| matrix-atelier/banked-slalom | motion | 45.8 | 10.12 | 10.82 | 32.33 | 2.99 | 0 | 0.5 (0.15–0.85) | 0.5 | -0.12 | — |
| matrix-atelier/quill-of-erasure | arcane | 46.9 | 10.06 | 10.76 | 32.88 | 3.06 | 0 | 0.75 (0.3–0.95) | 0.5 | -0.14 | — |
| matrix-atelier/eyewall-iris | wind | 62.1 | 10.06 | 10.66 | 32.69 | 3.07 | 0 | 0.5 (0.15–0.85) | 0.5 | -0.18 | — |
| matrix-atelier/sirocco-bellows | wind | 51.9 | 10.04 | 10.64 | 31.89 | 3 | 0 | 0.25 (0.05–0.7) | 0.46 | -0.19 | — |
| matrix-atelier/spectralbinary | cosmic | 59.4 | 10.01 | 10.61 | 33.12 | 3.12 | 0 | 1 (0.51–1) | 0.53 | -0.2 | — |
| matrix-atelier/painted-ladies | illusion | 53 | 9.99 | 10.59 | 31.49 | 2.97 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.21 | — |
| matrix-atelier/beryl-escapement | crystal | 56.5 | 9.99 | 10.59 | 32.28 | 3.05 | 0 | 0.75 (0.3–0.95) | 0.51 | -0.21 | — |
| matrix-atelier/brimminggrail | holy | 64.7 | 9.96 | 10.56 | 32.88 | 3.11 | 0 | 0.5 (0.15–0.85) | 0.49 | -0.22 | — |
| matrix-atelier/perforator-bed | tech | 50 | 9.86 | 10.56 | 32.87 | 3.11 | 0 | 0.25 (0.05–0.7) | 0.47 | -0.22 | — |
| matrix-atelier/rochelimit | gravity | 42.1 | 6.77 | 10.53 | 32.32 | 3.07 | 0 | 0 (0–0.49) | 0.41 | -0.24 | — |
| matrix-atelier/hollow-spindle | void | 57.5 | 9.64 | 10.24 | 32.15 | 3.14 | 0 | 0 (0–0.49) | 0.49 | -0.35 | — |
| matrix-atelier/nightgnomon | shadow | 60.5 | 9.64 | 10.24 | 31.3 | 3.06 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.35 | — |
| matrix-atelier/thunderstylus | storm | 58.6 | 9.63 | 10.23 | 30.95 | 3.03 | 0 | 0 (0–0.49) | 0.47 | -0.35 | — |
| matrix-atelier/galaxywheel | cosmic | 55.3 | 9.63 | 10.23 | 31.49 | 3.08 | 0 | 0.5 (0.15–0.85) | 0.5 | -0.35 | — |
| matrix-atelier/rotarygap | storm | 60 | 9.53 | 10.13 | 31.19 | 3.08 | 0 | 0.75 (0.3–0.95) | 0.5 | -0.39 | — |
| matrix-atelier/meridian-divider | arcane | 52.8 | 9.45 | 10.05 | 29.36 | 2.92 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.42 | — |
| matrix-atelier/ladleofstars | cosmic | 61.3 | 9.35 | 9.95 | 30.34 | 3.05 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.46 | — |
| matrix-atelier/lanterncrossing | light | 58 | 9.29 | 9.89 | 29.94 | 3.03 | 0 | 0 (0–0.49) | 0.46 | -0.49 | — |
| matrix-atelier/needlecamera | light | 37.2 | 9.11 | 9.81 | 18.21 | 1.86 | 0 | 0.5 (0.15–0.85) | 0.5 | -0.51 | — |
| matrix-atelier/longhound | shadow | 52.1 | 9.17 | 9.77 | 29.64 | 3.04 | 0 | 0 (0–0.49) | 0.47 | -0.53 | — |
| matrix-atelier/pen-plotter | tech | 50.7 | 8.94 | 9.54 | 28.4 | 2.98 | 0 | 0 (0–0.49) | 0.43 | -0.62 | — |
| matrix-atelier/impossible-stair | illusion | 42.8 | 8.92 | 9.52 | 27.85 | 2.93 | 0 | 0 (0–0.49) | 0.42 | -0.63 | — |
| matrix-atelier/negative-keel | void | 44.1 | 8.88 | 9.48 | 28.69 | 3.03 | 0 | 0 (0–0.49) | 0.44 | -0.64 | — |
| matrix-atelier/swallowtail-tack | wind | 45.1 | 8.8 | 9.4 | 28.4 | 3.02 | 0 | 0 (0–0.49) | 0.45 | -0.67 | — |
| matrix-atelier/cellardoor | shadow | 46.8 | 8.8 | 9.4 | 28.55 | 3.04 | 0 | 0 (0–0.49) | 0.47 | -0.68 | — |
| matrix-atelier/vesperscales | holy | 53.8 | 8.77 | 9.37 | 28.32 | 3.02 | 0 | 0 (0–0.49) | 0.45 | -0.69 | — |
| matrix-atelier/pilgrimstairs | holy | 44.3 | 8.76 | 9.36 | 28.39 | 3.03 | 0 | 0 (0–0.49) | 0.45 | -0.69 | — |
| matrix-atelier/nautiluswake | water | 45.1 | 8.72 | 9.32 | 27.59 | 2.96 | 0 | 0 (0–0.49) | 0.45 | -0.71 | — |
| matrix-atelier/upwellingsteps | water | 44.7 | 8.64 | 9.24 | 27.84 | 3.01 | 0 | 0 (0–0.49) | 0.43 | -0.74 | — |
| matrix-atelier/cleavage-keel | crystal | 40.7 | 8.63 | 9.23 | 27.16 | 2.94 | 0 | 0 (0–0.49) | 0.46 | -0.74 | — |
| matrix-atelier/bent-note | sound | 44.7 | 8.59 | 9.19 | 28.53 | 3.11 | 0 | 0 (0–0.49) | 0.47 | -0.76 | — |
| matrix-atelier/heliopausesail | cosmic | 45.8 | 8.56 | 9.16 | 28.04 | 3.06 | 0 | 0 (0–0.49) | 0.46 | -0.77 | — |
| matrix-atelier/livingrubric | holy | 44.7 | 8.52 | 9.12 | 27.65 | 3.03 | 0 | 0 (0–0.49) | 0.45 | -0.79 | — |
| matrix-atelier/violettransit | cosmic | 49.8 | 8.5 | 9.1 | 28.54 | 3.14 | 0 | 0.25 (0.05–0.7) | 0.47 | -0.79 | — |
| matrix-atelier/pedal-reeds | sound | 40.1 | 8.46 | 9.06 | 24.3 | 2.68 | 0 | 0 (0–0.49) | 0.42 | -0.81 | — |
| matrix-atelier/hammered-interval | sound | 59.2 | 8.51 | 9.01 | 27.57 | 3.06 | 0 | 0.25 (0.05–0.7) | 0.46 | -0.83 | — |
| matrix-atelier/amethyst-carillon | crystal | 63.1 | 8.46 | 8.96 | 27.2 | 3.04 | 0 | 0 (0–0.49) | 0.46 | -0.85 | — |
| matrix-atelier/three-card-omen | illusion | 45.2 | 8.32 | 8.92 | 27.34 | 3.07 | 0 | 0 (0–0.49) | 0.44 | -0.86 | — |
| matrix-atelier/packet-switch | tech | 42.1 | 8.2 | 8.8 | 26.99 | 3.07 | 0 | 0 (0–0.49) | 0.44 | -0.91 | — |
| matrix-atelier/thornstitch | shadow | 41.1 | 8.11 | 8.71 | 26.66 | 3.06 | 0 | 0 (0–0.49) | 0.44 | -0.95 | — |
| matrix-atelier/tourmaline-suture | crystal | 40.1 | 8.1 | 8.7 | 23.96 | 2.75 | 0 | 0 (0–0.49) | 0.43 | -0.95 | — |
| matrix-atelier/stormstitch | storm | 41.4 | 8.09 | 8.69 | 26.91 | 3.1 | 0 | 0 (0–0.49) | 0.44 | -0.95 | — |
| matrix-atelier/beadchain | water | 51.6 | 7.88 | 8.38 | 24.39 | 2.91 | 0 | 0 (0–0.49) | 0.43 | -1.07 | — |
| matrix-atelier/mercydoors | holy | 51.9 | 7.82 | 8.32 | 25.53 | 3.07 | 0 | 0 (0–0.49) | 0.44 | -1.09 | — |
| matrix-atelier/fulgurkite | storm | 36.6 | 7.59 | 8.19 | 16.84 | 2.06 | 0 | 0 (0–0.49) | 0.41 | -1.15 | — |
| matrix-atelier/leeward-ladder | wind | 44.9 | 7.54 | 8.04 | 23.74 | 2.95 | 0 | 0 (0–0.49) | 0.41 | -1.2 | — |
| matrix-atelier/scooptide | water | 51.1 | 6.82 | 7.32 | 21.51 | 2.94 | 0 | 0 (0–0.49) | 0.41 | -1.49 | — |

### Flags

- **matrix-atelier/adder-fan** — overtuned: efficiency z=2.488 > 2 (value/s 17.5084 vs median 11.131)
- **matrix-atelier/bitter-capsule** — overtuned: efficiency z=2.063 > 2 (value/s 16.42 vs median 11.131)
- **matrix-atelier/carmine-pennon** — overtuned: efficiency z=2.772 > 2 (value/s 18.237 vs median 11.131)
- **matrix-atelier/chimneycoil** — overtuned: efficiency z=3.007 > 2 (value/s 18.8406 vs median 11.131)
- **matrix-atelier/kilnshutters** — overtuned: efficiency z=2.243 > 2 (value/s 16.8801 vs median 11.131)
- **matrix-atelier/marrow-lamprey** — overtuned: efficiency z=2.364 > 2 (value/s 17.1922 vs median 11.131)
- **matrix-atelier/pick-and-place** — overtuned: efficiency z=2.446 > 2 (value/s 17.4006 vs median 11.131)
- **matrix-atelier/red-seamstress** — overtuned: efficiency z=2.386 > 2 (value/s 17.2486 vs median 11.131)
- **matrix-atelier/ruby-diving-bell** — overtuned: efficiency z=2.787 > 2 (value/s 18.2754 vs median 11.131)
- **matrix-atelier/ventricle-bellows** — overtuned: efficiency z=2.139 > 2 (value/s 16.6154 vs median 11.131)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| matrix-atelier/adder-fan | cooldown | 3.2 | 5.05 | overtuned: efficiency z=2.488 > 2 (value/s 17.5084 vs median 11.131) |
| matrix-atelier/adder-fan | effects[0].amount | 31 | 19.5 | overtuned: efficiency z=2.488 > 2 (value/s 17.5084 vs median 11.131) |
| matrix-atelier/bitter-capsule | cooldown | 3.5 | 5.15 | overtuned: efficiency z=2.063 > 2 (value/s 16.42 vs median 11.131) |
| matrix-atelier/bitter-capsule | effects[0].amount | 35 | 23.5 | overtuned: efficiency z=2.063 > 2 (value/s 16.42 vs median 11.131) |
| matrix-atelier/carmine-pennon | cooldown | 2.9 | 4.75 | overtuned: efficiency z=2.772 > 2 (value/s 18.237 vs median 11.131) |
| matrix-atelier/carmine-pennon | effects[0].amount | 32 | 19.5 | overtuned: efficiency z=2.772 > 2 (value/s 18.237 vs median 11.131) |
| matrix-atelier/chimneycoil | cooldown | 3 | 5.1 | overtuned: efficiency z=3.007 > 2 (value/s 18.8406 vs median 11.131) |
| matrix-atelier/chimneycoil | effects[0].amount | 31 | 18.5 | overtuned: efficiency z=3.007 > 2 (value/s 18.8406 vs median 11.131) |
| matrix-atelier/kilnshutters | cooldown | 3.3 | 5 | overtuned: efficiency z=2.243 > 2 (value/s 16.8801 vs median 11.131) |
| matrix-atelier/kilnshutters | effects[0].amount | 32 | 21 | overtuned: efficiency z=2.243 > 2 (value/s 16.8801 vs median 11.131) |
| matrix-atelier/marrow-lamprey | cooldown | 2.9 | 4.5 | overtuned: efficiency z=2.364 > 2 (value/s 17.1922 vs median 11.131) |
| matrix-atelier/marrow-lamprey | effects[0].amount | 29 | 19 | overtuned: efficiency z=2.364 > 2 (value/s 17.1922 vs median 11.131) |
| matrix-atelier/pick-and-place | cooldown | 3.6 | 5.65 | overtuned: efficiency z=2.446 > 2 (value/s 17.4006 vs median 11.131) |
| matrix-atelier/pick-and-place | effects[0].amount | 41 | 26 | overtuned: efficiency z=2.446 > 2 (value/s 17.4006 vs median 11.131) |
| matrix-atelier/red-seamstress | cooldown | 3.1 | 4.8 | overtuned: efficiency z=2.386 > 2 (value/s 17.2486 vs median 11.131) |
| matrix-atelier/red-seamstress | effects[0].amount | 30 | 19.5 | overtuned: efficiency z=2.386 > 2 (value/s 17.2486 vs median 11.131) |
| matrix-atelier/ruby-diving-bell | cooldown | 3 | 4.95 | overtuned: efficiency z=2.787 > 2 (value/s 18.2754 vs median 11.131) |
| matrix-atelier/ruby-diving-bell | effects[0].amount | 32 | 19.5 | overtuned: efficiency z=2.787 > 2 (value/s 18.2754 vs median 11.131) |
| matrix-atelier/ventricle-bellows | cooldown | 3.4 | 5.1 | overtuned: efficiency z=2.139 > 2 (value/s 16.6154 vs median 11.131) |
| matrix-atelier/ventricle-bellows | effects[0].amount | 35 | 23.5 | overtuned: efficiency z=2.139 > 2 (value/s 16.6154 vs median 11.131) |

## Interaction matrix

6555 pairs. Element tiers: authored 375, rule 1750, generic 4355, incompatible 75. Fusions: 2125 ok (1876 scaled to budget), 4430 refused.

Reactions seen in combo sims: Arcane Amplification ×1013, Unmaking ×150, Shatter Rush ×105, Crush Shatter ×100, Splinter Break ×98, Paradox Velocity ×54, Railspark ×52, Abyss ×50, Arc Prism ×50, Autonomous Bastion ×50, Blight ×50, Blizzard Front ×50, Bloomlight ×50, Borrowed Pulse ×50, Celestial Orbit ×50, Concussive Gust ×50, Dispel Shade ×50, Firestorm ×50, Fracture Chorus ×50, Glacial Bloom ×50, Heat Lens ×50, Living Bastion ×50, Null Sigil ×50, Overgrowth ×50, Phantom Theatre ×50, Purge ×50, Resonance Fracture ×50, Squall ×50, Stalled Gale ×50, Starfall Delay ×50, Starless ×50, Static Squall ×50, Storm Conduction ×50, Superconduct ×50, Thornblood ×50, Thunderclap ×50, Wildfire ×50, Aegis ×49, Contaminated Tide ×49, Mire ×49, Plasma Arc ×49, Thermal Shock ×49, Undertow ×49, Vapor Dominion ×49, Cryo Venom ×48, Miasma Corridor ×48, Overload ×48, Permafrost ×48, Prism Cathedral ×48, Sacrificial Sanctuary ×48, Tremor ×48, Cauterise ×47, Magma Seam ×47, Toxic Fumes ×47, Mirage ×46, Arrest ×45, Searing Light ×45, Crushing Momentum ×44, Gravity Slingshot ×44, Septic Wound ×44.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-atelier/amethyst-carillon | matrix-atelier/hammered-interval | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 34.6 | 35.6 | 112.6 | 95.1 | 1.6 | — |
| matrix-atelier/cleavage-keel | matrix-atelier/skin-and-rim | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 29.5 | 35 | 102.7 | 91.2 | 1.59 | — |
| matrix-atelier/fulgurkite | matrix-atelier/pick-and-place | Overload (rule) | Overload (rule) | Overload (rule, scaled) | 1.6 | 26.7 | 39.5 | 103.8 | 90.1 | 1.57 | — |
| matrix-atelier/amethyst-carillon | matrix-atelier/skin-and-rim | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 34.6 | 35 | 107.4 | 108.9 | 1.56 | — |
| matrix-atelier/cleavage-keel | matrix-atelier/rest-scissors | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 29.5 | 34.9 | 99.9 | 88.5 | 1.55 | — |
| matrix-atelier/beryl-escapement | matrix-atelier/skin-and-rim | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 38 | 35 | 112.6 | 105.1 | 1.54 | — |
| matrix-atelier/jacobslift | matrix-atelier/pick-and-place | Overload (rule) | Overload (rule) | Overload (rule, scaled) | 1.6 | 33.2 | 39.5 | 112 | 99.5 | 1.54 | — |
| matrix-atelier/beadchain | matrix-atelier/iceauger | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 30.6 | 44 | 114.5 | 100.3 | 1.54 | — |
| matrix-atelier/hammered-interval | matrix-atelier/opal-stairwell | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 35.6 | 38.7 | 106.9 | 114.1 | 1.53 | — |
| matrix-atelier/rimedial | matrix-atelier/scooptide | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 46.2 | 28.9 | 97.5 | 115 | 1.53 | — |
| matrix-atelier/amethyst-carillon | matrix-atelier/rest-scissors | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 34.6 | 34.9 | 106.4 | 93.7 | 1.53 | — |
| matrix-atelier/amethyst-carillon | matrix-atelier/bent-note | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 34.6 | 31.6 | 101 | 97.2 | 1.53 | — |
| matrix-atelier/amethyst-carillon | matrix-atelier/pedal-reeds | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 34.6 | 29.6 | 96.4 | 97.5 | 1.52 | — |
| matrix-atelier/skin-and-rim | matrix-atelier/tourmaline-suture | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 35 | 31.7 | 91 | 101.4 | 1.52 | — |
| matrix-atelier/brinicles | matrix-atelier/scooptide | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 47.1 | 28.9 | 92.4 | 114.2 | 1.5 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
