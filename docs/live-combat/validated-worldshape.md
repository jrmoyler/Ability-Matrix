# Worldshaping gameplay validation

The 23 Worldshaping moves each have a gameplay sheet with four frames and a trace with the selected UID, inputs, trigger, payoff, and before/after combat state for Cast and manual Arm. [Evidence directory](evidence/worldshape/) · [Independent scorecard](review.md#worldshaping)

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

All 48 focused tests passed with `node --test tests/world*.test.mjs`. The two-cast Leyline regression produced two hits. The delayed impact from the first cast added zero damage. A 2 m/s walker stopped after 0.15 m on the ice shelf and 0.06 m on dry ground. A half-submerged joint accelerated at −5 m/s² under −10 m/s² gravity. [Reproduction commands and measurement conditions](worldshape-reproduction.md)
