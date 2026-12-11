# Local time and controlled traversal

Local time scales eligible Metamorphosis projectile displacement from 0.5 to 1.5. The product with projectile speed cannot exceed two. Only authoritative non-orbital projectile steps use this transformation. Timers, expiration, mutation budgets, recovery, cooldown and global ticks stay on their existing clocks. The rule does not rewind history or duplicate events.

Twin Horizons has two stationary cylindrical components on the same level, 7.2 units apart. Move to either side of the casting point by 3.6 units and invoke the arena fold action. Its adapter takes no arbitrary coordinates. It transforms the offset between the two mouths by the authored yaw and preserves the actor's offset inside the receiving component. The allowed displacement is at most eight units. Touching or overlapping mouths, malformed positions and out-of-bounds endpoints fail before movement.

The caster must be alive, mobile and synchronized with UCSM, with an active allied domain supplying traversal permission at both endpoints and along the sweep. A summon, active native cast, recovery, pending mechanic, immobilization, dash or pause blocks the request. The adapter checks swept ridges, overlapping Worldshaping regions and occupied paths using the existing UCSM contact functions. It accepts flat traversal only. The real body and UCSM position are updated once. An actor-wide 120-domain-tick cooldown prevents immediate return and recursion, including attempts through another territory.

The arena adapter owns the input and cooldown. Replaying domain snapshots alone does not rewind avatar position or host input timing. Full encounter replay must also preserve the actor, host cooldown, validated input, terrain and movement state. There is no third-party terrain certificate in this adapter.

Run `node --test tests/sovereignty-fold.test.mjs` to check the two directions, offset preservation, cooldown, freeze, hostile capture, cover, occupancy and arena limits.
