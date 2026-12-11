# Test report

## Suite: baseline vs final

| Run | Tests | Pass | Fail | Skipped |
|---|---:|---:|---:|---:|
| `main` at `23e7f04` (PR #51 merged), dependencies installed | 1,777 | 1,776 | 0 | 1 |
| This branch | 1,889 | 1,887 | 1 | 1 |

- The difference is exactly the 112 new Metamorphosis tests. No existing test was changed, skipped or removed.
- The one failure is *sandbox: pack files match the recorded snapshot*: adding the five three-generation scenarios changed `scenarios.js` after the fixture below was refreshed, so the recorded digest of `packs/sandbox` is stale until `tests/fixtures/original-inventory.json` is refreshed again.
- The skip is the same in both runs and pre-existing: *the actual pre-bloom shader isolates invalid channels … # SKIP supply PLAYWRIGHT_MODULE to run GPU readback*.
- The baseline was run in a separate worktree of `main`, using the same installed `node_modules`.
- An earlier baseline taken before `npm install` showed 12 file-level failures (expansion-2026 host and harness tests, and expansion production registration). The cause was the missing `lil-gui` dependency, not the code. With dependencies installed they pass on both `main` and this branch.

## Fixture refresh

`tests/fixtures/original-inventory.json` records a count and SHA-256 digest of every file under `packs/sandbox`. The new files in `packs/sandbox/src/metamorphosis/` plus the edits to `main.js` and `core/App.js` change that digest. It was refreshed **deliberately**: count 2,087 → 2,111 (the 24 new files), with a new digest. No other pack's snapshot changed, and the vendored byte-for-byte checks for every source pack still pass.

## Build

`npm run build` (every pack plus site staging) exits 0. The build rewrites a timestamp in `presets/catalog.json` and `presets/library.json`; those changes were reverted and are not part of this branch. `node tools/build-metamorphosis.mjs --check` passes: the generated castables and matrix are current.

## Metamorphosis tests (112)

| File | Tests | Covers |
|---|---:|---|
| `metamorphosis-model.test.mjs` | 6 | 46 modifiers (23 × intrinsic + reactive); all 15 families used, every definition inside its family's channels; frozen definitions and schema refusals (an unknown parameter or a channel outside the family throws); 423 frozen genomes that instances never write; the committed matrix equals the runtime matrix and `--check` passes; cinematic castables never "supported" |
| `metamorphosis-signatures.test.mjs` | 62 | Every signature has a probe (1). One test per modifier (46): it fires on a shipped castable, its hashes are deterministic, suppression stops it, and its declared counterplay stops it. One conservation test per family (15): lineage damage ≤ cap, root energy ≤ cap, depth ≤ limit |
| `metamorphosis-scenarios.test.mjs` | 31 | Coverage counts, at least five scenarios reaching generation 2 or deeper, then each of the 29 scenarios: all checks pass, refusal scenarios make no mutation, replay hashes match, bounds hold |
| `metamorphosis-engine.test.mjs` | 13 | Unmutated cast under live authority changes nothing in UCSM, Genesis or Catalyst; transfer happens once; duplicate spawns, reaction records and external contacts refused; a cancelled cast never comes back; invulnerability and `immune:fire` hold; kill credited once; fusion loop, depth and descendant limits; snapshot and restore; frame-rate independence (30/60/144 fps give the same hash; a long hitch runs at most 8 steps); causal-chain bound; strict contracts; Foundry drafts; synthetic Lab genomes stay outside shipped packs |

Run: `node --test tests/metamorphosis-*.test.mjs`. Result: 112 pass, 0 fail, about 0.8 s.

## Browser checks (not part of `npm test`)

A Playwright script, kept outside the repository, ran against `vite preview` in headless Chromium with SwiftShader. It:

- opened the Lab;
- loaded five probes (paused mid-flight) and three scenarios;
- stepped them and captured the stage;
- opened every inspector view;
- ran **Replay**, which matched;
- recorded no page errors or console errors.

That run found and fixed three Lab bugs:

- replay diverged for scenarios (the scenario command was not replayable);
- the Lab's hollow-conversion probe picked a different carrier from the test's probe runner, so it did not mutate;
- the phenotype view was empty after a scenario.

Not checked in a browser: the live arena with real vendored casts, mobile layouts, a real GPU.

## Determinism

- Every probe and scenario is run twice with the same seed, and the Metamorphosis, Genesis and Catalyst hashes are compared.
- Snapshot and restore are compared mid-run.
- The engine's clock gives the same hash at 30, 60 and 144 fps.
- The Lab's Replay compares all three hashes.
