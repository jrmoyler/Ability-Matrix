# Validation report

Verified starting main at `7c23ecb52e55a5c2c6bfaae0cefa23b79262981d`. First-parent history includes #49, #50, #51 and #52. Confirmed 423 genome entries, 23 elements, 10 mutable channels, 15 mutation families, 46 signature modifiers, 29 previous scenarios, 12 Catalyst families and 69 reactions. Baseline pair and ordered triple checks passed. The initial overlapping install and test attempt lacked sandbox lil-gui. After pack installation the baseline production build succeeded and tests passed 1,893 with zero failures and one optional GPU skip. The skipped HDR shader test passed separately with Playwright and SwiftShader.

## Final code run

```sh
npm ci
npm run build
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs CHROMIUM_EXECUTABLE=/absolute/path/to/chromium npm test
node tools/demiurge-content.mjs
node tools/demiurge-encounters.mjs
node tools/document-demiurge.mjs
```

Node 24.24.0. The production build exited 0. All 2,024 tests passed, zero failures or skips. The sandbox inventory originally failed on the added files. After review the sandbox count and digest were regenerated from 2,129 tracked files. All other pack snapshots, source asset checks and test assertions remain active. No generated catalog timestamp churn was committed.

The new suites cover typed numeric, enumerated and reference validation, the complete registry's literal lowering and invalid input rejection, units, cycles, fragments, branch outcomes, bounded children, local modifiers, healing attribution, interruptions and environmental outcomes. They also cover all 69 deterministic trials, exposure and movement, 423 metadata records, package reconstruction and tampering, project copies, revisions, keyframes, mesh bounds and graph operations. Literal tests are not exhaustive behavioral proofs for all parameter combinations. [Scenario results](encounters.json) contain one summary per element and the observed timestamps.

## Browser checks

Chromium 158 with software WebGL. Verified staged boot at 1440×900 and the iframe expanding to fill the host across 1280×720, 1024×768, 768×1024, 844×390, 568×320 and 320×568. At the smallest size, tapped Preview & edit, closed to the 302×287 stage and reopened via Labs. The staged smoke test also added a scale key, exported a project, opened it as a separate copy, imported example-package.json and exercised Orchard Kiln in the integrated lab. The observed result at seed 7 was two hits, 0.227726 damage, a deposit, a reaction, a mutation and termination. Google Fonts was unavailable during this test. Browser fallback fonts rendered. See the [phone capture](evidence/editor/staged-phone.jpg) and [desktop capture](evidence/editor/staged-desktop.jpg). These checks do not establish full keyboard, screen reader, platform or GPU approval.

Independent QA identified channel accounting, missing reagent validation, child caps, malformed local predicates, self protection, spurious trigger seeding and deferred-field cancellation. The implementation and regression suites were updated in response. See [the independent visual review](VISUAL-SCORECARD.md) for separate unresolved art findings.
