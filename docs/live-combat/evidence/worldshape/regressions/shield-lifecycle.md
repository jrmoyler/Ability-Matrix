# Terrain practice and existing shields

Bastion Geometry and The Crimson Biome temporarily zeroed the player's shields so their practice scenes could demonstrate a shield or a heal. If a separate enemy hit the player during this interval, combat charged health even though the player had shields. Cleanup restored the earlier shield balance.

The corrected recipe retains the shield throughout. The regression creates a caster with a 1.0 shield, stages Bastion Geometry, then submits a 0.3 opposing hit. The caster keeps full health and has 0.7 shield after cleanup.

| Observation | Base a8237db | Candidate |
| --- | ---: | ---: |
| Shield before terrain | 1.0 | 1.0 |
| Shield immediately after staging | 0.0 | 1.0 |
| Source regression | Fails at setup | Passes through impact and cleanup |

Run the same focused test against both revisions from the repository root.

```sh
node --test --test-name-pattern='one-click terrain preserves' tests/world-domains.test.mjs
```

For the base comparison, copy the candidate's test file into an isolated checkout of a8237db with the same dependencies first.
