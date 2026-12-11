# Mutation schema

A mutation definition is data (`metamorphosis/mutation@1`). `graph.js` validates it with `validateMutation`, normalizes defaults from its family, derives the channels it writes, and deep-freezes it. Malformed definitions throw a `SchemaError` with a path at load time. At runtime nothing throws: every outcome is a log entry with a stable code.

## Fields

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | `<element>/<slug>`; unique |
| `name`, `element` | yes | display name; owning element |
| `kind` | yes | `intrinsic` (rides only on its own element) or `reactive` |
| `family` | yes | one of the 15 [families](MUTATION-FAMILIES.md) |
| `subject` | no | `self` (default) or `other`, meaning it transforms the ability it touches; `other` requires a `contact` trigger |
| `elements` | yes | castable elements it can ride on; must include its own |
| `deliveries` | yes | deliveries it acts on; `subjectDeliveries` for the touched ability when `subject: 'other'` |
| `when` | yes | trigger and conditions (below) |
| `priority` | yes | −100…100; reactive 20, intrinsic 10 by default; higher runs first within a tick |
| `cost` | yes | `{ energy, stability }`, fractions of one authored cast, paid on success |
| `params` | yes | family parameters. Unknown keys are rejected: a family accepts only the keys its validator reads or lists as optional |
| `cooldownTicks`, `maxApplications` | no | default from the family |
| `delayTicks` | no | 1–120; delayed execution that suppression or cancellation interrupts (half the cost refunded) |
| `aftermath` | no | `{ channel, delta, every }`: a Genesis deposit while live (temperature, moisture, charge, integrity, contamination, saturation) |
| `emitsReaction` | no | submit a Catalyst contact after success; bounded by causal depth |
| `counterplay` | yes | `{ mechanism: suppress / starve / interrupt / resist / disperse, text }` |
| `consequence` | yes | the mechanical consequence in one sentence |
| `visual` | yes | `{ motif, continuity }`: what the presentation layer shows |

A family may write only its declared channels. The channels a definition needs are derived from its parameters, and validation fails if any lies outside the family (for example, `absorption` with a `lifeTicks` parameter fails with *may not write channel temporal*).

## Triggers and conditions

Triggers: `tick`, `environment`, `reaction`, `contact`, `impact`, `expiring`, `combat`.

```js
when: {
  trigger: 'tick',
  self:   { minTravel, minAge, minEnergy, minSpeed, maxGeneration, minAbsorbed, minDamageDealt, deliveries, phases, dominant },
  world:  { temperature: { min, max }, moisture, conductivity, saturation, contamination, stability, volatility },
  cellElement: ['water', 'storm'],
  reaction: { element: [...], product: [...] },
  other:  { elements, deliveries, allegiance: 'ally' | 'enemy' | 'any' },
  impact: 'target' | 'range-end' | 'any',
  chance: 0..1            // drawn from the instance's seeded rng
}
```

Example, `fire/ignition-front`:

```js
{ family: 'delivery-metamorphosis', elements: ['fire'], deliveries: ['projectile'],
  when: { trigger: 'tick', self: { minTravel: 4 }, world: { moisture: { max: 0.6 } } },
  params: { to: 'pulse', topology: 'front', length: 4.5, radiusScale: 0.8, speedScale: 0.55,
            lifeTicks: 40, pulseEvery: 6, damageScale: 0.7 },
  aftermath: { channel: 'temperature', delta: 0.22, every: 4 },
  counterplay: { mechanism: 'starve', text: 'Saturated ground (moisture ≥ 0.6) keeps it a bolt; water fields stall it.' } }
```

## Eligibility order

The engine checks in this order and stops at the first failure, so the reported reason is deterministic:

1. Lifecycle (`active` or `expiring`) → `lifecycle-state`
2. Subject or structural partner already claimed this tick → `duplicate-event`
3. Suppression → `suppressed`
4. Delivery → `unsupported-delivery`
5. Channel locks → `unsupported-channel`
6. `maxApplications` → `max-applications`; cooldown → `mutation-cooldown`; per-instance cap → `max-mutations-per-instance`; ascension once per root
7. `when` conditions → `condition-unmet`, `element-mismatch`, `max-lineage-depth`, `allegiance`, …
8. Energy → `insufficient-resources`; stability → `insufficient-stability`
9. Hostile `other` subject whose resistance reaches the modifier's power → `mutation-resisted` (allied blessings are never resisted)
10. Chance → `chance-failed`
11. Per-tick event budget → `event-budget`

Execution can still refuse after eligibility: for example `lineage-budget` (fusion above the ceiling), `unsupported-delivery-transition`, `fusion-loop`, `max-descendants-per-root`, `incompatible-composition`.

## Outcomes

`success` (with `persistence: 'reversible' | 'permanent'`), `partial`, `delayed`, `suppressed`, `ineligible`, `interrupted`, `none`. Together they cover the eight outcomes the brief asks for: successful, suppressed, ineligible, delayed, partial, reversible, permanent and explicit no-mutation.

## Refusal codes

`unsupported-channel`, `unsupported-delivery`, `unsupported-delivery-transition`, `element-mismatch`, `lifecycle-state`, `mutation-cooldown`, `max-applications`, `max-mutations-per-instance`, `max-lineage-depth`, `max-descendants-per-root`, `insufficient-resources`, `lineage-budget`, `insufficient-stability`, `mutation-resisted`, `suppressed`, `condition-unmet`, `chance-failed`, `allegiance`, `fusion-loop`, `lineage-cycle`, `event-budget`, `causal-depth`, `duplicate-event`, `incompatible-composition`, `control-locked`, `combat-protection`. That is 26 codes.

Refusals are counted in `engine.stats.refusals` and logged per instance. The Lab's Refusals view lists them.
