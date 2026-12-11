# Visual Regression Infrastructure

Deterministic capture scenarios record per entry: content ID/version,
commit SHA, scenario ID, seed, camera, quality tier, viewport, simulation
and runtime configuration, capture tick, gameplay trace, performance
measurements, reviewer role. Phases captured where applicable: idle,
telegraph, activation, primary manifestation, travel, impact, mechanical
payoff, reaction, mutation, persistence, counterplay, termination.
Existing capture tooling (tools/capture-*.mjs fixed-tick strips +
captures.json manifests) is the substrate; Ascendant adds the manifest
linkage (evidenceReferences + sourceCommit staleness in the gate).
Automated image diffs flag unexpected change; they are never artistic
scores. Evidence volume is bounded: organized manifests + representative
contact sheets, no redundant bulk commits.
