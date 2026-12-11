# Balance inspector

Authored damage uses UCSM units. Cooldown changes estimated sustained output independently. Burst equals damage times eligible targets. Multiply by hit count for potential direct output. The model estimates sustained damage over the longer of cooldown or combined activation, lifetime and recovery. Expected damage applies authored accuracy and reliability. Circular coverage is an approximation for noncircular casts. Status uptime is an upper bound. Channel upkeep counts intervals strictly before expiration.

`evaluate(definition, policy)` accepts positive burst, sustain, support and area thresholds. Action, tactical, arena, survival, boss and cooperative profiles live in balance.js. These are design defaults. Warnings recommend cost or exposure trade-offs and do not change combat stats. Hard limits reject compilation. Inspect actual report damage, healing, support, hit frequency, energy, reactions and mutations in Lab. Use a fixed seed and compare revisions against the same scenario.

A miss, a mitigated hit and an inaccessible target can give different measured outcomes. The calculations are estimates. Shield value, complex movement, team synergies and reaction chains still require encounter review. No scalar score certifies balance.
