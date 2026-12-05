# Balance Simulator

`packs/sandbox/src/framework/simulator.js` tests how abilities interact and whether they are balanced. It reads `CompiledAbility` data, or anything `compile()` accepts (AbilityDefs and repo presets), and runs its own small combat model. It is a plain ES module with no three.js, so it runs in node. The same seed always gives the same result.

```js
import { BalanceSimulator, suggestTuning, toMarkdown } from './framework/simulator.js';

const sim = new BalanceSimulator({ seed: 1, mode: 'realtime', dt: 0.1, maxTime: 60, maxTurns: 40 });
sim.duel(loadoutA, loadoutB, { trials: 50 });   // win rates, CI, TTK, reactions
sim.roundRobin({ mage: [...], brute: [...] });  // standings, win matrix, Elo
const report = sim.abilityReport(defs, { trials: 30 });
const matrix = sim.interactionMatrix(defs);
suggestTuning(report);                           // proposals only, nothing is applied
toMarkdown(report);                              // also accepts duel / roundRobin / matrix / balanceReport results
```

CLI: `node tools/balance-sim.mjs [--pack collective] [--limit 30] [--trials 30] [--seed 1] [--mode realtime|turn] [--k 1.75] [--balance presets/balance.json|none] [--out file.md] [--json file.json]`.
It installs `presets/balance.json` into the compiler (measured sandbox numbers, see [balance-data.md](balance-data.md)); the report's `sources` line says how many abilities used measured, derived or inferred numbers. It loads `presets/<pack>/*.json`, skipping `_shared.json` and any file that is not a preset. Presets are compiled with `compiler.fromPreset`. The CLI takes a seeded sample of `--limit` presets, runs `balanceReport` (abilityReport, interactionMatrix and suggestTuning together) and prints Markdown. Example output: [balance-report-collective.md](balance-report-collective.md).

## Constructor

`new BalanceSimulator({ seed = 1, mode = 'realtime', dt = 0.1, maxTime = 60, maxTurns = 40, policy?, aiOptions?, config? })`

- **policy** chooses each cast. It is `(ctx) => ({ abilityId, target }) | null` and uses the AbilityAI ctx contract (see [ability-ai.md](ability-ai.md)).
  - Without a policy, the simulator uses `AbilityAI` (`difficulty: 'adept'`, overridable through `aiOptions`) when `ai.js` imports. Otherwise it falls back to `greedyPolicy`.
  - Pass `'greedy'` to force the greedy policy.
  - Each unit gets its own AI instance, seeded from `hash32(seed|unitId)`.
- **config** overrides `SIM_DEFAULTS`: hp 300, speed 6, resource max 100 and regen 10, start distance 20, ±10 % damage variance, reaction bonuses, and the value weights.

## Combat model

| piece | rule |
|---|---|
| combatant | HP, shield (with an expiry), one pool per cost resource (`health` costs HP), regen, 2D position and speed |
| movement | Approach until 85 % of the longest hostile reach. A ranged unit kites back when an enemy is inside 40 % of that. Slowed ×0.5, hasted ×1.3. |
| casting | Pays the cost and starts the cooldown (`max(cooldown, castTime)`). `castTime > 0` delays resolution, and a stun or knockback cancels it. One action per unit per tick. The acting order alternates every tick. |
| geometry | Single target; `radius` area at the aim point (clamped to range); `line` or `piercing` hits a segment of width `max(radius, 1)`; `chain` takes up to `extra.chain.jumps` hops within `radius` (default 5) with falloff; `all-*` or `global` hits a whole side; `self` or `aura` hits around the caster |
| behaviour | `repeating`, `channel`, `bouncing` and `charge` multiply amounts the same way `compiler.hitMultiplier` does. Chain hops are simulated, not multiplied. |
| effects | `damage`, `heal`, `shield`, `stun`, `slow`, `haste`, `knockback`/`pull` (displace, interrupt, 0.5 s slow; a def with `extra.uninterruptible` keeps its cast, as every def compiled from `presets/balance.json` does), `status`, `cleanse`, `resource`. Helpful ops on a hostile ability land on the caster. |
| statuses | A hit with no reaction leaves `STATUS_OF[element]` as a marker. The marker lasts `duration` when set (else 3 s) and only feeds reactions and the AI. A `status` op (and a reaction status) has an effect: `burning` does 6 dps and `poisoned` and `bleeding` do 5 dps, or the op's `amount`; `stunned`, `frozen`, `suppressed`, `orbiting` and `shocked` stun; `chilled`, `rooted`, `entangled`, `heavy`, `staggered` and `delayed` slow; `brittle`, `fractured`, `scarred` and `shorted` make the target take ×1.2 damage. |
| reactions | When an arriving element meets a status on the target, the pair goes through `resolvePair(statusElement, arriving)`. The best AUTHORED or RULE result consumes the status. It multiplies the hit by `1 + bonus·intensity`, where the bonus is 0.4 for AUTHORED and 0.2 for RULE, plus 0.2 if the reaction has `kill`. A zero-damage hit gets a flat 5·intensity instead. The reaction's own status is then applied: its DoT is 2·intensity dps and its control is ×0.5; an `ally` status shields the caster for 8·intensity. Each reaction is counted by name and tier. |
| passives | A loadout's `passives` (PASSIVE_LIBRARY ids or objects) attach to one shared `PassiveEngine`. It receives the `cast`, `hit` and `kill` events, `step()` every tick and `turnStart`/`turnEnd` in turn mode. Returned effects are applied. `applyToAbility` scales the abilities as they are cast, and `damageTaken.scale` scales incoming damage. |
| turn mode | One round equals one tick of 1 "second". Each unit takes one action per round: a cast, or a move followed by a cast. Cooldowns and cast times use `ability.turn` (`cooldownTurns`, `castTurns`). Durations count 1 s as 1 turn. The battle stops at `maxTurns`. |
| end | The last team standing wins. Reaching `maxTime` or `maxTurns` is a draw. |

Value (damage-equivalent) = damage + heal + 0.8·shield + 8·stun-seconds + 4·slow-seconds. The weights follow the compiler's `estimate.power`. Only control that extends an existing stun or slow is counted.

## API

- **`duel(a, b, { trials = 50, seed })`** returns `{ winRateA, winRateB, draws, drawRate, scoreA, avgTime, avgDamage:{A,B}, ttk, reactions:{name:n}, reactionTiers, casts, ci95:{low,high,halfWidth}, outcomes }`.
  - A loadout is an array of abilities, or `{ abilities, passives?, kind?, hp?, speed?, count?, resources?, name? }`.
  - Trials alternate the spawn side and the acting order.
  - `scoreA` = (wins + ½ draws) / n. `ci95` is the Wilson interval on `scoreA`.
- **`roundRobin(loadouts, { trials = 20, seed, k = 24 })`** returns `{ standings:[{name,wins,losses,draws,winRate,elo}], winMatrix[i][j] (row's score vs column), elo }`. Elo starts at 1500 and is updated trial by trial.
- **`abilityReport(defs, opts)`** reports these metrics for each ability:
  - **estimate**: the compiler's `power` and `dps`.
  - **dummy**: one ability vs one stationary dummy for 20 s, cast by the greedy (throughput) policy. Reports dps, value/s (`efficiency`), control uptime and cost/s.
  - **cluster**: the same against three clustered dummies, plus the AoE factor.
  - **mirror**: by default (`baseline: 'median'`), this ability alone duels a panel of the `panel` (3) abilities nearest the set's median by dummy value/s, with the trials split between them. A typical ability scores about 0.5 and the win rate discriminates; the panel keeps one quirky reference (a slow first hit, a short range) from skewing every row. The old test, where a kit plus this ability faces that kit, saturates at 1.0 with real numbers. It is still available with `baseline: 'strike'` (`baseline/strike`: projectile, 10 dmg, 1 s cooldown, range 14) or `baseline: <loadout>`. The report gives `mirrorMode` (`'vs-median'` or `'kit'`), win rate with CI, casts, the damage ratio and the **damage share** (this ability's share of all damage dealt, 0.5 = even). The duel is close to deterministic, so two near-equal abilities still end 1.0 or 0.0; the damage share is the continuous reading.
  - **z**: a robust z-score of efficiency, `(x − median) / max(1.4826·MAD, minSpread·|median|)`.

  Options: `trials = 30`, `baseline`, `dummyTime = 20`, `zThreshold = 2`, `winThreshold = 0.3`, `degenerateUptime = 0.9`, `minSpread = 0.1`.

  Flags:
  - `overtuned` / `undertuned`: |z| > zThreshold, or the mirror win rate is more than `winThreshold` from the centre *and* the CI bound nearest the centre is more than `winThreshold / 2` from it, so trial noise does not flag a typical ability. The centre is 0.5 against the median panel and the set's median win rate with a kit. Against the median panel the damage share must also be more than `shareMargin` (0.1) off even.
  - `degenerate`: dummy control uptime ≥ 0.9 at a sustainable cost (a lock), or zero cost, cooldown and cast time on an ability that has damage or control.
  - `dead`: never cast by the policy in the mirror trials.
- **`interactionMatrix(defs, { k = 1.75, allowGeneric = false, window = 4, seed })`** looks at every unordered pair:
  - **reaction**: the A→B and B→A results of `resolvePair`.
  - **fusion**: `fuse(a.def, b.def)`, giving ok, tier, name, `powerOf` of the fused def, the two parent powers, ratio, budget, and `scaled` (whether it was scaled to budget).
  - **combo**: solo A, solo B, A then B, and B then A, each cast on a dummy and valued over the window.

  A pair is flagged `combo-overtuned` when the best order is more than `k × (soloA + soloB)`, and `fusion-over-budget` when the fused ratio is above 1.6. The result also gives `tierCounts` (from `pairTable()` per element pair), `fusionCounts` and `reactionCounts`.
- **`combo(sequence, { seed, gap = 0.2, window = 4 })`** casts the sequence on a dummy in order, ignoring cooldowns, and returns `{ value, damage, controlled, reactions, reactionTiers }`.
- **`battle(a, b, { seed, flip, recordEvents })`** runs one fight and returns its summary. With `recordEvents`, the summary includes an event log of casts, reactions, interrupts and deaths.
- **`suggestTuning(report, { maxScale = 4 })`** returns `[{ abilityId, field, from, to, scale?, reason }]`.
  - For an overtuned or undertuned ability, scale = median ÷ efficiency, clamped. Divide `cooldown` by it (only when the cooldown is at least 0.5) and multiply each damage, heal or shield amount by it.
  - For a degenerate ability, the cooldown becomes at least 1.5 × the control it applies, and a cost is added when it has none.
  - For a dead ability, a `review` entry.
- **`toMarkdown(result)`** renders any result. **`balanceReport(defs, opts)`** combines the report, the matrix and the suggestions; this is what the CLI renders.
- Helpers: `Battle`, `greedyPolicy`, `normalizeLoadout`, `toCompiled`, `sideOf`, `wilson95`, `SIM_DEFAULTS`.

Speed: 20 abilities with 50 mirror trials take about 2 s. The CLI takes about 1 s on the collective pack.

## Limits

This is a model for comparing abilities, not a replay of the sandbox runtime. Its inputs are measured in the sandbox (`presets/balance.json`): damage is the duel's 10 HP per blow on one target, and cooldowns are the duel's. A preset with no entry falls back to the inferred placeholder (damage 10) and is listed as `inferred`. Summons, terrain and spawned units are ignored. Line of sight, projectile travel time and friendly fire are not modelled. Win rates saturate when one side is clearly stronger, so for kits that are close in strength use `mirror.damageRatio`, TTK and z-scores.
