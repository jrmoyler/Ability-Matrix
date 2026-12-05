# Convergence validation

The Convergence [scorecard](review.md#convergence-casting) links both player-input routes for each of the 23 moves. Each trace identifies the source imprint during charge and follows the same region ID through consumption. Manual Arm creates its ingredient with a Worldshaping move via the spellbook. The one-click route uses the shipped Cast rehearsal.

The final production replay at `b0022a7` passed 46 of 46 routes. Each started at full energy with an empty cooldown, terrain and effect ledger. Both routes identified the charged ingredient, consumed the same region ID and produced the reviewed payoff. The comparison allows generated command IDs to change and compares the point-to-point distances of world-space shapes when a different aim rotates or translates the pattern. All four contested and successful outcomes across the two paired encounters also passed. [Final traces and bundle digest](evidence/convergence/final-replay.json) · [92 trigger and payoff frames](evidence/convergence/final-replay.jpg)

The replay used production entry `index-CikBAJQ2.js`. All 30 changed sandbox source modules matched their production source maps. Chromium exited during one three-move group. Each affected move then passed through Cast and Arm in a fresh browser process.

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
