# Known limitations and remaining work

The PR stays in **draft** because of the blocking items below. Each entry says what is true now and what work remains.

## Blocking acceptance

1. **The visual floor of 9/10 is not met.** The captured cases score 4–6; see the [scorecard](VISUAL-SCORECARD.md). Remaining work:
   - give each motif a distinct silhouette at arena scale (flame-front tongues, dendrite branches, visible fork arcs, faceted shards);
   - stage cause and payoff in the same frame (the two parents converging, a bolt visibly converting);
   - draw Genesis deposits under the Lab stage;
   - get an independent review on a real GPU.
2. **The live arena is not verified with real vendored casts.** `live.js` (shadow instances, a single transfer, dropping the vendored cast's events, hiding the vendored group) is covered by headless tests of the same engine and ports. It has not been driven in a browser with a vendored ability that mutates. Remaining work: enable `?metamorphosis=1&mutations=…`, cast shipped abilities over prepared ground, and confirm on screen five things:
   - the hand-off from the vendored group to the phenotype body;
   - that damage is counted once;
   - that the vendored effects disappear cleanly;
   - that interrupt cancels the instance;
   - that `disable()` restores the original behaviour.

## Known gaps

- **No swarm.** The brief's 15-agent swarm was not used. One agent did all the work sequentially, and nothing was independently reviewed.
- **Vendored dummy reactions.** When a cast transfers, Metamorphosis drops the vendored cast's UCSM `hit`, `status` and `terrain-impact` events. Each vendored pack's own local reactions on the dummies (ragdoll, freeze, carry) are pack code and are not suppressed, so a transferred cast can still show a pack-local dummy reaction from its original effect.
- **Healing writes health directly.** UCSM has no heal event, so `combatPorts.hit` sets `health` directly (capped at `maxHealth`). Everything else goes through `manager.submit`.
- **Authored damage is derived.** Presets carry no common damage field, so a genome's base damage is derived from cooldown (0.3–1.5 UCSM units). Balancing against each pack's actual damage numbers has not been done.
- **Dense clusters at the instance cap.** In 192 mutually overlapping instances the worst step is 46 ms, longer than a 33 ms tick; see the [performance report](PERFORMANCE-REPORT.md). Remaining work: a lower live `maxInstances`, a contact budget per tick, or pair-state caching.
- **Performance only on a cloud CPU.** No browser frame timing, GPU, mobile or physical-device measurements.
- **External engines are only contract-tested.** None of Biome Triad, Character Forge, Arsenal Forge, Combat Dynamics or Aetherion exists here. `immuneElements` from Character Forge and the Aetherion encounter policy are parsed but not yet applied. See [Engine contracts](ENGINE-CONTRACTS.md).
- **Cinematic shots.** Of their 920 cells, 14 are "not yet validated" and the rest unsupported, because the choreography channels are locked. Validating mutated presentation of cinematic shots is open.
- **Static matrix.** S and C cells are static results. One carrier per modifier is proven to fire by its probe; the rest of the 1,275 S and C pairs are not individually run in tests (any one can be loaded in the Lab).
- **Lab: scenarios run in one go.** A loaded scenario runs its own script to the end in a single step. Its intermediate frames therefore do not reach the stage, and the **Before / after** view stays empty for it. Probes and manual casts go through the Lab's tick loop and populate both. The carrier controls also keep their previous values instead of showing the scenario's castables. Remaining work: drive scenarios tick by tick through the Lab loop.
- **Mobile layout.** The Lab has responsive and coarse-pointer CSS, but it was not checked on a phone or a phone-sized viewport.
- **Lineage chains the shipped modifiers cannot build.** Six scenarios reach generation 2 or deeper (one reaches the depth bound of 4; see [Gameplay scenarios](GAMEPLAY-SCENARIOS.md)). Every bifurcation and recursion signature is `inherit: false`, so a split child never splits again and a fused child never re-splits; and no fusion signature accepts a tech or storm construct, so a Drone Fabrication turret cannot fuse. Deeper chains are built from fusions (Confluence, Symbiosis, Accretion Merge), which do inherit.
- **Spell Foundry.** Preparation only: no authoring UI, no persistence. See the [handoff](SPELL-FOUNDRY-HANDOFF.md).
