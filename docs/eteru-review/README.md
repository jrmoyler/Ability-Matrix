# Eteru isolated visual review

See the [later arena review](arena.md) for individual grades and in-game retakes.

This is a provisional review of three poses per effect at a fixed distance. Reviewers examined silhouettes, lighting and material separation, composition, changes between poses and the clarity of the gesture. The scores are judgments by the agents working on the effects. A score below 8.5 triggered a revision and another look at all three poses.

| Score sheet | IDs | First pass below 8.5 | Reviewed again after changes | Latest below 8.5 |
| --- | ---: | ---: | ---: | ---: |
| [Classic](classic.csv) | 1,000 | 311 | 311 | 0 |
| [Collections](collections.csv) | 3,930 | 1,856 | 1,856 | 0 |

A 6–7 indicates lost detail or an illegible form. An 8 indicates a recognizable gesture with a visible flaw. At 8.5 the key gesture and element are clear in the sample. A 9 indicates particularly strong shaping and separation. Variants with the same visible traits share observations and scores. A blank retake score keeps the original judgment. The review includes incidental recaptures when an entire batch was rendered again.

The in-game camera, terrain, occlusion and other simultaneous casts can change readability. Sampled poses cannot establish motion between frames. This review uses the requested 8.5 threshold and leaves the separate [Ascendant release gates](../phase-ii/project-ascendant/QUALITY-RUBRIC.md) unchanged. It grants no independent approval.

## Arena spot checks

We rendered 13 selections at 800 × 480 in the production sandbox. Two needed a further adjustment after the isolated review. Ashfall now fades more gradually at the ground. Circuit Overload keeps its full width with a shorter column to leave room for the HUD. The camera and playback step match in each pair. Targets and combat reactions can vary between runs.

| Ability | Before the arena adjustment | After |
| --- | --- | --- |
| #1381 Ashfall | ![Ashfall before](arena/1381-before.png) | ![Ashfall after](arena/1381-after.png) |
| #3624 Circuit Overload | ![Circuit Overload before](arena/3624-before.png) | ![Circuit Overload after](arena/3624-after.png) |

## Review the frames

Each gallery puts the original above the retake when available. Look up the numeric ID in the top left of each group. The classic camera samples 19%, 47% and 74% of playback at 100 pixels square. The collection camera samples 17%, 47% and 79% at 96 pixels square. WebP sheets are compressed for browsing and excluded from the game build.

Examples include #94 petals, #1381 airborne dust, #2015 hammer contact, #2341 hoofprints, #4515 shield reflections and #4643 outer orbit. Compare [combat tuning](../eteru-balance.md), [all per-ID results](balance.csv) and [performance evidence](../eteru-performance.md) separately.

| IDs | | | | |
| --- | --- | --- | --- | --- |
| [1–100](frames/1-100.webp) | [101–200](frames/101-200.webp) | [201–300](frames/201-300.webp) | [301–400](frames/301-400.webp) | [401–500](frames/401-500.webp) |
| [501–600](frames/501-600.webp) | [601–700](frames/601-700.webp) | [701–800](frames/701-800.webp) | [801–900](frames/801-900.webp) | [901–1000](frames/901-1000.webp) |
| [1001–1100](frames/1001-1100.webp) | [1101–1200](frames/1101-1200.webp) | [1201–1300](frames/1201-1300.webp) | [1301–1400](frames/1301-1400.webp) | [1401–1500](frames/1401-1500.webp) |
| [1501–1600](frames/1501-1600.webp) | [1601–1700](frames/1601-1700.webp) | [1701–1800](frames/1701-1800.webp) | [1801–1900](frames/1801-1900.webp) | [1901–2000](frames/1901-2000.webp) |
| [2001–2100](frames/2001-2100.webp) | [2101–2200](frames/2101-2200.webp) | [2201–2300](frames/2201-2300.webp) | [2301–2400](frames/2301-2400.webp) | [2401–2500](frames/2401-2500.webp) |
| [2501–2600](frames/2501-2600.webp) | [2601–2700](frames/2601-2700.webp) | [2701–2800](frames/2701-2800.webp) | [2801–2900](frames/2801-2900.webp) | [2901–3000](frames/2901-3000.webp) |
| [3001–3100](frames/3001-3100.webp) | [3101–3200](frames/3101-3200.webp) | [3201–3300](frames/3201-3300.webp) | [3301–3400](frames/3301-3400.webp) | [3401–3500](frames/3401-3500.webp) |
| [3501–3600](frames/3501-3600.webp) | [3601–3700](frames/3601-3700.webp) | [3701–3800](frames/3701-3800.webp) | [3801–3900](frames/3801-3900.webp) | [3901–4000](frames/3901-4000.webp) |
| [4001–4100](frames/4001-4100.webp) | [4101–4200](frames/4101-4200.webp) | [4201–4300](frames/4201-4300.webp) | [4301–4400](frames/4301-4400.webp) | [4401–4500](frames/4401-4500.webp) |
| [4501–4600](frames/4501-4600.webp) | [4601–4700](frames/4601-4700.webp) | [4701–4800](frames/4701-4800.webp) | [4801–4900](frames/4801-4900.webp) | [4901–4930](frames/4901-4930.webp) |

## Reproduce the poses

With Playwright and the sandbox dependencies available, set `CHROMIUM_EXECUTABLE` to a Chromium binary. The review used headless Chromium and software WebGL. Run the capture tools from this branch against the sandbox sources from [the original integration](https://github.com/jrmoyler/Ability-Matrix/commit/4533f9c23e0c747b277ded00583ef8a915c0e351) and again against this revision for comparison. Keep the two results in separate directories.

```sh
node tools/render-eteru-classic.mjs /tmp/classic
node tools/capture-eteru.mjs /tmp/collections-a 1001 2900
node tools/capture-eteru.mjs /tmp/collections-b 2901 4930
```

Collection captures write 5×5 contact sheets, one PNG per pose and a JSON array listing the IDs by row. Only the listed cells in the last batch are populated. Classic captures label the poses by ID directly. These tools draw isolated effects. Use the [arena checks](../eteru.md) to assess them with combat enabled.
