# Balance report — codex

- **pack**: codex
- **presets**: 152
- **sampled**: 152
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-06T05:10:27.938Z)
- **sources**: measured 152
- **trials**: 4
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack codex --limit 1000 --trials 4 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 4 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `codex/vortexbell, codex/downburst, codex/eventcage` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 22.99 (spread used for z: 3.02), median mirror win 0.75.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| codex/heartstake | blood | 68.5 | 38.27 | 39.67 | 81.15 | 2.05 | 0 | 1 (0.51–1) | 0.73 | 5.53 | overtuned |
| codex/hemorrhage | blood | 77.2 | 35.21 | 36.51 | 94.7 | 2.59 | 0 | 1 (0.51–1) | 0.74 | 4.48 | overtuned |
| codex/solarlash | fire | 47.8 | 34.52 | 35.82 | 64.56 | 1.8 | 0 | 1 (0.51–1) | 0.77 | 4.25 | overtuned |
| codex/baptism | blood | 74 | 34.46 | 35.76 | 108.56 | 3.04 | 0 | 1 (0.51–1) | 0.6 | 4.23 | overtuned |
| codex/bilelance | poison | 51.4 | 32.88 | 34.18 | 66.73 | 1.95 | 0 | 0.75 (0.3–0.95) | 0.62 | 3.71 | overtuned |
| codex/arterial | blood | 47 | 32.32 | 33.62 | 60.17 | 1.79 | 0 | 0.25 (0.05–0.7) | 0.45 | 3.52 | overtuned |
| codex/veinlattice | blood | 98.2 | 31.9 | 32.9 | 99.18 | 3.02 | 0 | 1 (0.51–1) | 0.6 | 3.28 | overtuned |
| codex/clotarmor | blood | 91.7 | 31.67 | 32.67 | 100.87 | 3.09 | 0 | 1 (0.51–1) | 0.6 | 3.21 | overtuned |
| codex/acidchoir | poison | 88.4 | 29.54 | 30.54 | 92.31 | 3.02 | 0 | 0.75 (0.3–0.95) | 0.52 | 2.5 | overtuned |
| codex/impulse | force | 82 | 24.99 | 29.39 | 64.22 | 2.19 | 0 | 1 (0.51–1) | 0.71 | 2.12 | overtuned |
| codex/vitriol | poison | 99.7 | 28.38 | 29.28 | 87.85 | 3 | 0 | 1 (0.51–1) | 0.63 | 2.08 | overtuned |
| codex/sanguine | blood | 56.8 | 27.62 | 28.72 | 88.48 | 3.08 | 0 | 0 (0–0.49) | 0.12 | 1.9 | — |
| codex/sinter | earth | 73.4 | 24 | 28.5 | 66.12 | 2.32 | 0 | 0.75 (0.3–0.95) | 0.8 | 1.83 | — |
| codex/perigee | gravity | 73.4 | 23.86 | 28.46 | 63.57 | 2.23 | 0 | 0.75 (0.3–0.95) | 0.77 | 1.81 | — |
| codex/scarp | earth | 73.4 | 23.9 | 28.4 | 66.37 | 2.34 | 0 | 0.75 (0.3–0.95) | 0.79 | 1.79 | — |
| codex/vectorhalo | force | 82 | 23.83 | 28.23 | 64.12 | 2.27 | 0 | 1 (0.51–1) | 0.7 | 1.74 | — |
| codex/chronowell | time | 74.6 | 23.68 | 28.08 | 68.77 | 2.45 | 0 | 1 (0.51–1) | 0.69 | 1.69 | — |
| codex/keystone | earth | 76.6 | 23.6 | 28.06 | 61.51 | 2.19 | 0 | 1 (0.51–1) | 0.76 | 1.68 | — |
| codex/slingwell | gravity | 80 | 23.35 | 27.81 | 66.12 | 2.38 | 0 | 1 (0.51–1) | 0.77 | 1.6 | — |
| codex/tidebar | gravity | 73.4 | 23.21 | 27.81 | 63.28 | 2.28 | 0 | 0.75 (0.3–0.95) | 0.77 | 1.6 | — |
| codex/tensor | force | 73.4 | 23.17 | 27.57 | 63.08 | 2.29 | 0 | 1 (0.51–1) | 0.78 | 1.52 | — |
| codex/kinethalo | motion | 80 | 25.43 | 26.83 | 57.19 | 2.13 | 0 | 1 (0.51–1) | 0.62 | 1.27 | — |
| codex/tickcage | time | 71.5 | 22.2 | 26.6 | 72.34 | 2.72 | 0 | 1 (0.51–1) | 0.64 | 1.2 | — |
| codex/surgewell | motion | 80 | 25.17 | 26.57 | 57.11 | 2.15 | 0 | 1 (0.51–1) | 0.62 | 1.19 | — |
| codex/latebolt | time | 49.9 | 21.78 | 26.48 | 53.1 | 2.01 | 0 | 1 (0.51–1) | 0.61 | 1.16 | — |
| codex/avalanche | frost | 60.9 | 21.95 | 26.35 | 77.51 | 2.94 | 0 | 1 (0.51–1) | 0.61 | 1.11 | — |
| codex/photonwell | light | 78 | 24.84 | 26.24 | 63.38 | 2.42 | 0 | 1 (0.51–1) | 0.57 | 1.08 | — |
| codex/basalt | earth | 64.5 | 21.69 | 26.09 | 76.72 | 2.94 | 0 | 0 (0–0.49) | 0.06 | 1.03 | — |
| codex/rotor | wind | 78 | 24.43 | 25.83 | 66.3 | 2.57 | 0 | 1 (0.51–1) | 0.55 | 0.94 | — |
| codex/moment | force | 45.7 | 20.93 | 25.63 | 45.34 | 1.77 | 0 | 1 (0.51–1) | 0.59 | 0.87 | — |
| codex/faultchoir | earth | 49.9 | 21.04 | 25.46 | 47.29 | 1.86 | 0 | 0.75 (0.3–0.95) | 0.6 | 0.82 | — |
| codex/whiteout | frost | 44.3 | 20.68 | 25.38 | 74.55 | 2.94 | 0 | 0 (0–0.49) | 0.45 | 0.79 | — |
| codex/nullwell | void | 76.6 | 24.06 | 25.36 | 59.77 | 2.36 | 0 | 1 (0.51–1) | 0.7 | 0.78 | — |
| codex/shearforce | force | 45.7 | 20.58 | 25.28 | 46 | 1.82 | 0 | 1 (0.51–1) | 0.6 | 0.76 | — |
| codex/quartzspire | crystal | 77.2 | 23.73 | 25.03 | 76.06 | 3.04 | 0 | 0.75 (0.3–0.95) | 0.63 | 0.68 | — |
| codex/presslance | force | 45.7 | 20.32 | 25.02 | 45.85 | 1.83 | 0 | 1 (0.51–1) | 0.58 | 0.67 | — |
| codex/quietus | void | 76.6 | 23.71 | 25.01 | 59.59 | 2.38 | 0 | 1 (0.51–1) | 0.71 | 0.67 | — |
| codex/clangor | sound | 80 | 23.7 | 25 | 58.05 | 2.32 | 0 | 1 (0.51–1) | 0.71 | 0.66 | — |
| codex/shardchoir | crystal | 80 | 23.65 | 24.95 | 59.21 | 2.37 | 0 | 1 (0.51–1) | 0.71 | 0.65 | — |
| codex/thornvolley | nature | 52.8 | 20.47 | 24.87 | 72.49 | 2.92 | 0 | 0 (0–0.49) | 0.06 | 0.62 | — |
| codex/manawell | arcane | 78 | 23.28 | 24.58 | 56.83 | 2.31 | 0 | 1 (0.51–1) | 0.68 | 0.53 | — |
| codex/unspire | void | 80 | 23.24 | 24.54 | 54.32 | 2.21 | 0 | 1 (0.51–1) | 0.72 | 0.51 | — |
| codex/feintcage | illusion | 78 | 23.23 | 24.53 | 65.64 | 2.68 | 0 | 1 (0.51–1) | 0.59 | 0.51 | — |
| codex/aureole | light | 71.5 | 23.22 | 24.52 | 64.36 | 2.63 | 0 | 1 (0.51–1) | 0.55 | 0.51 | — |
| codex/lensewell | crystal | 74.6 | 23.21 | 24.51 | 56.54 | 2.31 | 0 | 1 (0.51–1) | 0.67 | 0.5 | — |
| codex/undertow | water | 79.3 | 23.18 | 24.48 | 71.55 | 2.92 | 0 | 0.5 (0.15–0.85) | 0.49 | 0.49 | — |
| codex/mindlattice | illusion | 96.5 | 23.45 | 24.45 | 72.47 | 2.96 | 0 | 0.5 (0.15–0.85) | 0.51 | 0.48 | — |
| codex/mirrorhalo | illusion | 78 | 23.12 | 24.42 | 64.71 | 2.65 | 0 | 1 (0.51–1) | 0.59 | 0.47 | — |
| codex/hardpoint | tech | 74.6 | 23.02 | 24.32 | 57.2 | 2.35 | 0 | 1 (0.51–1) | 0.63 | 0.44 | — |
| codex/quarkspire | cosmic | 80 | 23.01 | 24.31 | 58.44 | 2.4 | 0 | 1 (0.51–1) | 0.64 | 0.44 | — |
| codex/zodiac | cosmic | 74.6 | 22.92 | 24.22 | 56.7 | 2.34 | 0 | 1 (0.51–1) | 0.67 | 0.41 | — |
| codex/duskspire | shadow | 74.6 | 22.91 | 24.21 | 57.07 | 2.36 | 0 | 1 (0.51–1) | 0.68 | 0.4 | — |
| codex/mournhalo | shadow | 71.5 | 22.91 | 24.21 | 61.38 | 2.54 | 0 | 1 (0.51–1) | 0.65 | 0.4 | — |
| codex/geodecage | crystal | 71.5 | 22.9 | 24.2 | 61.43 | 2.54 | 0 | 0.75 (0.3–0.95) | 0.61 | 0.4 | — |
| codex/vowcage | holy | 74.6 | 22.89 | 24.19 | 61.03 | 2.52 | 0 | 1 (0.51–1) | 0.64 | 0.4 | — |
| codex/shearorbit | gravity | 45.7 | 19.78 | 24.18 | 44.29 | 1.83 | 0 | 1 (0.51–1) | 0.63 | 0.39 | — |
| codex/overtone | sound | 80 | 22.85 | 24.15 | 58.95 | 2.44 | 0 | 1 (0.51–1) | 0.7 | 0.39 | — |
| codex/noonblade | light | 45.4 | 22.73 | 24.13 | 37.08 | 1.54 | 0 | 1 (0.51–1) | 0.61 | 0.38 | — |
| codex/hymnwell | holy | 71.5 | 22.79 | 24.09 | 64.48 | 2.68 | 0 | 0.75 (0.3–0.95) | 0.58 | 0.36 | — |
| codex/cometharpoon | cosmic | 62.1 | 22.77 | 24.07 | 50.13 | 2.08 | 0 | 1 (0.51–1) | 0.67 | 0.36 | — |
| codex/latticeflare | light | 71.5 | 22.77 | 24.07 | 64.34 | 2.67 | 0 | 1 (0.51–1) | 0.56 | 0.36 | — |
| codex/calving | frost | 84.3 | 19.66 | 24.04 | 72.05 | 3 | 0 | 0.25 (0.05–0.7) | 0.23 | 0.35 | — |
| codex/censers | holy | 74.6 | 22.69 | 23.99 | 61.42 | 2.56 | 0 | 1 (0.51–1) | 0.64 | 0.33 | — |
| codex/dustmarch | wind | 103.2 | 22.83 | 23.83 | 69.81 | 2.93 | 0 | 0.5 (0.15–0.85) | 0.47 | 0.28 | — |
| codex/orbitpendulum | motion | 45.4 | 22.3 | 23.7 | 36.85 | 1.56 | 0 | 1 (0.51–1) | 0.63 | 0.24 | — |
| codex/darkwell | gravity | 87.5 | 19.22 | 23.62 | 71.98 | 3.05 | 0 | 0 (0–0.49) | 0.33 | 0.21 | — |
| codex/loess | earth | 44.3 | 19.2 | 23.6 | 44.75 | 1.9 | 0 | 1 (0.51–1) | 0.62 | 0.2 | — |
| codex/plumbswing | gravity | 45.7 | 19.2 | 23.6 | 44.17 | 1.87 | 0 | 1 (0.51–1) | 0.62 | 0.2 | — |
| codex/riptide | water | 81.6 | 22.6 | 23.6 | 60.52 | 2.57 | 0 | 1 (0.51–1) | 0.62 | 0.2 | — |
| codex/servopylon | tech | 71.5 | 22.26 | 23.56 | 61.42 | 2.61 | 0 | 1 (0.51–1) | 0.65 | 0.19 | — |
| codex/brine | water | 69.7 | 22.06 | 23.36 | 70.12 | 3 | 0 | 1 (0.51–1) | 0.56 | 0.12 | — |
| codex/whisperwell | sound | 71.5 | 22.01 | 23.31 | 60.1 | 2.58 | 0 | 0.75 (0.3–0.95) | 0.6 | 0.11 | — |
| codex/rewindsnare | time | 74.6 | 18.68 | 23.08 | 69.86 | 3.03 | 0 | 0 (0–0.49) | 0.25 | 0.03 | — |
| codex/mycelium | nature | 47.1 | 18.67 | 23.07 | 69.64 | 3.02 | 0 | 0 (0–0.49) | 0.12 | 0.02 | — |
| codex/falsefloor | illusion | 69.7 | 21.75 | 23.05 | 66.71 | 2.89 | 0 | 1 (0.51–1) | 0.58 | 0.02 | — |
| codex/eventcage | void | 71.5 | 21.7 | 23 | 56.9 | 2.47 | 0 | 0.75 (0.3–0.95) | 0.62 | 0 | — |
| codex/downburst | wind | 70.9 | 21.78 | 22.98 | 57.93 | 2.52 | 0 | 0.25 (0.05–0.7) | 0.27 | 0 | — |
| codex/vortexbell | sound | 78.6 | 21.73 | 22.93 | 57.18 | 2.49 | 0 | 0.5 (0.15–0.85) | 0.55 | -0.02 | — |
| codex/zephyr | wind | 53.7 | 21.6 | 22.9 | 54.5 | 2.38 | 0 | 1 (0.51–1) | 0.54 | -0.03 | — |
| codex/absence | void | 45.7 | 21.49 | 22.89 | 39 | 1.7 | 0 | 0.75 (0.3–0.95) | 0.55 | -0.04 | — |
| codex/prismlie | illusion | 48.4 | 21.33 | 22.63 | 48.23 | 2.13 | 0 | 1 (0.51–1) | 0.53 | -0.12 | — |
| codex/pearltempest | water | 54.3 | 21.22 | 22.52 | 52.53 | 2.33 | 0 | 0 (0–0.49) | 0.36 | -0.16 | — |
| codex/secondself | time | 68.5 | 18.15 | 22.37 | 60.67 | 2.71 | 0 | 0 (0–0.49) | 0.07 | -0.21 | — |
| codex/sirennote | sound | 48.5 | 20.94 | 22.34 | 48.88 | 2.19 | 0 | 0 (0–0.49) | 0.46 | -0.22 | — |
| codex/shearwall | wind | 55.8 | 21.02 | 22.32 | 47.47 | 2.13 | 0 | 0.75 (0.3–0.95) | 0.61 | -0.22 | — |
| codex/riftpendulum | void | 42.5 | 21.01 | 22.31 | 28.77 | 1.29 | 0 | 0.5 (0.15–0.85) | 0.42 | -0.23 | — |
| codex/runemeteor | arcane | 77 | 21.19 | 22.29 | 53.4 | 2.4 | 0 | 0 (0–0.49) | 0.11 | -0.23 | — |
| codex/afterimage | illusion | 45.4 | 20.95 | 22.25 | 39.66 | 1.78 | 0 | 0.5 (0.15–0.85) | 0.52 | -0.24 | — |
| codex/masslance | gravity | 40.4 | 17.75 | 22.15 | 40.2 | 1.82 | 0 | 0.5 (0.15–0.85) | 0.46 | -0.28 | — |
| codex/redshift | cosmic | 44.3 | 20.66 | 22.06 | 39.98 | 1.81 | 0 | 0.5 (0.15–0.85) | 0.49 | -0.31 | — |
| codex/crosscut | wind | 44.3 | 20.56 | 21.96 | 42.66 | 1.94 | 0 | 0 (0–0.49) | 0.45 | -0.34 | — |
| codex/katabatic | wind | 44.3 | 20.54 | 21.94 | 43.37 | 1.98 | 0 | 0 (0–0.49) | 0.45 | -0.35 | — |
| codex/balllightning | storm | 83.3 | 20.98 | 21.88 | 64.05 | 2.93 | 0 | 0.25 (0.05–0.7) | 0.4 | -0.37 | — |
| codex/eclipseneedle | shadow | 48.4 | 20.56 | 21.86 | 50.35 | 2.3 | 0 | 0.5 (0.15–0.85) | 0.47 | -0.38 | — |
| codex/penumbra | shadow | 44.3 | 20.42 | 21.82 | 40.88 | 1.87 | 0 | 0.75 (0.3–0.95) | 0.56 | -0.39 | — |
| codex/vectorlance | motion | 44.3 | 20.36 | 21.76 | 40.82 | 1.88 | 0 | 0 (0–0.49) | 0.47 | -0.41 | — |
| codex/subtone | sound | 44.3 | 20.31 | 21.71 | 40.22 | 1.85 | 0 | 0.75 (0.3–0.95) | 0.5 | -0.42 | — |
| codex/cadence | sound | 44.3 | 20.31 | 21.71 | 40.98 | 1.89 | 0 | 0.75 (0.3–0.95) | 0.56 | -0.43 | — |
| codex/magnetar | cosmic | 44.3 | 20.28 | 21.68 | 37.29 | 1.72 | 0 | 0.75 (0.3–0.95) | 0.57 | -0.43 | — |
| codex/raster | tech | 44.3 | 20.27 | 21.67 | 37.12 | 1.71 | 0 | 0.75 (0.3–0.95) | 0.54 | -0.44 | — |
| codex/nightfall | shadow | 53.7 | 20.32 | 21.62 | 63.62 | 2.94 | 0 | 0.75 (0.3–0.95) | 0.55 | -0.46 | — |
| codex/caustic | light | 44.3 | 20.2 | 21.6 | 40 | 1.85 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.46 | — |
| codex/filament | light | 44.3 | 20.18 | 21.58 | 40.5 | 1.88 | 0 | 0.25 (0.05–0.7) | 0.49 | -0.47 | — |
| codex/reliclash | holy | 44.3 | 20.16 | 21.56 | 43.03 | 2 | 0 | 0 (0–0.49) | 0.47 | -0.48 | — |
| codex/prismfault | crystal | 44.3 | 20.13 | 21.53 | 40.57 | 1.89 | 0 | 0.75 (0.3–0.95) | 0.56 | -0.49 | — |
| codex/shearstep | motion | 44.3 | 20.06 | 21.46 | 41.13 | 1.92 | 0 | 0 (0–0.49) | 0.47 | -0.51 | — |
| codex/glamour | illusion | 44.3 | 19.99 | 21.39 | 42.6 | 1.99 | 0 | 0 (0–0.49) | 0.44 | -0.53 | — |
| codex/leywhip | arcane | 44.3 | 19.97 | 21.37 | 36.29 | 1.7 | 0 | 0.75 (0.3–0.95) | 0.52 | -0.54 | — |
| codex/voidbloom | void | 88.4 | 20.32 | 21.32 | 64.68 | 3.03 | 0 | 0 (0–0.49) | 0.4 | -0.56 | — |
| codex/gimbal | tech | 44.3 | 19.9 | 21.3 | 36.75 | 1.73 | 0 | 0.75 (0.3–0.95) | 0.54 | -0.56 | — |
| codex/glissando | sound | 44.3 | 19.86 | 21.26 | 37.04 | 1.74 | 0 | 0.75 (0.3–0.95) | 0.55 | -0.57 | — |
| codex/slingvolley | motion | 40.4 | 19.33 | 20.73 | 33.04 | 1.59 | 0 | 0.25 (0.05–0.7) | 0.48 | -0.75 | — |
| codex/railgun | tech | 45.8 | 19.4 | 20.7 | 33.03 | 1.6 | 0 | 1 (0.51–1) | 0.91 | -0.76 | — |
| codex/horizon | gravity | 86.4 | 16.39 | 20.63 | 62.46 | 3.03 | 0 | 0 (0–0.49) | 0.17 | -0.78 | — |
| codex/doppel | illusion | 39.1 | 18.99 | 20.39 | 34.6 | 1.7 | 0 | 0 (0–0.49) | 0.43 | -0.86 | — |
| codex/needleglass | crystal | 39.1 | 18.91 | 20.31 | 34.19 | 1.68 | 0 | 0.25 (0.05–0.7) | 0.47 | -0.89 | — |
| codex/glasstide | water | 39.1 | 18.8 | 20.2 | 37.91 | 1.88 | 0 | 0 (0–0.49) | 0.43 | -0.93 | — |
| codex/seedstorm | nature | 46.5 | 15.31 | 19.65 | 35.54 | 1.81 | 0 | 0 (0–0.49) | 0.08 | -1.11 | — |
| codex/pendulum | motion | 54.2 | 18.45 | 19.55 | 37.36 | 1.91 | 0 | 0 (0–0.49) | 0.07 | -1.14 | — |
| codex/hoarfrost | frost | 77.8 | 15.18 | 19.5 | 57.23 | 2.93 | 0 | 0 (0–0.49) | 0.3 | -1.16 | — |
| codex/hollowvolley | void | 40.4 | 18.12 | 19.42 | 31.59 | 1.63 | 0 | 0.5 (0.15–0.85) | 0.5 | -1.18 | — |
| codex/sigilvolley | arcane | 39.1 | 17.87 | 19.17 | 33.65 | 1.76 | 0 | 0 (0–0.49) | 0.44 | -1.27 | — |
| codex/orbitlock | gravity | 76.6 | 14.17 | 18.35 | 54.27 | 2.96 | 0 | 0 (0–0.49) | 0.38 | -1.54 | — |
| codex/harmonic | sound | 69.7 | 17.2 | 18.2 | 54.19 | 2.98 | 0 | 0 (0–0.49) | 0.29 | -1.59 | — |
| codex/facetvolley | crystal | 39.1 | 16.9 | 18.2 | 33.57 | 1.85 | 0 | 0.5 (0.15–0.85) | 0.46 | -1.59 | — |
| codex/umbral | shadow | 57.3 | 16.79 | 17.79 | 43.83 | 2.46 | 0 | 0 (0–0.49) | 0.09 | -1.72 | — |
| codex/briar | nature | 79.3 | 13.44 | 17.44 | 53.42 | 3.06 | 0 | 0 (0–0.49) | 0.35 | -1.84 | — |
| codex/miasma | poison | 75 | 16.88 | 17.38 | 51.66 | 2.97 | 0 | 0 (0–0.49) | 0.36 | -1.86 | — |
| codex/presscage | motion | 76.6 | 16.25 | 17.15 | 51.14 | 2.98 | 0 | 0 (0–0.49) | 0.28 | -1.94 | — |
| codex/sigilgate | arcane | 75.9 | 16.2 | 17.1 | 51.94 | 3.04 | 0 | 0 (0–0.49) | 0.34 | -1.95 | — |
| codex/rimehalo | frost | 64.8 | 12.67 | 16.99 | 51.95 | 3.06 | 0 | 0 (0–0.49) | 0.3 | -1.99 | — |
| codex/venturi | wind | 71.5 | 16.06 | 16.96 | 49.86 | 2.94 | 0 | 0 (0–0.49) | 0.25 | -2 | undertuned |
| codex/reliquarydawn | holy | 78.6 | 15.91 | 16.81 | 51.03 | 3.04 | 0 | 0 (0–0.49) | 0.26 | -2.05 | undertuned |
| codex/noxioushalo | poison | 77.2 | 16.2 | 16.8 | 50.58 | 3.01 | 0 | 0.5 (0.15–0.85) | 0.41 | -2.05 | undertuned |
| codex/bloomcrown | nature | 77.8 | 12.7 | 16.74 | 50.46 | 3.02 | 0 | 0 (0–0.49) | 0.32 | -2.07 | undertuned |
| codex/permafrost | frost | 70.9 | 12.79 | 16.73 | 49.66 | 2.97 | 0 | 0 (0–0.49) | 0.17 | -2.08 | undertuned |
| codex/nebula | cosmic | 73.2 | 14.71 | 15.51 | 48.37 | 3.12 | 0 | 0 (0–0.49) | 0.1 | -2.48 | undertuned |
| codex/bindrune | arcane | 76.6 | 14.48 | 15.28 | 46.35 | 3.03 | 0 | 0 (0–0.49) | 0.39 | -2.56 | undertuned |
| codex/pulsar | cosmic | 63.6 | 14.42 | 15.22 | 42.15 | 2.77 | 0 | 0 (0–0.49) | 0.1 | -2.57 | undertuned |
| codex/haloguillotine | holy | 39.1 | 13.61 | 14.61 | 29.07 | 1.99 | 0 | 0 (0–0.49) | 0.08 | -2.78 | undertuned |
| codex/sporecoffin | poison | 73.4 | 13.71 | 14.21 | 42.81 | 3.01 | 0 | 0 (0–0.49) | 0.2 | -2.91 | undertuned |
| codex/fulgur | storm | 77.8 | 12.91 | 13.61 | 40.55 | 2.98 | 0 | 0 (0–0.49) | 0.36 | -3.11 | undertuned |
| codex/maelstrom | water | 95.4 | 13.38 | 13.38 | 37.85 | 2.83 | 0 | 0 (0–0.49) | 0.31 | -3.19 | undertuned |
| codex/glyphs | arcane | 43.7 | 12.35 | 13.25 | 39.76 | 3 | 0 | 0 (0–0.49) | 0.15 | -3.23 | undertuned |
| codex/plague | poison | 86.9 | 12.25 | 12.65 | 37.98 | 3 | 0 | 0 (0–0.49) | 0.18 | -3.43 | undertuned |
| codex/stasisbell | time | 74 | 8.81 | 12.29 | 37.59 | 3.06 | 0 | 0 (0–0.49) | 0.06 | -3.55 | undertuned |
| codex/hourglass | time | 66.2 | 8.3 | 12.22 | 37.38 | 3.06 | 0 | 0 (0–0.49) | 0.03 | -3.57 | undertuned |
| codex/seraph | holy | 67.4 | 10.13 | 10.73 | 32.34 | 3.02 | 0 | 0 (0–0.49) | 0.05 | -4.07 | undertuned |
| codex/orbital | tech | 88.7 | 8.84 | 9.24 | 28.85 | 3.12 | 0 | 0 (0–0.49) | 0.26 | -4.56 | undertuned |
| codex/wraiths | shadow | 67.4 | 8.66 | 9.16 | 26.49 | 2.89 | 0 | 0 (0–0.49) | 0.14 | -4.59 | undertuned |
| codex/shadepuppet | shadow | 74 | 8.63 | 9.13 | 27.58 | 3.02 | 0 | 0 (0–0.49) | 0.12 | -4.59 | undertuned |
| codex/pollen | nature | 67.4 | 5.15 | 7.55 | 22.42 | 2.97 | 0 | 0 (0–0.49) | 0.02 | -5.12 | undertuned |

### Flags

- **codex/acidchoir** — overtuned: efficiency z=2.503 > 2 (value/s 30.5428 vs median 22.993)
- **codex/arterial** — overtuned: efficiency z=3.523 > 2 (value/s 33.6224 vs median 22.993)
- **codex/baptism** — overtuned: efficiency z=4.23 > 2 (value/s 35.7555 vs median 22.993)
- **codex/bilelance** — overtuned: efficiency z=3.709 > 2 (value/s 34.1814 vs median 22.993)
- **codex/bindrune** — undertuned: efficiency z=-2.558 < -2 (value/s 15.277 vs median 22.993)
- **codex/bloomcrown** — undertuned: efficiency z=-2.074 < -2 (value/s 16.7361 vs median 22.993)
- **codex/clotarmor** — overtuned: efficiency z=3.206 > 2 (value/s 32.6654 vs median 22.993)
- **codex/fulgur** — undertuned: efficiency z=-3.109 < -2 (value/s 13.6132 vs median 22.993)
- **codex/glyphs** — undertuned: efficiency z=-3.23 < -2 (value/s 13.2471 vs median 22.993)
- **codex/haloguillotine** — undertuned: efficiency z=-2.777 < -2 (value/s 14.6146 vs median 22.993)
- **codex/heartstake** — overtuned: efficiency z=5.528 > 2 (value/s 39.6698 vs median 22.993)
- **codex/hemorrhage** — overtuned: efficiency z=4.482 > 2 (value/s 36.5145 vs median 22.993)
- **codex/hourglass** — undertuned: efficiency z=-3.572 < -2 (value/s 12.2157 vs median 22.993)
- **codex/impulse** — overtuned: efficiency z=2.12 > 2 (value/s 29.3881 vs median 22.993)
- **codex/maelstrom** — undertuned: efficiency z=-3.188 < -2 (value/s 13.376 vs median 22.993)
- **codex/nebula** — undertuned: efficiency z=-2.482 < -2 (value/s 15.505 vs median 22.993)
- **codex/noxioushalo** — undertuned: efficiency z=-2.053 < -2 (value/s 16.7994 vs median 22.993)
- **codex/orbital** — undertuned: efficiency z=-4.558 < -2 (value/s 9.2426 vs median 22.993)
- **codex/permafrost** — undertuned: efficiency z=-2.076 < -2 (value/s 16.7291 vs median 22.993)
- **codex/plague** — undertuned: efficiency z=-3.43 < -2 (value/s 12.6458 vs median 22.993)
- **codex/pollen** — undertuned: efficiency z=-5.119 < -2 (value/s 7.5479 vs median 22.993)
- **codex/pulsar** — undertuned: efficiency z=-2.575 < -2 (value/s 15.2243 vs median 22.993)
- **codex/reliquarydawn** — undertuned: efficiency z=-2.048 < -2 (value/s 16.8145 vs median 22.993)
- **codex/seraph** — undertuned: efficiency z=-4.065 < -2 (value/s 10.7277 vs median 22.993)
- **codex/shadepuppet** — undertuned: efficiency z=-4.595 < -2 (value/s 9.1305 vs median 22.993)
- **codex/solarlash** — overtuned: efficiency z=4.253 > 2 (value/s 35.823 vs median 22.993)
- **codex/sporecoffin** — undertuned: efficiency z=-2.912 < -2 (value/s 14.208 vs median 22.993)
- **codex/stasisbell** — undertuned: efficiency z=-3.548 < -2 (value/s 12.2882 vs median 22.993)
- **codex/veinlattice** — overtuned: efficiency z=3.284 > 2 (value/s 32.9008 vs median 22.993)
- **codex/venturi** — undertuned: efficiency z=-2.001 < -2 (value/s 16.9554 vs median 22.993)
- **codex/vitriol** — overtuned: efficiency z=2.083 > 2 (value/s 29.2776 vs median 22.993)
- **codex/wraiths** — undertuned: efficiency z=-4.586 < -2 (value/s 9.1562 vs median 22.993)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| codex/acidchoir | cooldown | 2 | 2.65 | overtuned: efficiency z=2.503 > 2 (value/s 30.5428 vs median 22.993) |
| codex/acidchoir | effects[0].amount | 41 | 31 | overtuned: efficiency z=2.503 > 2 (value/s 30.5428 vs median 22.993) |
| codex/arterial | cooldown | 1.5 | 2.2 | overtuned: efficiency z=3.523 > 2 (value/s 33.6224 vs median 22.993) |
| codex/arterial | effects[0].amount | 31 | 21 | overtuned: efficiency z=3.523 > 2 (value/s 33.6224 vs median 22.993) |
| codex/baptism | cooldown | 1.5 | 2.35 | overtuned: efficiency z=4.23 > 2 (value/s 35.7555 vs median 22.993) |
| codex/baptism | effects[0].amount | 35 | 22.5 | overtuned: efficiency z=4.23 > 2 (value/s 35.7555 vs median 22.993) |
| codex/bilelance | cooldown | 1.5 | 2.25 | overtuned: efficiency z=3.709 > 2 (value/s 34.1814 vs median 22.993) |
| codex/bilelance | effects[0].amount | 32 | 21.5 | overtuned: efficiency z=3.709 > 2 (value/s 34.1814 vs median 22.993) |
| codex/bindrune | cooldown | 1.5 | 1 | undertuned: efficiency z=-2.558 < -2 (value/s 15.277 vs median 22.993) |
| codex/bindrune | effects[0].amount | 36 | 54 | undertuned: efficiency z=-2.558 < -2 (value/s 15.277 vs median 22.993) |
| codex/bloomcrown | cooldown | 1.5 | 1.1 | undertuned: efficiency z=-2.074 < -2 (value/s 16.7361 vs median 22.993) |
| codex/bloomcrown | effects[0].amount | 37 | 51 | undertuned: efficiency z=-2.074 < -2 (value/s 16.7361 vs median 22.993) |
| codex/clotarmor | cooldown | 2 | 2.85 | overtuned: efficiency z=3.206 > 2 (value/s 32.6654 vs median 22.993) |
| codex/clotarmor | effects[0].amount | 46 | 32.5 | overtuned: efficiency z=3.206 > 2 (value/s 32.6654 vs median 22.993) |
| codex/fulgur | cooldown | 1.5 | 0.9 | undertuned: efficiency z=-3.109 < -2 (value/s 13.6132 vs median 22.993) |
| codex/fulgur | effects[0].amount | 37 | 62.5 | undertuned: efficiency z=-3.109 < -2 (value/s 13.6132 vs median 22.993) |
| codex/glyphs | cooldown | 1.5 | 0.85 | undertuned: efficiency z=-3.23 < -2 (value/s 13.2471 vs median 22.993) |
| codex/glyphs | effects[0].amount | 28 | 48.5 | undertuned: efficiency z=-3.23 < -2 (value/s 13.2471 vs median 22.993) |
| codex/haloguillotine | cooldown | 1.5 | 0.95 | undertuned: efficiency z=-2.777 < -2 (value/s 14.6146 vs median 22.993) |
| codex/haloguillotine | effects[0].amount | 27 | 42.5 | undertuned: efficiency z=-2.777 < -2 (value/s 14.6146 vs median 22.993) |
| codex/heartstake | cooldown | 1.5 | 2.6 | overtuned: efficiency z=5.528 > 2 (value/s 39.6698 vs median 22.993) |
| codex/heartstake | effects[0].amount | 37 | 21.5 | overtuned: efficiency z=5.528 > 2 (value/s 39.6698 vs median 22.993) |
| codex/hemorrhage | cooldown | 1.5 | 2.4 | overtuned: efficiency z=4.482 > 2 (value/s 36.5145 vs median 22.993) |
| codex/hemorrhage | effects[0].amount | 36 | 22.5 | overtuned: efficiency z=4.482 > 2 (value/s 36.5145 vs median 22.993) |
| codex/hourglass | cooldown | 1.5 | 0.8 | undertuned: efficiency z=-3.572 < -2 (value/s 12.2157 vs median 22.993) |
| codex/hourglass | effects[0].amount | 34 | 64 | undertuned: efficiency z=-3.572 < -2 (value/s 12.2157 vs median 22.993) |
| codex/impulse | cooldown | 1.5 | 1.9 | overtuned: efficiency z=2.12 > 2 (value/s 29.3881 vs median 22.993) |
| codex/impulse | effects[0].amount | 37 | 29 | overtuned: efficiency z=2.12 > 2 (value/s 29.3881 vs median 22.993) |
| codex/maelstrom | cooldown | 4.5 | 2.6 | undertuned: efficiency z=-3.188 < -2 (value/s 13.376 vs median 22.993) |
| codex/maelstrom | effects[0].amount | 52 | 89.5 | undertuned: efficiency z=-3.188 < -2 (value/s 13.376 vs median 22.993) |
| codex/nebula | cooldown | 1.5 | 1 | undertuned: efficiency z=-2.482 < -2 (value/s 15.505 vs median 22.993) |
| codex/nebula | effects[0].amount | 38 | 56.5 | undertuned: efficiency z=-2.482 < -2 (value/s 15.505 vs median 22.993) |
| codex/noxioushalo | cooldown | 1.5 | 1.1 | undertuned: efficiency z=-2.053 < -2 (value/s 16.7994 vs median 22.993) |
| codex/noxioushalo | effects[0].amount | 36 | 49.5 | undertuned: efficiency z=-2.053 < -2 (value/s 16.7994 vs median 22.993) |
| codex/orbital | cooldown | 4.5 | 1.8 | undertuned: efficiency z=-4.558 < -2 (value/s 9.2426 vs median 22.993) |
| codex/orbital | effects[0].amount | 46 | 114.5 | undertuned: efficiency z=-4.558 < -2 (value/s 9.2426 vs median 22.993) |
| codex/permafrost | cooldown | 1.5 | 1.1 | undertuned: efficiency z=-2.076 < -2 (value/s 16.7291 vs median 22.993) |
| codex/permafrost | effects[0].amount | 36 | 49.5 | undertuned: efficiency z=-2.076 < -2 (value/s 16.7291 vs median 22.993) |
| codex/plague | cooldown | 4.5 | 2.45 | undertuned: efficiency z=-3.43 < -2 (value/s 12.6458 vs median 22.993) |
| codex/plague | effects[0].amount | 45 | 82 | undertuned: efficiency z=-3.43 < -2 (value/s 12.6458 vs median 22.993) |
| codex/pollen | cooldown | 1.5 | 0.5 | undertuned: efficiency z=-5.119 < -2 (value/s 7.5479 vs median 22.993) |
| codex/pollen | effects[0].amount | 34 | 103.5 | undertuned: efficiency z=-5.119 < -2 (value/s 7.5479 vs median 22.993) |
| codex/pulsar | cooldown | 1.5 | 1 | undertuned: efficiency z=-2.575 < -2 (value/s 15.2243 vs median 22.993) |
| codex/pulsar | effects[0].amount | 36 | 54.5 | undertuned: efficiency z=-2.575 < -2 (value/s 15.2243 vs median 22.993) |
| codex/reliquarydawn | cooldown | 1.5 | 1.1 | undertuned: efficiency z=-2.048 < -2 (value/s 16.8145 vs median 22.993) |
| codex/reliquarydawn | effects[0].amount | 36 | 49 | undertuned: efficiency z=-2.048 < -2 (value/s 16.8145 vs median 22.993) |
| codex/seraph | cooldown | 1.5 | 0.7 | undertuned: efficiency z=-4.065 < -2 (value/s 10.7277 vs median 22.993) |
| codex/seraph | effects[0].amount | 34 | 73 | undertuned: efficiency z=-4.065 < -2 (value/s 10.7277 vs median 22.993) |
| codex/shadepuppet | cooldown | 1.5 | 0.6 | undertuned: efficiency z=-4.595 < -2 (value/s 9.1305 vs median 22.993) |
| codex/shadepuppet | effects[0].amount | 35 | 88 | undertuned: efficiency z=-4.595 < -2 (value/s 9.1305 vs median 22.993) |
| codex/solarlash | cooldown | 1.5 | 2.35 | overtuned: efficiency z=4.253 > 2 (value/s 35.823 vs median 22.993) |
| codex/solarlash | effects[0].amount | 31 | 20 | overtuned: efficiency z=4.253 > 2 (value/s 35.823 vs median 22.993) |
| codex/sporecoffin | cooldown | 1.5 | 0.95 | undertuned: efficiency z=-2.912 < -2 (value/s 14.208 vs median 22.993) |
| codex/sporecoffin | effects[0].amount | 36 | 58.5 | undertuned: efficiency z=-2.912 < -2 (value/s 14.208 vs median 22.993) |
| codex/stasisbell | cooldown | 1.5 | 0.8 | undertuned: efficiency z=-3.548 < -2 (value/s 12.2882 vs median 22.993) |
| codex/stasisbell | effects[0].amount | 35 | 65.5 | undertuned: efficiency z=-3.548 < -2 (value/s 12.2882 vs median 22.993) |
| codex/veinlattice | cooldown | 2 | 2.85 | overtuned: efficiency z=3.284 > 2 (value/s 32.9008 vs median 22.993) |
| codex/veinlattice | effects[0].amount | 46 | 32 | overtuned: efficiency z=3.284 > 2 (value/s 32.9008 vs median 22.993) |
| codex/venturi | cooldown | 1.5 | 1.1 | undertuned: efficiency z=-2.001 < -2 (value/s 16.9554 vs median 22.993) |
| codex/venturi | effects[0].amount | 35 | 47.5 | undertuned: efficiency z=-2.001 < -2 (value/s 16.9554 vs median 22.993) |
| codex/vitriol | cooldown | 2 | 2.55 | overtuned: efficiency z=2.083 > 2 (value/s 29.2776 vs median 22.993) |
| codex/vitriol | effects[0].amount | 45 | 35.5 | overtuned: efficiency z=2.083 > 2 (value/s 29.2776 vs median 22.993) |
| codex/wraiths | cooldown | 1.5 | 0.6 | undertuned: efficiency z=-4.586 < -2 (value/s 9.1562 vs median 22.993) |
| codex/wraiths | effects[0].amount | 34 | 85.5 | undertuned: efficiency z=-4.586 < -2 (value/s 9.1562 vs median 22.993) |

## Interaction matrix

11476 pairs. Element tiers: authored 587, rule 2903, generic 7862, incompatible 124. Fusions: 3490 ok (2069 scaled to budget), 7986 refused.

Reactions seen in combo sims: Arcane Amplification ×1882, Unmaking ×297, Crush Shatter ×234, Shatter Rush ×208, Splinter Break ×156, Gravity Slingshot ×144, Thunderclap ×144, Celestial Orbit ×126, Resonance Fracture ×126, Abyss ×114, Null Sigil ×112, Phantom Theatre ×112, Starless ×112, Crushing Momentum ×108, Fracture Chorus ×108, Tremor ×108, Undertow ×108, Stalled Gale ×104, Dispel Shade ×98, Miasma Corridor ×98, Sacrificial Sanctuary ×98, Borrowed Pulse ×97, Paradox Velocity ×97, Blizzard Front ×96, Concussive Gust ×96, Mirage ×96, Railspark ×96, Squall ×96, Septic Wound ×92, Starfall Delay ×88, Purge ×87, Prism Cathedral ×84, Cryo Venom ×82, Aegis ×78, Blight ×78, Thornblood ×78, Contaminated Tide ×77, Autonomous Bastion ×72, Glacial Bloom ×72, Mire ×72, Permafrost ×72, Overgrowth ×67, Bloomlight ×66, Living Bastion ×66, Static Squall ×32, Arc Prism ×28, Arrest ×28, Overload ×24, Storm Conduction ×24, Superconduct ×24, Firestorm ×16, Cauterise ×14, Heat Lens ×14, Toxic Fumes ×13, Magma Seam ×12, Searing Light ×12, Thermal Shock ×12, Vapor Dominion ×12, Wildfire ×11, Plasma Arc ×4.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| codex/facetvolley | codex/overtone | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 31.6 | 35.2 | 110.5 | 89.9 | 1.65 | — |
| codex/needleglass | codex/overtone | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 31.1 | 35.2 | 107 | 90.1 | 1.61 | — |
| codex/harmonic | codex/prismfault | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 32.8 | 31 | 89.2 | 102.6 | 1.61 | — |
| codex/overtone | codex/prismfault | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 35.2 | 31 | 92.4 | 106.1 | 1.6 | — |
| codex/harmonic | codex/needleglass | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 32.8 | 31.1 | 87.5 | 102.4 | 1.6 | — |
| codex/clangor | codex/quartzspire | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 35.8 | 41.4 | 100.9 | 122.4 | 1.59 | — |
| codex/shardchoir | codex/vortexbell | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 38.4 | 38 | 120 | 103.2 | 1.57 | — |
| codex/facetvolley | codex/harmonic | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 31.6 | 32.8 | 101.2 | 87.8 | 1.57 | — |
| codex/overtone | codex/shardchoir | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 35.2 | 38.4 | 104.8 | 115.2 | 1.57 | — |
| codex/clangor | codex/needleglass | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 35.8 | 31.1 | 90 | 103.6 | 1.55 | — |
| codex/maelstrom | codex/permafrost | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored) | 1.46 | 47.6 | 48.5 | 148.8 | 134.2 | 1.55 | — |
| codex/clangor | codex/shardchoir | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 35.8 | 38.4 | 104 | 114.4 | 1.54 | — |
| codex/harmonic | codex/quartzspire | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 32.8 | 41.4 | 103.7 | 114.5 | 1.54 | — |
| codex/prismfault | codex/vortexbell | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 31 | 38 | 106.4 | 94.3 | 1.54 | — |
| codex/quartzspire | codex/vortexbell | Resonance Fracture (authored) | Resonance Fracture (authored) | Resonance Fracture (authored, scaled) | 1.6 | 41.4 | 38 | 122 | 106.6 | 1.54 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
