# Handoff: continuing the castable upgrades

The [Linear pack comparison](linear-review/README.md) contains the new Atelier gameplay sheets, mechanics replays and the caster lighting investigation.

The [catalog-wide review](catalog-nine/README.md) lists the current individual scores and gameplay evidence for all live castables and mechanics. Earlier passes are recorded below.

## Done
- PR #21: 23 next-wave castables (one per element), a shared Codex rig pass over the 81 generated casts, 26 casts upgraded, the Arch-Wizard duel, the quality standard, reference storyboards and the capture tool.
- PR #22:
  - **Re-grade.** All 136 below-bar uids were re-captured with the dummy cluster and re-scored. 65 went up and none went down, but none reached 8 before this PR's upgrades.
  - **48 casts raised to an honest 8.** That covers all 7 near-misses and 41 hand-authored casts. The coordinator read every after sheet; agents' self-scores were not taken on trust.
  - **Status file.** `remaining-below-bar.json` gives each uid a `status` (`passed-8`, `upgraded-7`, `not-started`) and, where upgraded, a `newScore`.
  - **Gameplay changes the owner approved or should review:**
    - Ashen Doppelganger's coal now lands as a hit at the aimed point. The owner approved this.
    - Railgun Lance's charge went from 0.8 s to 0.5 s, inside the standard's anticipation window.
    - Umbral Guillotine's lower swing narrows its side reach from about 3.7 m to 3.1 m.
    - Tempest's shorter column lowers where lifted bodies hang, from about 5.3 m to 2.7 m.
    - Nothing else changes hits, targets, damage or hit timing. Stillpoint's 2.2 s hold, Nebula's beat lengths and Void Bloom's seed speed were restored after agents shortened them.
- PR #23:
  - **43 casts raised to an honest 8:** all 10 remaining hand-authored casts (aetherblade, bilelance, miasma, spore, fulminant-relay, overtone-spiral, umbra, sonic, tempest, mirage-procession) and 33 Codex template casts, each with its own lit hero, travel, impact, floor and linger. The coordinator read every after sheet. Every near-miss and hand-authored cast is now at 8.
  - The last six (sonic, tempest, mirage-procession, glissando, crosscut, masslance) only reached 8 when the brief asked for a new shape instead of more colour tuning: a dust shock front, a real funnel, carved face masks, an organ-pipe rank, crossing scythe blades and a slender lance.
  - **Gameplay to review:** Umbra's bigger hand carries held bodies further, so they finish being consumed about 0.03 s earlier. False Floor's existing lift still floats felled dummies to the top of the frame, which fights its "drop" read; it was left alone because it is gameplay.
  - Geode Cage's presentation beats moved earlier; its hit timing is unchanged.
  - **Tests changed:** `tests/expansion-2026/mirage-procession.test.mjs` compares the departing masks against the configured `maskSize` instead of 1. The sonic assertions in `tests/upgrade-collective-chain-sonic.test.mjs` and the glissando assertions in `tests/upgrade-codex-eventcage-filament-glissando.test.mjs` now check the new forms instead of the old rings, domes and lime wall.
  - **Keys whose meaning changed:** Mass Lance `lanceStab` (planted lean), `lanceBury` (pommel depth), `lanceRadius` (guard radius); Crosscut's `front*` keys size the blades, `crashLunge` is the run-on, `scourCross` the crossing angle.

- PR #25:
  - **VFX Shots fixes (follow-up to #24).** `App.frame()` never drew the WebGPU layer (only `_warmDraw()` did), so all 20 shots cast and hit but were invisible; now drawn every frame and the test checks `frame()` itself. A dressed body keeps its opaque depth proxy under the status-skin overlay. Each shot cast keeps its own hit zone and kill guard (`ShotDummies.bind` returns a zone; the runtime runs each ability's update in its zone).
  - **Next 10 Codex template casts.** 8 raised to an honest 8: latebolt, latticeflare, lensewell, leywhip, magnetar, mournhalo, needleglass, nullwell. 2 raised to 7 after three passes each and recorded as `upgraded-7`: katabatic (the head still reads as a translucent slab, not fog pouring along the ground; the rime reads as a stain) and loess (the drift reads as stepping stones from the caster to the heap; the curtain's lower edge is still near a box).
  - About half the first passes landed at 7 and needed one fix-up: latebolt (dial over the caster, all one orange), mournhalo (pale lavender), magnetar (saturated magenta columns, pale trails over the caster).
  - **Tests changed:** new `tests/upgrade-codex-{latebolt-needleglass,latticeflare-lensewell,leywhip-magnetar,mournhalo-nullwell,katabatic-loess}.test.mjs`; `tests/vfx-shots.test.mjs` gains three tests. npm test 940/940; the build passes.
  - Headless captures run slowly with the WebGPU layer on software rendering (about 1 fps); the sandbox's 1/20 s delta clamp then makes every cast run in slow motion. That is the capture environment, not the cast.

- PR #26:
  - Loess Curtain reached 8 with a continuous, wind-rippled bank of silt.
  - Katabatic Sheet reached 8 after replacing the outer fog shell with individually feathered billows. The nose breaks into separate pockets during travel, and the cloud slumps around the targets while rime remains visible on the floor.
  - The first seven Codex upgrades have storyboards at 8 m: [Overtone Halo](../codex/overtone.md), [Penumbra Sheet](../codex/penumbra.md), [Plumb Swing](../codex/plumbswing.md), [Press Lance](../codex/presslance.md), [Raster Lance](../codex/raster.md), [Relic Lash](../codex/reliclash.md), [Scarp Break](../codex/scarp.md).
  - The new pose tests cover travel, impact, exit, resource disposal and finite material values for older energy presets. The initial seven-cast pass had 948 passing tests.

Raster Lance and Relic Lash needed a second pass on motion. The revised scan and whip snap, plus the next ten Codex casts, each earned 8/10 in the [gameplay review with motion previews and contact sheets](pr-26-motion-review.md). The second pass extended the review through each cast’s exit and checked the four revised silhouettes at the regular play distance. All 971 tests and the full production build passed.

## Final Codex template pass

The remaining 18 casts from Whisper Well through Keystone Drop passed individual gameplay review at 8 m. The [scorecard and three-pass comparison sheets](final-eighteen/README.md) cover each cast, its corrective work and the regression results.

The [45-entry expansion](expansion-forty-five/README.md) adds nine standard casts and 36 playable mechanics to this baseline. Its scorecard links to each new cast’s reviewed gameplay frames.

## Playable mechanics review

The 31 moves available in PR #29 passed a second desktop review at an 8 m solo camera and a 10.5 m camera with six opponents. After the Stormground follow-up, scores range from 9.0 to 9.7/10. The [per-move scorecard and gameplay sheets](mechanics-review/README.md) cover aiming, combat outcomes and corrective visual passes for all five families.

## How the work was run
- **Briefs** are in `briefs/`: `upgrade.md` for upgrading existing casts, `rig-upgrade.md` for the Codex template casts, `new-cast.md` for building a new one, `codex-system.md` for the shared rig.
  - A fix-up pass works best with a short extra brief. It lists the coordinator's one-line read of each cast's last after sheet and repeats the rules below.
- **Ownership:** one agent per two or three casts, and each agent owns only its casts' files. The coordinator owns registration, presets, the two snapshot fixtures and this README.
- **Rules that had to be repeated in every brief:**
  - Presentation only: no change to hit rules, targets, damage, projectile speeds or any timing that sets when hits happen.
  - If a beat falls outside the default capture window, capture it with `--frames=` instead of retiming the cast.
  - Ask agents to list every file they changed. Several casts' files are not named after their id (for example `codex/darkwell` is `DarkMatterWell*`).
  - Never edit the generated `assets/codex/<Name>Geometry.js` files: `tests/pure-rigs.test.mjs` pins them byte for byte. New geometry goes in a cast-local `<Name>SignatureGeometry.js`.
  - Keep every file importable mid-edit (config first, then materials, then ability); a half-saved cast stops other agents' captures from booting.
  - Capture each cast on its own: casting several in one session triggers combo mechanics (for example "Gravity Slingshot") that draw rings into the next cast's frames.
- **What the coordinator kept rejecting:**
  - Pale, pastel, white or neon bodies with no dark deep stop carrying the mass.
  - Stacks of outline rings or lines as the main read.
  - Detonations or pillars that blow the frame out to white.
  - Heroes off the top of the frame, or too small at 8 m.
  - Saturated red, magenta, lime or violet solids; solid matter should be lit dark material with heat or glow only at edges, cracks and seams.
  - Glassy translucent domes, bubbles and blobs, and heroes seen end-on in travel.
  - Shapes that read as a generic object (a bucket, a fin, a block) instead of the spell's noun.
  - Most first passes landed at 7 for exactly these reasons; about two thirds needed one fix-up pass.
- **Capacity:** captures queue for 2 machine-wide slots, so on a 4-CPU box keep to about 6–7 agents at a time. A group of three template casts took one agent 40–60 minutes plus a fix-up. Seven agents at once hit the 5-hour API limit once in PR #23; resume stopped agents with a message rather than starting new ones.
- **After any change:**
  - Run `node tools/extract-presets.mjs` and `node tools/extract-expansion.mjs`.
  - Re-baseline `tests/fixtures/castables-230-baseline.json` and the sandbox hash in `tests/fixtures/original-inventory.json` for the casts you changed on purpose. Check that only those casts' entries changed; every vendored source pack must stay byte-identical.
  - Run `npm test` and `npm run build`. At the end of PR #25: 940/940, and the build passes.
  - Boot-check the sandbox. A broken editor key takes the whole app down; `tests/expansion-2026/editor-keys.test.mjs` guards the expansion casts.
