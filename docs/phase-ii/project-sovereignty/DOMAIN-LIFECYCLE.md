# Domain lifecycle and replay

The simulation host owns cast authorization, contact validation, allegiances and external effects. Only trusted host commands should invoke DomainEngine. It is an in-process API, unsuitable as an unauthenticated multiplayer endpoint.

## Time and admission

The engine advances by one 1/60 s step. A request combines a validated immutable definition with ownerId, teamId, castId, origin and optional abilityId, parentId, followId or anchorId. An instance ID encodes the definition/cast pair. Hosts must issue stable unique cast IDs. Reuse while an instance remains resident is refused. The original owner, originating ability, cast and root stay fixed across capture.

Use createBatch for simultaneous independent creations. Stable definition and cast ordering breaks ties before admission, even when capacity runs out. Use sequential create for causal actions such as a parent followed by its child. Input order is part of sequential replay. Plain data crosses this boundary. The runtime rejects unknown request fields, callbacks and non-finite values.

Successful requests pass from REQUESTED through VALIDATING to FORMING in one synchronous commit. Rejections return a reason without charging or spawning. The formation interval is half-open. At activation the engine pays maintenance, including for immediate activation. At the expiration tick it removes influence before new queries. Commands explicitly queued for that tick receive their final commit before expiry. Pending commands beyond termination receive one coalesced refusal per domain. Direct actions apply immediately. Queued actions at the same tick sort by domain ID then canonical payload.

| State | Authority |
|---|---|
| FORMING | Visible, interruptible, no effective channels |
| ACTIVE | Channels eligible at matching positions |
| CONTESTED | Partial capture recorded, old owner still controls |
| SUPPRESSED | Upkeep continues, eligible rows are reported as suppressed |
| UNSTABLE | At or below one quarter integrity or below three maintenance payments remaining |
| COLLAPSING | Immediate rule removal followed by 12 visual ticks |
| EXPIRED | One terminal observation on natural timeout |
| DISPOSED | History event only, removed from active collections |

Suppression takes precedence over capture display, then instability. Time cannot extend the authored lifetime. Owner removal cancels owned territories and dependent following volumes. The caller supplies explicit removal and interruption events. Missing position observations hold the last location.

## Control and dependency actions

Capture accepts at most one positive contribution of up to 25 per territory per tick from a hostile or unowned point inside the boundary. A change of faction replaces progress. Cooperating actors share progress by team, with control going to the final contributor at 100. Inactivity beyond 60 ticks clears the attempt. Transfer and abandonment require the current owner and a contestable definition. Ownership changes lock further challenges for 60 ticks. There is no reward or progression write.

The optional integrity anchor starts at the origin. A host may move it by ID, suppress it or submit damage. Authorized owner replacement preserves integrity and spends one maintenance charge. Removing a bound anchor or destroying it terminates its rules. Repair consumes escrow one-for-one. Geometry can follow several supplied IDs, while the integrity model supports a single damageable anchor. No autonomous presence capture, lease expiry, equipment enforcement or multi-anchor health quorum is implemented.

## Structural contacts

Channel resolution uses exact memberships. Admission rejection and density limits conservatively use enclosing disks. Explicit structural operations run on intersecting static cylinders with overlapping height intervals, once per eligible pair decision in stable ID order. Fragmentation leaves two disconnected cylinders of 40% radius inside the former boundary. Displacement concedes the outer half of the radius. Collapse retires the requesting domain. Fusion requires allies with identical authored definitions. The first instance carries a composite union and the second is suppressed. Both pay upkeep. Removing or suppressing either dissolves the union. Other geometry combinations retain ordinary local channel composition. The signature set uses channel policies. Structural operations are available to authored variants.

## Restoration

The ability-matrix/territories@1 snapshot includes the seed, tick, current command budget, full-precision positions, previous poses, accounts, active and terminal instances, definitions, capture and anchor state, queue and recent history. The canonical Genesis hash covers simulation data and excludes derived spatial and rule caches. Restoration rebuilds caches lazily. Checksums detect corruption and do not authenticate the producer.

Run node --test tests/sovereignty-engine.test.mjs. Coverage includes a resumed final-tick command, causal depth, escrow, capture, counterplay, static structural operations and simulation hashes under 30, 60, 144, irregular and stalled render sampling. The timing test advances the same fixed ticks and compares the engine in isolation. It does not certify browser frame pacing or the entire arena clock.
