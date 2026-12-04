# Interaction matrix

Each row identifies the sole implementation owner and the behavior under test. The named trace directories contain the successful and contested sequences as they finish. Independent verdicts are recorded in the [review](review.md).

| Pair | Owner | Moves and distinguishing observation | Reproduction |
| --- | --- | --- | --- |
| Covenant × Stances | Weave | Sanctum Concord and Aegis Exemplar. Measure the incoming hit and stance bank before and after a shrine breaks. | `node tools/live-combat.mjs weave pairs` |
| Covenant × Counters | Weave | Sanctum Concord and Shatterpoint Reversal. Reverse the setup order and compare an active guard to an expired one. | `node tools/live-combat.mjs weave pairs` |
| Covenant × Worldshaping | Worldshaping | Continental Uprising and Infernal Circuit. Ridge construction and expiry control line of sight in both orders. | `node tools/live-combat.mjs worldshape pairs` |
| Covenant × Convergence | Convergence | Infernal Circuit and Hydrodynamic Synthesis. One anchor leaves the charge dry. A linked circuit supplies a fire imprint. | `node tools/live-combat.mjs convergence pairs` |
| Stances × Counters | Stances | Aegis Exemplar and Backdraft Reprisal. Compare returned damage with damage banked after a mistimed guard. | `node tools/live-combat.mjs stance pairs` |
| Stances × Worldshaping | Stances | Aegis Exemplar and Continental Uprising. Reject a rapid terrain recast and release the held form with its ridge still present. | `node tools/live-combat.mjs stance pairs` |
| Stances × Convergence | Convergence | Aegis Exemplar and Cybernetic Integration. Compare a held form with its released force footprint as a fusion ingredient. | `node tools/live-combat.mjs convergence pairs` |
| Counters × Worldshaping | Counters | Undertow Reversal and Continental Uprising. Check the shared recovery window, attacker damage and ridge survival in both orders. | `node tools/live-combat.mjs counter pairs` |
| Counters × Convergence | Counters | Undertow Reversal and Promethean Ignition. Attempt a dry charge, return the water hit and consume its imprint. | `node tools/live-combat.mjs counter pairs` |
| Worldshaping × Convergence | Worldshaping | The Living Floodplain and Storm Catalyst. Attempt dry charge, successful consumption and rapid reuse in both opening orders. | `node tools/live-combat.mjs worldshape pairs` |
