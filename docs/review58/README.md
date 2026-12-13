# Arena review for PR 58

[Individual grades and open entries](SCORES.md) · [Review method and retakes](RETAKES.md)

The 722 quality cards now link to sampled gameplay. Open a family below to find an ID, its sheet and its row. The first castable pass contains 71 sheets. The current index uses the latest take for each ID, so unchanged rows also appear on the comparison sheets.

| Family | Entries | Samples per entry | Observations and captures |
|---|---:|---|---|
| Castables | 423 | 3–5 | [1–212](first.md) · [213–423](second.md) · [First pass](arena/before/cast.md) · [Latest](arena/cast.md) |
| Mechanics | 115 | 3–4 | [Individual observations](mechanics.md) · [Phases](arena/mechanic.md) |
| Catalyst reactions | 69 | 3 | [Contact, midlife and decay](reactions/README.md) |
| Metamorphosis mutations | 46 | 2 | [Trigger and follow-through](mutations/README.md) · [Recorded conditions](mutations/records.json) |
| Foundry | 69 | 1 | [Initial contacts](foundry/README.md) · [Retakes](foundry/after/README.md) |

Counted once per entry and phase, the latest set contains 2,320 samples. Multiple reviewers compared silhouettes, light, targeting, ground contact, framing and the transitions visible between sampled phases. Reviewers worked from the rendered arena and the archived comparison material. Some reviewers also contributed changes to other families. These are observations by agents. The [release gate](../phase-ii/project-ascendant/RELEASE-GATES.md) requires human gameplay review.

## Reading the evidence

The captures come from successive production builds during remediation. They use Chromium software rendering and smaller shadow maps. Samples show the actual sandbox with controlled time and setup. They do not cover all camera angles, continuous motion, player input, every combination or physical devices. Brightness and occlusion can vary with target position. A disappearance can also be caused by knockdown or a completed hit. The family notes describe scoped fixtures such as directly seeded mutation carriers, partial transmutations and fixed-camera contact tests.

The counter tests deliver each guard's authored threat. Convergence tests check that the seeded surface is among the exact regions counted by the preview. An additional compatible terrain response can contribute a second ingredient. A separate arena check exercises the 115 mechanic buttons through five filters in a 390 × 844 browser viewport.

## Reproduction

Build the sandbox from the repository root with `npm run build`. Install Playwright and Chromium for browser runs. The family documents detail their respective tools. For castables and mechanics use `node tools/capture-standard-catalog.mjs <casts> --dist` and `node tools/capture-mechanics.mjs <mechanics> --dist`. The review runs reduced capture size, reset the arena between casts and periodically restarted the renderer to stay within software-rendering memory limits. The resumption runs used 45 cleanup frames for castables and 60 for mechanics. The default scripts allow more time for cleanup.

Use `python tools/sheet-review58.py <casts> <retakes> <mechanics> <output>` with Pillow to build the two indexes and labeled sheets. The retakes directory may be empty. Run `node tools/check-review58.mjs` to verify coverage and paths. The [visual audit](../phase-ii/project-ascendant/ARENA-REVIEW.md) separately reports scored and approved entries. No numeric grade was inferred from coverage or test results.
