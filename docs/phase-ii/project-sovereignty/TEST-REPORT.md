# Verification record

At intake main was `23c6463f4e7a0e4b16ffc6f32e830096019488d6`, through PR #53. GitHub returned no active pull requests. Node v24.24.0 was used. Install both root and sandbox packages before testing. Set PLAYWRIGHT_MODULE to the Playwright ESM entry and CHROMIUM_EXECUTABLE to a working Chromium executable to enable shader readback. The packaged /usr/bin/chromium launcher lacked a binary here. Chromium headless shell with SwiftShader provided WebGL2.

| Run | Pass | Fail | Skip |
|---|---:|---:|---:|
| Pristine main with dependencies and shader test | 2,023 | 1 | 0 |
| Same source plus inventory correction | 2,024 | 0 | 0 |
| Sovereignty with browser shader readback | 2,133 | 0 | 0 |
| Visual and gameplay remediation with browser shader readback | 2,160 | 0 | 0 |

The inventory mismatch was reproduced by reversing only the four #53 presentation edits for hashing. The [debt ledger](INHERITED-QUALITY-DEBT.md) describes the correction. An intermediate unrestricted immunity change failed a legacy healing setup which relies on taking the initial hit. Protected direct contacts are now checked under the installed territory adapter. Existing test expectations were preserved.

Run from the repository root.

```sh
npm ci
npm ci --prefix packs/sandbox
node tools/build-metamorphosis.mjs --check
node tools/demiurge-encounters.mjs
node tools/profile-metamorphosis.mjs --demiurge
node tools/sovereignty-scenarios.mjs
node --expose-gc tools/profile-sovereignty.mjs
npm test
npm run build
```

The baseline regenerated 423 genomes, 121 v1 specs in 23 families, 69 Foundry replays and 23 scenarios with 16 joint engine outcomes. The existing 46-preset surface test passed. All packs and the Atlas shell built. The staging step regenerated two unrelated preset inventories. Those generated differences were excluded.

The independent QA pass identified failed activation persistence, protected-target damage, malformed reaction inputs, movement substep loss, missed immediate deposits and missing optional compiler dependencies. Focused regressions cover these cases. Independent art assessment remains a separate gate.

## Pre-merge remediation

The second run added 27 checks across [host authority](../../../tests/sovereignty-host.test.mjs), [engine lifetime and restore](../../../tests/sovereignty-engine.test.mjs), [corrected flight](../../../tests/sovereignty-sweeps.test.mjs), [geometry budgets](../../../tests/sovereignty-relief.test.mjs) and [ownership and overlap rendering](../../../tests/sovereignty-signals.test.mjs). The sandbox inventory includes the new signal renderer. The unchanged scenario report matched a fresh run byte for byte. The production build completed. The [player retest](COMBAT-RETEST.md) uses real controls with a controlled clock. Presentation acceptance requires separate review.
