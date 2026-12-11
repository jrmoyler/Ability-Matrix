# Simulation and mobile HUD

Run `node tools/profile-metamorphosis.mjs --demiurge`. [Raw timings](mutation-stress.json) include 29 scenarios, the 30/90 continuous loads with heap deltas, and isolated CPU steps on Node 24.24, Linux x64, AMD EPYC 9V74. This is a shared container. Samples vary with contention and garbage collection.

The inherited 192-cast test is a 16-column grid with one-metre spacing. Four baseline runs instrumented around contacts, broad phase and mutation produced maxima of 125.61, 50.87, 62.42 and 84.45 ms on the grid. The previous report's 46 ms overrun reproduced in kind. The additional coincident case starts every cast at the origin. Both arm every compatible modifier and step 120 times.

| Current case | p50 ms | p95 ms | p99 ms | max ms | mutations |
|---|---:|---:|---:|---:|---:|
| 64 grid | 0.12 | 0.72 | 1.88 | 2.84 | 86 |
| 192 grid | 1.08 | 5.49 | 10.92 | 11.34 | 284 |
| 192 coincident | 0.59 | 8.64 | 13.86 | 28.81 | 208 |

The sweep discards X-separated boxes and uses a compact bit matrix to visit unique pairs in lexical order. A 192-entry matrix uses 4,608 bytes. True simultaneous contacts still have quadratic output size. Consecutive triggers reuse the modifier filter. Once all 24 mutations are spent, remaining deterministic triggers produce a batch refusal rather than individual diagnostic attempts. Chance-bearing graphs retain full evaluation for RNG continuity. The original 286 grid mutations were preserved in isolation. The revised combat definitions give 284 with both old and new broad phases. The regression tests cover duplicate buckets and replay after snapshot restoration.

## Mobile check

Chromium software rendering, emulated coarse touch and reduced motion, shell at 320×568, 360×640, 375×667, 568×320, 667×375, 844×390, 768×1024 and 1024×768. Checked the staged sandbox with updated CSS and a populated status line. On the smallest portrait, the stage grew from 302×204 to 302×287. The joystick, Run, portrait, Labs toggle, Targets and status now have separate space. The short landscape status is ellipsized. Taps opened and closed Labs and toggled Run twice. The menu had no animation. This check covered the existing HUD, before Foundry launcher integration.

These results do not certify real GPU frame rates, rendering resources, physical Galaxy A15 behavior, long-session stability or every possible graph load.

## Authoring and preview profiles

[Node measurements](compiler-profile.json) come from `node tools/profile-demiurge.mjs`. Ten warm-ups preceded 100 timed compilations per size. For 9, 35, 121 and 192 visits, p95 was 0.619, 0.906, 1.429 and 1.498 ms. The 192-node input includes 71 unused but validated nodes. The 121-node graph uses every scalar type. Thirty separate encounter replays per load include creation, fixed ticks, snapshots and teardown eligibility. Their durations are whole encounters, not individual ticks. Heap deltas include allocator and GC noise. Peak operation counts describe authored combat callbacks.

[Before actor batching](preview-before.json) and [after batching](preview-after.json) record three multi-target previews at 388 × 230 with Chromium 158 SwiftShader. Reproduce with `NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium node tools/profile-foundry-preview.mjs`. Each browser frame seeks one recorded tick. These intervals measure preview throughput under software rendering. They do not measure a complete game on a reference GPU.

| Trial | Peak draw calls before / after | After p50 / p95 / p99 ms | Peak geometries / materials / textures | Peak particles |
|---|---|---|---|---:|
| Cinder Tack | 297 / 137 | 16.7 / 50 / 50.1 | 73 / 56 / 1 | 40 |
| Orchard Kiln | 289 / 129 | 16.7 / 16.8 / 33.3 | 68 / 56 / 1 | 0 |
| Mantle of Kilns | 295 / 135 | 16.7 / 50 / 99.9 | 71 / 56 / 1 | 148 |

Shared armor geometry reduced draws and geometry counts. Frame tails did not improve consistently. Mantle of Kilns reached 116.7 ms. The 32 step controls to second animation frame measured 33.3 / 66.7 / 116.7 ms at p50 / p95 / p99. Each disposed canvas was removed. GPU memory recovery and sustained physical-device performance remain unverified.
