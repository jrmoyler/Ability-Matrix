# Covenant Weaving validation

The Hydrostatic Labyrinth and Tectonic Triangulation replays use the spellbook's Cast button and three manually aimed Arm placements. Both run at 30 simulation ticks per second. The caster and bystanders start with reset vitals.

| Mechanic | What the replay measures | Evidence |
| --- | --- | --- |
| Hydrostatic Labyrinth | A living target moves 0.42 m on a committed flood pulse. A separate hostile shot crosses the live water edge and misses the caster. The witness receives a training shield before the flood so its initial placement and a lethal hit cannot masquerade as displacement. | [Control trace](evidence/weave/hydrostatic-labyrinth.json) · [Gameplay frames](evidence/weave/hydrostatic-labyrinth.jpg) |
| Tectonic Triangulation | Three links raise the triangular surface under the caster. The height trace follows both the surface and the standing character through natural anchor expiry. Bystanders stand clear of the summit so ordinary body collision cannot push the witness downhill. | [Control trace](evidence/weave/tectonic-triangulation.json) · [Gameplay frames](evidence/weave/tectonic-triangulation.jpg) · [Cast elevation](evidence/weave/regression/tectonic-triangulation-cast-height.json) · [Arm elevation](evidence/weave/regression/tectonic-triangulation-arm-height.json) |

The focused suite passed 73 tests covering variants, placement, network effects, visuals and the final ten weaves. The six deterministic first-wave comparisons reproduced the recorded candidate values. [Regression comparison](evidence/weave/regression/signatures-after.json)

```sh
node --test tests/weave-{expansion,final,network,placement,visuals}.test.mjs
node tools/live/weave-signatures.mjs .
node tools/live-combat.mjs weave hydrostatic-labyrinth tectonic-triangulation
```
