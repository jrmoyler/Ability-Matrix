# Evolving elemental spectacles

A nearby landing or committed reaction adds its elements to the existing spectacle. A fresh element triggers one reconciliation. The scene disposes excluded forms before creating their replacements, and updates retained materials in place. A duplicate cue can still increase the footprint and power. It does not extend the lifetime or replay the entrance.

The pool interpolates its uniforms from their current values for 450 ms (120 ms with reduced motion). Heat opens fissures outward, contamination follows flow contours and conduction illuminates wet ridges. The existing particle systems supply bubbles, fumes, sparks and mist. Emitted particles finish their individual lifetimes. Persistent frost, arc and plume scorch marks have generation-checked release handles so a retiring layer cannot erase another effect's recycled decal.

## Captures

Each strip uses a fixed crop across a single live sandbox scene. Elements arrive through the sandbox's public combat preview at 0, 2 and, where applicable, 4 seconds. Seed 45 controls spectacle randomness after application startup. The fixed 30 Hz simulation clock is independent of screenshot speed.

![Mud absorbs fire in the same footprint](mud.jpg)

![Earth and frost give way to a hot surface and steam](melt.jpg)

![Contamination and electrification of the same pool](charge.jpg)

The visual references were the original Linear [Glacier](../castables/sheets/linear__glacier-sheet.jpg), [Meteor](../castables/sheets/linear__meteor-sheet.jpg) and [Beam](../castables/sheets/linear__beam-sheet.jpg) captures. I compared silhouette, readability at combat distance, and separation between arrival and payoff. The first two strips show the mud gaining bright fissures and the ice silhouette clearing before the settled lava and steam. In the fourth-element sequence the pool turns green before the lightning arrives, and the green surface stays visible underneath the branching arcs. The brief fusion dome obscures part of the surface during impact. The captures support those specific observations. Other pairs and third-element arrivals have lifecycle coverage only. Higher-order sequences outside the named cases remain untested.

## Verification

- All 23 elements, 253 distinct unordered pairs, and 5,313 pair-to-third-element arrivals exercised with real layer constructors, materials, the particle engine and decals. The regression suite checks the plan, object identity for retained layers, disposal and light cleanup.
- All 529 ordered landing pairs, including repeated elements and refused combinations, exercised through the region cue handler.
- Focused tests cover late heating, intermediate and final uniforms, duplicate cues, frost decal removal, rapid poison → storm → fire arrivals, multiple retained material types, exhausted light capacity, pooled decal reuse and reduced motion.
- Full suite with software WebGL readback enabled: 1,625 passed, zero skipped. All production packs and the staged site built successfully.
- The update changes the sandbox source digest. Vendored pack equality and the inventory tests passed; the castable catalog, combat resolution and pinned assets have no changes.

## CPU measurements

Node 24.24.0, four simultaneous scenes, 60 Hz fixed steps, 10 warm-up runs followed by 50 measured runs. Each run simulates four seconds. Updates include decals, bursts, lights and flushing the particle buffers. Arrivals time a single post-initial call to the public spectacle preview. These are CPU simulation timings. Display, shader compilation, postprocessing and GPU execution are outside the timer.

| Measurement | Samples per revision | Main median / p95 | PR median / p95 |
|---|---:|---:|---:|
| Four-scene update | 12,000 | 0.0330 / 0.0764 ms | 0.0285 / 0.0680 ms |
| Element arrival | 300 | 0.0352 / 0.1112 ms | 0.0455 / 0.1211 ms |

One run per revision on the same host. Main was b80601d. Arrival now includes retirement and retargeting. The separate sandbox capture counters are renderer-wide and include unrelated background warm-up. The identity tests give a narrower allocation check: the retained pool keeps its mesh, shader material and geometry, and all eight shared particle systems remain in use across the transition. Physical-device FPS and GPU frame time were unmeasured.

## Reproduce

From the repository root, install the locked root and sandbox packages. The capture helper also needs Playwright and its Chromium browser, or set `CHROMIUM_PATH` to a local Chromium executable.

```sh
node --test tests/combo-lifecycle.test.mjs
node tools/benchmark-combo.mjs
node tools/capture-combo.mjs /tmp/combo earth+water@0 fire@2 --times=1.5,2.2,3.4 --seed=45 --metrics --sheet
node tools/capture-combo.mjs /tmp/combo frost+earth@0 fire@2 --times=1.5,2.2,3.4 --seed=45 --metrics --sheet
node tools/capture-combo.mjs /tmp/combo water+earth@0 poison@2 storm@4 --times=1.5,3.4,4.2,5.4 --seed=45 --metrics --sheet
```
