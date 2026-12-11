# Compiler pipeline

1. Parse bounded JSON and reject unsupported schema revisions.
2. Inline fragments. Check IDs, literals, namespaces and shape.
3. Check ports and compatible units. Reject cyclic dependencies, including disconnected cycles.
4. Resolve registered references. Reaction inputs must match the requested elemental pair. Check mutation eligibility against the final locks.
5. Traverse output dependencies, require lifecycle fields and diagnose ambiguous assignments.
6. Normalize scalar writes with a source ID per instruction.
7. Eliminate unused writes, fold value links, reduce geometry, haste, timing and redistribution operators.
8. Enforce budget ceilings on the reduced definition and compute estimates separately.
9. Compile the versioned session draft and finalize immutable genome, policy and presentation data.
10. Check the resulting identity and delivery. Isolated replay validation is a separate explicit step in the workspace and tools. A compiler return alone does not prove gameplay equivalence.
11. Package on request, with canonical keys, compiler revision and a verification checksum. On import recompile each graph and compare the full envelope.

This is a declarative specialization pipeline. Graph topology resolves inputs to a fixed event controller. It does not support arbitrary execution DAGs with many instances of the same operation. The canonical semantic hash excludes the editor, unused vertices and graph ordering. The transport checksum covers the included graph. Errors expose a message and usually a node ID. The compiler stops at the first error.
