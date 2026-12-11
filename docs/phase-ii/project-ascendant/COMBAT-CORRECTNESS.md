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
`_damage`/`_heal` (packs/sandbox/src/combat/ucsm/CombatStateManager.js).
The following direct `.health` writes bypass that path and are recorded
as outstanding defects requiring per-site justification or migration,
each with a regression test before any is claimed fixed:
SovereignActions.js (owner pays/heals back), WorldDomains.js:280
(transfusion `patient.health += 0.16`), WeaveNetwork.js:87,
WeaveFinal.js:356, ConvergenceFinale.js:149/252, MechanicSystems.js:129
(weave anchor damage), PackAdapter.js:433 (caster clear),
framework/SandboxFramework.js:580, framework/casting.js (multiple),
framework/ai.js (multiple). Lifecycle resets (CombatStateManager.js:215
revive, Duel.js resets) are classified separately as state resets, not
combat damage/healing. Foundry runtime itself avoids direct wounding
(runtime.js: "A health edit would bypass UCSM").
