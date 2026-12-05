# Resonant Counter validation

All 23 counters have Cast and Arm traces in the fixed 30 Hz practice encounter. Each of the 46 routes opens its own guard, reaches the recorded payoff and clears the guard from the combat ledger. The traces include player inputs and before/after ledgers. The four-frame sheets show the opening and return on each route.

The final production replay at runtime commit `b0022a7` passed 46/46 routes, the six single-use follow-ups and both cross-family encounters. All 92 trigger and payoff observations matched the reviewed routes after accounting for run-specific command IDs and clock ticks. A Chromium renderer exited during startup for the Undertow, Faultline and Facet batch. Each move passed in an isolated browser retry. The table links the independently reviewed captures. [Final replay observations, bundle digest, capture hashes and attempts](evidence/counter/final-replay.json)

| Counter | Cast ticks, guard → payoff | Arm ticks, guard → payoff | Gameplay |
| --- | ---: | ---: | --- |
| [Backdraft Reprisal](evidence/counter/backdraft-reprisal.json) | 201 → 206 | 502 → 508 | [Four frames](evidence/counter/backdraft-reprisal.jpg) |
| [Shatterpoint Reversal](evidence/counter/shatterpoint-reversal.json) | 722 → 727 | 1023 → 1029 | [Four frames](evidence/counter/shatterpoint-reversal.jpg) |
| [Feedback Execution](evidence/counter/feedback-execution.json) | 216 → 221 | 517 → 523 | [Four frames](evidence/counter/feedback-execution.jpg) |
| [Undertow Reversal](evidence/counter/undertow-reversal.json) | 1752 → 1757 | 2053 → 2059 | [Four frames](evidence/counter/undertow-reversal.jpg) |
| [Faultline Retort](evidence/counter/faultline-retort.json) | 2273 → 2278 | 2574 → 2580 | [Four frames](evidence/counter/faultline-retort.jpg) |
| [Facet Reprisal](evidence/counter/facet-reprisal.json) | 204 → 209 | 505 → 511 | [Four frames](evidence/counter/facet-reprisal.jpg) |
| [Vacuum Riposte](evidence/counter/vacuum-riposte.json) | 719 → 724 | 1020 → 1026 | [Four frames](evidence/counter/vacuum-riposte.jpg) |
| [Dissonance Break](evidence/counter/dissonance-break.json) | 1228 → 1233 | 1529 → 1535 | [Four frames](evidence/counter/dissonance-break.jpg) |
| [Briar Retribution](evidence/counter/briar-retribution.json) | 733 → 738 | 1032 → 1038 | [Four frames](evidence/counter/briar-retribution.jpg) |
| [Antivenom Paradox](evidence/counter/antivenom-paradox.json) | 2388 → 2393 | 2778 → 2784 | [Four frames](evidence/counter/antivenom-paradox.jpg) |
| [Flashpoint Riposte](evidence/counter/flashpoint-riposte.json) | 1332 → 1337 | 1657 → 1663 | [Four frames](evidence/counter/flashpoint-riposte.jpg) |
| [Divine Intercession](evidence/counter/divine-intercession.json) | 930 → 935 | 1231 → 1237 | [Four frames](evidence/counter/divine-intercession.jpg) |
| [Stellar Return](evidence/counter/stellar-return.json) | 1451 → 1456 | 1752 → 1758 | [Four frames](evidence/counter/stellar-return.jpg) |
| [Mass Reversal](evidence/counter/mass-reversal.json) | 1972 → 1977 | 2273 → 2279 | [Four frames](evidence/counter/mass-reversal.jpg) |
| [Nocturne Riposte](evidence/counter/nocturne-riposte.json) | 2493 → 2498 | 2794 → 2800 | [Four frames](evidence/counter/nocturne-riposte.jpg) |
| [Null Verdict](evidence/counter/null-verdict.json) | 206 → 211 | 507 → 513 | [Four frames](evidence/counter/null-verdict.jpg) |
| [Heartbeat Reversal](evidence/counter/heartbeat-reversal.json) | 715 → 724 | 1016 → 1026 | [Four frames](evidence/counter/heartbeat-reversal.jpg) |
| [Sigil Interception](evidence/counter/sigil-interception.json) | 1230 → 1235 | 1531 → 1537 | [Four frames](evidence/counter/sigil-interception.jpg) |
| [False Opening](evidence/counter/false-opening.json) | 1751 → 1756 | 2052 → 2058 | [Four frames](evidence/counter/false-opening.jpg) |
| [Causality Riposte](evidence/counter/causality-riposte.json) | 2272 → 2277 | 2573 → 2579 | [Four frames](evidence/counter/causality-riposte.jpg) |
| [Trajectory Reversal](evidence/counter/trajectory-reversal.json) | 201 → 206 | 502 → 508 | [Four frames](evidence/counter/trajectory-reversal.jpg) |
| [Adaptive Countermeasure](evidence/counter/adaptive-countermeasure.json) | 205 → 210 | 504 → 510 | [Four frames](evidence/counter/adaptive-countermeasure.jpg) |
| [Newtonian Judgment](evidence/counter/newtonian-judgment.json) | 1445 → 1450 | 1746 → 1752 | [Four frames](evidence/counter/newtonian-judgment.jpg) |

## Follow-up contacts

Briar Retribution reduced the attacker’s next strike from 0.30 to 0.15 in both routes. Flashpoint Riposte increased the next Aegis finisher from 1.00 to 1.35 against the marked target. Adaptive Countermeasure reduced a matching 0.30 fire drill hit to 0.075 after Cast. After Arm it combined with Aegis, reducing a 0.31667 fire strike to 0.02771. Each follow-up trace verifies that the mark or module was spent. [Six follow-up traces and frames](evidence/counter/follow-ups/)

## Cross-family encounters

Undertow and Continental Uprising each refused overlapping input during shared recovery. After recovery, the timed counter damaged its attacker while the ridge remained. [Terrain first](evidence/counter/counter-terrain-terrain-first.json) · [Counter first](evidence/counter/counter-terrain-counter-first.json)

Promethean Ignition refused the opening dry charge. Undertow supplied the water imprint for the successful nova. A second Undertow footprint expired before the late charge, which produced the missing-region refusal. [Counter and Convergence trace](evidence/counter/counter-convergence.json)

Run the targeted counter and Arch-Wizard tests from the repository root with `node --test tests/counter*.test.mjs tests/duel-arch-wizard.test.mjs tests/duel-wizard-body.test.mjs`. All 73 passed.

## Apprentice duel

The first unguarded Solar Lash cost the player 10 round HP. On the next attack, the Cast button opened Backdraft before contact. At tick 278 the incoming Solar Lash had no remaining target and the return hit the Arch-Wizard for 0.85 combat damage. The player remained at 90 HP and the wizard dropped from 90 to 81.5. The encounter recorded zero practice attacks. [Round and combat trace](evidence/counter/duel-counter.json) · [Telegraph](evidence/counter/duel-counter-telegraph.jpg) · [Guard](evidence/counter/duel-counter-guard.jpg) · [Payoff](evidence/counter/duel-counter-payoff.jpg)

The same production bundle reproduced both apprentice duels. Ignition on bare ground refunded the caster to 100 energy. The first Backdraft opened the guard, and a second activation during recovery was refused. The input landed two ticks earlier relative to the accepted guard, so regeneration left 89.87 energy at the refusal versus 90.40 in the reviewed run. The combat outcomes agreed. [Reviewed cooldown encounter](evidence/counter/duel-cooldown.json) · [Cooldown frame](evidence/counter/duel-cooldown.jpg)

In the contact replay, the unguarded Solar Lash again took 10 round HP. The timed Backdraft stopped the next Solar Lash and returned 8.5 round HP at tick 274. The player finished at 90 and the wizard at 81.5, with zero practice hits. [Final duel measurements](evidence/counter/final-replay.json)
