# Foundry arena training · second pass

Renderer and training source `fa0fe5de28ee4784e8e4ddeacd1ca9a75d55facc`. All seven remain **IN_REMEDIATION**. The author has assigned no visual grades. See [the first pass](README.md) for the original baseline observations.

## How to play

Open the sandbox with `?foundryTraining=1` appended to its URL. Select a named ability while a standing practice dummy is in range. Each button targets the nearest eligible dummy and stays disabled through recovery. Tap different buttons to overlap casts. The readout reports practice damage. Normal sandbox sessions do not install these controls.

The practice runner advances the Foundry simulation at 30 Hz, samples the sandbox target each tick and renders into the gameplay scene. Removing, replacing or disabling the target stops the cast. Damage, deposits and reactions resolve inside a separate encounter per button. The arena health ledger and duel palette are unchanged. Simultaneous casts test visual interaction only.

## Gameplay evidence

Each row links full 800 × 500 WebGL frames. The capture driver places a standing dummy three units from the player, clicks the practice buttons in the DOM, then drives the complete application loop at fixed simulation steps. The HUD is outside the canvas. The second frame is one tick before first contact, which can be a wind-up or travelling frame. The final frame follows cleanup.

| Practice run | Steps | Peak draw calls | Frame sequence |
|---|---:|---:|---|
| Copper Tap | 72 | 106 | [T0](training/0-0.webp) · [T3](training/0-3.webp) · [T4](training/0-4.webp) · [T9](training/0-9.webp) · [T16](training/0-16.webp) · [T71](training/0-71.webp) |
| Switchyard Rain | 81 | 109 | [T0](training/1-0.webp) · [T10](training/1-10.webp) · [T11](training/1-11.webp) · [T16](training/1-16.webp) · [T23](training/1-23.webp) · [T80](training/1-80.webp) |
| Lenticular Fault | 93 | 119 | [T0](training/2-0.webp) · [T10](training/2-10.webp) · [T11](training/2-11.webp) · [T16](training/2-16.webp) · [T23](training/2-23.webp) · [T92](training/2-92.webp) |
| Proof Mark | 89 | 116 | [T0](training/3-0.webp) · [T46](training/3-46.webp) · [T47](training/3-47.webp) · [T52](training/3-52.webp) · [T59](training/3-59.webp) · [T88](training/3-88.webp) |
| Sunken Clock | 64 | 117 | [T0](training/4-0.webp) · [T12](training/4-12.webp) · [T13](training/4-13.webp) · [T18](training/4-18.webp) · [T25](training/4-25.webp) · [T63](training/4-63.webp) |
| Vector Slip | 71 | 123 | [T0](training/5-0.webp) · [T2](training/5-2.webp) · [T3](training/5-3.webp) · [T8](training/5-8.webp) · [T15](training/5-15.webp) · [T70](training/5-70.webp) |
| Spindle Rush | 87 | 126 | [T0](training/6-0.webp) · [T10](training/6-10.webp) · [T11](training/6-11.webp) · [T16](training/6-16.webp) · [T23](training/6-23.webp) · [T86](training/6-86.webp) |
| Copper Tap + Lenticular Fault + Sunken Clock | 95 | 140 | [T0](training/0-2-4-0.webp) · [T12](training/0-2-4-12.webp) · [T13](training/0-2-4-13.webp) · [T18](training/0-2-4-18.webp) · [T25](training/0-2-4-25.webp) · [T94](training/0-2-4-94.webp) |
| Switchyard Rain + Proof Mark + Vector Slip + Spindle Rush | 123 | 140 | [T0](training/1-3-5-6-0.webp) · [T46](training/1-3-5-6-46.webp) · [T47](training/1-3-5-6-47.webp) · [T52](training/1-3-5-6-52.webp) · [T59](training/1-3-5-6-59.webp) · [T122](training/1-3-5-6-122.webp) |

All 775 application frames ran through the software WebGL renderer. [Raw training events and per-frame counters](training/runs.json) include CPU wall time around each application call. These timings include shader warm-up and software rendering and exclude explicit GPU synchronization. They cannot predict device FPS. Each run returned to its initial top-level scene count.

## What changed and what still needs review

The isolated replay pairs use seed 7. Matched samples preserve blueprint hashes, damage, healing and event timing. Reduced-motion captures emulate the browser preference. They verify rendering with the preference set. They do not constitute an accessibility audit.

### Copper Tap

Separated the two contact points and narrowed the conductor cores. At gameplay distance the copper and blue segments still approach white where the two conductors cross.

[Baseline](before/stationary/foundry-copper-tap.webp) · [Revised](revision/stationary/foundry-copper-tap.webp) · [Concurrent simulation](revision/concurrent/foundry-copper-tap.webp) · [Reduced motion](reduced/stationary/foundry-copper-tap.webp) · [Stage](revision-stage/copper-tap.webp) · [Stage overlap](revision-stage/overlap-a.webp)

### Switchyard Rain

Moved the first strikes away from the receiver silhouette. The five vertical leaders remain visible but the smallest ground forks are hard to follow around the receiver.

[Baseline](before/stationary/foundry-switchyard-rain.webp) · [Revised](revision/stationary/foundry-switchyard-rain.webp) · [Concurrent simulation](revision/concurrent/foundry-switchyard-rain.webp) · [Reduced motion](reduced/stationary/foundry-switchyard-rain.webp) · [Stage](revision-stage/switchyard-rain.webp) · [Stage overlap](revision-stage/overlap-b.webp)

### Lenticular Fault

Opened the foreground and raised facets on the far side of the target. Shard tips are brighter than their facet boundaries. The secondary pink bodies read more clearly than their surface detail.

[Baseline](before/stationary/foundry-lenticular-fault.webp) · [Revised](revision/stationary/foundry-lenticular-fault.webp) · [Concurrent simulation](revision/concurrent/foundry-lenticular-fault.webp) · [Reduced motion](reduced/stationary/foundry-lenticular-fault.webp) · [Stage](revision-stage/lenticular-fault.webp) · [Stage overlap](revision-stage/overlap-a.webp)

### Proof Mark

Raised the seal and aligned its normal to the horizontal camera vector. The glyph now faces the camera in azimuth. Steep overhead views can still foreshorten the vertical seal.

[Baseline](before/stationary/foundry-proof-mark.webp) · [Revised](revision/stationary/foundry-proof-mark.webp) · [Concurrent simulation](revision/concurrent/foundry-proof-mark.webp) · [Reduced motion](reduced/stationary/foundry-proof-mark.webp) · [Stage](revision-stage/proof-mark.webp) · [Stage overlap](revision-stage/overlap-b.webp)

### Sunken Clock

Enlarged the dial and redirected both hands into the space left by the shards. The hands occupy the foreground. Their orientation is relative to the camera, so orbiting may be mistaken for extra hand rotation.

[Baseline](before/stationary/foundry-sunken-clock.webp) · [Revised](revision/stationary/foundry-sunken-clock.webp) · [Concurrent simulation](revision/concurrent/foundry-sunken-clock.webp) · [Reduced motion](reduced/stationary/foundry-sunken-clock.webp) · [Stage](revision-stage/sunken-clock.webp) · [Stage overlap](revision-stage/overlap-a.webp)

### Vector Slip

Scaled the chevrons to the actual path and reserved space at the caster. The chevrons leave clearance at the caster. A direct rear view can still compress the gaps between arrows.

[Baseline](before/stationary/foundry-vector-slip.webp) · [Revised](revision/stationary/foundry-vector-slip.webp) · [Concurrent simulation](revision/concurrent/foundry-vector-slip.webp) · [Reduced motion](reduced/stationary/foundry-vector-slip.webp) · [Stage](revision-stage/vector-slip.webp) · [Stage overlap](revision-stage/overlap-b.webp)

### Spindle Rush

Narrowed the helix, preserved its radius at contact and scaled its length to the path. The three strands separate near impact. In the four-way overlap, the lower coil still competes with the direction rails.

[Baseline](before/stationary/foundry-spindle-rush.webp) · [Revised](revision/stationary/foundry-spindle-rush.webp) · [Concurrent simulation](revision/concurrent/foundry-spindle-rush.webp) · [Reduced motion](reduced/stationary/foundry-spindle-rush.webp) · [Stage](revision-stage/spindle-rush.webp) · [Stage overlap](revision-stage/overlap-b.webp)

## Reproduction

Install the root and sandbox lockfiles with npm ci. Set NODE_PATH to the parent directory of Playwright and CHROMIUM_PATH to a WebGL2 Chromium binary. Run each capture separately.

```sh
node tools/capture-training.mjs
node tools/ascendant-stage.mjs
PASS=revision node tools/capture-seven.mjs
PASS=reduced node tools/capture-seven.mjs
node --test tests/ascendant-seven.test.mjs
node tools/ascendant-quality-gate.mjs
```

Inspect the two overlaps, off-axis camera movement, element identity, hit feedback and expiration against Linear at equivalent distance. Obtain device measurements and an independent rubric review before release. Re-capture on the candidate revision if the source changes.
