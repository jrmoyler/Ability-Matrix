# Live arena verification — Metamorphosis opt-in integration

This page records what was checked on screen in the sandbox arena, with real vendored casts. It covers `packs/sandbox/src/metamorphosis/live.js`, which is enabled with `?metamorphosis=1&mutations=…` or `matrix.metamorphosis.enable([...])`.

## Method

- **Build and browser.** Production build (`npx vite build`), served by `vite preview`. Headless Chromium through Playwright, using SwiftShader WebGL at 960×640, with `?warm=0&hud=0`.
- **Deterministic stepping.**
  - `app.stop()` is called first.
  - `app.time.tick` returns a fixed `dt = 1/30`.
  - Each frame is one manual `app.frame()`, which keeps the full real frame order: abilities, runtimes, dummy hits, UCSM, world, then metamorphosis.
  - 12 or more frames are stepped before a cast so the UCSM backlog drains first.
- **Casting.**
  - Casts go through the real aim/confirm path: the target is projected to NDC, then `aim.point` and `confirm`.
  - Dummies are placed with `Dummy.place` along a lane from the caster in direction (0.825, 0.565), so a hit is guaranteed.
- **World seeding.** The world is seeded only through `app.worldState.engine.enqueue` (water, conductive charge).
- **Observations recorded each frame.**
  - Metamorphosis `state()`.
  - Every vendored ability: castId, uid, phase, `u`, position, visibility.
  - Engine instances.
  - UCSM health of each dummy.
  - Visible meshes under the `Metamorphosis` scene root.
  - Every `manager.submit`, flagged as dropped or kept, and every committed UCSM event (via `onEvent`).
  - Console and page errors.

## Results

| Check | Result | Evidence |
|---|---|---|
| (a) An unmutated cast is unchanged | PASS | `evidence/live-a-unmutated-vs-off.jpg` |
| (b) A mutating cast hands off at the same spot, with no double visual | PASS, with a caveat (scale-in) | `live-b-ignition-handoff.jpg`, `live-b-leader-fork.jpg`, `live-b-facet-split.jpg`, `live-b-rime-dendrite.jpg` |
| (c) Damage is counted once | PASS | numbers below |
| (d) Vendored effects disappear after transfer | PASS (retired); trail volumes fade naturally | `live-b-ignition-handoff.jpg` |
| (e) A UCSM interrupt cancels the instance | PASS | `live-e-interrupt.jpg` |
| (f) `disable()` restores the original behaviour | PASS | `live-f-disable.jpg` |
| (g) No console errors | PASS: 0 console errors and 0 page errors in every run | — |

### (a) Unmutated — `codex/solarlash`

The same lane and aim were run twice: once with Metamorphosis off, and once with it on, armed with `storm/leader-fork`, which cannot apply to fire.

- **UCSM event sequence.** Identical in both runs: `cast-start`, then `hit` (sandbox-kill) at +10 ticks, then `terrain-impact` at +16 ticks. In both runs the dummy is killed locally.
- **Shadow.**
  - It tracked 0.2–0.3 m ahead of the vendored front.
  - It drew **0 meshes on every frame**.
  - It submitted nothing.
  - It was cancelled (`vendored-resolved`) when the vendored lash landed.
- **Visuals.** The lash, ground crack and volumes are the same in both runs. The only difference is the vendored whip-arc's own randomisation.

### (b) Mutating casts

- **`codex/solarlash` + `fire/ignition-front`** on dry ground.
  - Transfer happened at frame 4. The vendored front was at (3.06, 2.09) and the phenotype at (3.30, 2.26), about 0.3 m apart.
  - In the same frame the vendored cast was set to `phase = 'done'` and hidden. AbilityManager removed it one frame later.
  - No vendored `hit` or `terrain-impact` was submitted after the transfer.
  - The flame front grows out from the hand-off point.
- **`codex/atlas`, relay + `storm/leader-fork`** on conductive seeded ground.
  - It forked at frame 0, 0.8 m out, into three gen-1 bolts.
  - The vendored cast was retired.
  - Between 6 and 9 phenotype meshes were drawn.
- **`codex/facetvolley` + `crystal/facet-split`**, aimed at 18 m.
  - The split came at frame 22, into four shards.
  - The vendored volley landed (`u = 1`) in the same frame. Its landing `terrain-impact` events were committed before the transfer, because of update order.
- **`codex/avalanche` + `frost/rime-dendrite`**, aimed at 22 m (maximum range).
  - The lattice formed at range-end at frame 59. The vendored cast was retired at `u = 0.994`, and the phenotype started about 1 m ahead of it, because the avalanche's vendored front starts about 1 m behind the caster.
  - The lattice **ended on the next tick**. See "Remaining" below.

**Caveat — scale-in gap.** The transfer-born body is created by `presentation.js` at scale 0.001 and then lerps up. As a result, the vendored visual disappears for about 1–3 frames before the phenotype reaches readable size (see ignition-04 and ignition-05). This is a small pop, not a double visual.

### (c) Damage counted once

All damage in these runs comes from UCSM `hit` events tagged `metamorphosis`. Vendored hits carry `damage: null`, and those for a transferred cast are dropped.

| Run | Committed metamorphosis hits | UCSM health change |
|---|---|---|
| ignition-front | dummy:0 ×1, 0.1148 | 1 → 0.885 |
| leader-fork | dummy:0 ×1 and dummy:1 ×1, 0.1547 each | each 1 → 0.845 |
| facet-split | three dummies ×1, 0.104 each | each 1 → 0.896 |
| rime-dendrite | dummy:0 ×1, 0.1715 | 1 → 0.828 |

In every run the health change equals the summed committed damage, and no target was hit twice.

Kill credit for `confirmHit` is now taken from the exact `damage:<eventId>:<targetId>` effect that UCSM committed. It is no longer inferred from `target.alive`.

### (d) Vendored effects after transfer

- A transferred cast is retired through `phase = 'done'` when it is in travel, impact or fade. This means its landing impact, light, `onImpact` burst and local kills never run. Before this fix, the first run showed an impact flash and ring at the vendored landing point after the transfer.
- Volumetric trail puffs that were already emitted fade on their own lifetimes; all were gone by frame 30.
- For casts that cannot be retired, these pack-local reactions are muted while the transferred cast's scope is active: `Dummy.kill`, `freeze`, `carry` and `hold`, plus `DummyField.findTargets` and `findBodies`. Reaction scopes (`scope.reactionId`) and other casts are not affected. The headless test covers this.

### (e) Interrupt

- The ignition-front cast transferred at frame 4.
- At frame 8 an `interrupt` was submitted, with `ownerId: 'dummy:0'` and `targetIds: ['caster']`.
- In the same frame the engine instance count went from 1 to 0. The body played its retire animation and was gone a few frames later. No hits followed.
- (Before the fix, `live.js` interrupted `event.ownerId`, which is the interrupter, so the caster's cast would have continued.)

### (f) `disable()`

- The page was loaded without parameters, `enable(['fire/ignition-front'])` was called, the cast transferred, and then `disable()` was called mid-flight.
- These are all restored to their original identities: `manager.submit`, the Catalyst `engine.step`, `Dummy.prototype.kill` and `freeze`, and `dummies.findTargets`.
- The `Metamorphosis` scene root was removed and `state().enabled` is false.
- A recast behaved exactly like the off run: `cast-start`, then `hit` (sandbox-kill), then `terrain-impact`. The dummy was killed and the vendored cast stayed visible throughout.

## Bugs found and fixed in `live.js`

1. Silent shadow instances were drawn, giving a double visual on every unmutated cast. Now only authoritative instances are passed to `presentation.sync`.
2. After transfer, the vendored cast was only hidden. Its light, landing impact, volumes, `onImpact` and local dummy kills kept running. It is now retired, and pack-local reactions are muted for that cast's scope.
3. Interrupts cancelled the interrupter (`ownerId`) instead of `targetIds`.
4. Kill credit was inferred from `target.alive`, for any cause and on every frame. It now uses an exact match against the committed UCSM damage effect.
5. `disable()` left the Catalyst tap installed, so records kept growing and a re-enable tapped twice. The tap is now restorable.
6. The `matchMedia` reference crashed under node.
7. An unmutated shadow could outlive its vendored cast, because the genome range (20–22 m) is longer than the aimed distance. It could then transfer after the player had already seen the cast land. It is now cancelled when the vendored cast lands or ends.
8. Field (zone) shadows spawned at the caster. They now spawn at the vendored landing point.
9. The spawn direction now comes from the vendored ability, so hosted runtimes work.

Regression coverage is in `tests/metamorphosis-live.test.mjs`, which runs headless with real UCSM, World and Catalyst bridges. All four tests fail against the previous `live.js`.

## Remaining (outside `live.js`)

- **Scale-in pop (`presentation.js`).** A body created from a `transfer` event should start at full scale, or at the vendored ability's visual scale, rather than 0.001.
- **Per-instance range (`engine.js`).** `spawn` should accept a `range` (the aimed distance), and `_remainingTicks` / `_move` should use `inst.range ?? genome.base.range`.
  - Without this, range-end mutations only fire on casts aimed at maximum range.
  - `live.js` therefore cancels the shadow when the vendored cast lands.
- **Vendored local kills pre-empt body-impact mutations.**
  - With `crystal/facet-split` aimed at 13 m and `frost/rime-dendrite` with a dummy at 6 m, the vendored line cast killed the dummy locally 1–2 frames before the shadow made contact. There was no impact, so there was no transfer.
  - Body-impact mutations on line casts rarely win in the live arena. Fixing this needs the shadow to lead the vendored front, or the vendored hit to be deferred while a shadow is pending.
- **Short rime-dendrite lattice (`engine.js` / `families.js`).**
  - At range-end with a dummy within reach, the lattice delivered one pulse (dummy:0, 0.1715) and then terminated the next tick, with refusal `max-applications: 1`.
  - Headless, with no body in reach, the same cast lives its full 60 ticks. With a body, it ends with `termination: 'impact'` after about 12 ticks.
  - So the lattice keeps projectile impact semantics. Morphogenesis should change the delivery (or clear `impactPending` handling) so that a stationary lattice does not terminate on its first contact.
- **Facet split in the same frame as the vendored landing.** The vendored landing `terrain-impact` events are committed before the transfer. It is harmless here (terrain only), but strictly that is a double terrain cue.
- **Bodies grabbed before transfer.** Carry/hold that started before the transfer is not released by the muting, which only blocks new calls.
- **Not verified:** real GPU devices (SwiftShader only), touch input, `prefers-reduced-motion`, and casts other than those listed above.

## Follow-up after merge

Two of the fixes listed above were made after this run, by the orchestrating session:

- **Scale-in pop: fixed.** A body created by a `transfer` now snaps to its full size on its first frame (`presentation.js`). `metamorphosis-live.test.mjs` asserts this, and the assertion fails without the fix.
- **Per-instance range: fixed.** `engine.spawn` accepts `range`, which is clamped to the genome range and used by `_remainingTicks` and the range-end trigger. `live.js` passes the vendored cast's aimed `length`. A new live test aims an avalanche at 10 m and sees rime-dendrite form there; it fails without the change. Instances spawned without `range` are unchanged: all 29 scenario and 46 probe results are byte-identical.

Neither fix has been re-checked in the browser arena run above; both are covered by headless tests only. The short rime-dendrite lattice and the impact race remain open.
