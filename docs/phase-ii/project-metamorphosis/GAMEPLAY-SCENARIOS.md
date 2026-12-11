# Gameplay scenarios

`scenarios.js` defines 24 scenarios. Each one builds a real UCSM + Genesis + Catalyst simulation (`createSimulation`, seed 7), casts **shipped** castables with modifiers armed, and returns named checks.

`tests/metamorphosis-scenarios.test.mjs` runs each scenario and requires four things:

- every check passes;
- a scenario marked `expects: 'refusal'` produces no mutation;
- a second run with the same seed produces identical Metamorphosis, Genesis and Catalyst hashes;
- the lineage bounds hold (damage and energy ceilings, depth).

## Coverage against the brief

| Requirement | Required | Delivered | Notes |
|---|---:|---:|---|
| Genesis and Catalyst | ≥ 12 | 13 | 8 are driven by Genesis cells (seeded ground or observed cells), including `fork-then-accrete`, which is also a lineage scenario. 4 are driven by a Catalyst reaction. 1 (`feedback-loop-guard`) uses both. |
| Ability versus ability | ≥ 10 | 11 | contact, fusion, conversion, blessing, seizure, misdirection, phasing, blocking, decay |
| Multi-generation lineage | ≥ 5 | 6 with a parent → child generation, **1 with three generations** | See below |

**On multi-generation lineage.** Six scenarios produce generation-1 descendants: `leader-fork`, `confluence`, `symbiosis`, `entropic-volley`, `fork-then-accrete` and `shard-hit-window`. Only `fork-then-accrete` reaches generation 2, where a storm fork child is swallowed by an Accretion Merge. If "multi-generation" means three or more generations, the brief's target of five is **not met**; one is delivered. [Known limitations](KNOWN-LIMITATIONS.md) records this as remaining work.

Every scenario loads in the Lab (*Scenario · …* in the list, or `?mutationLab=scenario:<id>`). Replay reproduces it.

| Confluence (fusion) | Hollow Conversion (transmutation) | Rime Dendrite |
|---|---|---|
| ![](evidence/confluence-fusion.jpg) | ![](evidence/hollow-conversion.jpg) | ![](evidence/rime-dendrite.jpg) |

## Results

Generated from the current code. Every check passes.

| # | Scenario | Categories | Checks (all pass) | Mutations | Max generation |
|---|---|---|---|---|---|
| 1 | **A fire bolt over dry stone becomes a travelling flame front and scorches its path** `wildfire-front` | world | ✓ ignition front applied<br>✓ Genesis received temperature deposits<br>✓ the scorched path is hotter in Genesis | 1 | 0 |
| 2 | **The same bolt over flooded ground stays a bolt: saturated cells refuse the front** `doused-bolt` | world | ✓ no front on wet ground<br>✓ refused for an unmet world condition<br>✓ it flew as a projectile | 0 | 0 |
| 3 | **A fire field draws in a wick-bridge reaction (fire + nature) and grows, within its lineage ceiling** `fuel-draft` | world | ✓ fuel draft absorbed the reaction<br>✓ absorption credited to the root<br>✓ energy stayed under the amplification ceiling<br>✓ the draft fed a contact back to Catalyst | 1 | 0 |
| 4 | **A lightning bolt over flooded, charged ground forks along the most conductive cells** `leader-fork` | world, lineage | ✓ forked<br>✓ two or more children<br>✓ children are generation 1 of the bolt | 1 | 1 |
| 5 | **An earth projectile entering marsh slows into a rolling slide** `mudslide` | world | ✓ mudslide applied<br>✓ slower after the change<br>✓ rolling curve | 1 | 0 |
| 6 | **A gust over burning ground picks up fire and carries it** `carrier-current` | world | ✓ carrier current applied<br>✓ fire share entered the composition<br>✓ composition still sums to one | 1 | 0 |
| 7 | **A frost field on wet ground renews itself and dries the cell it feeds on** `hygroscopic-bloom` | world | ✓ bloom renewed<br>✓ lifetime extended<br>✓ the cell lost moisture to the bloom | 2 | 0 |
| 8 | **A poison field decays over time and leaves contamination in Genesis** `corrosive-pool` | world | ✓ decay applied<br>✓ contamination rose | 2 | 0 |
| 9 | **A poison field takes on a scent-shear wind product for 45 ticks, then reverts** `miasma` | world | ✓ miasma applied<br>✓ wind entered the composition<br>✓ reverted on schedule | 2 | 0 |
| 10 | **A nebula near a binary-anchor reaction charges for 18 ticks, then ascends** `stellar-ignition` | world | ✓ charge scheduled<br>✓ ascended after the charge<br>✓ radius grew | 2 | 0 |
| 11 | **A light beam crossing a tide-lens reaction narrows and hardens, then relaxes after 60 ticks** `lens-focus` | world | ✓ lens focus applied<br>✓ reverted after its duration | 1 | 0 |
| 12 | **Fuel draft feeding Catalyst which feeds fuel draft: the causal chain stops at the depth bound** `feedback-loop-guard` | world | ✓ reactions were emitted<br>✓ no emitted reaction exceeds the causal depth bound<br>✓ emissions stayed within the per-tick budget | 3 | 0 |
| 13 | **A water bolt and an allied frost bolt meet and fuse into one field with two parents** `confluence` | ability, lineage | ✓ fused<br>✓ one node with two parents and two roots<br>✓ both parents ended as fused | 1 | 1 |
| 14 | **Nature and an allied water cast merge into a mending field** `symbiosis` | ability, lineage | ✓ symbiosis fused<br>✓ the child mends | 1 | 1 |
| 15 | **A crystal cast resonates with an allied sound cast; stacks are capped** `harmonic-lattice` | ability | ✓ resonated<br>✓ potency rose<br>✓ potency within the documented cap | 1 | 0 |
| 16 | **An allied bolt passing through a holy field is blessed** `consecration` | ability | ✓ blessing applied to the passing bolt<br>✓ the bolt is stronger | 1 | 0 |
| 17 | **A holy field seizes a hostile shadow bolt and turns it on its caster's team** `absolution` | ability | ✓ ownership seized<br>✓ the change is recorded with its cause<br>✓ the seized bolt harmed no player | 1 | 0 |
| 18 | **A void field converts a hostile fire bolt crossing it toward void** `hollow-conversion` | ability | ✓ conversion applied<br>✓ void share in the bolt | 1 | 0 |
| 19 | **A hostile seeker loses its lock crossing an illusion field** `misdirection` | ability | ✓ the seeker locked first<br>✓ misdirection broke the lock | 2 | 0 |
| 20 | **A shadow bolt phases through a hostile bolt instead of colliding** `umbral-slip` | ability | ✓ slipped<br>✓ was ethereal | 1 | 0 |
| 21 | **A force bolt becomes a wall at range end and blocks a hostile bolt, paying for it** `kinetic-bulwark` | ability | ✓ became a wall<br>✓ blocked the hostile bolt<br>✓ the wall paid energy for the block | 1 | 0 |
| 22 | **A rival crystal volley splits into shards; a void sink degrades every shard that crosses it** `entropic-volley` | ability, lineage | ✓ the volley split<br>✓ the sink degraded shards (gen 1) | 3 | 1 |
| 23 | **A storm fork child (gen 1) is swallowed by an allied gravity bolt: a gen-2 node with two roots** `fork-then-accrete` | lineage, world, ability | ✓ the bolt forked<br>✓ a generation-2 node exists<br>✓ it has two roots | 2 | 2 |
| 24 | **Facet shards striking one body share one lineage hit window: splitting never multiplies damage** `shard-hit-window` | lineage | ✓ split into shards<br>✓ lineage damage never exceeds its cap<br>✓ repeat hits on one body were held by the hit window | 1 | 1 |
