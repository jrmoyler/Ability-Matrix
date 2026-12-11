# Engine contracts

The live sandbox installs CombatWorldBridge after Genesis and UCSM initialize. One UCSM fixed tick commits direct inputs and defenses, evaluates elemental contacts, schedules secondary combat consequences and advances Genesis once. Genesis can continue ticking independently when combat is switched off. The graph uses integer ticks and snapshots the substrate, contributing sources and adjacent cells at contact time.

| Boundary | Version | Inputs | Output or exercised host |
| --- | --- | --- | --- |
| Biome Triad | biome-triad/catalyst@1 | Genesis material, moisture, conductivity, precipitation and traction | sampleWorld reads a live Genesis grid. Existing biome-triad-adapter@1 continues to own surface snapshot exchange and weather. |
| Character Forge | character-forge/catalyst@1 | Body ID, alive flag, anatomy label, exposure, immunity window, resistance, absorption | applyCharacterObservation projects life and defenses onto a registered UCSM body. The external character host retains animation and anatomy. |
| Arsenal Forge | arsenal-forge/catalyst@1 | Gear ID, material, elemental coating, normalized exposure and resonance | equipmentInputs returns a directed reagent packet targeted at the equipment. |
| Combat Dynamics | combat-dynamics/catalyst@1 | Collision ID, originator, cast, target, point, host tick and permission | collisionInput converts an allowed collision to a projectile contact packet. The calling host submits it on the authoritative tick. |
| Aetherion | aetherion/catalyst@1 | Encounter, region, commit tick, product ID and active/ended flag | encounterProduct creates a persistence event for an encounter host. |

These five Catalyst envelopes are proposals for external consumers. Tests exercise the adapters against local fixtures; no external engine deployment or live end-to-end acceptance is claimed. The pre-existing Genesis adapter remains available on window.matrix.worldState.adapter. External engines should negotiate the schema before converting envelopes. Unknown versions, invalid scalars, unknown elements, missing fields and nonfinite positions are rejected at the boundary.

## Normalized parameters

Genesis temperature spans −120 to 1200 game units and is projected linearly onto [0,1]. Moisture, saturation, stability (integrity) and contamination map to primary cell channels. Conductivity is derived by Genesis; its product mutations affect charge, which Genesis folds into conductivity at its next revision. Volatility samples flammability. A product can contribute a temporary normalized concentration, density, resonance, viscosity or pressure; the live bridge reads these values only in the occupied region. The laboratory can supply the full parameter registry in an isolated context.

Surface changes enter Genesis through its recorded enqueue operation with an explicit normalized adjustment. They pass through cell allocation, derivation, weather, pruning, revision tracking, replay and the normal GPU overlay. A product adjustment avoids rerunning the originating elemental imprint. A subsequent cast can meet the product within its lifetime. Genesis remains the authority for traction and material state.

## Combat settlement

Impact, status, summon and terrain events come from the existing validated UCSM path. An incoming projectile uses the final target list after interception. A worldshape carries its domain kind. A persistent hazard is a resident region. Each region groups up to three same-tick arrivals in stable event-ID order, then arbitrates one reaction per group. An atomic group records every contributor; the first stable event owns the consequence. Single arrivals use region contents, status records, persistent products and the Genesis dominant element. A direct cast keeps its UID, owner and event ID. A secondary event carries its own unique ID, root, parent and scope. Legacy pair rules and their outbox continue to resolve once in UCSM.

The combat manager queues secondary impacts for the next tick. It rechecks team, life, invulnerability, body generation and elemental immunity before and after mechanics process the event. Damage settles through the existing shield and damage outbox after resistance and absorption. Non-damage effects respect partial interception and shields. Movement uses the terrain displacement outbox and checks Worldshaping collision. Beneficial shield gain is capped at body maximum health. Interruptions use the existing mechanic cancellation hook. Secondary reactions cannot re-enter Genesis as direct casts, recursively seed direct contact observation or invoke UCSM legacy reaction kills. The duel delivers reaction damage through its round referee. Cancellation, reset and combat mode changes release pending reaction work.

## Local verification

Run `node --test tests/catalyst-host.test.mjs`. Scenarios include a recorded Genesis product, live secondary damage, shield interception, status protection, source cancellation, reused-body generation, simultaneous three-source convergence, five family activations, spatial deposition and delayed propagation. The external contracts have no networking or rendering dependencies.
