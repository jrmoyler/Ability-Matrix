# Arena visual review

**Blocked** against source `9ab479cdb891625e309a1646505ab1f92382badd`.

The registries contain 722 entries. 0 are missing from the manifest.

| Family | Records | Current scores | In remediation | Passed |
|---|---:|---:|---:|---:|
| catalyst-reaction | 69 | 0 | 0 | 0 |
| metamorphosis-mutation | 46 | 0 | 1 | 0 |
| foundry-ability | 69 | 0 | 7 | 0 |
| shipped-castable | 423 | 0 | 4 | 0 |
| shipped-mechanic | 115 | 0 | 0 | 0 |

Unscored entries have no current grade. Historical cards and mechanical validation cannot establish visual quality.
Every criterion must exceed 8.5. The [Ascendant rubric](QUALITY-RUBRIC.md) also requires at least 9 overall and for gameplay readability, elemental identity and motion. This check requires live verification and independent approval. Reviewers must inspect the referenced gameplay footage.

## First recorded concern for each entry in remediation

- `tech/smart-seeker` — Confirm the four corners stay legible during live tracking at gameplay distance.
- `foundry/copper-tap` — At gameplay distance the copper and blue segments still approach white where the two conductors cross.
- `foundry/switchyard-rain` — The five vertical leaders remain visible but the smallest ground forks are hard to follow around the receiver.
- `foundry/lenticular-fault` — Shard tips are brighter than their facet boundaries. The secondary pink bodies read more clearly than their surface detail.
- `foundry/proof-mark` — The glyph now faces the camera in azimuth. Steep overhead views can still foreshorten the vertical seal.
- `foundry/sunken-clock` — The hands occupy the foreground. Their orientation is relative to the camera, so orbiting may be mistaken for extra hand rotation.
- `foundry/vector-slip` — The chevrons leave clearance at the caster. A direct rear view can still compress the gaps between arrows.
- `foundry/spindle-rush` — The three strands separate near impact. In the four-way overlap, the lower coil still competes with the direction rails.
- `codex/crosscut` — Confirm both torn edges of the X stay visible against foliage in the arena.
- `codex/hollowvolley` — Check the separate rims and dark centers during overlapping casts in motion.
- `codex/slingvolley` — Confirm the leading stone and crater lips separate from arena dust in motion.
- `handcast/frost` — Check target visibility through overlapping panes and central mist.

## Reproduce

From the repository root, run `node tools/audit-arena-quality.mjs` to check HEAD. Set `ASCENDANT_EXPECT_COMMIT` to the reviewed source SHA for a separate evidence commit. Add `--json` for each ID, blocker and missing record. Exit code 1 indicates a blocked review.
