# Resonant Counters

Build the production sandbox and install Playwright and its Chromium browser before running the checks from the repository root.

```sh
npm ci
npm run build
node tools/live-combat.mjs counter
node tools/live-combat.mjs counter pairs
```

The route runner sets a fixed 30 Hz simulation clock, restores isolated encounter vitals, and places three visible opponents. For area returns, it groups a second visible target beside the first. For Heartbeat Reversal, it asks the target to step after contact and measures the suppressed displacement. The manual route arms the selected counter, enables Incoming attacks with the sandbox toggle, reads the incoming telegraph's impact tick, then clicks the arena four or five ticks before impact. The move, charge, guard window, damage, status, and return all originate in the normal game systems. The one-click route uses the game's own Cast recipe.

Each route requires a live guard, a committed hit back to its attacker and a measured vitality decrease. The four-tile sheets pair these with the rendered trigger and payoff. Additional checks cover footprint creation, shield gain, splash damage, recovery extension, bound or illuminated status, and the final ten counters' specific rewards. A passing return cannot by itself establish every secondary condition in the October combat spec.

## Per-move outcome and remaining state

All 23 spend their normal activation cost and enter counter-family cooldown. Perfect contact consumes the guard. A partial contact applies its configured damage multiplier and a missed window applies recovery.

| Counter | Observable result | State to check after contact |
| --- | --- | --- |
| Backdraft Reprisal | The primary attacker and a rear actor take fire damage once each. | Displaced burning footprint and target burning exposure |
| Shatterpoint Reversal | A second melee contact is stopped while the limb is frozen; the riposte breaks the restraint. | Frost exposure remains; the temporary grip must disappear |
| Feedback Execution | The source’s pending cast is interrupted while another target receives storm splash. | Failed command ledger entry and charged exposure; unrelated casts continue |
| Undertow Reversal | A rushing attacker moves laterally and receives the water return. | New position, wet exposure and a consumable water footprint |
| Faultline Retort | A heavy contact raises ground with collision and sightline cover; nearby targets take splash. | Temporary ridge until expiry and rooted exposure |
| Facet Reprisal | The reflected projectile strikes its first eligible contact. | Returned contact damage and bounded defender shield |
| Vacuum Riposte | Close melee is prevented and the source loses health. | Wind exposure on the attacker |
| Dissonance Break | A qualifying pulse returns damage and extends the attacker’s recovery. | Source-specific recovery deadline and sound exposure |
| Briar Retribution | The source is bound and its next qualifying attack is weakened. | Entangled status with a single-use outgoing damage modifier |
| Antivenom Paradox | Poison contact is prevented, existing poison is cleansed, and a dose returns. | Caster's poison removed; attacker can have poisoned exposure |
| Flashpoint Riposte | The attacker is illuminated for the next qualifying allied hit. | Single-use team-specific damage multiplier |
| Divine Intercession | A blow intended for the caster or a nearby ally returns to its source. | Only the guarded recipient gains shield |
| Stellar Return | Returned damage includes energy banked from the actual incoming ranged hit. | Source damage and starmarked exposure; bonus is spent on the return |
| Mass Reversal | A downward slam leaves the recipient heavy and nearby hostiles take impact damage. | Grounded position when airborne and heavy exposure |
| Nocturne Riposte | On a clear path, the defender steps behind the attacker. | Changed defender position and shadow exposure |
| Null Verdict | The touching hostile construct is severed. | Severed construct absent; allied structures remain |
| Heartbeat Reversal | Two attempted movement beats are attenuated. | Short-lived movement pulse expires after the second beat |
| Sigil Interception | The return uses the incoming element and 60% of its damage up to the cap. | Exposure from the returned element |
| False Opening | Both clear routes allow the players to exchange positions. | Both actors retain their new positions |
| Causality Riposte | The defender rewinds to a recorded recent position. | Restored position and time exposure |
| Trajectory Reversal | An eligible rush is diverted sideways. | Attacker remains on the new vector |
| Adaptive Countermeasure | The counter deploys a module keyed to the incoming element. | Module absorbs part of the next matching hostile hit and expires or is consumed |
| Newtonian Judgment | Return damage tracks incoming damage; impulse pushes the attacker. | New attacker position and force exposure |

## Six early return signatures

The October 24 Unified Combat Spec and Production Bible describe six interactions which the earlier portable presets summarized using frost damage, splash, a footprint, or shield gain. The integrated routes retain those effects and check the following additional state changes.

| Move | Simulation result |
| --- | --- |
| Backdraft Reprisal | The burst reaches a second actor behind the attacker. A front-side actor remains outside its radius and the original attacker receives its primary hit only once. |
| Shatterpoint Reversal | The intercepted melee limb cannot complete a second contact before the returning strike fractures the grip. A later strike can land normally. |
| Feedback Execution | The storm return interrupts the source's genuine pending cast. Another enemy's cast can still complete. |
| Undertow Reversal | An incoming rush deviates perpendicular to its contact axis and leaves a water imprint at the new contact point. An ordinary shot still leaves water. |
| Faultline Retort | A heavy contact raises a short-lived ridge beyond the impact. It changes terrain height, line of sight and movement while preserving the normal splash. |
| Facet Reprisal | The crystal plane returns a projectile along its incident line. A hostile moving into that line can be hit before the original shooter. |

The fixture groups two visible actors for Backdraft and the two area returns, and reads the simulation contact ledger. The opt-in drill supplies a double melee contact for Shatterpoint, a charging attacker for Feedback, a rush for Undertow, a heavy blow for Faultline and a projectile for Facet. Free practice stages these actions in the game's own source. An active duel uses the real opponent.

## Regression

The base incoming-attack drill always sent a fire projectile to legacy counters. Vacuum Riposte accepts close melee, and Antivenom Paradox accepts poison. The corrected shared threat selector supplies melee and poison through the actual practice controls. Run `node --test tests/counter-wave.test.mjs` for contact eligibility, effect, exclusion, and both-control coverage.

Run the same six combat encounters on the base and candidate systems to compare the original shooter, rear and front actors, pending casts, movement endpoint, shield and collision outcomes.

```sh
git worktree add --detach ../ability-matrix-base a8237db35e8ff6a44a87f0d22b76696573abac37
(cd ../ability-matrix-base && npm ci)
node tools/live/counter-regressions.mjs ../ability-matrix-base . /tmp/six-return-regressions.json
```

[Measured base and candidate results](evidence/counter/six-return-regressions.json)

### Arch-Wizard contact

The baseline referee sent ordinary CPU spell contacts directly to the round health bar. A timed guard could open without receiving the hit, and a nonlethal mechanic return could reduce the wizard’s simulation health without moving its round health bar. The referee now submits the real spell contact to the combat state. Settled damage excludes shields, honors the per-target defense result, and reaches the wizard’s flinch and round health once.

The regression exercises an unguarded Solar Lash, a perfectly guarded Solar Lash, the resulting Backdraft return and a fully shielded contact. The browser encounter uses the production Apprentice AI with its normal Solar Lash loadout, holds the player still and fixes the AI’s random sample at the midpoint for reproducible aim. It times the player’s Cast from the previous unguarded contact. Compare the round health totals and the matching incoming and return cast IDs in the trace.

```sh
node --test tests/duel-arch-wizard.test.mjs tests/duel-wizard-body.test.mjs
node tools/live-combat.mjs counter duel-counter
```

In the captured duel, an unguarded Solar Lash took 10 HP. The timed Backdraft stopped the next Solar Lash and returned 8.5 round HP of damage to the wizard. [Duel trace](evidence/counter/duel-counter.json) · [Telegraph](evidence/counter/duel-counter-telegraph.jpg) · [Guard](evidence/counter/duel-counter-guard.jpg) · [Payoff](evidence/counter/duel-counter-payoff.jpg)
