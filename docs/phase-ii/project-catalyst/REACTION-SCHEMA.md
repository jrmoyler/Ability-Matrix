# Reaction schema v1

The canonical registry is `REACTION_GRAPH` in `packs/sandbox/src/catalyst/graph.js`. The 69 authored signatures and two higher-order edges share one validator. `createReactionGraph(definitions, elements)` validates, copies and deep-freezes its registry. Unknown versions, malformed quantities, identifiers from another element registry, duplicate IDs and invalid durations fail during registration.

| Field | Domain and meaning |
|---|---|
| id, version, name, element | Stable identity, schema version 1, presentation name and owning canonical element |
| inputs, ordered, modes | Two or three resident/arrival element slots. Optional mode restriction selects sequential or simultaneous contact |
| role, family, priority | Constructive, suppressive or cascading role. One of twelve gameplay operators. Higher integer wins, then lexicographically smaller stable ID |
| threshold, minQuantities | Minimum intensity for every reagent. Optional normalized material floors per declared slot |
| conditions, targetKinds | Minimum values for sparse environment channels. Optional recipient kinds including character, projectile, equipment, hazard, summon and domain |
| requiredProducts, catalysts, inhibitors | Product identifiers or elemental IDs required in the contact context. Listed inhibitors prevent activation |
| products | One to four records with stable product ID and element. Energy and material are split across the emitted products |
| transfer, consumption | Normalized ceilings used by the family operator for energy and material accounting |
| durationTicks, decay | Integer product lifetime and normalized decay coefficient. Expiration is authoritative for contact eligibility |
| secondary, propagation | Eligibility for routing, local depth limit and delay measured in simulation ticks |
| combat, environment | Requested combat response, status and magnitude, plus a sparse normalized channel delta |
| presentation, policy | Material/form descriptor, accent and audio cue ID, reduced-motion behavior and an instance limit. A cue ID alone does not establish audio playback |

## Invocation

```js
const resolution = evaluateReaction(
  [{ element: 'earth', productId: 'kiln-rib', quantity: 0.7, intensity: 0.8 }, 'sound'],
  { mode: 'sequential', targetKind: 'equipment', parameters: { resonance: 0.6 } }
);
```

The result includes `classification`, `reactionId`, `name`, `reason`, `products`, `definition`, `consequence` and `legacy`. A true `consequence.activated` identifies an executable Catalyst contact. Conditional, neutral and rejected outcomes remain inspectable. A saturation buildup exposes its new charge and emits no product before activation. Product energy, material and hold lifetime are separate values.

Input intensity and material quantity default to one and accept values in [0,1]. A zero-intensity or zero-quantity reagent has no exposure. Noncanonical elements, invalid normalized inputs and unsupported modes produce explicit rejection. The graph uses the weakest substrate intensity and quantity. The event-wide intensity also caps individually declared reagent strengths. The optional `exposure` parameter carries a target's stored family charge. Sparse normalized environmental parameters default to zero when checked by a threshold.

`ELEMENT_PARAMETERS` lists only channels used by a given element's definitions. `PARAMETERS` enumerates all extension channels including pressure, concentration, viscosity, density, volatility, stability, decay rate, exposure duration and resonance.

## Sequences and groups

- `evaluateReaction([a,b])` resolves a resident and incoming reagent. Named UCSM pairs preserve their driver bonus, which depends on arrival order.
- `evaluateReaction([a,b,c])` checks an explicit three-way edge first, then evaluates a left fold. A product's elemental identity and product ID both survive into the second contact.
- `evaluateReaction([a,b,c], {mode:'simultaneous'})` canonicalizes inputs, checks three-way edges, then ranks the three pair alternatives. The unused third reagent can act as a catalyst or inhibitor. One reaction claims the packet. Winning criteria are active Catalyst, existing UCSM, conditional, neutral and rejection, followed by priority and stable identity.
- `evaluateGrouping([a,[b,c]])` models right grouping. Group size is bounded to three leaves.

A missing material, target, catalyst or environment condition yields a conditional outcome if no eligible alternative exists. An explicitly gated three-way rule reserves the simultaneous packet and reports its missing condition. A refused canonical pair cannot activate a signature. The synthetic extension test demonstrates adding another element by supplying a larger registry and new declarations.
