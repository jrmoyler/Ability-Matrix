# Interaction matrix

Each row identifies the sole implementation owner and the behavior under test. The linked traces record successful and contested inputs, with both input orders where sequence changes the outcome. Independent verdicts are recorded in the [review](review.md).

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


## Observed outcomes

The traces identify each move, input sequence and simulation tick. Open the JPEG named in a trace for the corresponding gameplay frame.

| Pair | Successful and contested observations | Trace |
| --- | --- | --- |
| Covenant × Stances | The 0.2 incoming hit cost 0.0371 HP on the consecrated lane and 0.07 after shrine destruction. Reversing the setup order while Aegis remained held produced 0.0371 again. | [Sanctum and Aegis](evidence/weave/weave-stance.json) |
| Covenant × Counters | A late guard on the lane passed 0.053 damage. Breaking the shrine raised that to 0.1. In reverse order the counter expired and only the lane reduced the hit, to 0.106. | [Sanctum and Shatterpoint](evidence/weave/weave-counter.json) |
| Covenant × Worldshaping | A ridge between anchor sites refuses placement through it. After terrain expiry the retry forms a link. In the reverse order the ridge interrupts the existing link. One anchor expires before the ridge clears, leaving one anchor and zero links. | [Ridge first](evidence/worldshape/worldshape-weave-wall-first.json) · [Anchors first](evidence/worldshape/worldshape-weave-anchors-first.json) |
| Covenant × Convergence | The incomplete circuit did not supply fire. Closing the lane let fusion consume the linked anchors’ actual imprint. The trace names the consumed region and typed reaction. | [Infernal Circuit and Hydrodynamic Synthesis](evidence/convergence/weave-convergence.json) |
| Stances × Counters | The timely guard dropped attacker HP from 1 to 0.15 without filling the stance bank. The mistimed guard left the caster at 0.895 HP and banked 0.195. | [Aegis and Backdraft](evidence/stance/aegis-backdraft.json) |
| Stances × Worldshaping | The rapid second placement was rejected. Releasing the stance consumed the form while leaving the same three-ridge field in both opening orders. | [Stance first](evidence/stance/aegis-ridge-stance-first.json) · [Ridge first](evidence/stance/aegis-ridge-terrain-first.json) |
| Stances × Convergence | Charging against a held Aegis was refused. Its release produced the force imprint consumed by Cybernetic Integration. | [Aegis and Cybernetic Integration](evidence/convergence/stance-convergence.json) |
| Counters × Worldshaping | An overlapping input was refused during recovery. The timed return then damaged the attacker, with the prior ridge still present. Both orders were played. | [Counter first](evidence/counter/counter-terrain-counter-first.json) · [Terrain first](evidence/counter/counter-terrain-terrain-first.json) |
| Counters × Convergence | The dry charge was refused. Undertow reduced attacker HP to 0.4 and supplied water. Ignition consumed the named imprint and took the attacker to zero. | [Undertow and Ignition](evidence/counter/counter-convergence.json) |
| Worldshaping × Convergence | Dry ground refused the charge. Storm Catalyst consumed the region supplied by Floodplain once. The rapid repeat was refused. | [Field first](evidence/worldshape/worldshape-convergence-field-first.json) · [Charge first](evidence/worldshape/worldshape-convergence-charge-first.json) |

## Precedence and limits

The reverse-order runs distinguish an effect expiring during setup from a priority between families. For example, an early counter can expire while the player places the second shrine. The surviving shrine still mitigates the next hit. The tested outcome establishes what happens for that timing. Exact same-tick precedence outside the documented ingestion sequence remains open. The water specification also leaves simultaneous buoyancy and an existing carry effect unspecified. The tested implementation retains the stronger registered support while both are active and restores the surviving effect on exit. The numeric traction choice for ice and the buoyancy measurements are documented in the [terrain report](worldshape-reproduction.md).

## Interruption, boundaries and repeated re-entry

The fixed-tick regressions cover terrain overlap and blocked line of sight, depletion and expiry, simultaneous claims on one imprint, and interruption on the tick when damage or terrain would commit. The same-tick case checks that the independent standard attack still deals damage. The Feedback case checks that interrupting one attacker leaves the other attacker's cast intact.

The mixed-family reset case repeats the same encounter five times in one simulation. Two Infernal Circuit anchors sustain a link while Aegis is held. An ally raises Continental Uprising and opens Shatterpoint Reversal. A third actor begins Harmonic Amplification within reach of the ridge's confirmed earth imprint. Each cycle clears the arena during that charge and advances two seconds beyond it. The checks require zero anchors, links, ridges, imprints, guards, forms, pending casts, delayed responses and results. The same three actors must remain available with full sovereignty, empty cooldowns and normal caster speed. The next cycle uses the ordinary command path for every cast. [Regression](../../tests/mechanics.test.mjs)

The following command runs the 134 simulation and adapter checks covering these interactions.

```sh
node --test tests/mechanics.test.mjs tests/ucsm-regressions.test.mjs tests/mechanic-command.test.mjs tests/convergence-variants.test.mjs tests/weave-expansion.test.mjs tests/counter-wave.test.mjs tests/worldshape-expansion.test.mjs
```
