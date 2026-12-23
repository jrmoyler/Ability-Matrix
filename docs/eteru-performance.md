# Eteru arena performance

A physical-device result is pending. The development environment has no attached handset, GPU passthrough or configured real-device lab. Chromium with SwiftShader exercises the report workflow. Its frame times cannot establish a phone's performance.

## Latest first-use and replay measurements

The [full JSON export](eteru-performance/arena-performance-mode.json) includes every animation frame interval from the staged production benchmark. Chromium 148 ran SwiftShader in a 412 × 760 touch viewport at DPR 1. The internal WebGL canvas was 191 × 354, with the DOM controls at the original viewport resolution. Catalog warm-up was disabled. The replay used the same browser and scene sequence immediately after first use. No other benchmark, render capture or build ran alongside this measurement.

| Scene | First use FPS | Replay FPS | Replay p95 ms | Replay intervals over budget |
| --- | ---: | ---: | ---: | ---: |
| Idle | 53.41 | 54.07 | 16.8 | 3 of 164 |
| Winter’s Point ×3 | 6.46 | 52.23 | 16.8 | 4 of 168 |
| Angel Strike | 39.28 | 46.61 | 16.8 | 3 of 167 |
| Heart of the Tide | 19.79 | 40.40 | 33.4 | 6 of 134 |
| Three simultaneous casts | 14.94 | 31.09 | 33.4 | 5 of 100 |

All five replays averaged at least 30 FPS. First-use volley, water and overlap fell short. The first volley had a 2,049.8 ms frame interval and its cast request took 2,256.2 ms. Even on replay, 21 of 733 intervals missed budget and the longest was 566.8 ms. These short samples leave first-use latency, sustained frame pacing and hardware performance open.

Coarse pointers and software WebGL default to the performance profile. Use `?quality=cinematic` or `?quality=performance` on the sandbox URL to select a profile. The performance profile limits pixels to 560,000 on hardware and 68,000 on software, simplifies skinned meshes, trims secondary spray and uses a lighter floor and direct color pass for idle and Eteru play. The cinematic post pipeline still runs for other active packs. The host releases a bounded queue of detached effects after a quiet interval, so immediate repeats can reuse shader programs. Clearing a cast removes it from gameplay immediately. Embedded mode also skips updating the two hidden HUD panels.

## Run on hardware

Open `/performance/` on a staged build or PR preview. For a deployment in a subdirectory, append `performance/` to the site root. This opt-in page embeds the production sandbox in the current viewport. Regular players incur no profiling work.

1. Use a physical Galaxy A15-class handset for the [mobile target](phase-ii/project-ascendant/PERFORMANCE-REPORT.md) of 30 FPS. Record the exact model, OS, browser, battery saver setting, display refresh rate and ambient conditions with the results. For the desktop target select 60 FPS.
2. Select **I’m testing on a physical device** and enter the model and OS. Leave catalog warm-up enabled for normal game behavior. Keep orientation fixed. Avoid other foreground apps, charging, screen recording and remote debugging during a timing run.
3. Run **First pass + replay** on a fresh launch. Tap **Save JSON**. Repeat on a warm launch and run **Repeated passes** for at least five minutes. Compare early and late passes to look for slowdown or retained resources. A warm HTTP cache can shorten a first pass.
4. Repeat on the comparison build at the same render dimensions and quality settings. To compare with a revision lacking this page, copy `tools/performance/` into that build's `site/performance/` after staging it. Record both commit IDs alongside the downloaded reports.
5. Compare all scenarios separately. Inspect p50, p95, p99, maximum frame time, spikes over 50 ms, budget misses, effect request latency and resource counts after clearing. Confirm any suspected thermal throttling with hardware tools in a separate profiling session.

A run interrupted by losing visibility, changing render size, stopping the arena, missing a requested effect or losing WebGL context cannot produce a completed report. If the device loses its tab or crashes, record the failure separately. The page keeps no persistent benchmark history and sends no reports to a server.

## Shadow budget

The performance profile disables the shadow map. The export includes the configured map size even when `shadows` is false.

The first touch-emulation run exposed a 4,096 × 4,096 sun shadow map, the same allocation as desktop. Cinematic rendering uses 2,048 × 2,048 on coarse-pointer devices, reducing that map from 16,777,216 to 4,194,304 texels. The orthographic coverage is unchanged and the filter radius scales with resolution to maintain shadow softness. Fine-pointer devices keep 4,096 × 4,096. This reduces the size of one render target by 75%. Frame-rate and thermal effects need physical measurements.

## Coverage and limits

Each pass samples idle, Winter’s Point ×3 (#1083), Angel Strike (#4926), Heart of the Tide (#4767) and a burst of Elemental Shield (#199), Arena Supernova (#952) and Plasma cyclone (#4804). The burst must reach three simultaneous casts. Each scene captures imports and startup stalls, then at least three seconds after the last cast begins. Long effects are cleared after the window. This is a representative workload across both source collections, all three targeting paths and multiple roles.

The report records the entry bundle, renderer string, viewport, drawing buffer, browser and renderer pixel ratios, shadows, accessibility and input settings. Software renderer detection overrides an operator declaration. A user agent, touch flag or GPU string cannot authenticate hardware. Review the operator's test record separately.

- Frame times are browser animation callback intervals in milliseconds. FPS is the frame count divided by elapsed time. Percentiles use nearest rank. Budget misses allow 0.5 ms for timestamp precision.
- The scene receipts include offsets from scene start for dispatch, bridge completion and the first observed frame with the active effect. Subtract the request offset for per-cast latency. These timings do not measure touch-to-photon latency.
- Raw samples include simulation ticks advanced, active effects, draw calls, triangles, points and lines from the arena. Resource snapshots give Three.js counts before, at the end and after Clear. Retained caches can grow on a first pass. Compare later identical passes before attributing growth to leaks.
- GPU execution time, presented-screen frames, OS memory pressure and temperature need external instrumentation. This benchmark preserves the game clock, frame loop, renderer, accessibility settings, combat and level of detail. The intro fly-in is skipped. The full Matrix picker is outside the measurement.

## Historical software measurements

All four Chromium 148 runs used SwiftShader with a 412 × 760 touch viewport and DPR 1 on a shared CPU. All four completed six casts, reached three simultaneous effects and cleared every active cast. None sustained the 30 FPS target. The samples establish that the export and shadow allocation work. The low sample counts, concurrent workloads and other source changes preclude drawing a performance conclusion from the timing differences.

| Export | Arena bundle | Shadow map | Intervals over budget | Peak draw calls |
| --- | --- | --- | ---: | ---: |
| [Original PR #60](eteru-performance/pr60-software.json) | `index-CNR9uTQ6.js` | 4,096 × 4,096 | 30 of 36 | 125 |
| [Touch cap development build](eteru-performance/touch-software.json) | `index-DfCwIMwA.js` | 2,048 × 2,048 | 26 of 42 | 125 |
| [Before arena retakes](eteru-performance/final-software.json) | `index-CPyjPwYL.js` | 2,048 × 2,048 | 33 of 42 | 125 |
| [Before performance mode](eteru-performance/arena-retake-software.json) | `index-DvauTCis.js` | 2,048 × 2,048 | 28 of 40 | 125 |

## Reproduce the automated check

With Playwright and Chromium available, run `npm run build` and serve `site/` on localhost. Set `CHROMIUM_EXECUTABLE` if the browser is outside Playwright’s cache.

```sh
node --test tests/eteru-performance.test.mjs
node tools/check-eteru-performance.mjs http://127.0.0.1:8058/ software.json --replay
```

The software check runs two passes with `--replay` and a single pass by default at a 412 × 760 touch viewport, DPR 1, with background catalog warm-up off. It verifies the real cast sequence, frame counters, cleanup and JSON download. It deliberately has no hardware pass score.
