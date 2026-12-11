# Project Catalyst architecture

A cast landing on a wet surface can have three owners. UCSM decides the direct impact and its established pair reaction. Genesis updates the surface. Catalyst tests the resident substrate against the arriving element and can produce a separately attributed, bounded secondary product. The graph performs no world writes, damage, drawing, audio or wall-clock reads.

## Dependency and baseline audit

Project Genesis merged as PR #49 at `d78bd8bfee840dfb8b09772632dd17385882fa0e`. Its fixed-step engine, material grid, interaction catalog and adapter surface form the base. Genesis already implements all 69 environmental imprints, catalysts and escalations, including heat diffusion, water movement, contamination and conduction. Catalyst keeps those callbacks in Genesis and samples its state.

| Existing owner | Behavior retained | Gap addressed in Catalyst |
|---|---|---|
| UCSM ontology and reactions | 23 canonical IDs. Fifteen named pairs, 50 capability rules, three explicit refusals and same-element saturation | Declarative directed material edges, product lineage, explicit simultaneous arbitration and right/left grouping |
| UCSM manager and pack adapter | Cast ownership, targeting and effect commit, lifecycle, capability queries and advanced mechanic events | A separate attributed reaction submission and acceptance boundary |
| PR #45 combo planner and spectacle | Material-specific scenes for steam, mud, ice, fire, tornadoes and other families | Catalyst product descriptors and presentation events derived from committed simulation contacts |
| PR #46 elemental volumetrics | Cast, trail, hit and landing volumes share a bounded pool | Product and direct impact remain distinct events |
| PR #47 AtelierAbility | Authored spell relief, ground field, light and reduced-motion ambient gate | A product does not emit a replacement cast or restart its animation |
| PR #48 ComboPool and ComboSpectacle | An existing pool retargets its material when elements change. Excluded forms are disposed before the scene adds new layers | Catalyst preserves the existing legacy path and has a separate product presentation lifecycle |
| Genesis spatial grid | Ambient channels, material parameters, dirty cells and sparse weather/terrain sampling | Derived normalized parameters at the adapter, product-specific contact and a bounded product ledger |

## Ownership and cadence

| Boundary | Module | Input and output |
|---|---|---|
| World state | `world/genesis`, `catalyst/contracts.js` | A versioned cell sample provides material, dominant element and applicable environmental channels |
| Evaluation | `catalyst/graph.js`, `signatures.js`, `families.js` | One to three reagents and a read-only context produce an outcome with legacy metadata, product lineage and a scalar ledger |
| Combat | `catalyst/CombatWorldBridge.js`, UCSM | The bridge observes authoritative contact and routes committed consequences back through combat protections |
| Propagation | `catalyst/engine.js` | The integer-tick queue owns routes, receipts, active products, cancellation, replay and regional budgets |
| Presentation | `catalyst/presentation.js`, `reactionForms.js` | A committed product starts or retargets presentation. Rendering cannot submit damage |
| External hosts | `catalyst/contracts.js` | Versioned projections for terrain, body, equipment, collision and encounter records |

## Directed graph

Definitions are immutable, indexed by sorted input multiset and ranked by priority then stable ID. The multiset is an index key only. At sequential contact, resident and incoming slots must match the declared order. At simultaneous contact, all inputs belong to one packet and stable arbitration chooses one winner. Each declaration is validated once at graph construction. Name and element metadata come from the canonical registries.

`evaluateGrouping([['fire', 'earth'], 'sound'])` forms fired ceramic first, then excites that material with sound. Reversing the parentheses lets sound encounter raw earth first. A folded step carries the primary product with its remaining material budget and element identity. Other decomposition products are reported separately as residues. A commitment retains its UCSM compatibility object for inspection. The legacy owner alone commits the legacy effect.

## Limits of the model

The graph simulates normalized game resources. Binary folds carry one primary substrate. One atomic packet supports up to three reagents and evaluates at most three pair candidates after checking for a declared three-way contact. Larger systems emerge through engine events over time. The snapshot, replay and integration contracts can supply reaction products to future consumers without adding ability mutations to this phase.
