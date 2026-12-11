# Downstream contracts

`projectDomain(definition,target,{revision:1,board})` in `sovereignty/contracts.js` returns a frozen `sovereignty/<target>@1` projection. Each includes a canonical source hash, host responsibilities, represented rules, unsupported channel list and `deployable:false`. Unsupported targets and revisions are refused. The projections cannot authorize combat, create equipment or persist territories.

## Source compatibility, December 11, 2026

Read-only inspection found five repositories. The fixture in `tests/fixtures/sovereignty-downstream.json` records exact paths, blob IDs and selected fields. The tests compare those fields to local expectations and project all 23 definitions. No downstream build, server session or end-to-end game integration was run. Recheck the source fields before adopting an adapter.

| Target | Source checked under jrmoyler | Remaining host responsibility |
|---|---|---|
| biome | biome-triad surface-state materials, 23 element IDs | Sample terrain, weather, materials and traversability. Submit deposits through Genesis. |
| character | charcater-forge skeleton contract, Y-up meters, foot VFX socket and cast-release event | Resolve rig anatomy, affinity, animation, resistance and ability capability. |
| arsenal | Aresenal-Forge manifest schema, coordinate system and host authority | Verify equipped item, anchor lifetime and affinity. |
| combat | combat-dynamics vendored UCSM ontology, 23 IDs | Perform movement, sweeps, gravity, projectile simulation and protected combat commits. Sample two 60 Hz territory steps per 30 Hz combat step. |
| aetherion | Aetherion-The-Fifteen-Oaths runtime UCSM ontology, 23 IDs | Validate encounter, world and boss jurisdiction. Persist only server-approved state. |
| soloforge | No matching repository surfaced. Local board fixtures only. | Apply turn rules, field-card legality and ownership on the game host. |

## SoloForge proposal

An authorized field card explicitly supplies a controller, zero-based column and row on a 5×5 board, Manhattan radius 0–2 and 1–3 controller turns. Clip the footprint to board bounds. Hold ownership until the host resolves a transfer. At a shared cell the host chooses one field. Expire at the end of the last controller turn. A movement multiplier below or above one becomes a one-cell penalty or bonus, subject to movement legality. Cap mitigation at 2,000 basis points. Preserve target and element restrictions. This projection excludes real-time geometry, maintenance, cooldowns, damage, VAL changes and alternate victory logic.

Run `node --test tests/sovereignty-contracts.test.mjs`.
