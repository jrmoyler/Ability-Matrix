# Project Catalyst

A gallery cast can leave a material behind for the next cast. Catalyst evaluates that contact, accounts for the available intensity, schedules bounded secondary fronts, and passes attributed effects to the combat manager. The lab uses the same evaluator and fixed-tick scheduler in isolation.

## Review path

1. Open **Reaction Lab** in the sandbox. Load a signature, step once and inspect its inputs, winning edge, material balance and product lifetime. Run to expiry and replay the trace. [Lab controls](REACTION-LAB.md)
2. Compare both input directions in the pair matrix. The 23-element ontology produces 529 ordered pairs and 12,167 ordered triples. Directed signatures, simultaneous arbitration, explicit refusals and legacy effects share a single evaluator. [Matrix](ELEMENTAL-INTERACTION-MATRIX.md) · [Signatures](SIGNATURE-REACTIONS.md)
3. Inspect the ownership boundaries and replay contract before changing runtime code. [Architecture](ARCHITECTURE.md) · [Schema](REACTION-SCHEMA.md) · [Propagation](PROPAGATION-SAFETY.md) · [External contracts](ENGINE-CONTRACTS.md)
4. Check the captured outcomes and open acceptance gates. [Tests](TEST-REPORT.md) · [Performance](PERFORMANCE-REPORT.md) · [Visual review](VISUAL-SCORECARD.md) · [Limitations](KNOWN-LIMITATIONS.md)

## Dependency audit

The base is the December 11 Genesis merge, `d78bd8bfee840dfb8b09772632dd17385882fa0e`. PR #49 merged four commits from `6a88ce9` into main. A clean checkout passed 1,640 tests with WebGL readback enabled and built all packs, the Atlas and the staged site.

| Change | Existing responsibility | Catalyst boundary |
|---|---|---|
| #45 | ComboPlan selects physical forms. ComboPool renders liquid surfaces. | Existing combos retain their planner and identifiers. |
| #46 | ElementVolumetrics provides per-cast elemental volumes. | Committed product events may persist after an originating cast. |
| #47 | Atelier and advanced mechanics have their own anticipation, cast and impact presentation. | Existing cast handlers remain responsible for their visuals. |
| #48 | Active pool transitions, obsolete layer retirement, anonymous hit isolation, cancellation and reduced motion have regression coverage. | The separate product renderer needs both lifecycle and accessibility coverage. |
| #49 | Genesis owns the sparse grid, 69 environmental imprint/catalyst/escalation definitions, terrain sampling and feedback. | Catalyst samples resident state and applies bounded attributed changes through the world interface. |

The baseline included 15 named UCSM pair definitions, capability matches, generic stacking and incompatible pairs. UCSM resolved directed impacts and Genesis propagated its terrain fields. Neither exposed a versioned material-product graph with nested grouping, bounded product lineages and replayable contact receipts. The two sets of 69 declarations represent separate responsibilities. [Migration](MIGRATION.md) · [Next steps](NEXT-STEPS.md)

## Arena evidence

Both gameplay scenarios cast through the gallery's normal `matrix.cast` entry point on prepared Genesis terrain. Pollen lands on fire beside a nature cell and produces Wick Bridge. Riptide lands on storm beside water and produces Stepping Arc. In each trace the primary contact resolves once, one adjacent cell reacts, a second adjacent contact resolves neutral, and the engine terminates the cycle. Both runs end with zero active products. Pollen's original flower and mist can obscure the smaller secondary effect at the gameplay camera distance.

[Before and after, Pollen](evidence/wick-comparison.jpg) · [Genesis input trace](evidence/genesis-wick/combat-trace.json) · [Wick Bridge trace](evidence/catalyst-wick/combat-trace.json) · [Stepping Arc frame](evidence/catalyst-arc/combat-30.jpg) · [Stepping Arc trace](evidence/catalyst-arc/combat-trace.json)
