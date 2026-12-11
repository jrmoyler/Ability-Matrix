# Catalyst performance report

## Reference environment

The measurements below use an AMD EPYC 9V74 virtual CPU, Node 24.24.0, Chromium 148.0.7778.97 and ANGLE SwiftShader on Vulkan. The simulation ran at 30 fixed ticks per simulated second. The arena used a 960 × 600 drawing buffer. No physical Samsung Galaxy A15 or desktop reference GPU was available. Both target frame rates are unverified.

## Fixed-tick stress

Each run covered 300 ticks using seed 50. The element sweep rotates all 69 signatures over 32 regions at their declared conditions. The conductive workload sends Stepping Arc across a four-region diamond, including a contested junction. Roots compete for the shipping budgets. The total timing includes input validation, admission and evaluation. The step column excludes input admission. “Records” includes rejected resolutions. “Edges” counts resolved declarations. Throughput divides processed records by wall time and does not imply achievable render FPS.

| Workload | Roots/tick | Roots admitted/offered | Records | Edges | Child records | ms p50/p95/p99 | Step p95 ms | Records/s | Peak products |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Element sweep | 1 | 300/300 | 300 | 300 | 0 | 0.03/0.12/0.31 | 0.08 | 19,218 | 38 |
| Element sweep | 8 | 2,400/2,400 | 2,400 | 2,211 | 0 | 0.24/1.33/5.31 | 0.71 | 17,097 | 256 |
| Element sweep | 32 | 3,072/9,600 | 3,072 | 995 | 0 | 0.46/2.02/6.06 | 0.91 | 9,233 | 256 |
| Element sweep | 96 | 3,072/28,800 | 3,072 | 746 | 0 | 1.08/3.58/8.06 | 0.99 | 6,945 | 256 |
| Conductive | 1 | 300/300 | 1,196 | 1,196 | 896 | 0.11/0.28/0.86 | 0.21 | 23,226 | 132 |
| Conductive | 8 | 2,400/2,400 | 4,312 | 2,368 | 1,912 | 0.26/1.30/20.94 | 0.73 | 16,486 | 256 |
| Conductive | 32 | 3,072/9,600 | 4,152 | 976 | 1,080 | 0.50/2.09/4.48 | 0.67 | 18,700 | 256 |

At 96 arrivals per tick, the engine refused 224 roots at the queue limit and 25,504 at the deduplication receipt limit. Of the 3,072 records processed, 2,326 could not retain a product and explicitly rejected the effect. The product store peaked at 256. The receipt window limits sustained admission earlier than the per-tick evaluation budget. Encounter authors should tune these limits against gameplay traces before increasing arrival rates. Per-run CPU user/system microseconds, heap deltas, queue sizes, depth, deferred counts and termination reasons are in [the raw measurements](evidence/simulation-load.json). Heap deltas include garbage collection and do not measure retained host memory.

## Presentation resources

A dedicated WebGL renderer ran three cycles of creating the shipping eight-slot presentation, accepting all 69 real engine resolutions three times, expiring them, and disposing the presentation. All 621 activations rendered. Each cycle reached 71 geometries, 3 shader programs and 0 textures on the first pass. The two subsequent passes showed the same counts. The peak was 24 product draw calls for eight active visual slots. Each final expiry left zero active slots and zero draw calls. After each disposal, renderer counters returned to zero geometries, programs and textures. The test samples Three.js counters; driver memory in bytes was unavailable. The isolated scene has no particle system. Arena particle samples are separate. [Per-pass observations](evidence/presentation-resources.json)

## Arena comparison

The arena rendered the existing water–earth spectacle for five warmup frames and 30 measured frames at a fixed simulation delta. Each sample waits for WebGL completion. This compares the cost of a shared scenario across revisions. Shader compilation, concurrent jobs and software rasterization can dominate these short runs. The arena samples include particles and draw calls from the full scene.

| Revision | Frame time ms p50/p95/p99 | Draw calls min–max | Live particles min–max | Geometries min–max | Textures min–max | Programs min–max |
|---|---:|---:|---:|---:|---:|---:|
| [baseline](evidence/baseline-arena.json) | 4.8/279.3/609.3 | 104–107 | 1–42 | 43–43 | 37–37 | 54–54 |
| [catalyst](evidence/catalyst-arena.json) | 2.8/151.7/167.3 | 104–107 | 3–41 | 43–43 | 35–35 | 54–54 |

## Reproduction

From the repository root, install the locked root and sandbox dependencies. Supply a Playwright installation on the Node search path and a compatible Chromium binary. Each browser harness launches a local Vite server and closes it after sampling.

```sh
node tools/profile-catalyst-simulation.mjs > simulation-load.json
node tools/profile-catalyst-arena.mjs /path/to/clean/genesis-checkout baseline-arena.json
node tools/profile-catalyst-arena.mjs . catalyst-arena.json
node tools/profile-catalyst-resources.mjs presentation-resources.json
```

Physical-device acceptance still requires matched captures on documented reference silicon at the deployment resolution, including thermal behavior and multiple busy encounters.
