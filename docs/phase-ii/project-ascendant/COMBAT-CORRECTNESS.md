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
