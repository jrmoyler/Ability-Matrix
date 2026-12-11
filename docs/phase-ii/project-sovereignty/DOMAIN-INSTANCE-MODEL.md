# Reading an instance

Use `engine.instances` for an immutable view. Its ID serializes the authored definition ID and originating cast ID as a pair. The original owner remains attributable after control changes. The current owner and team select rule beneficiaries. No receipt transfers ownership of a separate projectile or of a past combat hit.

| Query | What to read |
|---|---|
| What was authored? | definition, abilityId, castId, originalOwnerId, parentId and rootId |
| What occupies space? | origin, boundary and previous motion poses |
| Is it effective? | state, activationTick, expirationTick, suppressedUntil and the subject-specific facts result |
| Who can keep it? | ownerId, teamId, capture, lockedUntil, anchor, integrity, budget and spent |
| What changed? | conflict, terminationReason and matching engine history events |

A definition may have active and suppressed rows simultaneously for different subjects. These cannot be represented accurately as one domain-wide multiplier. Renderers can inspect suppressed rows without adjudicating priority. The presentation object and GPU resources never enter the snapshot.

Restore checks full-precision state before replacing the active simulation. It validates clock relationships, reserve accounting, parent references, reciprocal fusion links, prior poses, anchors, occupancy limits and queued command bounds. A surviving descendant reserves the original root ID against reuse. Validation is independent of the checksum. Only a trusted producer can establish provenance.
