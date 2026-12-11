# Sovereignty performance report

Run `node --expose-gc tools/profile-sovereignty.mjs`. This sample used v24.24.0 on an AMD EPYC 9V74 80-Core Processor in a shared Linux environment. Elapsed CPU workload times include scheduler and garbage collection pauses. Each percentile is the nearest rank. These are headless measurements. No rendering, GPU memory, thermal, actual touch or input-to-display measurements were taken by this script.

## Initial draft domain tick costs in milliseconds

The 60 Hz timer covers the domain step, a contest action every 15 ticks and a batch of entity observations. The budget is 16.67 ms before other gameplay and rendering. Grid rows use static cylinders 24 units apart. Clusters have coincident cylinders following drifting owners, up to 16 per cluster. All cases cycle the signature rules with common four-unit geometry and extended maintenance budgets for controlled comparisons. Swept probes cross 14 units per tick. The long run alternates challengers rather than transferring ownership repeatedly. Max affected counts probes with at least one active rule. Each 120-tick run represents two simulated seconds.

| Workload | Domains | Probes | Max affected | Peak pairs | Ticks | p50 | p95 | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Grid × 1 | 1 | 32 | 32 | 0 | 120 | 0.112 | 0.189 | 0.312 | 0.778 |
| Grid × 4 | 4 | 32 | 32 | 0 | 120 | 0.128 | 0.199 | 0.511 | 0.653 |
| Grid × 8 | 8 | 32 | 32 | 0 | 120 | 0.166 | 0.252 | 0.645 | 0.788 |
| Grid × 16 | 16 | 32 | 30 | 0 | 120 | 0.163 | 0.273 | 0.659 | 0.726 |
| Grid × 32 | 32 | 32 | 30 | 0 | 120 | 0.204 | 0.308 | 0.643 | 0.853 |
| Grid × 64 | 64 | 32 | 30 | 0 | 120 | 0.205 | 0.449 | 0.854 | 0.881 |
| Moving × 16 | 16 | 32 | 32 | 120 | 120 | 0.987 | 1.490 | 1.915 | 1.927 |
| Swept × 16 | 16 | 32 | 32 | 120 | 120 | 1.092 | 2.000 | 2.351 | 2.637 |
| Moving × 64 | 64 | 192 | 192 | 480 | 120 | 3.764 | 10.314 | 15.179 | 68.594 |
| Long contest × 4 | 4 | 4 | 4 | 6 | 3599 | 0.049 | 0.120 | 0.165 | 8.907 |

## Independent component probes

Every third tick a separate pass rebuilds the same DomainIndex, queries and narrow-tests every probe, scans domain overlap candidates, then resolves all matching rules without the per-tick cache. These p95 batch times are diagnostic and cannot be summed to reproduce gameplay tick times. All durations are milliseconds. Event counts cover retained transition and action emissions for measured ticks, excluding creation and teardown. Heap deltas compare forced collections before construction and after cancellation with the engine, history and benchmark arrays still retained. They include JIT and harness noise and do not isolate leaks.

| Workload | Index and membership | Overlap scan | Uncached rules | Events / simulated s | Heap Δ KiB |
|---|---:|---:|---:|---:|---:|
| Grid × 1 | 0.119 | 0.005 | 0.261 | 5.0 | -145.2 |
| Grid × 4 | 0.068 | 0.004 | 0.267 | 6.5 | 49.7 |
| Grid × 8 | 0.118 | 0.013 | 0.256 | 8.5 | 94.0 |
| Grid × 16 | 0.112 | 0.032 | 0.136 | 12.5 | 125.4 |
| Grid × 32 | 0.111 | 0.050 | 0.130 | 20.5 | 169.1 |
| Grid × 64 | 0.180 | 0.069 | 0.129 | 36.5 | 172.4 |
| Moving × 16 | 0.446 | 0.163 | 2.266 | 12.5 | 173.8 |
| Swept × 16 | 1.417 | 0.075 | 1.324 | 12.5 | 209.3 |
| Moving × 64 | 2.014 | 0.355 | 10.379 | 36.5 | 88.2 |
| Long contest × 4 | 0.024 | 0.009 | 0.069 | 4.1 | 264.6 |

Every row asserts zero remaining domain instances and zero memberships after cancellation plus 13 ticks. The core permits 64 domains, 16 overlapping and 192 sampled entities. These are admission ceilings. Keep dense workloads behind the development flag pending tail-latency and hardware verification.

## Initial draft combined simulation

The same deterministic cast stream drives 180 UCSM ticks per row with live genomes, all modifiers armed, two opposing teams, initial Genesis deposits and repeated Catalyst contact pairs. Each row has a separate 45-tick warmup. The enabled host runs two domain ticks per UCSM tick. Counts are cumulative over six simulated seconds at 30 Hz. Cast and trigger submission happen outside the timer. The mixed run measures the headless simulation with the territory host attached. It does not measure regular arena rendering or manual input.

| Host | Peak domains | Peak abilities | Catalyst resolved | Mutations | Domain deposits | p50 ms | p95 ms | p99 ms | Max ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Off | 0 | 81 | 50 | 862 | 0 | 2.166 | 4.559 | 6.754 | 7.951 |
| On | 4 | 81 | 50 | 878 | 8 | 2.196 | 6.206 | 11.330 | 18.530 |

The single-run comparison includes different resolved effects when territory laws apply. It cannot establish a speedup or a universal overhead percentage. The Galaxy A15 and desktop reference GPU acceptance gates remain open.

## Legacy workload comparison

The intake run of `node tools/profile-metamorphosis.mjs --demiurge` reached 12.3224 ms on the 192-instance grid and 31.3125 ms in the coincident case. The #53 report gave 11.34 and 28.81 ms respectively. A separate checkout retained the same source as 23c6463 for six alternating baseline and branch comparisons. Each sample spans 120 ticks with the same seed, genomes and modifiers. The optional territory adapter is absent from this historical workload.

| Case | Source | Median p50 | Median p95 | Median p99 | Median max | Worst max | Mutations |
|---|---|---:|---:|---:|---:|---:|---:|
| grid | before | 0.950 | 5.422 | 6.848 | 11.368 | 21.810 | 284 |
| grid | after | 1.152 | 4.941 | 9.518 | 12.979 | 16.856 | 284 |
| coincident | before | 0.697 | 22.530 | 29.718 | 35.731 | 436.647 | 208 |
| coincident | after | 0.560 | 14.161 | 27.546 | 35.678 | 398.656 | 208 |

Values are milliseconds. [All paired observations](stress.json) include scheduler stalls during concurrent software rendering. Both checkouts have extreme outliers. The movement and mutation admission paths now check for the optional adapter. Comparable counters establish workload parity only. Tail variability and higher samples prevent a no-regression claim. Repeat on a reserved machine with frame and garbage collection tracing.

## Arena draw counters

[Ten sampled frames per element](evidence/arena-frames.json) include renderer calls and geometry and texture counts. Each strip drives a real Linear ice cast, adds a rival, suppresses, cancels and checks zero remaining territories and a matching detached replay. Sampling deliberately advances UCSM between draws. These captures cannot measure display FPS, wall-clock input latency or GPU memory. Some initial attempts crashed under concurrent browser workloads. Disabling background warmup and splitting the capture into smaller batches allowed completion. The individual mesh disposal tests cover resources owned by the domain renderer.

Observed draws ranged from 123 to 154 across the entire scene.

Observed geometry ranged from 50 to 54 across the entire scene.

The renderer reported 37 textures throughout.

## Pre-merge retest

[Three full runs after hardening](remediation-performance.json) use the same headless profiler. Each moving cluster had 64 domains, 192 affected probes, 480 pairs and zero remaining instances after teardown. Times in milliseconds.

| Run | Moving p50 | Moving p95 | Moving p99 | Moving max | Mixed host on p95 | Mixed host on max |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 3.92 | 62.01 | 191.54 | 221.33 | 4.65 | 6.96 |
| 2 | 3.87 | 10.26 | 120.59 | 171.56 | 4.08 | 7.20 |
| 3 | 3.79 | 5.26 | 6.85 | 8.95 | 4.04 | 16.48 |

Two runs exceeded the 16.67 ms domain budget. The measurements do not isolate scheduler pauses from simulation costs. Do not certify the ceiling from the third run. The enabled mixed workload now produced 76 peak instances, 871 mutations, 49 resolved reactions and three deposits. Those counters differ from the initial draft after contact and controller lifetime changes. Treat timing comparisons as different gameplay outcomes. The 46 fixed scenario reports remained unchanged.

The signal renderer adds one draw per visible territory. It reuses a 33-point buffer and probes at most 256 perimeter points in total per refreshed observation. The relief geometry tests cap high and reduced detail at 22,000 and 6,000 triangles per canonical signature. These are geometry bounds, not frame-rate guarantees. One concurrent software WebGL batch crashed. All eight missing cases succeeded on retry.
