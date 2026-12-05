# Balance report — codex

- **pack**: codex
- **presets**: 152
- **sampled**: 152
- **skipped**: 0
- **balance**: presets/balance.json (2026-12-05T19:51:09.098Z)
- **sources**: measured 152
- **trials**: 30
- **seed**: 1
- **mode**: realtime
- **command**: node tools/balance-sim.mjs --pack codex --limit 1000 --trials 30 --seed 1

## Per-ability metrics

Seed 1, realtime mode, 30 mirror trials per ability, policy `ability-ai`, mirror = the ability alone vs the 3 abilities nearest the set's median `codex/hoarfrost, codex/doppel, codex/penumbra` (by dummy value/s, trials split between them), so ~0.5 is typical. The duel is close to deterministic, so a near-tie still ends 1.0 or 0.0; damage share (this ability's share of all damage dealt, 0.5 = even) is the continuous reading.
Median value/s 8.44 (spread used for z: 2.6), median mirror win 0.67.

| ability | element | est. power | dummy dps | value/s | 1v3 value/s | AoE × | control uptime | mirror win (CI) | mirror dmg share | z | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| codex/maelstrom | water | 201.7 | 74.84 | 74.84 | 214.66 | 2.87 | 0 | 1 (0.89–1) | 0.93 | 25.57 | overtuned |
| codex/miasma | poison | 133 | 70.49 | 71.79 | 215.72 | 3.01 | 0 | 1 (0.89–1) | 0.89 | 24.4 | overtuned |
| codex/clotarmor | blood | 172.4 | 69.56 | 70.86 | 207.77 | 2.93 | 0 | 1 (0.89–1) | 0.91 | 24.04 | overtuned |
| codex/veinlattice | blood | 184.7 | 69.56 | 70.86 | 214.44 | 3.03 | 0 | 1 (0.89–1) | 0.91 | 24.04 | overtuned |
| codex/prismlie | illusion | 112.9 | 53.31 | 54.61 | 116.21 | 2.13 | 0 | 1 (0.89–1) | 0.86 | 17.78 | overtuned |
| codex/mindlattice | illusion | 142.9 | 45.99 | 47.29 | 141.28 | 2.99 | 0 | 1 (0.89–1) | 0.88 | 14.96 | overtuned |
| codex/noonblade | light | 80.8 | 42.62 | 44.02 | 67.61 | 1.54 | 0 | 1 (0.89–1) | 0.83 | 13.7 | overtuned |
| codex/orbitpendulum | motion | 80.8 | 41.82 | 43.22 | 67.17 | 1.55 | 0 | 1 (0.89–1) | 0.84 | 13.39 | overtuned |
| codex/riftpendulum | void | 80.8 | 39.39 | 40.69 | 64.91 | 1.6 | 0 | 1 (0.89–1) | 0.86 | 12.42 | overtuned |
| codex/afterimage | illusion | 80.8 | 39.29 | 40.59 | 72.35 | 1.78 | 0 | 1 (0.89–1) | 0.85 | 12.38 | overtuned |
| codex/vitriol | poison | 150.5 | 39.63 | 40.53 | 121.61 | 3 | 0 | 1 (0.89–1) | 0.83 | 12.36 | overtuned |
| codex/eclipseneedle | shadow | 86 | 38.54 | 39.84 | 91.87 | 2.31 | 0 | 1 (0.89–1) | 0.85 | 12.09 | overtuned |
| codex/dustmarch | wind | 113.8 | 32.78 | 34.08 | 100.56 | 2.95 | 0 | 1 (0.89–1) | 0.86 | 9.87 | overtuned |
| codex/zephyr | wind | 78.4 | 32.73 | 34.03 | 80.97 | 2.38 | 0 | 1 (0.89–1) | 0.84 | 9.85 | overtuned |
| codex/acidchoir | poison | 66.8 | 31.28 | 32.58 | 98.14 | 3.01 | 0 | 1 (0.89–1) | 0.84 | 9.3 | overtuned |
| codex/heartstake | blood | 40.1 | 26.29 | 27.69 | 57.19 | 2.07 | 0 | 1 (0.89–1) | 0.88 | 7.41 | overtuned |
| codex/voidbloom | void | 86.4 | 25.7 | 27 | 81.51 | 3.02 | 0 | 1 (0.89–1) | 0.83 | 7.15 | overtuned |
| codex/bilelance | poison | 34.2 | 25.06 | 26.36 | 51.65 | 1.96 | 0 | 1 (0.89–1) | 0.8 | 6.9 | overtuned |
| codex/baptism | blood | 45.5 | 24.86 | 26.16 | 79.23 | 3.03 | 0 | 1 (0.89–1) | 0.79 | 6.83 | overtuned |
| codex/hemorrhage | blood | 46.3 | 24.36 | 25.66 | 67.76 | 2.64 | 0 | 1 (0.89–1) | 0.8 | 6.63 | overtuned |
| codex/balllightning | storm | 91.8 | 23.31 | 24.21 | 70.86 | 2.93 | 0 | 1 (0.89–1) | 0.9 | 6.07 | overtuned |
| codex/solarlash | fire | 19.1 | 20.95 | 22.25 | 40.33 | 1.81 | 0 | 1 (0.89–1) | 0.77 | 5.32 | overtuned |
| codex/darkwell | gravity | 69.2 | 17.62 | 22.04 | 67.85 | 3.08 | 0 | 1 (0.89–1) | 0.81 | 5.24 | overtuned |
| codex/sanguine | blood | 36.8 | 20.69 | 21.79 | 66.77 | 3.07 | 0 | 1 (0.89–1) | 0.85 | 5.14 | overtuned |
| codex/riptide | water | 57.8 | 19.67 | 20.97 | 46.89 | 2.24 | 0 | 1 (0.89–1) | 0.8 | 4.83 | overtuned |
| codex/arterial | blood | 18.8 | 18.54 | 19.84 | 35.89 | 1.81 | 0 | 1 (0.89–1) | 0.74 | 4.39 | overtuned |
| codex/whiteout | frost | 32.2 | 14.26 | 18.96 | 55.79 | 2.94 | 0 | 1 (0.89–1) | 0.65 | 4.05 | overtuned |
| codex/orbital | tech | 78 | 17.63 | 18.53 | 57.44 | 3.1 | 0 | 0.83 (0.66–0.93) | 0.61 | 3.89 | overtuned |
| codex/avalanche | frost | 39.5 | 13.3 | 17.7 | 52.17 | 2.95 | 0 | 1 (0.89–1) | 0.74 | 3.57 | overtuned |
| codex/calving | frost | 50.6 | 10.92 | 15.3 | 45.87 | 3 | 0 | 1 (0.89–1) | 0.9 | 2.64 | overtuned |
| codex/undertow | water | 48.8 | 13.25 | 14.55 | 42.55 | 2.93 | 0 | 1 (0.89–1) | 0.68 | 2.35 | overtuned |
| codex/quartzspire | crystal | 46.3 | 13.19 | 14.49 | 43.99 | 3.04 | 0 | 1 (0.89–1) | 0.71 | 2.33 | overtuned |
| codex/nightfall | shadow | 38.8 | 13.11 | 14.41 | 42.43 | 2.95 | 0 | 1 (0.89–1) | 0.74 | 2.3 | overtuned |
| codex/secondself | time | 40.1 | 9.81 | 14.03 | 38.06 | 2.71 | 0 | 1 (0.89–1) | 0.7 | 2.15 | overtuned |
| codex/runemeteor | arcane | 44 | 11.15 | 12.25 | 29.38 | 2.4 | 0 | 1 (0.89–1) | 0.72 | 1.47 | overtuned |
| codex/pendulum | motion | 34.2 | 10.85 | 11.95 | 22.84 | 1.91 | 0 | 1 (0.89–1) | 0.71 | 1.35 | overtuned |
| codex/latebolt | time | 20 | 7.03 | 11.73 | 23.84 | 2.03 | 0 | 0.83 (0.66–0.93) | 0.56 | 1.27 | — |
| codex/moment | force | 18.8 | 6.98 | 11.68 | 21.78 | 1.87 | 0 | 0.67 (0.49–0.81) | 0.53 | 1.25 | — |
| codex/plague | poison | 78 | 11.25 | 11.65 | 35 | 3 | 0 | 0.85 (0.68–0.94) | 0.57 | 1.24 | — |
| codex/shearforce | force | 18.8 | 6.86 | 11.56 | 22 | 1.9 | 0 | 0.67 (0.49–0.81) | 0.53 | 1.2 | — |
| codex/presslance | force | 18.8 | 6.77 | 11.47 | 21.95 | 1.91 | 0 | 0.67 (0.49–0.81) | 0.54 | 1.17 | — |
| codex/perigee | gravity | 25.7 | 6.63 | 11.23 | 25.46 | 2.27 | 0 | 0.83 (0.66–0.93) | 0.69 | 1.07 | overtuned |
| codex/faultchoir | earth | 20 | 6.79 | 11.21 | 22.37 | 2 | 0 | 0.17 (0.07–0.34) | 0.42 | 1.07 | — |
| codex/sinter | earth | 25.7 | 6.67 | 11.17 | 26.38 | 2.36 | 0 | 0.67 (0.49–0.81) | 0.59 | 1.05 | — |
| codex/chronowell | time | 26.8 | 6.76 | 11.16 | 27.79 | 2.49 | 0 | 0.23 (0.12–0.41) | 0.5 | 1.05 | — |
| codex/impulse | force | 28 | 6.75 | 11.15 | 24.8 | 2.22 | 0 | 0.87 (0.7–0.95) | 0.58 | 1.05 | — |
| codex/scarp | earth | 25.7 | 6.64 | 11.14 | 26.45 | 2.38 | 0 | 0.67 (0.49–0.81) | 0.58 | 1.04 | — |
| codex/tidebar | gravity | 25.7 | 6.45 | 11.05 | 25.38 | 2.3 | 0 | 0.83 (0.66–0.93) | 0.69 | 1 | overtuned |
| codex/loess | earth | 18.8 | 6.62 | 11.02 | 22.77 | 2.07 | 0 | 0.17 (0.07–0.34) | 0.43 | 1 | — |
| codex/keystone | earth | 26.8 | 6.56 | 11.02 | 24.58 | 2.23 | 0 | 0.83 (0.66–0.93) | 0.61 | 0.99 | overtuned |
| codex/thornvolley | nature | 20 | 6.6 | 11 | 32.32 | 2.94 | 0 | 0.27 (0.14–0.44) | 0.48 | 0.99 | — |
| codex/shearorbit | gravity | 18.8 | 6.59 | 10.99 | 21.23 | 1.93 | 0 | 0.17 (0.07–0.34) | 0.42 | 0.99 | — |
| codex/basalt | earth | 24.4 | 6.57 | 10.97 | 32.45 | 2.96 | 0 | 0.23 (0.12–0.41) | 0.46 | 0.98 | — |
| codex/pulsar | cosmic | 38.2 | 9.95 | 10.95 | 26.67 | 2.44 | 0 | 1 (0.89–1) | 0.72 | 0.97 | overtuned |
| codex/slingwell | gravity | 28 | 6.49 | 10.95 | 26.3 | 2.4 | 0 | 0.88 (0.72–0.96) | 0.62 | 0.97 | overtuned |
| codex/umbral | shadow | 36.2 | 9.88 | 10.88 | 26.77 | 2.46 | 0 | 0.98 (0.86–1) | 0.71 | 0.94 | overtuned |
| codex/vectorhalo | force | 28 | 6.44 | 10.84 | 24.77 | 2.29 | 0 | 0.83 (0.66–0.93) | 0.58 | 0.93 | — |
| codex/mycelium | nature | 20 | 6.44 | 10.84 | 32.66 | 3.01 | 0 | 0.27 (0.14–0.44) | 0.49 | 0.92 | — |
| codex/tensor | force | 25.7 | 6.44 | 10.84 | 24.89 | 2.3 | 0 | 0.67 (0.49–0.81) | 0.53 | 0.92 | — |
| codex/plumbswing | gravity | 18.8 | 6.4 | 10.8 | 21.19 | 1.96 | 0 | 0.17 (0.07–0.34) | 0.42 | 0.91 | — |
| codex/tickcage | time | 25.7 | 6.34 | 10.74 | 29.24 | 2.72 | 0 | 0.23 (0.12–0.41) | 0.48 | 0.89 | — |
| codex/masslance | gravity | 18.8 | 6.34 | 10.74 | 21.28 | 1.98 | 0 | 0.17 (0.07–0.34) | 0.42 | 0.89 | — |
| codex/seedstorm | nature | 19.1 | 5.6 | 10.06 | 18.56 | 1.85 | 0 | 0.17 (0.07–0.34) | 0.54 | 0.63 | — |
| codex/rewindsnare | time | 27.5 | 5.49 | 9.89 | 29.87 | 3.02 | 0 | 0.17 (0.07–0.34) | 0.52 | 0.56 | — |
| codex/noxioushalo | poison | 27 | 8.35 | 8.95 | 26.89 | 3.01 | 0 | 0.92 (0.77–0.97) | 0.62 | 0.2 | overtuned |
| codex/fulgur | storm | 45.5 | 7.89 | 8.69 | 26.15 | 3.01 | 0 | 1 (0.89–1) | 0.73 | 0.1 | overtuned |
| codex/rimehalo | frost | 27.5 | 4.37 | 8.69 | 26.41 | 3.04 | 0 | 0.17 (0.07–0.34) | 0.42 | 0.1 | — |
| codex/horizon | gravity | 29.5 | 4.43 | 8.67 | 26.16 | 3.02 | 0 | 0.65 (0.47–0.79) | 0.65 | 0.09 | — |
| codex/absence | void | 18.8 | 7.16 | 8.56 | 14.6 | 1.71 | 0 | 0.83 (0.66–0.93) | 0.59 | 0.05 | — |
| codex/nebula | cosmic | 41.8 | 7.74 | 8.54 | 26.6 | 3.11 | 0 | 0.83 (0.66–0.93) | 0.47 | 0.04 | — |
| codex/redshift | cosmic | 18.8 | 7.12 | 8.52 | 15.49 | 1.82 | 0 | 0.5 (0.33–0.67) | 0.5 | 0.03 | — |
| codex/photonwell | light | 28 | 7.1 | 8.5 | 20.54 | 2.42 | 0 | 1 (0.89–1) | 0.63 | 0.02 | overtuned |
| codex/crosscut | wind | 18.8 | 7.09 | 8.49 | 16.55 | 1.95 | 0 | 0.83 (0.66–0.93) | 0.52 | 0.02 | — |
| codex/katabatic | wind | 18.8 | 7.08 | 8.48 | 16.79 | 1.98 | 0 | 0.77 (0.59–0.88) | 0.51 | 0.02 | — |
| codex/kinethalo | motion | 28 | 7.06 | 8.46 | 18.05 | 2.13 | 0 | 1 (0.89–1) | 0.64 | 0.01 | overtuned |
| codex/penumbra | shadow | 18.8 | 7.04 | 8.44 | 15.8 | 1.87 | 0 | 0.67 (0.49–0.81) | 0.55 | 0 | — |
| codex/doppel | illusion | 17.7 | 7.03 | 8.43 | 14.32 | 1.7 | 0 | 0.33 (0.19–0.51) | 0.46 | 0 | — |
| codex/hoarfrost | frost | 26.6 | 4.1 | 8.42 | 24.92 | 2.96 | 0 | 0.5 (0.33–0.67) | 0.49 | 0 | — |
| codex/vectorlance | motion | 18.8 | 7.02 | 8.42 | 15.78 | 1.87 | 0 | 0.83 (0.66–0.93) | 0.57 | 0 | — |
| codex/needleglass | crystal | 18.8 | 7 | 8.4 | 15.32 | 1.82 | 0 | 0.5 (0.33–0.67) | 0.5 | -0.01 | — |
| codex/subtone | sound | 18.8 | 7 | 8.4 | 15.57 | 1.85 | 0 | 0.5 (0.33–0.67) | 0.5 | -0.01 | — |
| codex/cadence | sound | 18.8 | 7 | 8.4 | 15.83 | 1.88 | 0 | 0.67 (0.49–0.81) | 0.56 | -0.01 | — |
| codex/magnetar | cosmic | 18.8 | 6.99 | 8.39 | 14.43 | 1.72 | 0 | 0.67 (0.49–0.81) | 0.56 | -0.02 | — |
| codex/surgewell | motion | 28 | 6.99 | 8.39 | 18.03 | 2.15 | 0 | 1 (0.89–1) | 0.64 | -0.02 | overtuned |
| codex/raster | tech | 18.8 | 6.99 | 8.39 | 14.37 | 1.71 | 0 | 0.83 (0.66–0.93) | 0.58 | -0.02 | — |
| codex/sirennote | sound | 20 | 6.98 | 8.38 | 18.29 | 2.18 | 0 | 0.83 (0.66–0.93) | 0.51 | -0.02 | — |
| codex/rotor | wind | 28 | 6.98 | 8.38 | 21.51 | 2.57 | 0 | 0.67 (0.49–0.81) | 0.55 | -0.02 | — |
| codex/caustic | light | 18.8 | 6.97 | 8.37 | 15.5 | 1.85 | 0 | 0.83 (0.66–0.93) | 0.56 | -0.03 | — |
| codex/glasstide | water | 17.7 | 6.96 | 8.36 | 15.68 | 1.88 | 0 | 0.17 (0.07–0.34) | 0.46 | -0.03 | — |
| codex/filament | light | 18.8 | 6.96 | 8.36 | 15.67 | 1.88 | 0 | 0.83 (0.66–0.93) | 0.56 | -0.03 | — |
| codex/reliclash | holy | 18.8 | 6.95 | 8.35 | 16.67 | 2 | 0 | 0.33 (0.19–0.51) | 0.48 | -0.03 | — |
| codex/prismfault | crystal | 18.8 | 6.94 | 8.34 | 15.69 | 1.88 | 0 | 0.67 (0.49–0.81) | 0.55 | -0.04 | — |
| codex/shearstep | motion | 18.8 | 6.92 | 8.32 | 15.89 | 1.91 | 0 | 0.83 (0.66–0.93) | 0.57 | -0.04 | — |
| codex/slingvolley | motion | 17.7 | 6.9 | 8.3 | 13.21 | 1.59 | 0 | 0.33 (0.19–0.51) | 0.47 | -0.05 | — |
| codex/glamour | illusion | 18.8 | 6.89 | 8.29 | 16.52 | 1.99 | 0 | 0.83 (0.66–0.93) | 0.52 | -0.06 | — |
| codex/leywhip | arcane | 18.8 | 6.89 | 8.29 | 14.09 | 1.7 | 0 | 0.83 (0.66–0.93) | 0.59 | -0.06 | — |
| codex/gimbal | tech | 18.8 | 6.86 | 8.26 | 14.24 | 1.72 | 0 | 0.83 (0.66–0.93) | 0.58 | -0.07 | — |
| codex/glissando | sound | 18.8 | 6.85 | 8.25 | 14.35 | 1.74 | 0 | 0.83 (0.66–0.93) | 0.58 | -0.07 | — |
| codex/orbitlock | gravity | 27.5 | 4.05 | 8.23 | 24.46 | 2.97 | 0 | 0.17 (0.07–0.34) | 0.39 | -0.08 | undertuned |
| codex/nullwell | void | 26.8 | 6.68 | 7.98 | 18.84 | 2.36 | 0 | 0.27 (0.14–0.44) | 0.53 | -0.17 | — |
| codex/manawell | arcane | 28 | 6.65 | 7.95 | 18.45 | 2.32 | 0 | 0.35 (0.21–0.53) | 0.54 | -0.19 | — |
| codex/feintcage | illusion | 28 | 6.64 | 7.94 | 21.26 | 2.68 | 0 | 0.38 (0.23–0.56) | 0.53 | -0.19 | — |
| codex/aureole | light | 25.7 | 6.64 | 7.94 | 20.89 | 2.63 | 0 | 0.17 (0.07–0.34) | 0.49 | -0.19 | — |
| codex/pearltempest | water | 21.1 | 6.63 | 7.93 | 18.55 | 2.34 | 0 | 0.27 (0.14–0.44) | 0.53 | -0.19 | — |
| codex/lensewell | crystal | 26.8 | 6.63 | 7.93 | 18.37 | 2.32 | 0 | 0.23 (0.12–0.41) | 0.53 | -0.19 | — |
| codex/sigilvolley | arcane | 17.7 | 6.62 | 7.92 | 13.91 | 1.76 | 0 | 0.17 (0.07–0.34) | 0.48 | -0.2 | — |
| codex/mirrorhalo | illusion | 28 | 6.61 | 7.91 | 20.99 | 2.66 | 0 | 0.37 (0.22–0.54) | 0.54 | -0.2 | — |
| codex/quietus | void | 26.8 | 6.59 | 7.89 | 18.79 | 2.38 | 0 | 0.3 (0.17–0.48) | 0.53 | -0.21 | — |
| codex/clangor | sound | 28 | 6.58 | 7.88 | 18.36 | 2.33 | 0 | 0.4 (0.25–0.58) | 0.54 | -0.21 | — |
| codex/hardpoint | tech | 26.8 | 6.58 | 7.88 | 18.56 | 2.36 | 0 | 0.17 (0.07–0.34) | 0.52 | -0.22 | — |
| codex/shardchoir | crystal | 28 | 6.57 | 7.87 | 18.68 | 2.37 | 0 | 0.37 (0.22–0.54) | 0.54 | -0.22 | — |
| codex/zodiac | cosmic | 26.8 | 6.55 | 7.85 | 18.41 | 2.35 | 0 | 0.27 (0.14–0.44) | 0.53 | -0.23 | — |
| codex/duskspire | shadow | 26.8 | 6.55 | 7.85 | 18.52 | 2.36 | 0 | 0.23 (0.12–0.41) | 0.53 | -0.23 | — |
| codex/sporecoffin | poison | 25.7 | 7.35 | 7.85 | 23.59 | 3.01 | 0 | 0.83 (0.66–0.93) | 0.53 | -0.23 | — |
| codex/geodecage | crystal | 25.7 | 6.54 | 7.84 | 19.91 | 2.54 | 0 | 0.3 (0.17–0.48) | 0.52 | -0.23 | — |
| codex/mournhalo | shadow | 25.7 | 6.54 | 7.84 | 19.89 | 2.54 | 0 | 0.27 (0.14–0.44) | 0.52 | -0.23 | — |
| codex/briar | nature | 28.5 | 3.84 | 7.84 | 23.83 | 3.04 | 0 | 0.17 (0.07–0.34) | 0.42 | -0.23 | — |
| codex/vowcage | holy | 26.8 | 6.54 | 7.84 | 19.79 | 2.53 | 0 | 0.23 (0.12–0.41) | 0.52 | -0.23 | — |
| codex/hymnwell | holy | 25.7 | 6.51 | 7.81 | 20.92 | 2.68 | 0 | 0.23 (0.12–0.41) | 0.52 | -0.24 | — |
| codex/cometharpoon | cosmic | 22.3 | 6.51 | 7.81 | 16.25 | 2.08 | 0 | 0.17 (0.07–0.34) | 0.5 | -0.24 | — |
| codex/latticeflare | light | 25.7 | 6.5 | 7.8 | 20.88 | 2.68 | 0 | 0.17 (0.07–0.34) | 0.49 | -0.24 | — |
| codex/brine | water | 25.7 | 6.49 | 7.79 | 23.38 | 3 | 0 | 0.2 (0.1–0.37) | 0.49 | -0.25 | — |
| codex/censers | holy | 26.8 | 6.48 | 7.78 | 19.9 | 2.56 | 0 | 0.23 (0.12–0.41) | 0.52 | -0.25 | — |
| codex/hollowvolley | void | 17.7 | 6.47 | 7.77 | 12.63 | 1.63 | 0 | 0.17 (0.07–0.34) | 0.48 | -0.26 | — |
| codex/railgun | tech | 18.9 | 6.47 | 7.77 | 12.41 | 1.6 | 0 | 1 (0.89–1) | 0.87 | -0.26 | overtuned |
| codex/unspire | void | 28 | 6.45 | 7.75 | 17.18 | 2.22 | 0 | 0.35 (0.21–0.53) | 0.54 | -0.26 | — |
| codex/falsefloor | illusion | 25.7 | 6.4 | 7.7 | 22.23 | 2.89 | 0 | 0.2 (0.1–0.37) | 0.5 | -0.28 | — |
| codex/quarkspire | cosmic | 28 | 6.39 | 7.69 | 18.47 | 2.4 | 0 | 0.4 (0.25–0.58) | 0.54 | -0.29 | — |
| codex/shearwall | wind | 21.1 | 6.37 | 7.67 | 16.27 | 2.12 | 0 | 0.17 (0.07–0.34) | 0.49 | -0.29 | — |
| codex/servopylon | tech | 25.7 | 6.36 | 7.66 | 19.91 | 2.6 | 0 | 0.2 (0.1–0.37) | 0.52 | -0.3 | — |
| codex/overtone | sound | 28 | 6.35 | 7.65 | 18.61 | 2.43 | 0 | 0.48 (0.32–0.65) | 0.54 | -0.3 | — |
| codex/whisperwell | sound | 25.7 | 6.29 | 7.59 | 19.53 | 2.57 | 0 | 0.23 (0.12–0.41) | 0.52 | -0.33 | — |
| codex/facetvolley | crystal | 17.7 | 6.26 | 7.56 | 13.88 | 1.84 | 0 | 0.17 (0.07–0.34) | 0.48 | -0.34 | — |
| codex/eventcage | void | 25.7 | 6.2 | 7.5 | 18.47 | 2.46 | 0 | 0.2 (0.1–0.37) | 0.53 | -0.36 | — |
| codex/permafrost | frost | 24.8 | 3.55 | 7.49 | 22.33 | 2.98 | 0 | 0.5 (0.33–0.67) | 0.37 | -0.36 | — |
| codex/bloomcrown | nature | 26.6 | 3.43 | 7.47 | 22.48 | 3.01 | 0 | 0.5 (0.33–0.67) | 0.39 | -0.37 | — |
| codex/downburst | wind | 24.8 | 6.05 | 7.25 | 18.26 | 2.52 | 0 | 0.27 (0.14–0.44) | 0.54 | -0.46 | — |
| codex/vortexbell | sound | 27.5 | 6.04 | 7.24 | 18.05 | 2.49 | 0 | 0.37 (0.22–0.54) | 0.55 | -0.46 | — |
| codex/seraph | holy | 42.6 | 5.96 | 6.56 | 19.76 | 3.01 | 0 | 0.17 (0.07–0.34) | 0.4 | -0.72 | undertuned |
| codex/hourglass | time | 24.4 | 2.44 | 6.36 | 19.3 | 3.03 | 0 | 0.17 (0.07–0.34) | 0.17 | -0.8 | undertuned |
| codex/harmonic | sound | 25.7 | 5.06 | 6.06 | 18.06 | 2.98 | 0 | 0.17 (0.07–0.34) | 0.57 | -0.91 | — |
| codex/haloguillotine | holy | 17.7 | 5.04 | 6.04 | 12.03 | 1.99 | 0 | 0.17 (0.07–0.34) | 0.32 | -0.92 | undertuned |
| codex/stasisbell | time | 26.6 | 2.52 | 6 | 18.2 | 3.04 | 0 | 0.17 (0.07–0.34) | 0.35 | -0.94 | undertuned |
| codex/venturi | wind | 25.7 | 4.59 | 5.49 | 16.17 | 2.95 | 0 | 0.17 (0.07–0.34) | 0.56 | -1.13 | — |
| codex/presscage | motion | 26.8 | 4.51 | 5.41 | 16.15 | 2.98 | 0 | 0.53 (0.36–0.7) | 0.61 | -1.16 | — |
| codex/sigilgate | arcane | 26.6 | 4.5 | 5.4 | 16.38 | 3.03 | 0 | 0.17 (0.07–0.34) | 0.56 | -1.17 | — |
| codex/reliquarydawn | holy | 27.5 | 4.42 | 5.32 | 16.12 | 3.03 | 0 | 0.17 (0.07–0.34) | 0.6 | -1.2 | — |
| codex/glyphs | arcane | 19.1 | 4.41 | 5.31 | 15.93 | 3 | 0 | 0.17 (0.07–0.34) | 0.33 | -1.2 | undertuned |
| codex/bindrune | arcane | 26.8 | 4.02 | 4.82 | 14.61 | 3.03 | 0 | 0.17 (0.07–0.34) | 0.58 | -1.39 | — |
| codex/pollen | nature | 24.8 | 1.51 | 3.91 | 11.68 | 2.98 | 0 | 0.17 (0.07–0.34) | 0.16 | -1.74 | undertuned |
| codex/wraiths | shadow | 24.8 | 2.55 | 3.05 | 8.85 | 2.91 | 0 | 0.17 (0.07–0.34) | 0.23 | -2.08 | undertuned |
| codex/shadepuppet | shadow | 26.6 | 2.47 | 2.97 | 8.95 | 3.02 | 0 | 0.17 (0.07–0.34) | 0.31 | -2.11 | undertuned |

### Flags

- **codex/acidchoir** — overtuned: efficiency z=9.296 > 2 (value/s 32.5804 vs median 8.436)
- **codex/afterimage** — overtuned: efficiency z=12.379 > 2 (value/s 40.5866 vs median 8.436)
- **codex/arterial** — overtuned: efficiency z=4.39 > 2 (value/s 19.8387 vs median 8.436)
- **codex/avalanche** — overtuned: efficiency z=3.569 > 2 (value/s 17.7048 vs median 8.436)
- **codex/balllightning** — overtuned: efficiency z=6.073 > 2 (value/s 24.2091 vs median 8.436)
- **codex/baptism** — overtuned: efficiency z=6.826 > 2 (value/s 26.1639 vs median 8.436)
- **codex/bilelance** — overtuned: efficiency z=6.901 > 2 (value/s 26.3603 vs median 8.436)
- **codex/calving** — overtuned: efficiency z=2.643 > 2 (value/s 15.2995 vs median 8.436)
- **codex/clotarmor** — overtuned: efficiency z=24.036 > 2 (value/s 70.86 vs median 8.436)
- **codex/darkwell** — overtuned: efficiency z=5.236 > 2 (value/s 22.0352 vs median 8.436)
- **codex/dustmarch** — overtuned: efficiency z=9.873 > 2 (value/s 34.0769 vs median 8.436)
- **codex/eclipseneedle** — overtuned: efficiency z=12.092 > 2 (value/s 39.8408 vs median 8.436)
- **codex/fulgur** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.726) is 0.5 above 0.5
- **codex/glyphs** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3283) is 0.3333 below 0.5
- **codex/haloguillotine** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3215) is 0.3333 below 0.5
- **codex/heartstake** — overtuned: efficiency z=7.414 > 2 (value/s 27.6918 vs median 8.436)
- **codex/hemorrhage** — overtuned: efficiency z=6.63 > 2 (value/s 25.6553 vs median 8.436)
- **codex/hourglass** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1723) is 0.3333 below 0.5
- **codex/keystone** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6098) is 0.3333 above 0.5
- **codex/kinethalo** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6407) is 0.5 above 0.5
- **codex/maelstrom** — overtuned: efficiency z=25.569 > 2 (value/s 74.8438 vs median 8.436)
- **codex/miasma** — overtuned: efficiency z=24.395 > 2 (value/s 71.7927 vs median 8.436)
- **codex/mindlattice** — overtuned: efficiency z=14.959 > 2 (value/s 47.2867 vs median 8.436)
- **codex/nightfall** — overtuned: efficiency z=2.299 > 2 (value/s 14.4068 vs median 8.436)
- **codex/noonblade** — overtuned: efficiency z=13.701 > 2 (value/s 44.019 vs median 8.436)
- **codex/noxioushalo** — overtuned: mirror win 0.9167 (CI 0.765–0.9738, damage share 0.617) is 0.4167 above 0.5
- **codex/orbital** — overtuned: efficiency z=3.888 > 2 (value/s 18.5336 vs median 8.436)
- **codex/orbitlock** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3911) is 0.3333 below 0.5
- **codex/orbitpendulum** — overtuned: efficiency z=13.394 > 2 (value/s 43.2213 vs median 8.436)
- **codex/pendulum** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.706) is 0.5 above 0.5
- **codex/perigee** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6863) is 0.3333 above 0.5
- **codex/photonwell** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.626) is 0.5 above 0.5
- **codex/pollen** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1638) is 0.3333 below 0.5
- **codex/prismlie** — overtuned: efficiency z=17.78 > 2 (value/s 54.6125 vs median 8.436)
- **codex/pulsar** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7238) is 0.5 above 0.5
- **codex/quartzspire** — overtuned: efficiency z=2.329 > 2 (value/s 14.4857 vs median 8.436)
- **codex/railgun** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8718) is 0.5 above 0.5
- **codex/riftpendulum** — overtuned: efficiency z=12.419 > 2 (value/s 40.6896 vs median 8.436)
- **codex/riptide** — overtuned: efficiency z=4.826 > 2 (value/s 20.9701 vs median 8.436)
- **codex/runemeteor** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7232) is 0.5 above 0.5
- **codex/sanguine** — overtuned: efficiency z=5.141 > 2 (value/s 21.7876 vs median 8.436)
- **codex/secondself** — overtuned: efficiency z=2.154 > 2 (value/s 14.0297 vs median 8.436)
- **codex/seraph** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3961) is 0.3333 below 0.5
- **codex/shadepuppet** — undertuned: efficiency z=-2.106 < -2 (value/s 2.9659 vs median 8.436)
- **codex/slingwell** — overtuned: mirror win 0.8833 (CI 0.7232–0.9564, damage share 0.6179) is 0.3833 above 0.5
- **codex/solarlash** — overtuned: efficiency z=5.32 > 2 (value/s 22.2522 vs median 8.436)
- **codex/stasisbell** — undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3537) is 0.3333 below 0.5
- **codex/surgewell** — overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6381) is 0.5 above 0.5
- **codex/tidebar** — overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6877) is 0.3333 above 0.5
- **codex/umbral** — overtuned: mirror win 0.9833 (CI 0.8586–0.9983, damage share 0.7145) is 0.4833 above 0.5
- **codex/undertow** — overtuned: efficiency z=2.353 > 2 (value/s 14.5465 vs median 8.436)
- **codex/veinlattice** — overtuned: efficiency z=24.035 > 2 (value/s 70.8573 vs median 8.436)
- **codex/vitriol** — overtuned: efficiency z=12.357 > 2 (value/s 40.529 vs median 8.436)
- **codex/voidbloom** — overtuned: efficiency z=7.146 > 2 (value/s 26.9964 vs median 8.436)
- **codex/whiteout** — overtuned: efficiency z=4.052 > 2 (value/s 18.9601 vs median 8.436)
- **codex/wraiths** — undertuned: efficiency z=-2.075 < -2 (value/s 3.0459 vs median 8.436)
- **codex/zephyr** — overtuned: efficiency z=9.853 > 2 (value/s 34.0262 vs median 8.436)

## Tuning suggestions (not applied)

| ability | field | from | to | reason |
|---|---|---|---|---|
| codex/acidchoir | cooldown | 1.5 | 5.8 | overtuned: efficiency z=9.296 > 2 (value/s 32.5804 vs median 8.436) |
| codex/acidchoir | effects[0].amount | 30 | 8 | overtuned: efficiency z=9.296 > 2 (value/s 32.5804 vs median 8.436) |
| codex/afterimage | cooldown | 1.5 | 6 | overtuned: efficiency z=12.379 > 2 (value/s 40.5866 vs median 8.436) |
| codex/afterimage | effects[0].amount | 60 | 15 | overtuned: efficiency z=12.379 > 2 (value/s 40.5866 vs median 8.436) |
| codex/arterial | cooldown | 1.5 | 3.55 | overtuned: efficiency z=4.39 > 2 (value/s 19.8387 vs median 8.436) |
| codex/arterial | effects[0].amount | 10 | 4.5 | overtuned: efficiency z=4.39 > 2 (value/s 19.8387 vs median 8.436) |
| codex/avalanche | cooldown | 1.5 | 3.15 | overtuned: efficiency z=3.569 > 2 (value/s 17.7048 vs median 8.436) |
| codex/avalanche | effects[0].amount | 20 | 9.5 | overtuned: efficiency z=3.569 > 2 (value/s 17.7048 vs median 8.436) |
| codex/balllightning | cooldown | 1.5 | 4.3 | overtuned: efficiency z=6.073 > 2 (value/s 24.2091 vs median 8.436) |
| codex/balllightning | effects[0].amount | 50 | 17.5 | overtuned: efficiency z=6.073 > 2 (value/s 24.2091 vs median 8.436) |
| codex/baptism | cooldown | 1.5 | 4.65 | overtuned: efficiency z=6.826 > 2 (value/s 26.1639 vs median 8.436) |
| codex/baptism | effects[0].amount | 20 | 6.5 | overtuned: efficiency z=6.826 > 2 (value/s 26.1639 vs median 8.436) |
| codex/bilelance | cooldown | 1.5 | 4.7 | overtuned: efficiency z=6.901 > 2 (value/s 26.3603 vs median 8.436) |
| codex/bilelance | effects[0].amount | 20 | 6.5 | overtuned: efficiency z=6.901 > 2 (value/s 26.3603 vs median 8.436) |
| codex/calving | cooldown | 1.5 | 2.7 | overtuned: efficiency z=2.643 > 2 (value/s 15.2995 vs median 8.436) |
| codex/calving | effects[0].amount | 20 | 11 | overtuned: efficiency z=2.643 > 2 (value/s 15.2995 vs median 8.436) |
| codex/clotarmor | cooldown | 1.5 | 6 | overtuned: efficiency z=24.036 > 2 (value/s 70.86 vs median 8.436) |
| codex/clotarmor | effects[0].amount | 90 | 22.5 | overtuned: efficiency z=24.036 > 2 (value/s 70.86 vs median 8.436) |
| codex/darkwell | cooldown | 1.5 | 3.9 | overtuned: efficiency z=5.236 > 2 (value/s 22.0352 vs median 8.436) |
| codex/darkwell | effects[0].amount | 30 | 11.5 | overtuned: efficiency z=5.236 > 2 (value/s 22.0352 vs median 8.436) |
| codex/dustmarch | cooldown | 1.5 | 6 | overtuned: efficiency z=9.873 > 2 (value/s 34.0769 vs median 8.436) |
| codex/dustmarch | effects[0].amount | 50 | 12.5 | overtuned: efficiency z=9.873 > 2 (value/s 34.0769 vs median 8.436) |
| codex/eclipseneedle | cooldown | 1.5 | 6 | overtuned: efficiency z=12.092 > 2 (value/s 39.8408 vs median 8.436) |
| codex/eclipseneedle | effects[0].amount | 60 | 15 | overtuned: efficiency z=12.092 > 2 (value/s 39.8408 vs median 8.436) |
| codex/fulgur | cooldown | 1.5 | 1.55 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.726) is 0.5 above 0.5 |
| codex/fulgur | effects[0].amount | 20 | 19.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.726) is 0.5 above 0.5 |
| codex/glyphs | cooldown | 1.5 | 0.95 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3283) is 0.3333 below 0.5 |
| codex/glyphs | effects[0].amount | 10 | 16 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3283) is 0.3333 below 0.5 |
| codex/haloguillotine | cooldown | 1.5 | 1.05 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3215) is 0.3333 below 0.5 |
| codex/haloguillotine | effects[0].amount | 10 | 14 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3215) is 0.3333 below 0.5 |
| codex/heartstake | cooldown | 1.5 | 4.9 | overtuned: efficiency z=7.414 > 2 (value/s 27.6918 vs median 8.436) |
| codex/heartstake | effects[0].amount | 20 | 6 | overtuned: efficiency z=7.414 > 2 (value/s 27.6918 vs median 8.436) |
| codex/hemorrhage | cooldown | 1.5 | 4.55 | overtuned: efficiency z=6.63 > 2 (value/s 25.6553 vs median 8.436) |
| codex/hemorrhage | effects[0].amount | 20 | 6.5 | overtuned: efficiency z=6.63 > 2 (value/s 25.6553 vs median 8.436) |
| codex/hourglass | cooldown | 1.5 | 1.15 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1723) is 0.3333 below 0.5 |
| codex/hourglass | effects[0].amount | 10 | 13.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1723) is 0.3333 below 0.5 |
| codex/keystone | cooldown | 1.5 | 1.95 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6098) is 0.3333 above 0.5 |
| codex/keystone | effects[0].amount | 10 | 7.5 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6098) is 0.3333 above 0.5 |
| codex/kinethalo | cooldown | 1.5 | 1.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6407) is 0.5 above 0.5 |
| codex/kinethalo | effects[0].amount | 10 | 10 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6407) is 0.5 above 0.5 |
| codex/maelstrom | cooldown | 1.5 | 6 | overtuned: efficiency z=25.569 > 2 (value/s 74.8438 vs median 8.436) |
| codex/maelstrom | effects[0].amount | 110 | 27.5 | overtuned: efficiency z=25.569 > 2 (value/s 74.8438 vs median 8.436) |
| codex/miasma | cooldown | 1.5 | 6 | overtuned: efficiency z=24.395 > 2 (value/s 71.7927 vs median 8.436) |
| codex/miasma | effects[0].amount | 90 | 22.5 | overtuned: efficiency z=24.395 > 2 (value/s 71.7927 vs median 8.436) |
| codex/mindlattice | cooldown | 1.5 | 6 | overtuned: efficiency z=14.959 > 2 (value/s 47.2867 vs median 8.436) |
| codex/mindlattice | effects[0].amount | 70 | 17.5 | overtuned: efficiency z=14.959 > 2 (value/s 47.2867 vs median 8.436) |
| codex/nightfall | cooldown | 1.5 | 2.55 | overtuned: efficiency z=2.299 > 2 (value/s 14.4068 vs median 8.436) |
| codex/nightfall | effects[0].amount | 20 | 11.5 | overtuned: efficiency z=2.299 > 2 (value/s 14.4068 vs median 8.436) |
| codex/noonblade | cooldown | 1.5 | 6 | overtuned: efficiency z=13.701 > 2 (value/s 44.019 vs median 8.436) |
| codex/noonblade | effects[0].amount | 60 | 15 | overtuned: efficiency z=13.701 > 2 (value/s 44.019 vs median 8.436) |
| codex/noxioushalo | cooldown | 1.5 | 1.6 | overtuned: mirror win 0.9167 (CI 0.765–0.9738, damage share 0.617) is 0.4167 above 0.5 |
| codex/noxioushalo | effects[0].amount | 10 | 9.5 | overtuned: mirror win 0.9167 (CI 0.765–0.9738, damage share 0.617) is 0.4167 above 0.5 |
| codex/orbital | cooldown | 1.5 | 3.3 | overtuned: efficiency z=3.888 > 2 (value/s 18.5336 vs median 8.436) |
| codex/orbital | effects[0].amount | 40 | 18 | overtuned: efficiency z=3.888 > 2 (value/s 18.5336 vs median 8.436) |
| codex/orbitlock | cooldown | 1.5 | 1.45 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3911) is 0.3333 below 0.5 |
| codex/orbitlock | effects[0].amount | 10 | 10.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3911) is 0.3333 below 0.5 |
| codex/orbitpendulum | cooldown | 1.5 | 6 | overtuned: efficiency z=13.394 > 2 (value/s 43.2213 vs median 8.436) |
| codex/orbitpendulum | effects[0].amount | 60 | 15 | overtuned: efficiency z=13.394 > 2 (value/s 43.2213 vs median 8.436) |
| codex/pendulum | cooldown | 1.5 | 2.15 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.706) is 0.5 above 0.5 |
| codex/pendulum | effects[0].amount | 20 | 14 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.706) is 0.5 above 0.5 |
| codex/perigee | cooldown | 1.5 | 2 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6863) is 0.3333 above 0.5 |
| codex/perigee | effects[0].amount | 10 | 7.5 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6863) is 0.3333 above 0.5 |
| codex/photonwell | cooldown | 1.5 | 1.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.626) is 0.5 above 0.5 |
| codex/photonwell | effects[0].amount | 10 | 10 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.626) is 0.5 above 0.5 |
| codex/pollen | cooldown | 1.5 | 0.7 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1638) is 0.3333 below 0.5 |
| codex/pollen | effects[0].amount | 10 | 21.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.1638) is 0.3333 below 0.5 |
| codex/prismlie | cooldown | 1.5 | 6 | overtuned: efficiency z=17.78 > 2 (value/s 54.6125 vs median 8.436) |
| codex/prismlie | effects[0].amount | 80 | 20 | overtuned: efficiency z=17.78 > 2 (value/s 54.6125 vs median 8.436) |
| codex/pulsar | cooldown | 1.5 | 1.95 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7238) is 0.5 above 0.5 |
| codex/pulsar | effects[0].amount | 20 | 15.5 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7238) is 0.5 above 0.5 |
| codex/quartzspire | cooldown | 1.5 | 2.6 | overtuned: efficiency z=2.329 > 2 (value/s 14.4857 vs median 8.436) |
| codex/quartzspire | effects[0].amount | 20 | 11.5 | overtuned: efficiency z=2.329 > 2 (value/s 14.4857 vs median 8.436) |
| codex/railgun | cooldown | 1.5 | 1.9 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8718) is 0.5 above 0.5 |
| codex/railgun | effects[0].amount | 10 | 8 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.8718) is 0.5 above 0.5 |
| codex/riftpendulum | cooldown | 1.5 | 6 | overtuned: efficiency z=12.419 > 2 (value/s 40.6896 vs median 8.436) |
| codex/riftpendulum | effects[0].amount | 60 | 15 | overtuned: efficiency z=12.419 > 2 (value/s 40.6896 vs median 8.436) |
| codex/riptide | cooldown | 1.5 | 3.75 | overtuned: efficiency z=4.826 > 2 (value/s 20.9701 vs median 8.436) |
| codex/riptide | effects[0].amount | 30 | 12 | overtuned: efficiency z=4.826 > 2 (value/s 20.9701 vs median 8.436) |
| codex/runemeteor | cooldown | 1.5 | 2.2 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7232) is 0.5 above 0.5 |
| codex/runemeteor | effects[0].amount | 20 | 14 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.7232) is 0.5 above 0.5 |
| codex/sanguine | cooldown | 1.5 | 3.85 | overtuned: efficiency z=5.141 > 2 (value/s 21.7876 vs median 8.436) |
| codex/sanguine | effects[0].amount | 20 | 7.5 | overtuned: efficiency z=5.141 > 2 (value/s 21.7876 vs median 8.436) |
| codex/secondself | cooldown | 1.5 | 2.5 | overtuned: efficiency z=2.154 > 2 (value/s 14.0297 vs median 8.436) |
| codex/secondself | effects[0].amount | 20 | 12 | overtuned: efficiency z=2.154 > 2 (value/s 14.0297 vs median 8.436) |
| codex/seraph | cooldown | 1.5 | 1.15 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3961) is 0.3333 below 0.5 |
| codex/seraph | effects[0].amount | 20 | 25.5 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3961) is 0.3333 below 0.5 |
| codex/shadepuppet | cooldown | 1.5 | 0.55 | undertuned: efficiency z=-2.106 < -2 (value/s 2.9659 vs median 8.436) |
| codex/shadepuppet | effects[0].amount | 10 | 28.5 | undertuned: efficiency z=-2.106 < -2 (value/s 2.9659 vs median 8.436) |
| codex/slingwell | cooldown | 1.5 | 1.95 | overtuned: mirror win 0.8833 (CI 0.7232–0.9564, damage share 0.6179) is 0.3833 above 0.5 |
| codex/slingwell | effects[0].amount | 10 | 7.5 | overtuned: mirror win 0.8833 (CI 0.7232–0.9564, damage share 0.6179) is 0.3833 above 0.5 |
| codex/solarlash | cooldown | 1.5 | 3.95 | overtuned: efficiency z=5.32 > 2 (value/s 22.2522 vs median 8.436) |
| codex/solarlash | effects[0].amount | 10 | 4 | overtuned: efficiency z=5.32 > 2 (value/s 22.2522 vs median 8.436) |
| codex/stasisbell | cooldown | 1.5 | 1.05 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3537) is 0.3333 below 0.5 |
| codex/stasisbell | effects[0].amount | 10 | 14 | undertuned: mirror win 0.1667 (CI 0.0734–0.3357, damage share 0.3537) is 0.3333 below 0.5 |
| codex/surgewell | cooldown | 1.5 | 1.9 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6381) is 0.5 above 0.5 |
| codex/surgewell | effects[0].amount | 10 | 8 | overtuned: mirror win 1 (CI 0.8865–1, damage share 0.6381) is 0.5 above 0.5 |
| codex/tidebar | cooldown | 1.5 | 1.95 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6877) is 0.3333 above 0.5 |
| codex/tidebar | effects[0].amount | 10 | 7.5 | overtuned: mirror win 0.8333 (CI 0.6643–0.9266, damage share 0.6877) is 0.3333 above 0.5 |
| codex/umbral | cooldown | 1.5 | 1.95 | overtuned: mirror win 0.9833 (CI 0.8586–0.9983, damage share 0.7145) is 0.4833 above 0.5 |
| codex/umbral | effects[0].amount | 20 | 15.5 | overtuned: mirror win 0.9833 (CI 0.8586–0.9983, damage share 0.7145) is 0.4833 above 0.5 |
| codex/undertow | cooldown | 1.5 | 2.6 | overtuned: efficiency z=2.353 > 2 (value/s 14.5465 vs median 8.436) |
| codex/undertow | effects[0].amount | 20 | 11.5 | overtuned: efficiency z=2.353 > 2 (value/s 14.5465 vs median 8.436) |
| codex/veinlattice | cooldown | 1.5 | 6 | overtuned: efficiency z=24.035 > 2 (value/s 70.8573 vs median 8.436) |
| codex/veinlattice | effects[0].amount | 90 | 22.5 | overtuned: efficiency z=24.035 > 2 (value/s 70.8573 vs median 8.436) |
| codex/vitriol | cooldown | 1.5 | 6 | overtuned: efficiency z=12.357 > 2 (value/s 40.529 vs median 8.436) |
| codex/vitriol | effects[0].amount | 70 | 17.5 | overtuned: efficiency z=12.357 > 2 (value/s 40.529 vs median 8.436) |
| codex/voidbloom | cooldown | 1.5 | 4.8 | overtuned: efficiency z=7.146 > 2 (value/s 26.9964 vs median 8.436) |
| codex/voidbloom | effects[0].amount | 40 | 12.5 | overtuned: efficiency z=7.146 > 2 (value/s 26.9964 vs median 8.436) |
| codex/whiteout | cooldown | 1.5 | 3.35 | overtuned: efficiency z=4.052 > 2 (value/s 18.9601 vs median 8.436) |
| codex/whiteout | effects[0].amount | 20 | 9 | overtuned: efficiency z=4.052 > 2 (value/s 18.9601 vs median 8.436) |
| codex/wraiths | cooldown | 1.5 | 0.55 | undertuned: efficiency z=-2.075 < -2 (value/s 3.0459 vs median 8.436) |
| codex/wraiths | effects[0].amount | 10 | 27.5 | undertuned: efficiency z=-2.075 < -2 (value/s 3.0459 vs median 8.436) |
| codex/zephyr | cooldown | 1.5 | 6 | overtuned: efficiency z=9.853 > 2 (value/s 34.0262 vs median 8.436) |
| codex/zephyr | effects[0].amount | 50 | 12.5 | overtuned: efficiency z=9.853 > 2 (value/s 34.0262 vs median 8.436) |

## Interaction matrix

11476 pairs. Element tiers: authored 587, rule 2903, generic 7862, incompatible 124. Fusions: 3490 ok (2482 scaled to budget), 7986 refused.

Reactions seen in combo sims: Arcane Amplification ×1882, Unmaking ×297, Crush Shatter ×234, Shatter Rush ×208, Splinter Break ×156, Gravity Slingshot ×144, Thunderclap ×144, Celestial Orbit ×126, Resonance Fracture ×126, Abyss ×114, Null Sigil ×112, Phantom Theatre ×112, Starless ×112, Crushing Momentum ×108, Fracture Chorus ×108, Tremor ×108, Undertow ×108, Stalled Gale ×104, Dispel Shade ×98, Miasma Corridor ×98, Sacrificial Sanctuary ×98, Borrowed Pulse ×97, Paradox Velocity ×97, Blizzard Front ×96, Concussive Gust ×96, Mirage ×96, Railspark ×96, Squall ×96, Septic Wound ×92, Starfall Delay ×88, Purge ×87, Prism Cathedral ×84, Cryo Venom ×82, Aegis ×78, Blight ×78, Thornblood ×78, Contaminated Tide ×77, Autonomous Bastion ×72, Glacial Bloom ×72, Mire ×72, Permafrost ×72, Overgrowth ×67, Bloomlight ×66, Living Bastion ×66, Static Squall ×32, Arc Prism ×28, Arrest ×28, Overload ×24, Storm Conduction ×24, Superconduct ×24, Firestorm ×16, Cauterise ×14, Heat Lens ×14, Toxic Fumes ×13, Magma Seam ×12, Searing Light ×12, Thermal Shock ×12, Vapor Dominion ×12, Wildfire ×11, Plasma Arc ×4.

### Top 15 pairs by combo synergy (best order ÷ sum of solos, flag when > 1.75)

| A | B | reaction A→B | reaction B→A | fusion | fused power ÷ parent | solo A | solo B | A→B | B→A | synergy | flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| codex/balllightning | codex/brine | Storm Conduction (authored) | Storm Conduction (authored) | Storm Conduction (authored) | 1.57 | 52.1 | 12.1 | 75.9 | 108.6 | 1.69 | — |
| codex/balllightning | codex/railgun | Overload (rule) | Overload (rule) | Overload (rule) | 1.33 | 52.1 | 11.6 | 69.9 | 105.5 | 1.66 | — |
| codex/avalanche | codex/maelstrom | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored) | 1.34 | 34.6 | 100.7 | 223.2 | 159.5 | 1.65 | — |
| codex/mindlattice | codex/penumbra | Phantom Theatre (authored) | Phantom Theatre (authored) | Phantom Theatre (authored) | 0.93 | 66.9 | 11.5 | 94.6 | 128.1 | 1.63 | — |
| codex/hoarfrost | codex/maelstrom | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored) | 1.29 | 25.6 | 100.7 | 206.2 | 151.2 | 1.63 | — |
| codex/calving | codex/maelstrom | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored) | 1.55 | 34.6 | 100.7 | 219.4 | 173 | 1.62 | — |
| codex/maelstrom | codex/rimehalo | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored) | 1.33 | 100.7 | 26.9 | 146.9 | 205.1 | 1.61 | — |
| codex/calving | codex/pearltempest | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 34.6 | 12.2 | 57.7 | 74.6 | 1.6 | — |
| codex/penumbra | codex/prismlie | Phantom Theatre (authored) | Phantom Theatre (authored) | Phantom Theatre (authored) | 1.11 | 11.5 | 78.5 | 143.1 | 98.6 | 1.59 | — |
| codex/avalanche | codex/glasstide | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 34.6 | 12.5 | 58.7 | 74.3 | 1.58 | — |
| codex/balllightning | codex/hardpoint | Overload (rule) | Overload (rule) | Overload (rule) | 1.56 | 52.1 | 12.4 | 73.1 | 101.9 | 1.58 | — |
| codex/avalanche | codex/pearltempest | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 34.6 | 12.2 | 60.2 | 73.6 | 1.57 | — |
| codex/brine | codex/calving | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 12.1 | 34.6 | 73.6 | 57.4 | 1.57 | — |
| codex/noonblade | codex/prismfault | Prism Cathedral (authored) | Prism Cathedral (authored) | Prism Cathedral (authored, scaled) | 1.6 | 67.9 | 12 | 77.1 | 125.1 | 1.57 | — |
| codex/calving | codex/glasstide | Glacial Bloom (authored) | Glacial Bloom (authored) | Glacial Bloom (authored, scaled) | 1.6 | 34.6 | 12.5 | 56.5 | 73.7 | 1.57 | — |

_Generated by the Balance Simulator (packs/sandbox/src/framework/simulator.js). Same seed → same report._
