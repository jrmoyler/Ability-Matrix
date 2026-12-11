# Ascendant Quality Lab — Specification

Integrated with the existing lab dock (not an unrelated dashboard).
Required capabilities, all driven by actual runtime state: searchable
inventory with element/family/quality filters, original Linear reference
selection, baseline-vs-upgraded synchronized comparison, gameplay +
close-inspection cameras, slow-motion and fixed-tick stepping, timeline
scrubbing, deterministic seed selection, reaction/mutation/Foundry
inspection, material/geometry inspection, real performance metrics,
quality-tier switching, reduced-motion testing, resource-lifecycle
inspection, gameplay trace inspection, evidence export, reviewer notes,
scorecard export (writes quality-manifests.json fields). Nonfunctional
controls and fabricated metrics are forbidden. Implementation status:
the manifest/gate half ships in this PR (tools/ascendant-*); the lab UI
integration is specified here and tracked as an open deliverable — the
existing Reaction/Mutation/Foundry labs remain the capture surfaces
until the dock integration lands.
