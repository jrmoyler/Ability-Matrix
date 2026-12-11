# Combat integration (UCSM)

Metamorphosis does not replace UCSM. It submits validated events to the `CombatStateManager` and learns the outcome from UCSM's committed effects.

## Ports (`combatPorts(manager, pendingHits)`)

| Port | Implementation |
|---|---|
| `targets()` | Every non-prop UCSM entity: id, team, position, alive (and not pending kill), invulnerable, tags |
| `positionOf(id)` | the entity's position |
| `hit(hit)` | `manager.submit({ type: 'hit', … })` with `damage` converted from micro-units, `targetIds: [target]`, attribution (owner, team, `abilityUid` of the root cast, `castId`), and the tags `metamorphosis` and `world-state` plus `parentReactionId: 'metamorphosis/<root>'` |

UCSM validates the event and applies it on its next tick. After `manager.advance()`, the simulation matches committed `damage` effects back to the pending hit and calls `engine.confirmHit({ killed })`. A kill is credited to the lineage root at most once per body.

**Healing is the exception.** UCSM has no heal event, so the port writes `health` directly, capped at `maxHealth`. This is the one place Metamorphosis writes combat state without going through `submit`. It is listed in [Known limitations](KNOWN-LIMITATIONS.md).

## Damage rules

- **Cadence:** projectiles hit on contact and stop at the first target. Area deliveries pulse every `pulseEvery` ticks (default 6). Per-pulse scale is 0.25 for field, construct and aura, and 0.4 for others.
- **Ceiling:** the damage requested is `damage × scale × potency` (× a speed bonus for Terminal Velocity). It is then reserved against the root's damage ceiling, and anything above the ceiling is refused with `lineage-budget`.
- **Hit window:** the same root hits one body at most once per 12 ticks.
- **Protections are never bypassed.** An invulnerable target, an `invulnerable` tag or an `immune:<dominant element>` tag refuses the hit with `combat-protection`, whatever the phase or mutation. This is tested with Overpressure against invulnerable dummies and with a fire cast against `immune:fire`.
- **Allegiance:** hostile instances strike other teams; an instance whose targeting allegiance is `allied` heals its own team only. Absolution changes ownership and records the cause. A seized bolt harms no player (scenario `absolution`).

## Live arena authority

In the live arena (`live.js`, opt-in), the vendored pack still owns the cast until Metamorphosis takes it over:

1. A UCSM `cast-start` spawns a shadow instance in `'mutated'` authority mode. Its direction comes from `app.aim.facing`. It emits nothing.
2. When it or any node of its lineage first mutates, the engine emits a `transfer` event, once per cast.
3. From then on the wrapped `manager.submit` drops the vendored cast's `hit`, `status` and `terrain-impact` events for that castId (events tagged `metamorphosis` pass). The vendored Three.js group is hidden, and the phenotype body continues from the same position. Damage is never counted twice.
4. A UCSM `interrupt` cancels the owner's instances. Cancelled casts are never respawned.
5. `disable()` restores the original `submit` and clears all instances.

The headless test for this checks that an unmutated cast under `'mutated'` authority leaves the UCSM, Genesis and Catalyst hashes exactly as they are without Metamorphosis. It also checks that the transfer happens exactly once.

## Existing mechanics

Covenant Weaving, Stances, Counters, Worldshaping and Convergence run through UCSM as before:

- Metamorphosis does not wrap their events; the drop filter applies only to castIds that have transferred.
- The full test suite, including their existing tests, passes unchanged.
- In the live arena, Metamorphosis is off unless `?metamorphosis=1` is passed or `matrix.metamorphosis.enable()` is called.
