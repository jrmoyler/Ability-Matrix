# Track A (Project Sovereignty) Coordination Report

## Verified state at Ascendant branch creation (2026-12-11)

- `main` HEAD: `23c6463f4e7a0e4b16ffc6f32e830096019488d6` (PR #53 merge).
- PRs #49 (Genesis), #50 (Catalyst), #51 (Genesis determinism), #52 (Metamorphosis), #53 (Demiurge): all **merged**.
- Update (2026-12-11, later): Track A is now active as draft PR #54
  (Project Sovereignty, branch codex/project-sovereignty-domain-territory-engine);
  Ascendant is PR #55. Ascendant was branched before #54 existed and
  remains independent (not stacked). File-overlap audit: the ONLY file
  both branches modify is tests/fixtures/original-inventory.json — both
  recomputed the packs/sandbox snapshot (Ascendant: 2,129 files digest
  fix for PR #53 commit 524d6c73; Sovereignty: 2,144 files including its
  new sovereignty modules). This is a known, expected merge conflict:
  whichever PR merges second must re-run the digest recomputation
  against the merged packs/sandbox tree (file count will be 2,144+)
  and re-run tests/sandbox-integration.test.mjs. No other shared-file
  conflicts exist (verified with git merge-tree).
- Ascendant therefore branched independently from verified `main` as `cursor/project-ascendant-production-remediation-ebf1`. The brief's suggested name (`codex/project-ascendant-production-remediation`) was superseded by this workspace's mandatory `cursor/…-ebf1` branch template.
- Expected PR #55 is not guaranteed: GitHub assigns numbers sequentially. Verified actual number is reported in the PR itself.

## Shared-file ownership boundaries

| Surface | Owner | Rule |
|---|---|---|
| Ascendant quality manifests, rubric, gate tooling (`tools/ascendant-*`, `docs/phase-ii/project-ascendant/`) | Track B | Sovereignty consumes read-only; new content (incl. domains) must add manifests here. |
| Elemental material/shader/geometry/motion standards | Track B | Sovereignty domain presentation should build on these, not fork them. |
| Domain engine, domain Foundry nodes, domain lifecycle/conflict effects | Track A | Ascendant does not implement a competing Domain Engine. |
| Foundry compiler/runtime shared interfaces | Joint — one owner per file | Changes narrowly scoped; coordinate contracts before dependent work; no competing infrastructure rewrites. |
| Combat authorization (UCSM interfaces) | Track B for corrections | Sovereignty must route domain damage/healing through the same authorized interfaces. |

## Dependency relationships

- Ascendant provides reusable inputs Sovereignty can consume: elemental material templates, geometry utilities, presentation lifecycle, resource pooling, quality tiers, visual capture infrastructure, combat authorization corrections, quality manifests.
- If Sovereignty merges first: Ascendant rebases onto latest `main`, resolves conflicts deliberately, re-runs shared-interface regression tests, verifies domain presentation compatibility against the Ascendant standards, and reviews newly introduced domain effects that depend on changed shared presentation infrastructure.
- Ascendant's primary inventory stays the 184 entries; Sovereignty domain content is additional scope only if explicitly documented here — it is not silently absorbed.
