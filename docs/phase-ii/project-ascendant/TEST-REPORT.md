# Test Report

Environment: this cloud VM, Node test runner (`npm test` =
tests/*.test.mjs + tests/expansion-2026/*.test.mjs +
tests/framework/*.test.mjs), plus `npm run build`.

Baseline on unmodified main: 2015 tests — 2001 pass, 13 fail, 1 skip.
Root causes: (1) 12 files failing ERR_MODULE_NOT_FOUND lil-gui until
packs/casting and packs/sandbox dependencies were installed (setup gap);
(2) sandbox snapshot fixture stale since PR #53 commit 524d6c73
(genuine defect; fixture digest recomputed, assertion unchanged).

This PR adds tests/ascendant-quality-gate.test.mjs (5 tests: schema,
approval floor, criterion floor, evidence staleness, duplicate IDs).

Final verified run for this PR (this environment): 2,029 tests —
2,028 pass, 0 fail, 1 skipped. The single skip is the pre-existing
optional GPU-readback shader test ("supply PLAYWRIGHT_MODULE to run GPU
readback"), skipped identically on unmodified main; it is an environment
option, not a failure hidden by this PR. `npm run build` passes.
`node tools/ascendant-quality-gate.mjs` validates all 607 generated
manifests with 0 errors and 0 APPROVED. No test was weakened or removed;
the one fixture change recomputes a content digest whose file count and
assertion are unchanged.
