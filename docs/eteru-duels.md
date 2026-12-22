# Eteru competitive bot duels

Two scripted formats test how long it takes to win or lose against the playable Arch-Wizard. The single-attack format makes slow casts and short-range stalemates visible. The rotation format gives each side three attacks so it can switch while a spell recovers.

## Results

The baseline on `ec13f1a` produced 82 timeouts in 8,248 rounds. The wizard never released a cast in 224 rounds, including some quick defeats. These categories can overlap. On the revised build all 16,496 rounds across two seeds ended in a knockout within 45 seconds and the wizard cast at least once in every round. In each single-attack run both sides fired every one of the 2,868 direct attacks and the player landed all 2,062 utilities at least once. A landing records entry into the combat handler. It does not guarantee a benefit, for instance healing at full HP.

The table reports player bot wins divided by **all** rounds, including timeouts. Each cell contains 458 rounds, except Apprentice versus Learner with 460. Before and After use seed 4960. Check uses a different shuffle and decision seed, 57231. See [wins, losses, timeouts, hits and cast counts](eteru-review/duels.csv).

| Wizard | Player | Single before | Single after | Single check | Rotation before | Rotation after | Rotation check |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Apprentice | Learner | 98.7% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| Apprentice | Regular | 99.6% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| Apprentice | Expert | 99.8% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| Adept | Learner | 81.0% | 73.8% | 73.4% | 94.3% | 53.9% | 56.6% |
| Adept | Regular | 95.6% | 90.6% | 88.9% | 99.8% | 95.0% | 95.0% |
| Adept | Expert | 98.0% | 91.5% | 92.6% | 100.0% | 99.6% | 100.0% |
| Archmage | Learner | 57.0% | 21.2% | 22.7% | 40.0% | 1.5% | 1.3% |
| Archmage | Regular | 70.3% | 44.8% | 42.6% | 81.7% | 31.0% | 30.1% |
| Archmage | Expert | 76.6% | 43.4% | 43.2% | 91.3% | 78.4% | 75.1% |

The Archmage puts pressure on a player who waits for one cooldown. Rotating attacks gives the fastest player bot more opportunities to finish the fight. Apprentice remains a teaching difficulty. The player bots defeated it every time in the revised runs. The gap between Adept and Archmage remains large for slower players. Human skill, latency and loadout selection may produce different results.

## What changed

- A short-range kit now closes to casting range. The wizard leads with measured velocity and the estimated flight time of the selected attack. Teleports do not project the opponent far past their destination.
- The wizard recognizes disc edges, ignores harmless self casts and reacts to a new cast even when it reuses a previous mesh and aim. Once the brief impact window closes, a lingering visual no longer pushes it away.
- Wizard Eteru attacks use the [duel damage budgets](eteru-balance.md). Pure Eteru loadouts start their opening windup earlier. Adept and Archmage spend less idle time between attacks. The telegraph, per-cast cooldown and shared variant recovery stay in force.
- A fresh round initializes health before the first combat tick and clears prior dodge and aim state. Hiding practice targets keeps the wizard eligible for debuffs.

The comparison includes element reassignments and the resulting catalog recalibration. It measures the combined changes.

## Method and replay

Each format shuffles the attack and utility rosters deterministically. One pair per utility swaps attack loadouts and starting sides while holding the utility, player skill, wizard difficulty and seed fixed. Only the player uses utility spells, as in the live duel. Player bots strafe, aim ahead and try attacks at intervals of 2.8, 1.9 or 1.1 seconds with progressively smaller angular errors. All three respect recovery.

The [runner](../tools/playtest-eteru.mjs) steps at 30 Hz with the production Duel, DuelBrain, AbilityManager, EteruAbility, DummyField, PackAdapter, CombatStateManager and round referee. It substitutes input and locomotion, approximates dash movement, omits rendering and ragdolls, and leaves cover, optional mechanic commands, passives and practice dummies out. It measures gameplay outcomes only. It provides no frame-rate or human playtest evidence.

With dependencies installed and a Node release supporting `module.registerHooks`, run the following from the repository root. Progress goes to stderr and the JSON summary to stdout. For the original baseline run the same runner in a separate checkout of `ec13f1a` with its original catalog.

```sh
node tools/playtest-eteru.mjs
node tools/playtest-eteru.mjs --rotation
DUEL_SEED=57231 node tools/playtest-eteru.mjs
DUEL_SEED=57231 node tools/playtest-eteru.mjs --rotation
node --test tests/eteru-duel.test.mjs
```
