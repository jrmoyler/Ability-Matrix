# Combat Correctness Audit

PR #53 reports fixes for authorized healing, explicit authored damage,
persistent lattice behavior, impact arbitration, landing deduplication,
deferred field cancellation, grip cleanup. Ascendant re-runs the
associated regression tests (full suite in TEST-REPORT.md) and does not
reimplement fixes that pass. Extended audit checklist for older
mechanics: direct health writes, unauthorized damage/healing, shield /
immunity / invulnerability bypass, duplicate hit events, invalid
ownership changes, incorrect damage/healing attribution, cancellation
and expiration races, resource duplication, cooldown bypass, orphaned
movement restrictions, unreleased restraints, persistent effects
surviving invalid owners. All protected combat changes must go through
the UCSM authorization interfaces; every confirmed defect requires a
regression test. Audit findings are recorded per manifest in
outstandingDefects; no defect is claimed fixed without a failing-then-
passing test.

## Confirmed direct health writes bypassing UCSM submit (audit, 2026-12-11)

Damage/heal authority is `CombatStateManager.submit()` -> `_validate` ->
`_damage`/`_heal`, plus the same-tick ledger methods `commitHeal` and
`commitSpend` (they run that validator immediately so a pulse that already
resolved this tick keeps its timing). Structure HP that is not an entity
goes through `commitStructureDamage`. A kill the manager already committed
is mirrored with `confirmDeath`, not a fresh wound.

Migrated in this pass, each covered by `tests/ucsm-vitality.test.mjs` plus
the existing mechanic suites:

- SovereignActions sanguine price and refund
- WorldDomains transfusion (`0.16`)
- WeaveNetwork root-conduit heal
- WeaveFinal transfusion recovery
- ConvergenceFinale blood deposit and return
- MechanicSystems weave-anchor damage
- PackAdapter caster death mirror
- SandboxFramework passive `heal` (damage was already `submit`)

Still direct, and not combat authority:

- `framework/casting.js` and `framework/ai.js` mutate a session ledger or an
  AI lookahead clone. They are not live UCSM entities. When a
  CombatStateManager is attached, the session already reports casts through
  `submit`; copying those local numbers into entity health would double-apply.
- Lifecycle resets (`CombatStateManager.setAlive` revive,
  `Duel.js` match resets) are state resets, not damage or healing.

Foundry runtime itself avoids direct wounding (runtime.js: "A health edit
would bypass UCSM").
