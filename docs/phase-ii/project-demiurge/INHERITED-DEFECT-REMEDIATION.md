# Inherited combat defects

Base `7c23ecb5`. These checks exercise the production UCSM, mutation, Genesis and Catalyst code. The live fixtures use a stand-in for a tracked pack line cast with its own moving front. They do not establish visual acceptance or physical device performance.

## Resolution

| Defect | Reproduction on base | Change and verification |
| --- | --- | --- |
| A · Direct healing | A 500,000 micro-unit heal changed an ally from 2 to 2.5 before manager advancement. | The combat port now submits a single-patient UCSM heal. The manager verifies cast identity, living source and patient, allegiance, immunity, invulnerability, replay and 0 < payload ≤ 10 in tick and sequence order. Its attributed effect distinguishes requested and effective amounts. A 0.4 heal after 0.25 damage restores exactly 0.25 once. |
| B · Cooldown coupling | The same synthetic projectile at 2 and 5 seconds carried 590,000 and 950,000 damage units respectively. | An explicit preset or draft damage in UCSM units takes precedence. Legacy presets use the authored per-delivery table in genome.js. The genome ceiling is 3,000,000 integer micro-units before the existing lineage ledger. Changing cooldown alone leaves the payload unchanged. This changes legacy mutation balance and still needs design review. |
| C · Rime Dendrite | A frost projectile hitting dummy-a mutated but terminated on a subsequent impact before tick 40. | The lattice requests a validated delivery channel transition to field. Ten-tick pulses respect the shared hit window and damage budget. The test sees three or more hits through tick 55 and natural expiration by tick 85. |
| D · Line race | An armed frost line killed a stand-in body synchronously before the fixed tick. | An eligible disputed knockdown or freeze waits for a tick. The shadow observes the pack front or contact via the engine port. Only the winner resolves. A suppressed mutation restores the pack path. Cover, immunity, armor and shield checks precede arbitration. |
| E · Duplicate landing | A crystal line committed one terrain region before the same frame's split could claim it. The old live renderer also accepted the same mutation twice. | The volume renderer defers disputed landings. The combat wrapper holds one event per cast. A transfer drops the pack landing, otherwise one event returns to UCSM on the next tick. Tests exercise the split and suppressed fallback using a live volume observer. Each presentation event is staged once. |
| F · Held dummies | A grip acquired before an ignition transfer recorded zero releases. | The last scoped carry or hold owns release. A transfer releases its grip once, retaining another cast's newer grip. Normal release, retirement, reset and teardown clear ownership. |

The framework wire codec uses the existing magnitude slot for heal events and the literal event-name escape. The original dictionary hash remains valid. Untrusted peer healing is rejected by the remote event sanitizer. Existing advanced mechanic internals remain outside this Metamorphosis-specific healing change.

## Activation and rollback

The opt-in bridge changes global dummy prototype hooks, wraps manager submission and transfers ownership of live casts. Keep it gated until browser coverage of the vendored cast lifecycles, interaction, and hardware gates passes. Load the sandbox with `?metamorphosis=1&mutations=frost/rime-dendrite` for a targeted check. Call `window.matrix.metamorphosis.disable()` to detach live hooks, or reload without the opt-in parameter. A transferred vendored body is retired and cannot be resumed.

Open follow-ups include full-browser timing evidence for every pack, frame hitches with multiple ticks, and rechecking conditional modifiers requiring prior committed damage. The arbiter deals with travelling projectile and pulse contacts. It does not infer damage for a silent shadow or simulate non-travelling delayed hits.

## Focused regression

```sh
node --test tests/framework/net.test.mjs tests/metamorphosis*.mjs tests/demiurge-combat.test.mjs tests/element-volumetrics.test.mjs
```

150 passed, zero failed or skipped at the combat checkpoint. The three added live regressions failed against base. The wire batch assertion now expects eight samples to include the new heal event.

A subsequent independent review also reproduced a delayed field spawning after its owner had been interrupted. The live interrupt listener now removes matching pending fields before cancelling the owner's active instances. The Atlas Echoes regression failed before the correction and passed after it.
