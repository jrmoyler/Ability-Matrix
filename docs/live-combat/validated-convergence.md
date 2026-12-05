# Convergence validation

The Convergence [scorecard](review.md#convergence-casting) links both player-input routes for each of the 23 moves. Each trace identifies the source imprint during charge and follows the same region ID through consumption. Manual Arm creates its ingredient with a Worldshaping move via the spellbook. The one-click route uses the shipped Cast rehearsal.

The production replay passed all 46 routes and both outcomes for each of the two paired encounters. The browser used the sandbox entry bundle `index-8H1XqzzR.js`. All 11 runtime files changed in commit `31e8a96` matched the production source maps byte-for-byte. The first six moves received a separate full replay after the bundle was rebuilt. Every route recorded its control, an ordered trigger and payoff inside its command window, and an arena click for manual Arm.

## Contact and settlement

All 58 tests in the Convergence suites passed. The three focused regression replays reproduced the checked-in [base](evidence/convergence/regressions/base.json) and [candidate](evidence/convergence/regressions/candidate.json) traces byte-for-byte.

| Scenario | Base | Candidate |
| --- | --- | --- |
| Perfect counter against Kinetic Convergence | Defender moved 0.684 m after the filter removed the hit | Defender stayed at its original position |
| Perfect counter against Vital Covenant | The attacker recovered its 1.8 HP deposit after the denied hit | The attacker's health stayed at 7.2 after counter and settlement |
| Sacred Concordance in an empty arena | The caster gained no shield | The caster gained 0.75 shield |

## Ingredient ownership in shared encounters

| Input sequence | Observed combat result |
| --- | --- |
| Charge Hydrodynamic Synthesis with one Infernal Circuit anchor, then link a second | The first charge reports a missing region. A subsequent charge consumes the fire region from the linked circuit and triggers Vapor Dominion. [Ledger and frames](evidence/convergence/weave-convergence.json) |
| Charge Cybernetic Integration while holding Aegis Exemplar, then release Aegis and charge again | The first charge reports a missing region. The second consumes the force region created by the release and triggers Autonomous Bastion. [Ledger and frames](evidence/convergence/stance-convergence.json) |

```sh
node --test tests/convergence*.test.mjs
node tools/live/convergence-regression.mjs ../base
node tools/live/convergence-regression.mjs .
node tools/live-suite.mjs convergence
```
