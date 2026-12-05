# Worldshaping replays

Run from the repository root after installing root and sandbox dependencies and running the production build. Set PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE if Chromium and Playwright are installed outside the repository.

```sh
node tools/live-combat.mjs worldshape
node tools/live-combat.mjs worldshape pairs
node --test tests/worldshape-expansion.test.mjs tests/world-domains.test.mjs
node tools/live/worldshape-relay.mjs ../base
node tools/live/worldshape-relay.mjs .
node tools/live/worldshape-surfaces.mjs ../base
node tools/live/worldshape-surfaces.mjs .
```

The family suite selects each catalog entry, clicks Cast, then starts a fresh encounter for Arm and clicks the projected arena floor. Each route records the legal placement frame and its gameplay outcome. The world fixture moves visible training targets clear of ridge placement and into the formed terrain. The final ten use the normal Cast recipe for opponents and prerequisite spells. Manual Crimson Biome turns on the incoming drill, Leyline Dominion arms and aims a standard pollen spell, and Hollow Frontier uses a labeled hostile construct as its deterministic opponent input. The Endless Dusk manual route uses keyboard movement.

Storm Conduction, Wildfire, Firestorm and Prism Cathedral are distinct substrate cases in the pair runner. They arm and aim standard spells through the spellbook against an existing terrain field. The sound chamber receives two labeled opposing sound hits; controlled rain, a shaded target and a chilled ally supply explicit environmental prerequisites for the expanded fields. The terrain pairings place every imprint, ridge and anchor using the shell and arena controls. Captures use a fixed 30 Hz clock. For the Ice, Earth, Crystal, Water and Wind terrain routes, physical WASD inputs move the player through the field or against its ridges. The observer compares the actual position with requested locomotion, measures the downstream component or verifies a failed entry into solid terrain. For ice it measures velocity after key release against ordinary ground braking.

Glass Labyrinth's cover check walks up to a pillar, releases the movement key and lets the player brake. It then arms Caustic Cast, aims at a point where the arena canvas can receive a pointer press, and checks clearance with the visible reticle before clicking. The projectile must travel at least 0.55 m along its reflected ray and satisfy the reflection-angle check in both the Cast and Arm routes.

Glacier's Dominion now reduces steering acceleration and braking to half their ordinary values on the shelf. The combat spec specifies slippery traversal and gives no friction coefficient. Full walking speed, dash timing, cast energy and cooldown retain their existing values. The shelf's radius, formation, expiry and collision geometry determine where the change applies.

Floodplain's water now supports submerged ragdoll joints at the same 0.105 m waterline used by its rendered foam. The solver determines immersion from the joint's diameter. The test measures −5 m/s² at half immersion under −10 m/s² test gravity and restores −10 after expiry. The spec does not define stacking with another ability already carrying a body. Both contributions remain live, with the stronger support determining the joint's remaining weight. Leaving the water restores the other ability's support and preserves its ownership.

The same 2 m/s walker stopped after 0.06 m on either surface at base commit `a8237db`. On the integrated branch it stopped after 0.15 m on ice and 0.06 m on ordinary ground. The half-submerged joint accelerated vertically under gravity at −10 m/s² on base and −5 m/s² after the correction. Both experiments drive the production solvers with fixed initial conditions. [Base solver trace](evidence/worldshape/regressions/surfaces-before.json) · [Corrected solver trace](evidence/worldshape/regressions/surfaces-after.json)

To rerun a single interaction after a correction, set `WORLDSHAPE_CASE` when running the pair driver. The four opening orders are `field-first`, `charge-first`, `wall-first` and `anchors-first`. The material cases are `Wildfire`, `Firestorm`, `Storm Conduction` and `Prism Cathedral`.

```sh
WORLDSHAPE_CASE='Prism Cathedral' node tools/live-combat.mjs worldshape pairs
```

### Material reactions through player controls

After placing each terrain field, the player arms the standard cast, moves its reticle over the field and confirms. In the fixed-clock capture, the pointer needs a simulation tick to update the reticle before confirmation. Each replay checks that the reaction references the active field’s own terrain-impact event and a new event from the selected standard spell. The trace identifies the affected opponents and the status applied to the named target.

| Existing field | Standard cast | Observed reaction |
| --- | --- | --- |
| The Scorched Kingdom | Pollen | [Wildfire burned two targets and created a fire footprint](evidence/worldshape/material-the-scorched-kingdom-0.json) · [Field](evidence/worldshape/material-the-scorched-kingdom-0-terrain.jpg) · [Reaction](evidence/worldshape/material-the-scorched-kingdom-0-reaction.jpg) |
| The Scorched Kingdom | Downburst | [Firestorm burned two targets and created a fire footprint](evidence/worldshape/material-the-scorched-kingdom-1.json) · [Field](evidence/worldshape/material-the-scorched-kingdom-1-terrain.jpg) · [Reaction](evidence/worldshape/material-the-scorched-kingdom-1-reaction.jpg) |
| Stormground | Maelstrom | [Storm Conduction shocked two targets on the conductive field](evidence/worldshape/material-stormground-2.json) · [Field](evidence/worldshape/material-stormground-2-terrain.jpg) · [Reaction](evidence/worldshape/material-stormground-2-reaction.jpg) |
| The Glass Labyrinth | Aureole | [Prism Cathedral dazzled two targets inside the crystal field](evidence/worldshape/material-the-glass-labyrinth-3.json) · [Field](evidence/worldshape/material-the-glass-labyrinth-3-terrain.jpg) · [Reaction](evidence/worldshape/material-the-glass-labyrinth-3-reaction.jpg) |
