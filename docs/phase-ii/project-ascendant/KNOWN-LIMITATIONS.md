# Known Limitations & Outstanding Blockers

1. Zero of 184 primary entries are approved at the 9/10 floor; all await
   fresh gameplay capture and independent review (the implementing agent
   cannot self-approve). This is the central open deliverable.
2. Foundry drafts still cannot enter the regular arena hotbar; live
   mutation remains opt-in pending the §15 compatibility gates.
3. Foundry runtime semantics (nested control flow, world withdrawal,
   shields/cleansing, collision authoring, movement, articulated
   summons) remain incomplete; metadata nodes are not gameplay.
4. No certified lossless legacy conversion exists.
5. No physical-device performance verification (desktop reference GPU /
   Galaxy A15); software-WebGL outliers unresolved.
6. Screen-reader and high-contrast audits incomplete; no real-touch
   hardware validation.
7. Downstream engines: adapters are contract projections only.
8. Quality Lab UI integration into the lab dock is specified, not built;
   quality-manifest/gate tooling ships in this PR.
9. Branch-protection enforcement of the quality gate requires a repo
   admin; the gate is currently a documented required check.
10. Count reconciliation (resolved): the brief's 423 shipped castables
    are the genome records in project-demiurge/legacy-inventory.csv;
    presets/catalog.json separately enumerates 250 live castable
    abilities (245 ability + 3 buff + 2 summon, plus 9 movement entries
    that are not castables). quality-manifests.json audits all 423
    genome records as shipped-castable and flags which are live in the
    catalog. Verified totals: 69 + 46 + 69 + 423 = 607 manifests.
11. PR number: expected #55 cannot be guaranteed; actual number is
    whatever GitHub assigns at creation (Track A may take an earlier
    number). Reported truthfully in the PR.
Production-readiness determination: NOT production-ready (see
PRODUCTION-READINESS.md). PR stays draft.
