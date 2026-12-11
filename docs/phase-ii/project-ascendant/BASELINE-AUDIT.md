# Baseline Audit (verified 2026-12-11)

## Repository state
- Base commit `23c6463f4e7a0e4b16ffc6f32e830096019488d6` = PR #53 merge.
  PRs #49–#53 all merged; no Sovereignty/Track A branch exists; no open PRs.
- Catalog (`presets/catalog.json`): 268 abilities total — 259 live,
  7 archived, 2 pack-only (250 live castables: 245 ability, 3 buff,
  2 summon; 9 live movement entries excluded). The 423 shipped-castable
  figure is the genome inventory in
  docs/phase-ii/project-demiurge/legacy-inventory.csv, which the
  generator audits in full. 23 canonical elements: fire, frost, storm,
  water, earth, crystal, wind, sound, nature, poison, light, holy,
  cosmic, gravity, shadow, void, blood, arcane, illusion, time, motion,
  tech, force. (The historical "423 shipped castables" figure does not
  match the current catalog count and must be reconciled per-family by
  tools/ascendant-inventory.mjs output; no count is asserted here beyond
  what the generator enumerates from source.)

## Test baseline (unmodified main, this environment)
- `npm test`: 2015 tests, 2001 pass, 13 fail, 1 skip.
- 12 failures = `ERR_MODULE_NOT_FOUND: lil-gui` from packs/sandbox —
  per-pack dependencies (`packs/casting`, `packs/sandbox`) not installed.
  Environment setup gap, not a code defect. Fixed by installing each
  pack's declared dependencies.
- 1 failure = `sandbox: pack files match the recorded snapshot`:
  PR #53 commit `524d6c73` changed packs/sandbox (2,129 files, same
  count, content digest changed) without updating
  tests/fixtures/original-inventory.json. Genuine inherited defect.
  Fixed in this PR by recomputing the digest (957b063b…); file-count and
  assertion unchanged, nothing weakened.
- After fixes: full suite + `npm run build` re-run; results in
  TEST-REPORT.md. PR #53's claim of 2,024 passing / 0 failures / 0 skips
  is not reproduced in this environment and is superseded by TEST-REPORT.

## Inherited visual baseline (from merged scorecards, not re-scored)
- Catalyst: 0/69 at 9/10; overall 5x8, 30x7, 28x6, 6x5; performance
  column unmeasured for every entry. Later readability pass un-scored.
- Metamorphosis: 0/46 at 9/10; contact-sheet overall 5–8 with named
  material/readability defects (wide-field washout, weak fusion reads).
- Foundry: 0/69 at 9; pre-readability-pass finish scores 8x4, 35x5,
  21x6, 5x7; shader/motion/environment criteria unrated for every
  entry; lab uses proxy actors.
- Legacy compatibility classes (423 genomes): A=0 certified, B=115,
  C=280, D=8, E=20 — metadata round-trip only.
- Inherited performance: 192-grid max step 11.34 ms, coincident cluster
  28.81 ms (Demiurge); 192 overlapping Metamorphosis instances worst
  step 46 ms; all SwiftShader/software — no physical GPU or phone.
- Strongest reference fixtures: original Linear pack (Cinder Fall, Nova
  Beam, Glacial Crown) remains the minimum reference standard.

## Inherited runtime baseline
- Foundry drafts cannot enter the regular arena hotbar; validation uses
  proxy actors and scripted commands; live mutation bridge is opt-in.
- Foundry graph: 121 node types include metadata/policy/scalar nodes;
  general nested event trees, arbitrary sequencing, shields, cleansing,
  movement abilities, articulated summons, full collision authoring and
  general world-resource withdrawal remain open (project-demiurge
  KNOWN-LIMITATIONS).
- No certified lossless legacy conversion; six downstream adapters are
  projections only; performance evidence is software-WebGL with long
  frame outliers; no Galaxy A15 / reference-GPU verification.
