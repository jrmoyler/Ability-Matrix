# Host adapter boundary

The six exports are **contract only**. Local tests project the validated package and check that every fixture is undeployable. No downstream build or integration test has passed by implication. [Example projections](adapter-fixtures.json) show retained fields and unsupported authored parameters.

| Consumer | Projection and host responsibility |
|---|---|
| Aetherion | Activation, targeting, range, cooldown and recovery. Supply the real-time action controller. |
| Biome Triad | Affinities, deposits and sample thresholds. Resolve terrain and persistence through the host. |
| Character Forge | Affinity, stance timing and stamina. Validate anatomy and animation independently. |
| Arsenal Forge | Material affinity and modifier metadata. Equipment rules remain external. |
| Combat Dynamics | Geometry, motion, payload and cadence. The host must authorize contacts and effects. |
| SoloForge | Identity, targeting and description. Design separate VAL, turn economy, board range and counterplay. |

Use `adapt(compile(graph),'soloforge')` to inspect host scope. No seconds-to-turns or damage-to-VAL formula is assumed. Every export carries a source checksum and a versioned target identifier. Unsupported fields and all omitted default semantics need host review before deployment.
