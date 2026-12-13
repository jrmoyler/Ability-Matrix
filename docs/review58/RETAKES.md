# How to read the gameplay review

[Open the grade table](SCORES.md) to see each family and the entries still at or below 8.5. A reviewer inspected the sampled gameplay for each entry. The original 722-entry pass identified 386 entries for changes. The order in the open list follows the latest observed score, lowest first.

A reviewer judged whether the effect has a recognizable shape and material, whether it leaves the caster and target readable, and whether the impact lines up with the action. Where available, multiple phases also show how the form develops and clears. The decimal scores are subjective. Narrow differences are a reason to inspect the evidence directly.

## Capture conditions

The scripts run the built sandbox in Chromium with software WebGL, a reduced viewport and a 512-pixel shadow map. They advance the live game systems under controlled conditions and draw selected ticks. This supports comparisons of shapes, overlap, framing and impact. Frame rate and full-speed motion on a physical device require a separate playtest.

- **Castables** use the live selection, aim and confirmation paths. The strips show successive simulation frames, with longer sequences for Atelier and layered shots. Full sample details are in the [original index](arena/cast.md).
- **Mechanics** use family-specific actions including incoming threats, stance charges, terrain placement and convergence ingredients. See the [original phases](arena/mechanic.md).
- **Catalyst** uses the practice control and checks that each expected mesh is visible on the chosen receiver at three ticks. A fixed pose isolates the reaction.
- **Mutations** use the live engine and seeded carrier genomes. Each pair samples one and six ticks after the recorded trigger. Partial transmutations are labeled in the [review](mutation-grades.md).
- **Foundry** uses the live picker with a fixed target arrangement. It requires positive damage or healing before recording a contact three ticks later. The first 64 initial contacts were recaptured on the incoming PR. The final five initial entries use the archived samples after a browser interruption. All 69 entries have new contact retakes. The [hit log](retakes/foundry-after/hits.json) identifies the contact tick for each tile.

## Reproduce

Run from the project root with the root and sandbox dependencies installed, a production sandbox build, Playwright and Chromium. Supply the browser executable using CHROMIUM_PATH and CHROMIUM_EXECUTABLE. Use fresh output directories to avoid mixing builds.

```sh
node tools/capture-standard-catalog.mjs /tmp/casts --dist --compact
node tools/capture-mechanics.mjs /tmp/mechanics --dist --compact
node tools/capture-arena-reactions.mjs /tmp/reactions
MUTATION_OUT=/tmp/mutations node tools/capture-arena-mutations.mjs
FOUNDRY_OUT=/tmp/foundry node tools/capture-foundry-69.mjs
FOUNDRY_OUT=/tmp/foundry python tools/sheet-foundry-69.py
python tools/sheet-cast-retakes.py /tmp/casts first
python tools/sheet-cast-retakes.py /tmp/casts second
```

The compact option uses 352 × 220 for casts and 384 × 240 for mechanics. It allows 45 and 60 simulation ticks for cleanup, respectively. Layered shots use the browser compositor. Use the ID and phase labels when comparing. Preserve the initial observations when adding a new grade.

```sh
node tools/check-review58.mjs
node tools/review58-grades.mjs --write
node tools/review58-grades.mjs --require-above
```

The final command exits unsuccessfully while any latest sampled grade is 8.5 or lower. It reads reviewer judgments and checks roster coverage and linked files. A passing sample check cannot grant human release approval.
