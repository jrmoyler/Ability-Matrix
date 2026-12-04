# Convergence Casting

Each four-frame sheet pairs the charge and its committed outcome for gallery Cast (top) and Arm followed by the arena click (bottom). Adjacent JSON identifies the ingredient producer, consumed region and simulation ticks. The original element and resulting reaction appear in the payoff line.

## Encounter inputs

* Cast uses the shipped one-click rehearsal, including its own synthetic ingredient and, for the ten finale moves, its practice opponents.
* Arm creates the compatible imprint using a named Worldshaping move through the spellbook, Arm and the arena pointer. It then switches back to the Convergence move. The harness reads candidate placement legality to avoid trapping a body. Actual placement and fusion both pass through the normal controls.
* Dummy locations, vitality and projectile/construct participants are deterministic scenario inputs. The formation includes targets in authored strike areas. Pattern checks for the nova, crown, wave, eruption, fan and beam also measure an off-shape witness. The ten finale moves reuse the previously published dummy choreography. Annihilation Interface supplies a hostile construct to fragment. These fixtures neither create the manual ingredient nor inject the fusion.
* Pair runs start without a family fixture. Infernal Circuit provides fire by linking two anchors. Aegis Exemplar provides force on release. Each pair attempts the fusion while the producer is incomplete, then completes the producer and retries in the same encounter. On Infernal Circuit, a lane pulse replaces the prior fire imprint every 18 ticks. The retry is aimed halfway through a pulse so its 15-tick charge resolves while the next imprint is live. The trace follows the actual consumed ID across that handoff.
* The recording rig advances 30 Hz sandbox frames and renders the captured frames on demand. These frames do not measure real-time performance.

## Reproduction

From the repository root with the sandbox production build available and the Playwright module and Chromium executable configured:

```sh
node tools/live-combat.mjs convergence
node tools/live-combat.mjs convergence pairs
node --test tests/convergence-finale.test.mjs
node tools/live/convergence-regression.mjs ../base
node tools/live/convergence-regression.mjs .
```

The last two commands replay the same three contact regressions against independent worktrees. The captured [base](regressions/base.json) and [candidate](regressions/candidate.json) traces preserve the exact filtered target IDs, positions, shields and health values.
