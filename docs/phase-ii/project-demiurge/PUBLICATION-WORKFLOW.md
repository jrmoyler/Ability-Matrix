# Evidence and publication

Projects can export a review request bound to a compiled package. Keep the exported JSON with its source and independent evidence. For a repository host, beginReview creates an in-memory review. Advance only with a trusted verifier that checks reviewer identity, evidence origin and exact package contents. The supplied verifier receives the item and full package. A checksum alone cannot authorize publication.

| Transition to | Required evidence |
|---|---|
| Draft | Local edits |
| Compiled | Validation and compiler output |
| Mechanically validated | Replay, gameplay, balance and compatibility |
| Visually reviewed | At least 9/10 and accessibility |
| Performance reviewed | Performance and resource audit |
| Approved | Approval receipt |
| Published | Release receipt |
| Deprecated | Deprecation record |
| Archived | Archive record |

Each review advances one step. Reusing a superseded session or importing an approval as plain JSON fails. The session is deliberately local and the review export is a submission artifact. A host must implement its own durable reviewer authentication, evidence persistence, approval policy, release manifest and deployment. No catalog publisher is enabled. All 69 studies remain in the demo collection.
