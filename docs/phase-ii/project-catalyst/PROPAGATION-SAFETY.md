# Propagation safety and replay

`ReactionEngine` schedules fixed integer ticks. A root carries its originating cast, source, target, contact ID and attribution. A child has a new event ID, the same root and cast, the preceding contact ID as parent, a destination and its arriving energy. Consumers receive a contact once from `step()`. The scheduler never deals damage itself.

A spatial provider supplies directed adjacency and destination substrates. Each destination ID represents one region or entity node. The submitted topology, resident elements and context form an immutable input snapshot for that chain. Missing links stop a front. Hosts can interrupt pending work with `cancel(castId)` or `suppress(regionId)`; these also remove matching persistent products and stored exposure. Future independent inputs can use the same region again. A host that cancels an originating ability must also cease publishing contacts for it.

| Default limit | Value | Behavior at the limit |
| --- | ---: | --- |
| Simulation frequency | 30 Hz | Configurable before simulation begins |
| Events/tick | 64 | Older due work keeps its original due tick and precedes new arrivals |
| Events per region/tick | 8 | Other regions continue receiving service |
| Pending events | 256 | New submissions receive a rejection; declined child branches terminate |
| Events per root | 32 | Includes the originating event, independent of graph size |
| Depth | 5 | Lower of the rule limit and engine limit wins |
| Active products / exposure entries | 256 each | Product-capacity rejection cancels the entire effect before combat or propagation; exposure admission has a separate diagnostic |
| Input packet | 16 KiB in JSON code units | Reject before admission; 64 neighbors per node maximum |
| External-ID receipts | 1,024 for 120 ticks after completion | Refuse new roots at capacity; live roots always retain identity |
| Diagnostic tail / replay suffix | 256 / 128 | Old trace entries expire; replay rolls forward to a complete checkpoint |

At a tick boundary, the engine orders due contacts by due tick, descending event priority and then code-unit event-ID order. Same-tick queue admission follows recorded input order. Anonymous contacts receive monotonic identities. A destination is reserved when a child is enqueued. A shared visited set per root blocks both cycles and duplicate joins. Neighbor IDs are sorted and unique. The scheduler caps available propagation energy by incoming intensity, then splits it across eligible neighbors, rounding each branch down to millionths. Shares rejected due to upper bounds dissipate. Active material decays over its duration and expires. The host receives explicit reasons for declined root submissions and termination counts in `metrics().stops`; the recent trace identifies affected events.

The rolling replay contains a versioned initial snapshot, input and cancellation/suppression commands at exact ticks, a final tick and gameplay checksum. Restore rejects version, seed, budget or tick-frequency mismatches. A fractional presentation-frame remainder is saved for resumption and excluded from the gameplay checksum. The checksum is a non-cryptographic diagnostic. Persistent storage of full match input history beyond the rolling checkpoint is a host responsibility. External delivery IDs must be unique per original contact. For integrations that retry messages beyond the receipt window, the transport owns durable deduplication.

Run `node --test tests/catalyst-chain.test.mjs` to exercise branching, diamond joins, cycle termination, energy splitting, budget deferral, expiry, source ownership, anonymous casts, cancellation, rolling replay and render-cadence equivalence.
