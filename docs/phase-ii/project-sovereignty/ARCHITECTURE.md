# Ownership before integration

Main 23c6463 includes #49–53. No open PR at intake. The Foundry handoff requires a typed dependency and data-only simulation boundary. One writer per module under packs/sandbox/src/sovereignty.

| Owner | Responsibility |
|---|---|
| Principal | arena bridge, UCSM, Genesis, Catalyst, Metamorphosis integration, scenarios, external adapters, inventory |
| Runtime | engine.js, lifecycle, territory, anchors, resource and replay state |
| Spatial | spatial.js, geometry, swept membership and broad phase using Metamorphosis SpatialHash |
| Rules | rules.js and catalog.js, family definitions, normalized channels and local conflicts |
| Compiler | foundry/ domain revision, import and export |
| Presentation | presentation.js, Three.js effects driven by resolved observations |
| Lab | lab.js and CSS, dock controls and inspection |

Genesis SpatialStateGrid owns material persistence, hazard transport and deposits. Catalyst alone evaluates substrate edges and propagation. MutationEngine owns cast takeover, trajectories and lineage. Foundry owns graph validation. PackAdapter and CombatStateManager retain cast attribution, shape contacts, immunities and protected commits. MechanicSystems retains weave crossings, stance passives, counter marks, WorldDomains platforms, gates and convergence relays. Existing fields, pooled combo layers, volumetrics and mutation shadows keep their own lifetimes. A territory adds predicates to these consumers. It cannot promote a preview to an impact.

## Shared interface

Plain JSON. World points are [x,y,z]. Definition fields id, name, element, family, boundary, rules, priority, intensity, cost, maintenance, budget, duration, formation, integrity, conflict, contestable, anchor, presentation. Boundary {kind,r,height,width,length,inner,angle,yaw,motion,rate} with optional points or parts. Motion static or follow, expand, contract, rotate. Instance {id,definition,origin,boundary,ownerId,teamId,castId,state,integrity,budget,createdTick,...}. State uppercase. Tick rate 60 Hz. Observers use immutable facts. Never pass handlers across a domain boundary.
