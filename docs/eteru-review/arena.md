# Arena review of all 4,930 Eteru spells

The [score sheet](arena.csv) covers the 23 elements. Filter by ID or spell name. Each attempt has a score, notes, the path to its [contact sheet](arena/), a column and three sampling times. Read down the left column first, then the right. Each row has an ID in the margin. The three frames run from left to right. A phase such as `travel@0.315` means a traveling cast at 31.5% of its visual timeline.

| IDs | First review | Below 8.5 | Latest below 8.5 |
| --- | ---: | ---: | ---: |
| 1–1,650 | 1,650 | 306 | 0 |
| 1,651–3,290 | 1,640 | 292 | 0 |
| 3,291–4,930 | 1,640 | 434 | 0 |
| **Total** | **4,930** | **1,032** | **0** |

Three agents each reviewed a separate range, with a fourth reviewing the corrected volleys. The agent making the visual corrections worked separately. A reviewer assessed each sampled cast, with additional reviews for anything below 8.5. The threshold means the key gesture, element and target are clear from the arena camera. Reviewers considered clipping, contrast, motion across the samples and whether the player remained visible. Similar variants can share notes. These are subjective agent judgments. No player panel or continuous animation certification is implied.

The 6,056 attempts cover 18,168 rendered frames. Of the 1,032 spells flagged, 947 passed on the first retake. Another 78 passed on the next, five needed a third revision and two needed a fourth. The smallest passing score was 8.5. One trailing tip in #1205 and one in #1295 still reach the upper boundary in the final samples.

## Changes visible from the player camera

- Turned four waterfalls toward the player. Bound horizontal jets, arc links and beams to the live cast direction. Fingertip Sparks now follows the hand and creates its reactive field at the caster.
- Lowered rain volleys, spread coincident dagger trails, opened room around the player in crowns and wards, and brought detached ground impacts back to the terrain.
- Added an expanding danger fan to Cone Warning, a hull and moving sails to Ghost Ship and a legible advance marker before Judgment and meteor strikes. The marker fades during impact.
- Added contrast around thin strokes and timed cues around faint attacks. Reduced overexposed flashes and smoke that covered the actor. The [prior isolated study](README.md) remains available for comparison.

## How the frames were made

Serve the staged site after `npm run build`. The [capture tool](../../tools/arena-frames.mjs) opens the production sandbox in Chromium, checks for live combat, calls the public Matrix cast bridge, confirms combat attribution and advances the app loop at a fixed simulation step. It renders the sampled frames with the active arena camera, player, targets and floor. It skips presentation between samples. Each cast starts after clearing the previous cast. Span attacks sample approach, contact and follow-through. Other casts sample early, middle and late poses. Times vary by the actual cast clock.

The sheets use performance mode and software WebGL, with the HUD outside the captured canvas. Most frames are 256 × 144, with 224 × 126 for the upper range. The sheets combine staged builds as changes landed. Only flagged spells were targeted for re-review, so the archive is a record of the review process, not a single full rerender of the final commit. It cannot establish continuous motion quality, every camera angle, or how every spell reads in a crowded duel. Use the separate [competitive simulations](../eteru-duels.md) and [real-time benchmark](../eteru-performance.md) for those measurements.

```sh
node tools/arena-frames.mjs http://127.0.0.1:8018/ frames 1 1650
node tools/arena-frames.mjs http://127.0.0.1:8018/ upper 3291 4930 --compact
node tools/arena-frames.mjs http://127.0.0.1:8018/ retakes 1125,1205,1295
node tools/arena-sheets.mjs sheets first frames
```

The sheet tool uses ImageMagick and DejaVu Sans Mono. Archive files live under docs and are excluded from the production download.
