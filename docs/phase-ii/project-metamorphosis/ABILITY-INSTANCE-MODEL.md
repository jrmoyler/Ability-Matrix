# Universal Ability Instance model

Every active cast is one instance, created by `createInstance(genome, spawn)` in `instance.js`. An instance is plain JSON, so snapshots, hashing and replay are exact. Six concerns are kept apart:

| Concern | Field | Written by | Notes |
|---|---|---|---|
| A. Genome | `genomeUid` → registry | nobody at runtime | Deep-frozen; shared by every cast of the castable. Genomes are frozen; a test confirms definitions and genomes refuse writes. |
| B. Identity and lifecycle | `id`, `castId`, `abilityUid`, `state`, `bornTick`, `position`, `origin`, `travelled`, `rng` | engine | `id` is `m:<castId>`; `rng` is seeded from id, castId and uid, so randomness replays. |
| C. Phenotype | `phenotype.*`, `control`, `presentation` | families, through the engine | The ten channels; see [Genome and phenotype](GENOME-AND-PHENOTYPE.md). |
| D. Lineage | ledger node keyed by `id` | `LineageLedger` | Parents, roots, generation, per-root ceilings; see [Lineage and energy](LINEAGE-AND-ENERGY.md). |
| E. Presentation | `presentation` (`form`, `morph`, `palette`, `residue`) | families (presentation channel) | Read only by the renderer; the simulation never reads it back. |
| F. Control and attribution | `control` (`casterId`, `ownerId`, `teamId`, `phase`, `reversed`, `suppressedUntil`, `lockedUntil`, `cooldownLockUntil`) | engine, control-channel families | Ownership changes (Absolution, Reversal) are recorded with their cause. |

Per-instance bookkeeping sits beside these: `mutations` (`count`, `applied`, `cooldowns`, `history`, `pending`) and `accounting` (`damageDealt`, `healDealt`, `hits`, `kills`).

## Lifecycle

`prepared → casting → active → expiring → terminated` (`schema.js` `LIFECYCLE`).

- Instances are normally spawned `active` from a UCSM `cast-start` (live) or `sim.cast` (headless).
- `expiring` fires 6 ticks before `lifeTicks` runs out; Adaptive Persistence can renew it, bounded by `maxLifeTicks` (twice the authored life plus 30 ticks).
- `terminated` is final: expiry, energy depletion, overload, impact, cancellation, being fused into a child or being absorbed. A terminated instance is never resurrected; a test confirms a cancelled cast is not respawned and its pending charges are interrupted.
- Mutation is refused with `lifecycle-state` on terminated instances.

## Derived instances

Bifurcation and Recursive Manifestation create children; Fusion creates one child with two parents. Children are full instances with their own ids (`<parent>.<n>`, or `f:<hash>` for fusions), their own phenotype copied from the parent and then modified, and a ledger node one generation deeper. Energy and damage are **split**, not copied (`splitInteger`), so a split never creates payload.

## Units

| Quantity | Unit | One authored cast |
|---|---|---|
| Energy, damage, element share | `MICRO` = 1,000,000 | energy 1,000,000 |
| Potency, stability, resistance | `MILLI` = 1,000 | potency 1,000 |
| Time | ticks at 30 Hz | — |
| Distance | metres, snapped to 0.001 | — |
