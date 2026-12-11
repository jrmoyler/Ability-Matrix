# Lineage and energy

`lineage.js` keeps a `LineageLedger`. A lineage is a directed acyclic graph:

- bifurcation and recursion add children;
- fusion adds one node with several parents, which may come from different roots.

Every root (an authored cast) has fixed ceilings derived from that cast. Repeated splitting, absorbing and fusing therefore cannot create free energy or damage.

## Root record

| Field | Meaning |
|---|---|
| `initialEnergy`, `energyCap` | authored energy and `floor(energy × 1.75)` |
| `initialDamage`, `damageCap` | authored damage and `floor(damage × 1.6)` |
| `damageSpent` | damage already dealt by any node of the root |
| `energyAbsorbed`, `energyConsumed` | credited absorption and paid mutation costs |
| `descendants` | children admitted under this root |
| `kills` | one entry per body, so kill credit is given once per root |

Nodes record `parents`, `children`, `roots`, `generation`, `bornTick`, `ownerId`, `ownershipChanges` (with tick and cause) and `termination`.

## Limits (`DEFAULT_LIMITS`)

| Limit | Value | Refusal |
|---|---:|---|
| `maxDepth` (generation) | 4 | `max-lineage-depth` |
| `maxDescendantsPerRoot` | 24 | `max-descendants-per-root` |
| `maxMutationsPerInstance` | 6 | `max-mutations-per-instance` |
| `maxMutationEventsPerTick` | 24 | `event-budget` |
| `maxInstances` | 192 | `max-descendants-per-root` |
| `maxLineageNodes` | 1024 | `max-descendants-per-root` |
| `energyAmplification` | 1.75 | absorption, ascension and fusion are clamped |
| `damageAmplification` | 1.6 | hits are clamped; `lineage-budget` once exhausted |
| `lineageHitTicks` | 12 | the same lineage strikes one body at most once per 12 ticks |
| `maxCausalDepth` | 3 | `causal-depth` |
| `reactionsPerTick` | 4 | `event-budget` |
| `depositsPerTick` | 8 | `event-budget` |

## Rules

- **Splits divide.** `splitInteger` hands each child an integer share of the parent's energy and damage. The shares sum exactly to the parent's amounts.
- **Absorption is bounded.** Gains are clamped to the root's headroom, which is `energyCap` minus the live energy of all its nodes. A node with several roots uses the smallest headroom.
- **Fusion is bounded.** The child's energy is `min(floor(total × (1 − loss)), mergedCeiling)`. For each root, `mergedCeiling` is that root's `energyCap` minus the live energy of its members other than the two parents; the smallest value across roots wins. If that is zero or less, the fusion is refused with `lineage-budget`. An earlier version allowed a gravity Accretion Merge to reach 1,755,000 against a 1,750,000 cap. The conservation test caught it, and the ceiling was added in response.
- **Fusion loops are refused.** Two parents may not share a root, and neither may be an ancestor of the other (`fusion-loop`).
- **Damage is reserved.** Every hit reserves damage against every root of the striking node. A multi-root node splits the debit so that neither root's cap is counted twice.
- **Kill credit is single.** The first node of a root to kill a body gets the credit; later nodes of the same root do not.
- **Hit windows.** A lineage hits a given body at most once per 12 ticks. This stops a cloud of shards from multiplying damage against one target. The `shard-hit-window` scenario checks it.

## Inspecting it

The Lab's **Lineage** view lays nodes out in generation columns, with parents, roots and termination for each. The **Resources** view lists each root's live and capped energy, absorbed and consumed energy, spent and capped damage, descendants and kills.

![Lineage view](evidence/lab-lineage.jpg) ![Resources view](evidence/lab-accounting.jpg)
