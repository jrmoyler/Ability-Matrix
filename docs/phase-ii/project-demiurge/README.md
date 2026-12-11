# Project Demiurge

**Draft implementation. No release approval.** Try the graph editor from the sandbox lab dock or open the built site with `?foundry=1`. On a phone open Labs first. The shipped catalog remains unchanged. Demonstration graphs run against isolated combat state and their frames are replayed in a separate Three.js view.

![Workspace at 1440 by 900](evidence/editor/staged-desktop.jpg)

## Five-minute review

1. Run `npm ci`, `npm run build` and `python -m http.server 8080 --directory site`. Visit `http://localhost:8080/?foundry=1`.
2. Change Cinder Tack’s damage, compile, run the stationary and immune trials, and compare damage in Lab. Seek backwards, then step forward. The report must remain unchanged.
3. Choose Create and generate a seeded draft. In Projects save it, change the cost and save again. Compare the two revisions with the same seed. Restore as an edit.
4. Import [three example abilities](example-package.json) into a fresh project. Try Orchard Kiln with the integrated scenario and inspect Trace. Review any failed predicates. Alter the exported genome in a text editor and verify that import refuses it.
5. Compare the [measured studies](SIGNATURE-BLUEPRINTS.md) with their [independent visual findings](VISUAL-SCORECARD.md). An observed hit never grants publication approval.

## Engineering guide

- [Architecture](ARCHITECTURE.md), [schema](AUTHORING-GRAPH-SCHEMA.md), [node registry](NODE-LIBRARY.md), [pipeline](COMPILER-PIPELINE.md), [safety boundaries](EXECUTION-SAFETY.md)
- [Editor](EDITOR-GUIDE.md), [timeline](TIMELINE-AUTHORING.md), [presentation](PRESENTATION-AUTHORING.md), [generation](PROCEDURAL-GENERATION.md), [balance](BALANCE-ENGINE.md)
- [Projects and migration](PERSISTENCE-AND-MIGRATION.md), [portable packages](PACKAGE-FORMAT.md), [publication](PUBLICATION-WORKFLOW.md), [external contracts](ENGINE-CONTRACTS.md), [Sovereignty](SOVEREIGNTY-HANDOFF.md)
- [Legacy inventory](LEGACY-COMPATIBILITY.md), [scenarios](GAMEPLAY-SCENARIOS.md), [inherited corrections](INHERITED-DEFECT-REMEDIATION.md), [performance](PERFORMANCE-REPORT.md), [tests](TEST-REPORT.md), [open gates](KNOWN-LIMITATIONS.md)
