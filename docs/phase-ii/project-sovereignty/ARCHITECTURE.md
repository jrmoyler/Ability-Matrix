# Ownership before integration

Main 23c6463 includes #49–53. No open PR at intake. The Foundry handoff requires a typed dependency and data-only simulation boundary. One writer per module under packs/sandbox/src/sovereignty.

| Owner | Responsibility |
|---|---|
| Principal | arena bridge, UCSM, Genesis, Catalyst, Metamorphosis integration, scenarios and inventory |
| Runtime | engine.js, lifecycle, territory, anchors, resource and replay state |
| Spatial | spatial.js, geometry, swept membership and broad phase using Metamorphosis SpatialHash |
| Rules | rules.js and catalog.js, family definitions, normalized channels and local conflicts |
| Compiler | foundry/ domain revision, import, export, downstream adapters and Aegis |
| Presentation | presentation.js, Three.js effects driven by resolved observations |
| Lab | lab.js and CSS, dock controls and inspection |
| Independent review | Separate simulation QA and art reviewers, no implementation ownership |

Genesis SpatialStateGrid owns material persistence, hazard transport and deposits. Catalyst alone evaluates substrate edges and propagation. MutationEngine owns cast takeover, trajectories and lineage. Foundry owns graph validation. PackAdapter and CombatStateManager retain cast attribution, shape contacts, immunities and protected commits. MechanicSystems retains weave crossings, stance passives, counter marks, WorldDomains platforms, gates and convergence relays. Existing fields, pooled combo layers, volumetrics and mutation shadows keep their own lifetimes. A territory adds predicates to these consumers. It cannot promote a preview to an impact.

## Shared interface

Plain JSON. World points are [x,y,z]. Definition fields id, name, element, family, boundary, rules, priority, intensity, cost, maintenance, budget, duration, formation, integrity, conflict, contestable, anchor, presentation. Boundary {kind,r,height,width,length,inner,angle,yaw,motion,rate} with optional points or parts. Motion static or follow, expand, contract, rotate. Instance {id,definition,origin,boundary,ownerId,teamId,castId,state,integrity,budget,createdTick,...}. State uppercase. Tick rate 60 Hz. Observers use immutable facts. Never pass handlers across a domain boundary.

## Integration order

1. App routes selection through the existing aim and cooldown paths. PackAdapter submits attributed starts. An explicit binding selects the next accepted player cast. A pending advanced command also needs a successful activation receipt.
2. Once per UCSM tick, TerritoryHost advances two 60 Hz steps, preserving the previous combat pose for relative sweeps. Genesis receives pulses on an independent cadence. Committed starts create a new forming instance after admission.
3. The rule snapshot includes eligible rows, suppressed rows, channel values, contributing domain IDs and tick. The engine invalidates the observation cache on changes. UCSM reads source and patient predicates independently. Catalyst re-samples delivered packets. MutationEngine owns trajectory and mutation admission.
4. Presentation reads immutable instances, transitions and player-local facts, and disposes missing views. The lab uses the same engine. Its pair probe and replay are detached.

An in-process adapter holds host references. Only data is serialized across versioned authoring and external contracts. Runtime and spatial owners also handled budgets and profiling respectively. The principal authored all 46 scenario trials. Presentation and Lab browser evidence had separate owners.
