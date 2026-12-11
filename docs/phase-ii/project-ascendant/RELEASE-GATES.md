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
