# Worldshaping gameplay validation

All 23 Worldshaping mechanics passed through Cast and manual Arm on runtime `b0022a7`. The final production-bundle replay also passed all four opening orders across the two Worldshaping-owned family pairs and all four material reactions. The batch sweep produced 44 successful routes. A focused follow-up produced the remaining two and their new Glass Labyrinth sheet. [Final observations, phase ticks, attempts and bundle digest](evidence/worldshape/final-replay.json) · [Independent scorecard](review.md#worldshaping)

## Six completed route captures

| Mechanic | Result through both controls | Evidence |
| --- | --- | --- |
| The Crimson Biome | A bleeding opponent fed a 0.16 HP transfusion. Manual Arm used an incoming drill hit to wound the caster. | [Trace](evidence/worldshape/the-crimson-biome.json) · [Frames](evidence/worldshape/the-crimson-biome.jpg) |
| Leyline Dominion | The relay hit for 0.34, taking the target from 1.00 to 0.66 HP. The manual route armed Pollen Nova and cast it onto the rune. | [Trace](evidence/worldshape/leyline-dominion.json) · [Frames](evidence/worldshape/leyline-dominion.jpg) |
| Epoch Overlap | The causeway restored its open floor and hit the recorded position for 0.40. The trace preserves the coordinates for each route. | [Trace](evidence/worldshape/epoch-overlap.json) · [Frames](evidence/worldshape/epoch-overlap.jpg) |
| Kinetic Landscape | An opponent on the runway moved 1.35 m and lost 0.15 HP. | [Trace](evidence/worldshape/kinetic-landscape.json) · [Frames](evidence/worldshape/kinetic-landscape.jpg) |
| Nanoforge Territory | The second shot maintained the first shot's target lock and increased its damage by a factor of 2.1. | [Trace](evidence/worldshape/nanoforge-territory.json) · [Frames](evidence/worldshape/nanoforge-territory.jpg) |
| Bastion Geometry | The rear ward increased the caster's shields while the front shock damaged an opponent in the same field. | [Trace](evidence/worldshape/bastion-geometry.json) · [Frames](evidence/worldshape/bastion-geometry.jpg) |

## Simulation regressions

All 51 focused tests passed with `node --test tests/world*.test.mjs`. The two-cast Leyline regression produced two hits. The delayed impact from the first cast added zero damage. A 2 m/s walker stopped after 0.15 m on the ice shelf and 0.06 m on dry ground. A half-submerged joint accelerated at −5 m/s² under −10 m/s² gravity. [Reproduction commands and measurement conditions](worldshape-reproduction.md)

## Thermal airflow and crystal reflection

Walking through the central 60% of Scorched Kingdom's radius draws the player toward the fissure. The pull scales with the distance walked inside the plume and the distance to its center. The player remains stationary when idle. The Cast route measured 0.302 m of additional inward motion and manual Arm measured 0.243 m. Each route also records the field burning a target for 0.22 HP. [Trace](evidence/worldshape/the-scorched-kingdom.json) · [Frames](evidence/worldshape/the-scorched-kingdom.jpg)

A light line cast can now reflect once from a Glass Labyrinth pillar. The normal of the first crystal face determines its outgoing direction. The same projectile carries its remaining travel on the reflected heading in the sandbox and duel. In both captured routes the player walked into solid cover, then armed Caustic Cast and fired across the pillar. A diagnostic replay reproduced the earlier Cast miss: the projected point (60, 278) landed on the duel controls. The reticle continued tracking the mouse, but the controls received the press, the spell stayed armed and no projectile spawned. Requiring the canvas to receive the click fixed the replay. The corrected Cast traveled 1.482 m after reflection at tick 264. Manual Arm traveled 1.419 m after reflection at tick 519. The trace records both directions and the facet coordinates. [Trace](evidence/worldshape/the-glass-labyrinth.json) · [Frames](evidence/worldshape/the-glass-labyrinth.jpg)

The [earlier Scorched Kingdom trace](https://github.com/jrmoyler/Ability-Matrix/blob/d88c37a/docs/live-combat/evidence/worldshape/the-scorched-kingdom.json) recorded burning and field duration. The [earlier Glass Labyrinth trace](https://github.com/jrmoyler/Ability-Matrix/blob/d88c37a/docs/live-combat/evidence/worldshape/the-glass-labyrinth.json) recorded movement stopping at crystal cover. The corrected replays above add measured airflow and projectile reflection. The focused [runtime tests](../../tests/worldshape-thermal-reflection.test.mjs) check expiry, a missed pillar, closer cover, the length of the reflected path and reuse of a pooled projectile.
