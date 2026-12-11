# Ascendant Quality Rubric (permanent)

Every reviewed entry is scored 0–10 on ten criteria:

| # | Criterion | Machine key |
|---|-----------|-------------|
| 01 | Elemental Identity | `elementalIdentity` |
| 02 | Originality | `originality` |
| 03 | Geometry | `geometry` |
| 04 | Material Fidelity | `materialFidelity` |
| 05 | Shader Sophistication | `shaderSophistication` |
| 06 | Motion Quality | `motionQuality` |
| 07 | Spatial Composition | `spatialComposition` |
| 08 | Gameplay Readability | `gameplayReadability` |
| 09 | Environmental Integration | `environmentalIntegration` |
| 10 | Overall Polish | `overallPolish` |

## Scoring anchors

- **0–3** Broken, incomplete, or placeholder quality.
- **4–5** Functional prototype quality.
- **6–7** Competent but visibly below professional production standards.
- **8** Strong, with identifiable production-quality deficiencies.
- **9** Production-grade, distinctive, polished, mechanically readable.
- **9.5** Exceptional presentation and execution.
- **10** Reference quality, no material deficiencies identified in review. A 10 must be earned through evidence; completion alone never earns it.

## Acceptance requirements (enforced by `tools/ascendant-quality-gate.mjs`)

- Overall score ≥ 9.0.
- No applicable criterion below 8.5.
- `gameplayReadability`, `elementalIdentity`, `motionQuality` each ≥ 9.0.
- No unresolved critical mechanical defects (`outstandingDefects` empty).
- Mechanical validation, performance review, accessibility review all recorded.
- Evidence references (fresh gameplay captures at gameplay camera distance, not isolated lab stills alone) recorded against the current `sourceCommit`; stale evidence blocks approval.
- Reviewer is not the implementing owner; implementing-agent self-review is never presented as independent review.
- No rounding: 8.9 is not 9.

Target overall score is 9.8–10/10, but the floor is 9.0 and the target never justifies inflating a score.

## Workflow (finite, evidence-driven)

PASS 01 baseline capture+score → PASS 02 primary remediation → PASS 03 independent review → PASS 04 targeted correction of named failed criteria → PASS 05 final validation. Further passes require a named unresolved defect. Entries still below standard stay `BLOCKED`/`IN_REMEDIATION` with the exact blocker recorded; the standard is never lowered to manufacture completion.
