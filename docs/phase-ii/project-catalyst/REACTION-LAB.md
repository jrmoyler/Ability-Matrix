# Reaction Laboratory

Open **Reaction Lab** above the sandbox arena. Select a regression scenario and press **Step** for its first fixed-tick contact. Each of the 69 scenarios loads its registry definition, initial elements and required environmental parameters. The standalone sandbox URL also accepts `?reactionLab=1` or `?reactionLab=<stable reaction ID>`.

| Control | Effect |
|---|---|
| Resident, Incoming, Third input | Configure a two- or three-reagent contact. Intensities range from 0 to 1. |
| Input mode | Dispatch in authored order, or submit a simultaneous packet for graph arbitration. |
| Inject | Queue one contact. Multiple injections before stepping share the next tick. |
| Propagation | Isolate the origin cell or connect it to east and west recipients. Whether a front travels depends on the resolved edge. |
| Target and environmental parameters | Configure the target kind and sparse normalized field samples for the next packet. Empty fields use graph defaults. |
| Run, Pause, Step | Advance the fixed-step engine, freeze the current frame or advance by one simulation tick. |
| Seed, Reset | Start an empty isolated engine at the selected unsigned seed. |
| Replay | Restore the input log, recompute the terminal tick and verify its state hash. |
| Timeline | Inspect bounded event history, parent ID, depth, source, cast, region, combat intent, parameter change, energy balance and product expiry. |
| Graph | Inspect the inputs, winning edge, conditions, products, policy and legacy pairing for the form selection. |
| Pair matrix | Select a resident to inspect its row of 23 incoming elements under the current settings. Select a cell for its graph details. |
| Live arena | Read the integrated arena engine's recent trace and counters. |

The isolated stage uses the shared Three.js presentation and advances it at the engine's simulation tick. It releases its WebGL context on close. The timeline remains usable when a WebGL context cannot be created. Lab combat records describe simulated intents. Inspect the arena and its combat manager for applied damage or protection outcomes.

For capture automation, call `app.reactionLab.open()`, `app.reactionLab.loadScenario(id)`, then `app.reactionLab.step(n)`. Read `.state()` for the full retained event records, diagnostics, products, counters and hash. Capture `canvas[data-catalyst-stage]` on the same tick. Scripts can import `installReactionLab` into a sandbox-origin Vite page to exercise the isolated stage without loading the arena. The **Live arena** view requires an initialized sandbox.

## Browser checks

Run `node tools/check-catalyst-lab.mjs` with Playwright available and `CHROMIUM_PATH` pointing to Chromium. Set `CATALYST_EVIDENCE` to a directory to write desktop and mobile-layout screenshots. Set `STAGED_URL` to the root of a served production build (including a trailing slash) to check the live standalone and shell-embedded launchers.

The isolated software-WebGL check exercised all 69 scenarios, matrix drill-down, two outgoing branches, replay, keyboard dismissal, re-opening and disposal. The 390 × 844 viewport had no horizontal overflow. These viewport checks do not establish physical mobile performance.

The optional staged smoke check disables catalog warmup with `warm=0` and uses the repository's capture shadow budget and stops the background arena loop when the application is assigned. It exercises the actual lab launcher, hit testing and step control under software rendering. Use the performance report for concurrent arena frame timing.
