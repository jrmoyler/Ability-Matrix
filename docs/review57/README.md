# Individual visual screening on PR 57

The review covers all 607 entries in the Ascendant inventory. Each entry has a separate observation. The review uses the 8/10 target to identify visual problems. Evidence varies from archived arena samples to fresh isolated replays. A passing test or an isolated render cannot establish a full-speed gameplay score.

| Review | Entries | Main findings |
|---|---:|---|
| [Original packs and cinematic effects](core.md) | 86 | Eight visibility fixes for dense shells, beams, dust and portals |
| [Codex](codex.md) | 152 | Thirteen material corrections, with shader captures |
| [Atelier](atelier.md) | 115 | Repeated hits restarted pulses. Five Void casts had lost their individual shapes |
| [Expansion and Matrix New](expansion.md) | 70 | Eight casts scored below target in archived gameplay and received a second pass |
| [Catalyst](catalyst.md) | 69 | Branches now originate at the correct parent. Secondary effects leave more room for the primary reaction |
| [Metamorphosis](mutations.md) | 46 | Camera framing, overlapping carriers and transformation cues |
| [Foundry](foundry.md) | 69 | Receiver visibility, impact shapes and wake placement |

Run `node tools/check-review57.mjs` to check row coverage and evidence links. The [Ascendant cards](../phase-ii/project-ascendant/quality-manifests.json) track the five follow-ups separately from historical scores. The 253 [elemental combinations](../permafrost/pairs.md) are separate from these 607 records.

## What to verify next

Check simultaneous casts at normal gameplay speed, then reduced motion and mobile. Prioritize late frames of Sling Volley, Hollow Volley and Crosscut, small Smart Seeker brackets, and dense ice impacts. The source inventories were refreshed for intentional presentation edits. No changes to catalog entries, preset values or gameplay timing were required.

## Follow-up on the five flagged effects

[Crosscut, Hollow Volley and Sling Volley](codex-followup.jpg) appear in that order at frames 7, 19, 32 and 46 at 30 Hz. These isolated WebGL captures use a 7 m cast, a plain floor and simulated support systems. Crosscut keeps the torn edges of the X visible. Hollow Volley has narrower, lower stone rims and brighter spiral crests, though overlapping wells still read as a dark cluster. Sling Volley uses brighter grazing light and avoids undefined GLSL powers on the inside of crater and skid edges.

[Smart Seeker](tech-smart-seeker.jpg) shows the larger corner marks in the mutation lab at tick 4. [Glacial Prison](glacial-followup.jpg) at frames 12, 32 and 52 reduces central pane glare, mist opacity, foot light and the glow behind the target. The older arena strip in core.md predates these changes. Full-speed arena and mobile review remain open.

## Hollow Volley in the arena

[Before](hollow-before.jpg) and [after](hollow-after.jpg) show frames 7, 19, 32 and 46 at 30 Hz with clustered targets and an 11.5 m camera distance. The historical [card](../castables/handoff/catalog-nine/README.md#codex) calls for visible gaps and dark centers. The earlier isolated strip above predates the fix. Seven overlapping black impacts obscured the lane because the Void renderer masked the cast’s own wells. The renderer now uses each seed’s actual landing and limits the rim radius to leave space between neighbors.

Reproduce with `node tools/capture-cast.mjs out codex/hollowvolley --frames=7,19,32,46 --sheet --distance=11.5`. The two runs use the same settings with independent simulation randomness.

## Arena retakes and tracking checks

Each arena strip samples frames 7, 19, 32 and 46 at 30 Hz, 11.5 m from a single cast with clustered targets. The simulation advances between samples. These images cannot measure frame pacing or simultaneous casts.

- [Crosscut](retakes/codex__crosscut-sheet.jpg) uses a shadowed bevel behind the outer edge. The X remains visible across the leaves after the blades cross.
- [Sling Volley](retakes/codex__slingvolley-sheet.jpg) shades the stone faces and raised crater banks by light direction. The opening stones overlap in perspective. The individual lips are easier to follow once the dust clears.
- [Hollow Volley](retakes/codex__hollowvolley-sheet.jpg) keeps the spiral outside a dark central throat. Each foreground well has a separate broken rim. The distant wells compress together in perspective.
- [Smart Seeker](retakes/tech-smart-seeker.jpg) and [Sightline Lock](retakes/light-sightline-lock.jpg) share the targeting renderer. Each pair of arms now meets at a right angle around an open center. These two captures show mutation probes, without the arena camera or foliage.
- Glacial Shard Storm showed excessive flake overlap in the [first arena capture](retakes/storm-before.jpg). In the [second capture](retakes/handcast__glacial-sheet.jpg), reduced lattice fill, vapor emission and glint peaks leave the individual flakes visible. The impact core still briefly obscures the center target. Each run uses independent particle randomness.
- [Glacial Prison](retakes/handcast__frost-sheet.jpg) reduces distortion in the torso window and limits light at the foot of the wall. The base remains bright enough to obscure parts of the clustered silhouettes. This replay used 576 × 360 pixels and a 512 px shadow map after the larger capture crashed.

[Castable and mechanic follow-up](catalog-pass/README.md) covers the 423 castables and 115 mechanics separately, with new arena samples, Worldshape previews and Codex renders.
