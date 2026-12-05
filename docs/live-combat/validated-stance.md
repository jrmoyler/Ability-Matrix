# Sovereign Stances replay

Every recorded route starts with a spellbook selection. Cast runs the normal practice demonstration. Arm requires an arena click to enter the form and a second Arm press to release it. A completed route requires banked power, a consumed form and a recorded decrease in a visible opponent’s health or shield. The named forms also check their own signatures. The player-input ledger and four-panel contact sheet sit beside each other in the [stance evidence directory](evidence/stance/). The [independent scorecard](review.md#sovereign-stances) tracks visual review separately.

The [fresh family replay](evidence/stance/final-replay.json) records all 46 control routes and three pair-scenario traces on runtime `b0022a7`. Each route records the impact tick, the consumed form and the health or shield lost by its opponent.

## Reproducing the checks

Build the sandbox with `npm run build`. Set `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` for local browser installations. Use `MECHANICS_EVIDENCE_DIR` to direct fresh captures outside the repository.

```sh
node tools/live-combat.mjs stance crown-of-the-first-ember
node tools/live-combat.mjs stance solar-ascendant
node tools/live-combat.mjs stance pairs
node --test tests/stance-variants.test.mjs tests/sovereign-actions.test.mjs
```

The two focused test files passed all 41 cases. The paired encounters verify that a perfect counter protects the stance bank, an early guard allows a hit into the bank, and a held stance and terrain can coexist in either cast order. The terrain-refusal trace checks the original ridge identifier through release. [Counter encounter](evidence/stance/aegis-backdraft.json) · [Stance then terrain](evidence/stance/aegis-ridge-stance-first.json) · [Terrain then stance](evidence/stance/aegis-ridge-terrain-first.json).

## Solar Ascendant crossing

On the Cast route, the practice caster dashes across the first trail. On manual Arm, the player aims Daybreak Exposure at the right flank, sprints across its resolved trail, and aims Mass Weft at the other flank. Both crossings deal 0.65 damage to the third sparring partner. On the recorded manual run, the stance bank rises from 0.066 to 0.516 before release. [Input ledger and impacts](evidence/stance/solar-ascendant.json) · [Trigger and release frames](evidence/stance/solar-ascendant.jpg).

## Maestro of Ruin and repeated spell pulses

Daybreak Exposure, Mass Weft and Vigil of Embers each hit a visible opponent, with 19 ticks between successive first contacts. Before the correction, later pulses from the same spells could earn a second cadence award. Manual Arm started with 0.075 bank and finished with 1.775. The corrected run finishes with 0.925. Each subsequent pulse still deals its normal damage, and the finisher spends the bank. The regression test overlaps three casts of the same spell and checks each contributes once. [Before trace](evidence/regression/stance/maestro-repeated-pulses.json) · [Before frames](evidence/regression/stance/maestro-repeated-pulses.jpg) · [Corrected trace](evidence/stance/maestro-of-ruin.json) · [Corrected frames](evidence/stance/maestro-of-ruin.jpg).
