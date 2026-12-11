# Gameplay scenarios

`scenarios.js` defines 29 scenarios. Each one builds a real UCSM + Genesis + Catalyst simulation (`createSimulation`, seed 7), casts **shipped** castables with modifiers armed, and returns named checks.

`tests/metamorphosis-scenarios.test.mjs` checks the coverage counts, requires at least five scenarios to reach generation 2 or deeper, then runs each scenario and requires four things:

- every check passes;
- a scenario marked `expects: 'refusal'` produces no mutation;
- a second run with the same seed produces identical Metamorphosis, Genesis and Catalyst hashes;
- the lineage bounds hold (damage and energy ceilings, depth).

## Coverage against the brief

| Requirement | Required | Delivered | Notes |
|---|---:|---:|---|
| Genesis and Catalyst | ≥ 12 | 15 | 10 are driven by Genesis cells (seeded ground or observed cells), including the lineage scenarios `fork-then-accrete`, `fork-then-symbiosis` (charged ground) and `echo-accretion` (hard ground). 4 are driven by a Catalyst reaction. 1 (`feedback-loop-guard`) uses both. |
| Ability versus ability | ≥ 10 | 16 | contact, fusion, conversion, blessing, seizure, misdirection, phasing, blocking, decay, accretion of split children |
| Multi-generation lineage | ≥ 5 | 11 with a parent → child generation, **6 with three or more generations** | See below |

**On multi-generation lineage.** Eleven scenarios produce descendants. Six of them reach generation 2 or deeper (root → child → grandchild); `tests/metamorphosis-scenarios.test.mjs` requires at least five:

| Scenario | Max generation | Chain |
|---|---:|---|
| `fork-then-accrete` | 2 | storm bolt → Leader Fork child → swallowed by an allied gravity bolt (Accretion Merge) |
| `fork-then-symbiosis` | 2 | light bolt → Leader Fork leaders, which inherit Symbiosis → one leader merges with an allied water bolt into a mending field; a sibling leader that reaches the field is refused with `fusion-loop` |
| `shard-accretion-bloom` | 3 | crystal volley → Facet Split shards → an allied earth bolt swallows a shard (Accretion Merge) → the mass carries Symbiosis into an allied water bolt: a gen-3 field with three roots |
| `tidal-cascade` | 4 | water + allied frost (Confluence) → gen-1 pool → three more allied bolts carrying Confluence deepen it to gen 4 (five roots) → the fifth merge is refused with `max-lineage-depth` |
| `echo-accretion` | 2 | sound bolt over hard ground → Echo Choir pulse → swallowed by an allied gravity bolt |
| `decoy-accretion` | 2 | illusion bolt → Mirror Decoys → an allied gravity bolt swallows an empty decoy; the merged mass gains no payload from it |

Every one of these checks the generation reached, the parents and roots of the deep node, and that every root's live energy and spent damage stay under its ceilings on every tick. All use shipped castables and the existing 46 modifiers; the engine was not changed.

What drives the deeper chains: a child inherits its parents' armed modifiers except the one that produced it and any marked `inherit: false`. Every bifurcation and recursion signature (Leader Fork, Facet Split, Mirror Decoys, Arc Relay, Echo Choir, Drone Fabrication) is `inherit: false`, so splits never chain into splits; the fusion signatures (Confluence, Symbiosis, Accretion Merge) do inherit, and a fusion partner can bring its own. Two chains from the brief cannot be built with the shipped modifiers: a fused child that splits again (its split modifier is not inherited), and a Drone Fabrication turret that fuses (no fusion accepts a tech or storm construct).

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
| 25 | **A light bolt forks over charged ground; one leader inherits Symbiosis and merges with an allied tide into a gen-2 mending field** `fork-then-symbiosis` | lineage, world, ability | ✓ the bolt forked into leaders (gen 1)<br>✓ leaders inherited Symbiosis, not Leader Fork<br>✓ a gen-2 field descends from one leader and the allied tide<br>✓ its roots are the bolt and the tide<br>✓ the gen-2 field mends<br>✓ a sibling leader was refused re-merging with its own lineage<br>✓ every root stayed under its energy and damage ceilings on every tick | 2 | 2 |
| 26 | **A facet shard is swallowed by an allied earth bolt (gen 2), and the mass carries Symbiosis into an allied tide (gen 3)** `shard-accretion-bloom` | lineage, ability | ✓ the volley split into shards (gen 1)<br>✓ the earth bolt swallowed one shard: a gen-2 mass of the boulder and a shard<br>✓ the mass carried Symbiosis on (Accretion Merge was spent)<br>✓ a gen-3 field descends from the mass and the tide, with three roots<br>✓ the gen-3 field holds no more than its tightest root ceiling<br>✓ every root stayed under its energy and damage ceilings on every tick | 3 | 3 |
| 27 | **Allied flows pour into one tide pool, generation by generation, until the lineage depth bound (4) refuses the fifth merge** `tidal-cascade` | lineage, ability | ✓ four merges, each one generation deeper than the pool it joined<br>✓ the gen-4 pool has five roots<br>✓ the fifth merge was refused at the depth bound<br>✓ the refused bolt stayed its own root, with no children<br>✓ five casts poured in, yet the pool holds no more than its tightest root ceiling<br>✓ every root stayed under its energy and damage ceilings on every tick | 4 | 4 |
| 28 | **A sound bolt over hard ground throws an echo (gen 1); an allied gravity bolt swallows the echo into a gen-2 mass** `echo-accretion` | lineage, world, ability | ✓ hard ground threw an echo pulse (gen 1)<br>✓ the gravity bolt swallowed the echo, not the bolt: a gen-2 mass<br>✓ its roots are the sound bolt and the gravity bolt<br>✓ the mass carries the echo's sound<br>✓ every root stayed under its energy and damage ceilings on every tick | 3 | 2 |
| 29 | **An allied gravity bolt swallows an empty mirror decoy (gen 2): the merged mass gains no payload from the copy** `decoy-accretion` | lineage, ability | ✓ three copies, exactly one carrying the payload<br>✓ the gravity bolt swallowed a decoy: a gen-2 mass<br>✓ no payload stacking: the mass hits exactly as hard as the gravity bolt alone<br>✓ every root stayed under its energy and damage ceilings on every tick | 2 | 2 |
