# Release Gates & CI Quality Gate

## Gate command

```bash
node tools/ascendant-quality-gate.mjs docs/phase-ii/project-ascendant/quality-manifests.json
ASCENDANT_EXPECT_COMMIT=$(git rev-parse HEAD) node tools/ascendant-quality-gate.mjs
```

Exit 1 on: missing manifests/fields, invalid states, duplicate IDs, APPROVED
entries below the 9.0 floor / 8.5 criterion floor / 9.0 key-criterion floor,
APPROVED without evidence, independent reviewer, review date, mechanical /
performance / accessibility review, APPROVED with outstanding defects, or
stale evidence when `ASCENDANT_EXPECT_COMMIT` is set.

Tests: `tests/ascendant-quality-gate.test.mjs` (schema, floor, independence,
staleness, duplicates).

## CI wiring

Implemented in this PR: `.github/workflows/quality-gate.yml` runs on
every pull request and on pushes to main — per-pack dependency install,
full `npm test`, production build, and the manifest gate. Until branch
protection is enabled by a repo admin, this workflow reports but does
not platform-block merges.

## Limitations (disclosed, not hidden)

- Repository permissions for protected-branch enforcement cannot be changed
  from this PR; branch-protection must be enabled by a repo admin in GitHub
  settings. Until then the gate is a required local/review check, documented
  here, not a platform-enforced block.
- First CI run of the workflow on PR #55 (2026-12-11) did not start: GitHub
  reported the account locked due to a billing issue. The workflow is
  therefore committed but not yet observed green in CI; local runs of the
  identical steps pass (see TEST-REPORT.md). Resolve billing, re-run the
  workflow, and only then treat CI enforcement as active.
- CI validates manifest completeness and claim consistency. It does **not**
  and cannot determine whether an effect is artistically 9/10 — independent
  human review of actual gameplay evidence remains mandatory.
- Unapproved new production content is detectable (new shipped content with
  no manifest or an `UNREVIEWED` manifest marked release-eligible fails
  review), but catalog-addition diffing is a reviewer duty until a catalog
  hook is added.

## Selectable catalog

Run `node tools/certify-catalog.mjs <reviewed-source-commit>` for a release
decision covering the selectable castables and mechanics. A pending entry,
omitted ID, duplicate, family mismatch or invalid approval fails this command.
The schema check above permits work in progress. Reviewers must still verify
identity, gameplay evidence and scores directly.

To refresh activation evidence, start from a clean runtime checkout, install
the pack dependencies and use a new output directory. If the build refreshed
generated catalog timestamps, verify and revert those timestamp changes first.

```sh
npm run build
out=$(mktemp -d)
node tools/capture-standard-catalog.mjs "$out" --simulate --dist
node tools/record-catalog-validation.mjs "$out"
node tools/check-review57.mjs
node tools/ascendant-quality-gate.mjs
```

The recorder runs the mechanic tests itself. It requires one successful
simulation per live castable. A buff command can succeed without occupying
an active slot. This procedure does not measure image quality or performance.

Run the audio and mobile layout checks separately in a built sandbox with Playwright.

```sh
node tools/capture-mechanics.mjs "$out" --dist --audio-only
node tools/capture-mechanics.mjs "$out" --dist --picker-only
```

The audio check renders one OfflineAudioContext per preset and rejects silence,
out-of-range peaks and duplicate waveforms. The picker check counts the buttons
under each filter at 390 × 844 and hit-tests the first and last of each list.
