# Project Metamorphosis

Phase II, architectural insertion 03: a universal ability mutation and runtime evolution engine. It builds on Genesis (world state, PR #49), Catalyst (reaction graph, PR #50) and the Genesis determinism upgrade (PR #51). All three were merged into `main` before this branch was cut from it.

**Status: draft.** The simulation, the mutation graph, the Lab and the tests are in place and pass. Two acceptance gates are not met, and the PR stays in draft until they are: the 9/10 visual quality floor, and verified live presentation of mutated vendored casts in the arena. [Known limitations](KNOWN-LIMITATIONS.md) lists the exact remaining work.

## What it is

A cast is no longer a fixed bundle of settings. While it is in flight it is an **instance**: an immutable authored **genome** plus a mutable **phenotype** split across ten channels (elemental, delivery, spatial, kinetic, targeting, effect, temporal, energetic, control, presentation). **Mutation definitions** are declarative data validated against the 15 families. They change a live phenotype when the world, a Catalyst reaction, another ability or an impact meets their trigger and conditions. Each change is bounded by a **lineage ledger**: depth, descendants and an energy and damage ceiling per root cast. Refusals are data with stable codes, never exceptions.

| | Count | Source of truth |
|---|---:|---|
| Phenotype channels | 10 | `schema.js` `CHANNELS` |
| Mutation families | 15 | `families.js` `FAMILY_DEFINITIONS` |
| Signature modifiers | 46 (one intrinsic and one reactive for each of 23 elements) | `signatures.js` |
| Castables with a genome | 423 (0 excluded) | `data/castables.js`, generated from `presets/catalog.json`, `presets/expansion` and `presets/atelier` |
| Compatibility cells | 19,458 = 423 × 46 | `data/compatibility.json`, recomputed in tests |
| Gameplay scenarios | 24 | `scenarios.js` |
| Signature probes | 46 (each also run suppressed and countered) | `probes.js` |
| Metamorphosis tests | 106 | `tests/metamorphosis-*.test.mjs` |

## Try it

- **Mutation Lab:** open the sandbox and press **Mutation Lab** (top of the screen, beside the Reaction Lab launcher), or load `?mutationLab=scenario:confluence` / `?mutationLab=probe:storm/leader-fork`. [Lab guide](ARCHITECTURE.md#mutation-lab)
- **Live arena (opt-in):** `?metamorphosis=1&mutations=fire/ignition-front,storm/leader-fork`, or `matrix.metamorphosis.enable([...])` from the console.
- **Headless:** `import { createSimulation, runScenario, runProbe } from 'packs/sandbox/src/metamorphosis/index.js'`.

## Documents

| Document | Covers |
|---|---|
| [ARCHITECTURE](ARCHITECTURE.md) | Modules, tick pipeline, authority, the Lab |
| [ABILITY-INSTANCE-MODEL](ABILITY-INSTANCE-MODEL.md) | The six concerns of an instance and its lifecycle |
| [GENOME-AND-PHENOTYPE](GENOME-AND-PHENOTYPE.md) | Genome generation, channel locks, phenotype fields |
| [MUTATION-SCHEMA](MUTATION-SCHEMA.md) | Definition format, triggers, conditions, outcomes, refusal codes |
| [MUTATION-FAMILIES](MUTATION-FAMILIES.md) | The 15 families, their channels and parameters |
| [SIGNATURE-MUTATIONS](SIGNATURE-MUTATIONS.md) | All 46 modifiers with probe results |
| [LINEAGE-AND-ENERGY](LINEAGE-AND-ENERGY.md) | Ledger, ceilings, fusion, hit windows |
| [COMBAT-INTEGRATION](COMBAT-INTEGRATION.md) | UCSM ports, authority, kill credit, protections |
| [WORLD-REACTION-INTEGRATION](WORLD-REACTION-INTEGRATION.md) | Genesis and Catalyst, loop safety |
| [COMPATIBILITY-MATRIX](COMPATIBILITY-MATRIX.md) | Castable × modifier audit |
| [ENGINE-CONTRACTS](ENGINE-CONTRACTS.md) | Biome Triad, Character Forge, Arsenal Forge, Combat Dynamics, Aetherion |
| [GAMEPLAY-SCENARIOS](GAMEPLAY-SCENARIOS.md) | The 24 scenarios and their checks |
| [PERFORMANCE-REPORT](PERFORMANCE-REPORT.md) | Measured CPU cost |
| [VISUAL-SCORECARD](VISUAL-SCORECARD.md) | Honest visual review |
| [TEST-REPORT](TEST-REPORT.md) | Baseline vs final suite |
| [KNOWN-LIMITATIONS](KNOWN-LIMITATIONS.md) | What is not done and what remains |
| [SPELL-FOUNDRY-HANDOFF](SPELL-FOUNDRY-HANDOFF.md) | The prepared draft interface |

## How this was executed

The brief asked for a 15-agent swarm. No subagents were spawned: a single agent did all the work **sequentially** in one session. The workstreams were the same (model, families, signatures, lineage, integration, scenarios, compatibility, contracts, Lab, presentation, performance, tests, docs), done one after another. No parallel review took place, so nothing here was independently cross-checked.
