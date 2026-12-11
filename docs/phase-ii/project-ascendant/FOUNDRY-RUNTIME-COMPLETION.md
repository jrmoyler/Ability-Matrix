# Foundry Runtime Completion — Required Semantics

Extend the existing compiler/runtime; no competing graph engine. Every
newly completed node must have actual runtime semantics; metadata/policy
nodes are classified as such and never described as executable gameplay.
Open semantics (from project-demiurge KNOWN-LIMITATIONS): general
control flow (nested event trees, explicit sequencing, conditional
execution, bounded repetition, reusable subgraphs, deterministic routing,
explicit termination); world resource interaction (authorized withdrawal,
reservation, consumption, release, transition subscriptions, atomic
accounting); defensive effects (shielding, cleansing, authorized
mitigation, shield lifecycle/ownership, status removal policies);
collision authoring (validated shapes, filtering, penetration, ricochet,
contact policies, swept collision where supported, impact lifecycle);
entity manifestation (authorized summon/construct creation, ownership,
bounded secondaries, lifetime, cleanup, validated articulated behavior
where the engine supports it); movement abilities (authorized
displacement, constraints, validated destinations, collision-aware
movement, resource accounting, interruption). Shared Foundry interfaces
are coordinated with Track A per SOVEREIGNTY-COORDINATION.md. Status:
requirements + classification standard established; node completion is
tracked work, not claimed done.

Classification audit (nodes.js: "Policy nodes never modify simulation
state"): damage/healing/status execute via UCSM in the isolated runtime;
control flow is limited to one event predicate + sibling spawn/fallback
(not nested trees); collision is partial (piercing remaps, falloff
scales; accuracy is a balance estimate only); summon is spawn placement
only, no articulated control; world withdrawal, shielding and cleansing
have no executable nodes. Metadata/policy nodes must stay labeled as
such in every manifest and document.
