# Known limitations and remaining work

The PR stays in **draft** because of the blocking item below. Each entry says what is true now and what work remains.

## Blocking acceptance

1. **The visual floor of 9/10 is not met.** After the second pass, the captured cases score 6–8 (they were 4–6). Ignition Front and Leader Fork reach 8. None of the 46 signatures passes the 9/10 gate. See the [scorecard](VISUAL-SCORECARD.md). These scores were self-reviewed by the author on SwiftShader. Remaining work:
   - **Wide fields wash out.** Overpressure is the worst; stellar-ignition, fuel-draft, lensing-topology, sanguine-apotheosis and absolution also fill the frame pale.
   - **No volume.** Flames and frost are camera-facing blades, and crystal has no refraction.
   - **Fusion is hard to read.** In Confluence, the water and frost parents are both pale and barely differ, and the fused body hides the braid.
   - **Some bodies are still small:**
     - the converted bolt in Hollow Conversion;
     - shear-vortex;
     - smart-seeker;
     - orbital-capture.
   - **Ground marks:** rime-dendrite leaves no Genesis cells, and decal edges show the 2 m cell grid.
   - **No independent review** on a real GPU or on a physical phone.

## Resolved in the second pass

- **Live arena verified on screen with real vendored casts.** All seven checks (a)–(g) pass in the production build. See [Live arena verification](LIVE-ARENA-VERIFICATION.md). Nine bugs in `live.js` were fixed. Two more were fixed afterwards:
  - a phenotype body that takes over a cast now appears at full size on its first frame (no scale-in pop);
  - `engine.spawn` accepts a per-cast `range`, and live casts pass their aimed length, so range-end mutations fire where the player aimed. All 29 scenario and 46 probe results are unchanged.

  This was software WebGL only; touch input and reduced motion were not tested.
- **HUD layout.** A shared lab dock replaces the separately positioned lab buttons:
  - wide stages show both labs side by side at top center;
  - landscape phones show them at top right;
  - portrait phones get a "Labs ▾" menu.

  On touch screens, the left panel tabs are 44 px tall. Duel HP bars and the cast-status line were moved, and the invisible touch look area no longer covers the top-right controls.

  An overlap check of element boxes (including whether each control's centre is tappable) found 0 overlaps and 0 blocked controls on six viewports:
  - iPhone 13;
  - 844×390 landscape;
  - iPad Mini, portrait and landscape;
  - desktop at 1440 and 1280 wide.

  It was re-run after the merge. Evidence: `evidence/hud-*.jpg`.
- **Multi-generation lineage.** Six of the 29 scenarios reach three or more generations (root, child and at least one grandchild: generation index 2 or deeper):
  - fork-then-accrete;
  - fork-then-symbiosis;
  - echo-accretion;
  - decoy-accretion;
  - shard-accretion-bloom, which reaches index 3;
  - tidal-cascade, which reaches the depth bound of 4, and a fifth merge is refused with `max-lineage-depth`.

  See [Gameplay scenarios](GAMEPLAY-SCENARIOS.md).
- **Lab scenarios replay tick by tick.** The Lab captures a read-only frame after each scenario tick and plays the frames through its tick loop, so the stage and the **Before / after** view show the intermediate frames. Replay runs at simulation speed, so a 20-tick scenario lasts under a second; use the step controls to inspect it.

## Known gaps

- **Swarm.** The first build was done by one agent sequentially. The second pass used four parallel agents (HUD, visual fidelity, live arena, lineage), and the orchestrating session merged and re-checked their work. That is not the brief's 15-agent swarm, and no work was reviewed by anyone independent of the agents.
- **Live arena:**
  - **Rime-dendrite ends on first contact.** The lattice keeps projectile impact rules, so in the arena it hits a dummy once and terminates on the next tick. Remaining work: morphogenesis should change its delivery or its impact handling.
  - **Impact-triggered mutations rarely win against line casts.** The vendored cast kills the dummy locally 1–2 frames before the shadow reaches it, so no transfer happens.
  - **Duplicate terrain cue.** When a split lands in the same frame as the vendored landing, the vendored terrain-impact was already committed, so the terrain cue appears twice. No damage is involved.
  - **Held bodies are not released.** A dummy that was carried or held before the transfer stays that way: muting only blocks new pack-local calls.
- **HUD on small phones.** iPhone SE and Galaxy S9+-class stages (about 302×204–261 px) still have collisions:
  - the existing joystick overlaps RUN;
  - the portrait runs into the Labs toggle;
  - the Targets tab touches the portrait by 7 px;
  - the cast-status line overlaps the ability strip while a cast is shown.

  Most of these need a taller stage from the shell page. The standalone sandbox page (`packs/sandbox/index.html` opened directly from the static build) fails to boot with an HDRI 404 that is unrelated to this PR, so it was checked only through the shell.
- **Healing writes health directly.** UCSM has no heal event, so `combatPorts.hit` sets `health` directly (capped at `maxHealth`). Everything else goes through `manager.submit`.
- **Authored damage is derived.** Presets carry no common damage field, so a genome's base damage is derived from cooldown (0.3–1.5 UCSM units). Balancing against each pack's actual damage numbers has not been done.
- **Dense clusters at the instance cap.** In 192 mutually overlapping instances the worst step is 46 ms, longer than a 33 ms tick; see the [performance report](PERFORMANCE-REPORT.md). Remaining work: a lower live `maxInstances`, a contact budget per tick, or pair-state caching.
- **Performance only on a cloud CPU.** Engine timing is from a cloud CPU, and draw counts are from SwiftShader: the Lab stage uses 7–22 draw calls and 0.6k–6.2k triangles. There is no frame timing on a real GPU, mobile or physical device.
- **External engines are only contract-tested.** None of Biome Triad, Character Forge, Arsenal Forge, Combat Dynamics or Aetherion exists here. `immuneElements` from Character Forge and the Aetherion encounter policy are parsed but not yet applied. See [Engine contracts](ENGINE-CONTRACTS.md).
- **Cinematic shots.** Of their 920 cells, 14 are "not yet validated" and the rest unsupported, because the choreography channels are locked. Validating mutated presentation of cinematic shots is open.
- **Static matrix.** S and C cells are static results. One carrier per modifier is proven to fire by its probe; the rest of the 1,275 S and C pairs are not individually run in tests (any one can be loaded in the Lab).
- **Lineage chains the shipped modifiers cannot build.** Every bifurcation and recursion signature is `inherit: false`, so a split child never splits again and a fused child never re-splits. No fusion signature accepts a tech or storm construct, so a Drone Fabrication turret cannot fuse. Deeper chains are built from fusions (Confluence, Symbiosis, Accretion Merge), which do inherit.
- **Spell Foundry.** Preparation only: no authoring UI, no persistence. See the [handoff](SPELL-FOUNDRY-HANDOFF.md).
