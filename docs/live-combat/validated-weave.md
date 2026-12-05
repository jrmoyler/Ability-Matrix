# Covenant Weaving validation

The scorecard covers all 23 Covenant Weaving moves. Each has a Cast trace, a manual Arm trace with three aimed placements, and a four-frame contact sheet. The simulation runs at 30 ticks per second and resets the caster and bystanders between routes. [Move-by-move observations and captures](review.md#covenant-weaving)

| Mechanic | What the replay measures | Evidence |
| --- | --- | --- |
| Hydrostatic Labyrinth | A living target moves 0.42 m on a committed flood pulse. A separate hostile shot crosses the live water edge and misses the caster. The witness receives a training shield before the flood so its initial placement and a lethal hit cannot masquerade as displacement. | [Control trace](evidence/weave/hydrostatic-labyrinth.json) · [Gameplay frames](evidence/weave/hydrostatic-labyrinth.jpg) |
| Tectonic Triangulation | Three links raise the triangular surface under the caster. The height trace follows both the surface and the standing character through natural anchor expiry. Bystanders stand clear of the summit so ordinary body collision cannot push the witness downhill. | [Control trace](evidence/weave/tectonic-triangulation.json) · [Gameplay frames](evidence/weave/tectonic-triangulation.jpg) · [Cast elevation](evidence/weave/regression/tectonic-triangulation-cast-height.json) · [Arm elevation](evidence/weave/regression/tectonic-triangulation-arm-height.json) |
| Neural Thunder Grid | Each route identifies the hostile windup that its chain interrupts. The secondary target drops from 1 to 0.6 vitality while the three links remain active. | [Control trace](evidence/weave/neural-thunder-grid.json) · [Gameplay frames](evidence/weave/neural-thunder-grid.jpg) |
| Prismatic Cathedral | A projectile refracts at the facet and misses the caster. Destroying the facet then damages the adjacent target and leaves one link. Cast and Arm identify distinct shattered anchors. | [Earlier trace](evidence/weave/regression/prismatic-cathedral-initial.json) · [Control trace](evidence/weave/prismatic-cathedral.json) · [Gameplay frames](evidence/weave/prismatic-cathedral.jpg) |
| Jetstream Loom | Two Chain Arc fronts cover 1.009 m on the link and 0.748 m off it in the same simulation tick. The rider also gains a 1.35× movement multiplier. | [Control trace](evidence/weave/jetstream-loom.json) · [Gameplay frames](evidence/weave/jetstream-loom.jpg) |
| Vector Rail | Entering a span moves the rider 1.45 m on both controls. The separate regression records one launch per entry for two riders observed across 230 ticks. | [Control trace](evidence/weave/vector-rail.json) · [Earlier launches](evidence/weave/regression/vector-rail-before.json) · [Corrected launches](evidence/weave/regression/vector-rail-after.json) |

Runtime `b0022a7` reproduced all 46 routes on Chromium 158. Six isolated reruns completed after two grouped renderer crashes. The six successful, contested and reverse-order shrine encounters reproduced the expected damage for both Aegis Exemplar and Shatterpoint Reversal. [Runtime, bundle digest, route payoffs and pair results](evidence/weave/final-replay.json)

The focused suite passed 73 tests covering variants, placement, network effects, visuals and the final ten weaves. The six deterministic first-wave comparisons reproduced the recorded candidate values. [Regression comparison](evidence/weave/regression/signatures-after.json)

```sh
node --test tests/weave-{expansion,final,network,placement,visuals}.test.mjs
node tools/live/weave-signatures.mjs .
node tools/live-combat.mjs weave hydrostatic-labyrinth tectonic-triangulation
```
