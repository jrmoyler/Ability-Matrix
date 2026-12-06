# Ability AI

`packs/sandbox/src/framework/ai.js` is a utility AI that picks NPC abilities.
It works for any caster kind (humanoid, creature, vehicle, building turret,
card, civilization, environmental hazard), in `realtime` and `turn` modes. It
reads only `CompiledAbility` data (see `schema.js`) plus a plain snapshot of the
world. Plain ES module with no three.js. Same seed and same ctx give the same output.

```js
import { AbilityAI } from './framework/ai.js';

const ai = new AbilityAI({ seed: 7, profile: 'controller', difficulty: 'archmage', weights: { healNeed: 0.2 } });
const action = ai.choose(ctx);      // { abilityId, target, score, reasons, hits } | null (hold / move)
const table  = ai.explain(ctx);     // every (ability, target) row, best first, with each consideration
const plan   = ai.planTurn(ctx, 3); // turn mode: ordered actions within 3 action points
```

## ctx

```js
{
  self:    { id, kind, team, position: [x,y,z], health, maxHealth,
             resources: { mana: 80 }, maxResources?: { mana: 100 },
             statuses: ['wet'], cooldowns: { abilityId: secondsOrTurnsLeft },
             power?: number },                        // power/threat feeds the threat consideration
  allies:  [/* same shape */],
  enemies: [/* same shape; kind 'building'|'vehicle' counts as a structure */],
  abilities: CompiledAbility[],
  mode: 'realtime' | 'turn',
  time: number,                                      // part of the RNG seed
  canCast?: (abilityId, target) => ({ ok, reason }), // host veto (silence, line of sight…)
  distance?: (a, b) => number                        // e.g. grid / hex distance for 4X and tactics
}
```

Statuses may be strings or `{ id }` objects. If an ability has no `estimate`,
one is derived from its effects.

## Targets

`target` is `{ kind, id?, position?, direction?, side? }`. Candidates are built per targeting type:

| targeting / delivery | candidates |
|---|---|
| `self`, delivery `self`/`aura` | the caster (with a radius, the caster never takes its own damage) |
| `unit`, `enemy`, `ally` | each unit on the intended side (allies include self) |
| `point`, `area` | each unit position, plus the centroid of each cluster (units within 2·radius). The point is clamped to range. |
| `direction` | one per unit on the intended side. Delivery `line` or behavior `piercing` hits everything within `max(radius,1)` of the segment. |
| `all-enemies`, `all-allies`, delivery `global` | one `all` target |
| `random` | one `random` target, scored as the expected value over enemies in range |
| delivery `chain` | the aimed unit plus up to 3 hops within `radius` (default 5) |

The intended side comes from `classify(ability)`. `unit`, `point`, `area`,
`direction` and `random` abilities go at enemies if they are harmful
(damage, control or a hostile status) and at allies otherwise.

## Scoring

```
score = gates × Σ w·value × Π (1 − w·(1 − modifier))
```

Each function in `CONSIDERATIONS` is pure, `(c) → { value: 0..1, reason }`.

- **Gates** (a value of 0 rejects the row): `eligible` (caster kind is in `ability.casters`),
  `inRange`, `affordability` (cannot pay), `cooldownReady`, `conditionReady`, and the host's `canCast`.
  `conditionReady` is 0 for a conditional cast until an enemy is statused, a threat is incoming, or `ctx.primed` is set. Every other cast passes it.
- **Values** (0 means the consideration does not apply):
  - `expectedValue`: damage compared with remaining health. Finishers score about 0.85–1 and overkill is trimmed.
  - `areaValue`: (enemies hit − 1) / 3.
  - `healNeed`: favours the most hurt friend below `healThreshold` and discounts overheal.
  - `selfPreservation`: when own health is below `lowHealth`, favours self heals, shields, escapes and peeling.
  - `controlValue`: scales with target threat. Re-stunning a stunned target scores almost nothing.
  - `comboValue`: the target's status element meets this ability's element through `resolvePair`. An AUTHORED pair scores up to 1 (scaled by intensity) and a RULE pair scores 0.6.
  - `setupValue`: this hit leaves a status that another of my ready abilities can react with.
  - `threat`: the target's power, normalised.
  - `structure`: the target is a building or vehicle (siege).
  - `roleFit`: a guard or a heal scores when someone is hurt, and almost nothing when they are healthy. A conditional that has already passed its gate scores as a payoff. Area and summons score as commitments, not as free damage.
- **Modifiers** (1 means no penalty):
  - `affordability`: cost relative to the pool, with a penalty for dipping into `reserve`.
  - `friendlyFire`: damage that hits allies or self, or heals that hit enemies.
  - `compatibility`: penalises an INCOMPATIBLE pair (for example earth onto `charged`).
  - `castTimeRisk`: long wind-ups with enemies within 6 m (2 tiles in turn mode).

A row scoring under `MIN_SCORE` (0.05) means hold. `choose` returns `null` if no row clears it.

## Profiles (`PROFILES`)

`balanced`, `aggressive`, `defensive`, `support`, `controller`, `siege`. Each
profile is a set of weights for the keys above, plus three parameters:
`reserve`, `healThreshold` and `lowHealth`. Siege favours area value and
structures and mostly ignores cast-time risk, which suits towers and vehicles.
To override any key, pass `weights`.

## Difficulty (`DIFFICULTIES`)

| id | noise | topK | comboAwareness | planTurn lookahead |
|---|---|---|---|---|
| apprentice | ±35 % | 3 (weighted random) | 0.15 (mostly misses combos) | none, greedy and noisy |
| adept | ±8 % | 2 | 0.7 | top 4 rows, 1 ply |
| archmage | 0 | 1 (always the best) | 1 | top 8 rows, 1 ply |

## planTurn

`planTurn(ctx, actionPoints)` works on a cloned world. Each step it picks an
action, then simulates its effects:

- spends the cost and starts the cooldown (`turn.cooldownTurns` in turn mode);
- deals damage, removing dead enemies;
- heals allies;
- leaves `STATUS_OF[element]` and any status ops on the targets;
- triggers reactions. A reaction consumes the status, applies its status and
  multiplies damage by 1 + 0.4·intensity (AUTHORED) or 1.25 (RULE).

Adept and archmage score each top row as its own score plus 0.9 × the best
follow-up, so setup→payoff wins. Example: soak (wet) and then lightning, not the
reverse. AP cost per ability is `ability.apCost ?? def.extra.apCost ?? 1`.

## Integrator notes

- Call `choose` at the brain's decision cadence, not every frame. Use `explain`
  for debug overlays: each row carries `considerations[name].value/.reason`.
- `choose` returns `null` when no row clears the threshold. The host should then
  move, for example close distance with DuelAI's `steer`.
- For turn mode, pass cooldowns in turns and ranges in tiles, plus a `distance`
  function for grids.
- The choice is a pure function of seed, `self.id`, `time` and `mode`. To vary
  decisions between turns that share a `time`, change `time` or the seed.
- Exported helpers are `candidateTargets`, `unitsHit`, `classify` and `MIN_SCORE`.
