# Castable and mechanic review

The 423 castables and 115 mechanics below are separate rosters. Each link opens its archived gameplay sheet. The row number locates a cast on a shared sheet. These images span multiple versions.

## Current renders

[Worldshape previews](worldshape.jpg) show all 23 production aim patterns at equal display size. Their world radii remain unchanged. [Bright Codex spells](glare.jpg) and [dark Codex spells](shadow.jpg) show frames 6, 17 and 39 at 30 Hz in an isolated WebGL scene with a 7 m cast, fixed lights and simulated support systems. They omit characters, particles and arena postprocessing.

[Arena samples](arena.jpg) show Infernal Circuit, Diamond Sovereign, Feedback Execution, Stormground and Absolute Crystallization. At 8 m the forked return is distinct from the circular ground mark. The caster is still partially obscured at the center of the crystal mantle. The Diamond Sovereign panels show full charge and release after three crystal hits. Matching the element isolates the stance from the fire reaction that interrupted the earlier drill. The captures use software rendering and different viewport sizes. They do not establish mobile frame rates.

## Technical verification

The [activation log](../../phase-ii/project-ascendant/activation-evidence.json) records each cast, buff command and mechanic by ID. Cast samples describe runtime state with drawing disabled. Mechanics were exercised in both motion modes with scene geometry checks. These checks leave visual scores, review decisions and release eligibility unchanged.

## Screening method

For each archived panel, resize to 200 × 120, discard 20 pixels on either side, 10 at the top and 6 at the bottom, then count pixels with all three channels above 220. The table reports the highest percentage for each entry. The matching historical comparison panel is excluded where a sheet pairs old and revised builds. A 2% flag identified 38 casts for layer adjustments. The other 13 targeted casts came from a silhouette review. This measurement cannot grade art or prove a current failure.

A dash means no individual edit was selected. Shared dissolve, material or mechanic changes may still apply. Family changes describe the rendering path, not an individual gameplay approval.

## Castables

| Entry | Row | Peak near-white area | Focus |
|---|---:|---:|---|
| [handcast/frost](../../castables/handoff/standard-review/handcast-01.jpg) | 5 | 19.12% | Reduce the floor and central glow behind the ice |
| [linear/glacier](../../castables/handoff/standard-review/linear-02.jpg) | 1 | 11.92% | Separate the tips and striations from broad ice faces |
| [matrix-new/geode](../../castables/handoff/standard-review/matrix-new-01.jpg) | 4 | 10.64% | Preserve agate bands between bright seams |
| [linear-extended/rend](../../castables/handoff/standard-review/linear-extended-02.jpg) | 5 | 10.46% | Separate the pillar body from the outer rays |
| [codex/vortexbell](../../castables/handoff/standard-review/codex-07.jpg) | 5 | 9.21% | Thin the vortex and retain the bell lip |
| [codex/sigilgate](../../castables/handoff/standard-review/codex-13.jpg) | 5 | 7.27% | Separate runes from the ground brand |
| [handcast/voidslash](../../castables/handoff/standard-review/handcast-01.jpg) | 2 | 6.11% | Reduce overlapping ribbon and beam heads |
| [codex/reliquarydawn](../../castables/handoff/standard-review/codex-10.jpg) | 4 | 6.11% | Keep the relic distinct from the corona and floor wash |
| [linear/beam](../../castables/handoff/standard-review/linear-01.jpg) | 4 | 6.09% | Keep the beam brighter than its mouth and orb |
| [codex/hoarfrost](../../castables/handoff/standard-review/codex-05.jpg) | 3 | 5.41% | Preserve the fracture web during the floor flash |
| [codex/fulgur](../../castables/handoff/standard-review/codex-06.jpg) | 2 | 5.31% | Separate the bolt from its glass and floor glow |
| [matrix-new/ionstorm](../../castables/handoff/standard-review/matrix-new-02.jpg) | 3 | 5.05% | Keep the column legible through the strike pulse |
| [collective/blink](../../castables/handoff/standard-review/collective-02.jpg) | 1 | 4.95% | Separate the afterimage from the rift and trail |
| [atlas/relay](../../castables/handoff/standard-review/atlas-01.jpg) | 1 | 4.67% | Reduce the tether pulse between prongs |
| [atlas/parallax](../../castables/handoff/standard-review/atlas-01.jpg) | 3 | 4.63% | Keep the portal edge distinct from its center |
| [matrix-new/starfall](../../castables/handoff/standard-review/matrix-new-02.jpg) | 5 | 4.44% | Reduce burst and spike overlap |
| [matrix-expansion/refraction-tribunal](../../castables/handoff/standard-review/matrix-expansion-06.jpg) | 5 | 4.19% | Separate the column from the seal |
| [atlas/echoes](../../castables/handoff/standard-review/atlas-02.jpg) | 1 | 4.17% | Reduce hologram and dais overlap |
| [atlas/recall](../../castables/handoff/standard-review/atlas-01.jpg) | 2 | 3.79% | Dim the echo and path relative to the leading edge |
| [codex/glasstide](../../castables/handoff/standard-review/codex-06.jpg) | 4 | 3.67% | Keep the crest brighter than the caustics |
| [collective/prism](../../castables/handoff/standard-review/collective-01.jpg) | 3 | 3.52% | Subdue the light field behind the prism |
| [codex/quartzspire](../../castables/handoff/standard-review/codex-07.jpg) | 3 | 3.44% | Separate the inner crystal and veins from the rim |
| [codex/horizon](../../castables/handoff/standard-review/codex-10.jpg) | 5 | 3.37% | Preserve the dark opening against the base and disc |
| [linear-extended/astral](../../castables/handoff/standard-review/linear-extended-02.jpg) | 3 | 3.15% | Lower the nebula and its spikes |
| [codex/permafrost](../../castables/handoff/standard-review/codex-01.jpg) | 2 | 3.14% | Keep the advancing edge distinct from the rime |
| [codex/pulsar](../../castables/handoff/standard-review/codex-11.jpg) | 1 | 3.00% | Separate the beam from the star and residual field |
| [linear-ext/pyre](../../castables/handoff/standard-review/linear-ext-01.jpg) | 1 | 2.77% | Reduce overlap of ignition and advancing fire |
| [atlas/sanctuary](../../castables/handoff/standard-review/atlas-01.jpg) | 4 | 2.74% | Subdue the sanctuary lattice behind the petals |
| [handcast/toxic](../../castables/handoff/standard-review/handcast-02.jpg) | 1 | 2.73% | Retain the cracks through the translucent shell |
| [vfx-shots-2/starfall](../../castables/handoff/standard-review/vfx-shots-2-02.jpg) | 4 | 2.52% | Separate successive impact jets |
| [collective/chrono](../../castables/handoff/standard-review/collective-03.jpg) | 2 | 2.46% | Reduce clock halo and shell overlap |
| [matrix-atelier/recoil-brake](../../castables/handoff/atelier-review/matrix-atelier-force-01.jpg) | 1 | 2.39% | Thin the pressure membrane around the wheels |
| [matrix-new/emberveil](../../castables/handoff/standard-review/matrix-new-01.jpg) | 2 | 2.39% | Keep the weave above the wash and pool |
| [matrix-expansion/martyrs-accord](../../castables/handoff/standard-review/matrix-expansion-08.jpg) | 1 | 2.26% | Lower broad aura and glory light |
| [handcast/phoenix](../../castables/handoff/standard-review/handcast-02.jpg) | 2 | 2.24% | Keep the wings brighter than the ground pool and plume |
| [vfx-shots/prism](../../castables/handoff/standard-review/vfx-shots-01.jpg) | 1 | 2.11% | Retain spectrum colors near the fan origin |
| [matrix-expansion/vacuum-genesis](../../castables/handoff/standard-review/matrix-expansion-08.jpg) | 2 | 2.05% | Separate knots from the outer skin and floor |
| [matrix-expansion/synaptic-override](../../castables/handoff/standard-review/matrix-expansion-06.jpg) | 2 | 2.00% | Keep the axons brighter than the field and soma |
| [matrix-expansion/winters-borrowed-breath](../../castables/handoff/standard-review/matrix-expansion-06.jpg) | 1 | 1.94% | — |
| [casting/dragon](../../castables/handoff/standard-review/casting-01.jpg) | 3 | 1.83% | — |
| [matrix-expansion/countermand-sigil](../../castables/handoff/standard-review/matrix-expansion-09.jpg) | 2 | 1.82% | — |
| [codex/brine](../../castables/handoff/standard-review/codex-06.jpg) | 3 | 1.81% | — |
| [codex/orbital](../../castables/handoff/standard-review/codex-05.jpg) | 2 | 1.80% | — |
| [vfx-shots/orbital](../../castables/handoff/standard-review/vfx-shots-02.jpg) | 4 | 1.79% | — |
| [matrix-expansion/existence-tax](../../castables/handoff/standard-review/matrix-expansion-08.jpg) | 5 | 1.78% | — |
| [codex/pollen](../../castables/handoff/standard-review/codex-02.jpg) | 3 | 1.74% | — |
| [codex/harmonic](../../castables/handoff/standard-review/codex-08.jpg) | 3 | 1.73% | — |
| [codex/runemeteor](../../castables/handoff/standard-review/codex-14.jpg) | 2 | 1.64% | — |
| [linear/snare](../../castables/handoff/standard-review/linear-01.jpg) | 5 | 1.62% | — |
| [matrix-atelier/skin-and-rim](../../castables/handoff/atelier-review/matrix-atelier-sound-01.jpg) | 4 | 1.58% | — |
| [codex/pearltempest](../../castables/handoff/standard-review/codex-07.jpg) | 1 | 1.57% | — |
| [atlas/chakram](../../castables/handoff/standard-review/atlas-02.jpg) | 2 | 1.53% | — |
| [codex/avalanche](../../castables/handoff/standard-review/codex-01.jpg) | 3 | 1.53% | — |
| [matrix-expansion/symbiotic-exchange](../../castables/handoff/standard-review/matrix-expansion-07.jpg) | 3 | 1.51% | — |
| [matrix-atelier/relay-handoff](../../castables/handoff/atelier-review/matrix-atelier-motion-01.jpg) | 4 | 1.51% | — |
| [matrix-atelier/spectralbinary](../../castables/handoff/atelier-review/matrix-atelier-cosmic-01.jpg) | 1 | 1.48% | — |
| [codex/calving](../../castables/handoff/standard-review/codex-06.jpg) | 1 | 1.47% | — |
| [collective/aegis](../../castables/handoff/standard-review/collective-02.jpg) | 5 | 1.45% | — |
| [matrix-new/voidstep](../../castables/handoff/standard-review/matrix-new-03.jpg) | 1 | 1.44% | — |
| [codex/maelstrom](../../castables/handoff/standard-review/codex-01.jpg) | 4 | 1.40% | — |
| [matrix-new/aetherblade](../../castables/handoff/standard-review/matrix-new-01.jpg) | 5 | 1.38% | — |
| [casting/gyro](../../castables/handoff/standard-review/casting-01.jpg) | 4 | 1.36% | — |
| [handcast/glacial](../../castables/handoff/standard-review/handcast-01.jpg) | 3 | 1.35% | — |
| [matrix-expansion/glacier-bell](../../castables/handoff/standard-review/matrix-expansion-10.jpg) | 4 | 1.33% | — |
| [collective/swarm](../../castables/handoff/standard-review/collective-02.jpg) | 4 | 1.28% | — |
| [matrix-expansion/spellwrights-gambit](../../castables/handoff/standard-review/matrix-expansion-04.jpg) | 4 | 1.27% | — |
| [codex/cometharpoon](../../castables/handoff/standard-review/codex-11.jpg) | 3 | 1.24% | — |
| [matrix-expansion/absolute-zero-thread](../../castables/handoff/standard-review/matrix-expansion-01.jpg) | 2 | 1.19% | — |
| [matrix-expansion/borrowed-tomorrow](../../castables/handoff/standard-review/matrix-expansion-05.jpg) | 1 | 1.16% | — |
| [codex/balllightning](../../castables/handoff/standard-review/codex-04.jpg) | 5 | 1.12% | — |
| [codex/eclipseneedle](../../castables/handoff/standard-review/codex-12.jpg) | 3 | 1.12% | — |
| [matrix-expansion/skyhook-draft](../../castables/handoff/standard-review/matrix-expansion-07.jpg) | 1 | 1.12% | — |
| [matrix-expansion/hydraulic-marionette](../../castables/handoff/standard-review/matrix-expansion-06.jpg) | 3 | 1.11% | — |
| [linear/ice](../../castables/handoff/standard-review/linear-01.jpg) | 1 | 1.07% | — |
| [codex/rimehalo](../../castables/handoff/standard-review/codex-05.jpg) | 4 | 1.03% | — |
| [matrix-expansion/fulminant-relay](../../castables/handoff/standard-review/matrix-expansion-01.jpg) | 3 | 1.02% | — |
| [matrix-expansion/celestial-cartography](../../castables/handoff/standard-review/matrix-expansion-03.jpg) | 1 | 1.02% | — |
| [codex/haloguillotine](../../castables/handoff/standard-review/codex-10.jpg) | 3 | 0.97% | — |
| [matrix-new/crystallineheart](../../castables/handoff/standard-review/matrix-new-03.jpg) | 2 | 0.96% | — |
| [matrix-expansion/impact-dividend](../../castables/handoff/standard-review/matrix-expansion-09.jpg) | 5 | 0.93% | — |
| [linear-ext/kraken](../../castables/handoff/standard-review/linear-ext-01.jpg) | 2 | 0.93% | — |
| [atlas/polarity](../../castables/handoff/standard-review/atlas-01.jpg) | 5 | 0.89% | — |
| [codex/undertow](../../castables/handoff/standard-review/codex-06.jpg) | 5 | 0.88% | — |
| [linear-extended/acid](../../castables/handoff/standard-review/linear-extended-01.jpg) | 2 | 0.87% | — |
| [matrix-expansion/vigil-of-embers](../../castables/handoff/standard-review/matrix-expansion-03.jpg) | 5 | 0.87% | — |
| [matrix-atelier/coldpleat](../../castables/handoff/atelier-review/matrix-atelier-frost-01.jpg) | 4 | 0.86% | — |
| [matrix-expansion/mass-weft](../../castables/handoff/standard-review/matrix-expansion-04.jpg) | 1 | 0.85% | — |
| [atlas/refractor](../../castables/handoff/standard-review/atlas-02.jpg) | 5 | 0.83% | — |
| [linear-extended/growth](../../castables/handoff/standard-review/linear-extended-01.jpg) | 3 | 0.81% | — |
| [matrix-expansion/heliostat-verdict](../../castables/handoff/standard-review/matrix-expansion-03.jpg) | 4 | 0.78% | — |
| [codex/noxioushalo](../../castables/handoff/standard-review/codex-10.jpg) | 1 | 0.77% | — |
| [vfx-shots/banshee](../../castables/handoff/standard-review/vfx-shots-02.jpg) | 5 | 0.77% | — |
| [codex/nullwell](../../castables/handoff/standard-review/codex-24.jpg) | 1 | 0.76% | — |
| [matrix-atelier/impossible-stair](../../castables/handoff/atelier-review/matrix-atelier-illusion-01.jpg) | 4 | 0.75% | — |
| [codex/prismlie](../../castables/handoff/standard-review/codex-14.jpg) | 1 | 0.74% | — |
| [vfx-shots/cryo](../../castables/handoff/standard-review/vfx-shots-02.jpg) | 2 | 0.69% | — |
| [codex/plumbswing](../../castables/handoff/standard-review/codex-23.jpg) | 2 | 0.67% | — |
| [codex/hardpoint](../../castables/handoff/standard-review/codex-30.jpg) | 1 | 0.67% | — |
| [vfx-shots-2/glitch](../../castables/handoff/standard-review/vfx-shots-2-02.jpg) | 2 | 0.67% | — |
| [casting/wolf](../../castables/handoff/standard-review/casting-02.jpg) | 4 | 0.66% | — |
| [codex/pendulum](../../castables/handoff/standard-review/codex-15.jpg) | 1 | 0.66% | — |
| [linear-ext/firePortal](../../castables/handoff/standard-review/linear-ext-02.jpg) | 2 | 0.65% | — |
| [matrix-expansion/prism-choir](../../castables/handoff/standard-review/matrix-expansion-02.jpg) | 2 | 0.64% | — |
| [matrix-new/gale](../../castables/handoff/standard-review/matrix-new-01.jpg) | 1 | 0.64% | — |
| [matrix-atelier/folio-falcon](../../castables/handoff/atelier-review/matrix-atelier-arcane-01.jpg) | 5 | 0.64% | — |
| [collective/chain](../../castables/handoff/standard-review/collective-01.jpg) | 4 | 0.64% | — |
| [atlas/reversal](../../castables/handoff/standard-review/atlas-02.jpg) | 3 | 0.62% | — |
| [matrix-atelier/banked-slalom](../../castables/handoff/atelier-review/matrix-atelier-motion-01.jpg) | 2 | 0.62% | — |
| [codex/orbitlock](../../castables/handoff/standard-review/codex-11.jpg) | 4 | 0.60% | — |
| [linear-extended/cyber](../../castables/handoff/standard-review/linear-extended-01.jpg) | 4 | 0.60% | — |
| [codex/tickcage](../../castables/handoff/standard-review/codex-27.jpg) | 5 | 0.56% | — |
| [matrix-expansion/lagrange-trap](../../castables/handoff/standard-review/new-lagrangeTrap.jpg) | 1 | 0.55% | — |
| [matrix-expansion/pulse-covenant](../../castables/handoff/standard-review/matrix-expansion-04.jpg) | 3 | 0.53% | — |
| [codex/umbral](../../castables/handoff/standard-review/codex-11.jpg) | 5 | 0.52% | — |
| [vfx-shots-2/sakura](../../castables/handoff/standard-review/vfx-shots-2-02.jpg) | 3 | 0.52% | — |
| [matrix-atelier/thunderstylus](../../castables/handoff/atelier-review/matrix-atelier-storm-01.jpg) | 5 | 0.51% | — |
| [matrix-atelier/negative-keel](../../castables/handoff/atelier-review/matrix-atelier-void-01.jpg) | 3 | 0.50% | — |
| [matrix-atelier/eyewall-iris](../../castables/handoff/atelier-review/matrix-atelier-wind-01.jpg) | 3 | 0.47% | — |
| [matrix-atelier/rotarygap](../../castables/handoff/atelier-review/matrix-atelier-storm-01.jpg) | 3 | 0.47% | — |
| [matrix-atelier/perforator-bed](../../castables/handoff/atelier-review/matrix-atelier-tech-01.jpg) | 4 | 0.47% | — |
| [linear-extended/cascade](../../castables/handoff/standard-review/linear-extended-02.jpg) | 4 | 0.45% | — |
| [linear/thunder](../../castables/handoff/standard-review/linear-01.jpg) | 2 | 0.45% | — |
| [matrix-atelier/missing-carriage](../../castables/handoff/atelier-review/matrix-atelier-void-01.jpg) | 2 | 0.45% | — |
| [matrix-atelier/exposure-strip](../../castables/handoff/atelier-review/matrix-atelier-time-01.jpg) | 3 | 0.44% | — |
| [matrix-atelier/caustic-hammer](../../castables/handoff/atelier-review/matrix-atelier-force-01.jpg) | 2 | 0.43% | — |
| [matrix-atelier/meridian-divider](../../castables/handoff/atelier-review/matrix-atelier-arcane-01.jpg) | 2 | 0.43% | — |
| [matrix-atelier/meridian-trial](../../castables/handoff/atelier-review/matrix-atelier-time-01.jpg) | 2 | 0.43% | — |
| [codex/acidchoir](../../castables/handoff/standard-review/codex-09.jpg) | 3 | 0.42% | — |
| [matrix-expansion/pressure-inversion](../../castables/handoff/standard-review/matrix-expansion-02.jpg) | 3 | 0.42% | — |
| [matrix-expansion/antiphase](../../castables/handoff/standard-review/new-antiphase.jpg) | 1 | 0.40% | — |
| [vfx-shots-2/eclipse](../../castables/handoff/standard-review/vfx-shots-2-02.jpg) | 1 | 0.40% | — |
| [codex/seraph](../../castables/handoff/standard-review/codex-04.jpg) | 4 | 0.39% | — |
| [codex/facetvolley](../../castables/handoff/standard-review/codex-17.jpg) | 1 | 0.39% | — |
| [matrix-atelier/hollow-spindle](../../castables/handoff/atelier-review/matrix-atelier-void-01.jpg) | 4 | 0.39% | — |
| [casting/lance](../../castables/handoff/standard-review/casting-02.jpg) | 3 | 0.39% | — |
| [matrix-expansion/resonance-theft](../../castables/handoff/standard-review/matrix-expansion-07.jpg) | 2 | 0.39% | — |
| [matrix-atelier/optical-checksum](../../castables/handoff/atelier-review/matrix-atelier-tech-01.jpg) | 3 | 0.39% | — |
| [matrix-expansion/photon-doppel](../../castables/handoff/standard-review/matrix-expansion-07.jpg) | 5 | 0.38% | — |
| [codex/sirennote](../../castables/handoff/standard-review/codex-07.jpg) | 4 | 0.37% | — |
| [matrix-atelier/royal-imprimatur](../../castables/handoff/atelier-review/matrix-atelier-arcane-01.jpg) | 1 | 0.36% | — |
| [codex/sporecoffin](../../castables/handoff/standard-review/codex-09.jpg) | 5 | 0.35% | — |
| [handcast/monowheel](../../castables/handoff/standard-review/handcast-02.jpg) | 3 | 0.35% | — |
| [matrix-expansion/signal-jack](../../castables/handoff/standard-review/matrix-expansion-10.jpg) | 2 | 0.35% | — |
| [matrix-atelier/beadchain](../../castables/handoff/atelier-review/matrix-atelier-water-01.jpg) | 5 | 0.34% | — |
| [codex/railgun](../../castables/handoff/standard-review/codex-05.jpg) | 1 | 0.33% | — |
| [matrix-atelier/bent-note](../../castables/handoff/atelier-review/matrix-atelier-sound-01.jpg) | 2 | 0.32% | — |
| [codex/solarlash](../../castables/handoff/standard-review/codex-01.jpg) | 1 | 0.31% | — |
| [linear/meteor](../../castables/handoff/standard-review/linear-01.jpg) | 3 | 0.31% | — |
| [matrix-atelier/kilnshutters](../../castables/handoff/atelier-review/matrix-atelier-fire-01.jpg) | 1 | 0.31% | — |
| [matrix-atelier/leeward-ladder](../../castables/handoff/atelier-review/matrix-atelier-wind-01.jpg) | 4 | 0.31% | — |
| [codex/zephyr](../../castables/handoff/standard-review/codex-02.jpg) | 1 | 0.30% | — |
| [matrix-atelier/nautiluswake](../../castables/handoff/atelier-review/matrix-atelier-water-01.jpg) | 2 | 0.30% | — |
| [matrix-atelier/three-card-omen](../../castables/handoff/atelier-review/matrix-atelier-illusion-01.jpg) | 3 | 0.30% | — |
| [matrix-atelier/borrowed-faces](../../castables/handoff/atelier-review/matrix-atelier-illusion-01.jpg) | 5 | 0.29% | — |
| [matrix-atelier/upwellingsteps](../../castables/handoff/atelier-review/matrix-atelier-water-01.jpg) | 3 | 0.29% | — |
| [codex/baptism](../../castables/handoff/standard-review/codex-13.jpg) | 2 | 0.28% | — |
| [codex/mindlattice](../../castables/handoff/standard-review/codex-14.jpg) | 3 | 0.28% | — |
| [matrix-atelier/painted-ladies](../../castables/handoff/atelier-review/matrix-atelier-illusion-01.jpg) | 2 | 0.28% | — |
| [matrix-expansion/trajectory-hijack](../../castables/handoff/standard-review/matrix-expansion-10.jpg) | 1 | 0.27% | — |
| [matrix-expansion/temporal-mortgage](../../castables/handoff/standard-review/matrix-expansion-09.jpg) | 4 | 0.27% | — |
| [matrix-expansion/equivalence-engine](../../castables/handoff/standard-review/matrix-expansion-08.jpg) | 3 | 0.27% | — |
| [codex/faultchoir](../../castables/handoff/standard-review/codex-07.jpg) | 2 | 0.26% | — |
| [matrix-atelier/stormstitch](../../castables/handoff/atelier-review/matrix-atelier-storm-01.jpg) | 4 | 0.26% | — |
| [matrix-atelier/lantern-husks](../../castables/handoff/atelier-review/matrix-atelier-nature-01.jpg) | 3 | 0.26% | — |
| [matrix-atelier/vaulting-spar](../../castables/handoff/atelier-review/matrix-atelier-motion-01.jpg) | 1 | 0.26% | — |
| [matrix-atelier/jacobslift](../../castables/handoff/atelier-review/matrix-atelier-storm-01.jpg) | 1 | 0.26% | — |
| [codex/absence](../../castables/handoff/standard-review/codex-24.jpg) | 3 | 0.25% | Recover the silhouette with a broader grazing highlight or facet shading |
| [matrix-expansion/venom-mimicry](../../castables/handoff/standard-review/matrix-expansion-07.jpg) | 4 | 0.25% | — |
| [codex/riptide](../../castables/handoff/standard-review/codex-01.jpg) | 5 | 0.25% | — |
| [matrix-atelier/blank-monument](../../castables/handoff/atelier-review/matrix-atelier-void-01.jpg) | 5 | 0.25% | — |
| [matrix-atelier/mercydoors](../../castables/handoff/atelier-review/matrix-atelier-holy-01.jpg) | 2 | 0.23% | — |
| [matrix-expansion/absolution](../../castables/handoff/standard-review/new-absolution.jpg) | 1 | 0.23% | — |
| [matrix-atelier/amethyst-carillon](../../castables/handoff/atelier-review/matrix-atelier-crystal-01.jpg) | 2 | 0.23% | — |
| [codex/raster](../../castables/handoff/standard-review/codex-29.jpg) | 4 | 0.22% | — |
| [matrix-new/mirage](../../castables/handoff/standard-review/matrix-new-02.jpg) | 1 | 0.22% | — |
| [matrix-atelier/escapement-bite](../../castables/handoff/atelier-review/matrix-atelier-time-01.jpg) | 4 | 0.22% | — |
| [matrix-atelier/leap-second](../../castables/handoff/atelier-review/matrix-atelier-time-01.jpg) | 5 | 0.22% | — |
| [matrix-atelier/packet-switch](../../castables/handoff/atelier-review/matrix-atelier-tech-01.jpg) | 5 | 0.22% | — |
| [codex/bloomcrown](../../castables/handoff/standard-review/codex-09.jpg) | 2 | 0.22% | — |
| [codex/shadepuppet](../../castables/handoff/standard-review/codex-12.jpg) | 2 | 0.20% | — |
| [matrix-atelier/hammered-interval](../../castables/handoff/atelier-review/matrix-atelier-sound-01.jpg) | 1 | 0.20% | — |
| [linear-ext/aether](../../castables/handoff/standard-review/linear-ext-02.jpg) | 1 | 0.19% | — |
| [matrix-expansion/diamond-remembrance](../../castables/handoff/standard-review/new-diamondRemembrance.jpg) | 1 | 0.19% | — |
| [matrix-atelier/cleavage-keel](../../castables/handoff/atelier-review/matrix-atelier-crystal-01.jpg) | 1 | 0.19% | — |
| [codex/lensewell](../../castables/handoff/standard-review/codex-16.jpg) | 5 | 0.19% | — |
| [matrix-atelier/pedal-reeds](../../castables/handoff/atelier-review/matrix-atelier-sound-01.jpg) | 3 | 0.19% | — |
| [codex/hemorrhage](../../castables/handoff/standard-review/codex-12.jpg) | 4 | 0.18% | — |
| [matrix-expansion/spatial-excision](../../castables/handoff/standard-review/new-spatialExcision.jpg) | 1 | 0.18% | — |
| [matrix-atelier/skipjack-trio](../../castables/handoff/atelier-review/matrix-atelier-motion-01.jpg) | 5 | 0.18% | — |
| [matrix-atelier/tourmaline-suture](../../castables/handoff/atelier-review/matrix-atelier-crystal-01.jpg) | 3 | 0.17% | — |
| [casting/tome](../../castables/handoff/standard-review/casting-02.jpg) | 1 | 0.17% | — |
| [collective/crimson](../../castables/handoff/standard-review/collective-02.jpg) | 3 | 0.17% | — |
| [matrix-expansion/momentum-ledger](../../castables/handoff/standard-review/matrix-expansion-05.jpg) | 2 | 0.17% | — |
| [matrix-expansion/combustion-debt](../../castables/handoff/standard-review/matrix-expansion-05.jpg) | 5 | 0.16% | — |
| [matrix-atelier/opal-stairwell](../../castables/handoff/atelier-review/matrix-atelier-crystal-01.jpg) | 5 | 0.16% | — |
| [matrix-atelier/livingrubric](../../castables/handoff/atelier-review/matrix-atelier-holy-01.jpg) | 3 | 0.16% | — |
| [matrix-atelier/oubliette-reel](../../castables/handoff/atelier-review/matrix-atelier-void-01.jpg) | 1 | 0.16% | — |
| [codex/thornvolley](../../castables/handoff/standard-review/codex-09.jpg) | 1 | 0.16% | — |
| [codex/servopylon](../../castables/handoff/standard-review/codex-29.jpg) | 3 | 0.16% | — |
| [matrix-expansion/lithic-momentum](../../castables/handoff/standard-review/new-lithicMomentum.jpg) | 1 | 0.16% | — |
| [matrix-atelier/matchbook](../../castables/handoff/atelier-review/matrix-atelier-fire-01.jpg) | 3 | 0.15% | — |
| [matrix-atelier/heliograph](../../castables/handoff/atelier-review/matrix-atelier-light-01.jpg) | 4 | 0.15% | — |
| [matrix-atelier/venetian-wink](../../castables/handoff/atelier-review/matrix-atelier-illusion-01.jpg) | 1 | 0.14% | — |
| [atlas/stillpoint](../../castables/handoff/standard-review/atlas-02.jpg) | 4 | 0.14% | — |
| [casting/chains](../../castables/handoff/standard-review/casting-01.jpg) | 2 | 0.14% | — |
| [codex/darkwell](../../castables/handoff/standard-review/codex-11.jpg) | 2 | 0.14% | — |
| [handcast/shard](../../castables/handoff/standard-review/handcast-01.jpg) | 4 | 0.14% | — |
| [linear-ext/magic](../../castables/handoff/standard-review/linear-ext-02.jpg) | 4 | 0.14% | — |
| [matrix-atelier/sirocco-bellows](../../castables/handoff/atelier-review/matrix-atelier-wind-01.jpg) | 2 | 0.14% | — |
| [codex/secondself](../../castables/handoff/standard-review/codex-14.jpg) | 4 | 0.13% | — |
| [vfx-shots-2/horizon](../../castables/handoff/standard-review/vfx-shots-2-01.jpg) | 2 | 0.13% | — |
| [vfx-shots-2/ink](../../castables/handoff/standard-review/vfx-shots-2-01.jpg) | 1 | 0.13% | — |
| [matrix-atelier/swallowtail-tack](../../castables/handoff/atelier-review/matrix-atelier-wind-01.jpg) | 1 | 0.13% | — |
| [matrix-atelier/dustwing-migration](../../castables/handoff/atelier-review/matrix-atelier-wind-01.jpg) | 5 | 0.13% | — |
| [codex/basalt](../../castables/handoff/standard-review/codex-04.jpg) | 3 | 0.13% | — |
| [codex/presscage](../../castables/handoff/standard-review/codex-29.jpg) | 1 | 0.13% | Recover the silhouette with a broader grazing highlight or facet shading |
| [matrix-expansion/adaptive-fabricator](../../castables/handoff/standard-review/matrix-expansion-05.jpg) | 3 | 0.13% | — |
| [matrix-expansion/nightshade-inheritance](../../castables/handoff/standard-review/matrix-expansion-03.jpg) | 3 | 0.13% | — |
| [vfx-shots-2/blades](../../castables/handoff/standard-review/vfx-shots-2-01.jpg) | 5 | 0.12% | — |
| [vfx-shots-2/tempest](../../castables/handoff/standard-review/vfx-shots-2-01.jpg) | 3 | 0.12% | — |
| [codex/eventcage](../../castables/handoff/standard-review/codex-24.jpg) | 2 | 0.11% | Recover the silhouette with a broader grazing highlight or facet shading |
| [matrix-atelier/pilgrimstairs](../../castables/handoff/atelier-review/matrix-atelier-holy-01.jpg) | 1 | 0.11% | — |
| [matrix-atelier/cellardoor](../../castables/handoff/atelier-review/matrix-atelier-shadow-01.jpg) | 4 | 0.11% | — |
| [codex/chronowell](../../castables/handoff/standard-review/codex-27.jpg) | 4 | 0.11% | — |
| [codex/wraiths](../../castables/handoff/standard-review/codex-03.jpg) | 4 | 0.11% | — |
| [vfx-shots/spore](../../castables/handoff/standard-review/vfx-shots-02.jpg) | 3 | 0.11% | — |
| [codex/glyphs](../../castables/handoff/standard-review/codex-04.jpg) | 1 | 0.10% | — |
| [handcast/drone](../../castables/handoff/standard-review/handcast-02.jpg) | 4 | 0.10% | — |
| [matrix-atelier/quill-of-erasure](../../castables/handoff/atelier-review/matrix-atelier-arcane-01.jpg) | 4 | 0.10% | — |
| [matrix-atelier/lemniscate-silk](../../castables/handoff/atelier-review/matrix-atelier-motion-01.jpg) | 3 | 0.10% | — |
| [codex/cadence](../../castables/handoff/standard-review/codex-19.jpg) | 1 | 0.10% | — |
| [codex/plague](../../castables/handoff/standard-review/codex-02.jpg) | 5 | 0.10% | — |
| [matrix-new/obsidianwall](../../castables/handoff/standard-review/matrix-new-02.jpg) | 4 | 0.10% | — |
| [matrix-atelier/pen-plotter](../../castables/handoff/atelier-review/matrix-atelier-tech-01.jpg) | 2 | 0.10% | — |
| [matrix-atelier/cradle-transfer](../../castables/handoff/atelier-review/matrix-atelier-force-01.jpg) | 3 | 0.10% | — |
| [collective/spore](../../castables/handoff/standard-review/collective-03.jpg) | 1 | 0.09% | — |
| [matrix-atelier/fulgurkite](../../castables/handoff/atelier-review/matrix-atelier-storm-01.jpg) | 2 | 0.09% | — |
| [matrix-atelier/casting-bones](../../castables/handoff/atelier-review/matrix-atelier-arcane-01.jpg) | 3 | 0.09% | — |
| [codex/kinethalo](../../castables/handoff/standard-review/codex-28.jpg) | 5 | 0.08% | — |
| [vfx-shots/mercury](../../castables/handoff/standard-review/vfx-shots-01.jpg) | 2 | 0.08% | — |
| [matrix-atelier/monolithcascade](../../castables/handoff/atelier-review/matrix-atelier-gravity-01.jpg) | 5 | 0.08% | — |
| [codex/clotarmor](../../castables/handoff/standard-review/codex-12.jpg) | 5 | 0.08% | — |
| [vfx-shots/solar](../../castables/handoff/standard-review/vfx-shots-01.jpg) | 3 | 0.08% | — |
| [matrix-atelier/chromafold](../../castables/handoff/atelier-review/matrix-atelier-light-01.jpg) | 5 | 0.08% | — |
| [codex/vitriol](../../castables/handoff/standard-review/codex-10.jpg) | 2 | 0.07% | — |
| [codex/sanguine](../../castables/handoff/standard-review/codex-03.jpg) | 5 | 0.07% | — |
| [matrix-atelier/rest-scissors](../../castables/handoff/atelier-review/matrix-atelier-sound-01.jpg) | 5 | 0.07% | — |
| [matrix-atelier/sundew-palms](../../castables/handoff/atelier-review/matrix-atelier-nature-01.jpg) | 2 | 0.07% | — |
| [matrix-atelier/galaxywheel](../../castables/handoff/atelier-review/matrix-atelier-cosmic-01.jpg) | 3 | 0.07% | — |
| [matrix-atelier/fulcrum-flip](../../castables/handoff/atelier-review/matrix-atelier-force-01.jpg) | 4 | 0.07% | — |
| [matrix-atelier/beryl-escapement](../../castables/handoff/atelier-review/matrix-atelier-crystal-01.jpg) | 4 | 0.07% | — |
| [codex/heartstake](../../castables/handoff/standard-review/codex-13.jpg) | 3 | 0.06% | — |
| [matrix-atelier/raincomb](../../castables/handoff/atelier-review/matrix-atelier-water-01.jpg) | 4 | 0.06% | — |
| [matrix-atelier/heliopausesail](../../castables/handoff/atelier-review/matrix-atelier-cosmic-01.jpg) | 4 | 0.06% | — |
| [matrix-atelier/almanac-fall](../../castables/handoff/atelier-review/matrix-atelier-time-01.jpg) | 1 | 0.06% | — |
| [codex/gimbal](../../castables/handoff/standard-review/codex-29.jpg) | 5 | 0.05% | — |
| [matrix-expansion/hollow-meridian](../../castables/handoff/standard-review/matrix-expansion-04.jpg) | 2 | 0.05% | — |
| [matrix-expansion/paradox-audience](../../castables/handoff/standard-review/new-paradoxAudience.jpg) | 1 | 0.05% | — |
| [matrix-atelier/bramble-shuttle](../../castables/handoff/atelier-review/matrix-atelier-nature-01.jpg) | 4 | 0.05% | — |
| [matrix-atelier/violettransit](../../castables/handoff/atelier-review/matrix-atelier-cosmic-01.jpg) | 5 | 0.05% | — |
| [casting/amethyst](../../castables/handoff/standard-review/casting-01.jpg) | 5 | 0.05% | — |
| [codex/doppel](../../castables/handoff/standard-review/codex-26.jpg) | 2 | 0.05% | — |
| [linear-extended/ward](../../castables/handoff/standard-review/linear-extended-01.jpg) | 1 | 0.05% | — |
| [matrix-atelier/ladleofstars](../../castables/handoff/atelier-review/matrix-atelier-cosmic-01.jpg) | 2 | 0.05% | — |
| [codex/hourglass](../../castables/handoff/standard-review/codex-04.jpg) | 2 | 0.04% | — |
| [matrix-expansion/false-victory](../../castables/handoff/standard-review/matrix-expansion-09.jpg) | 3 | 0.04% | — |
| [matrix-expansion/hematite-arsenal](../../castables/handoff/standard-review/matrix-expansion-09.jpg) | 1 | 0.04% | — |
| [matrix-atelier/screeabacus](../../castables/handoff/atelier-review/matrix-atelier-earth-01.jpg) | 5 | 0.04% | — |
| [matrix-atelier/needlecamera](../../castables/handoff/atelier-review/matrix-atelier-light-01.jpg) | 3 | 0.04% | — |
| [codex/arterial](../../castables/handoff/standard-review/codex-13.jpg) | 1 | 0.04% | — |
| [codex/rotor](../../castables/handoff/standard-review/codex-17.jpg) | 4 | 0.04% | — |
| [matrix-expansion/overtone-spiral](../../castables/handoff/standard-review/matrix-expansion-02.jpg) | 4 | 0.04% | — |
| [matrix-atelier/slagladle](../../castables/handoff/atelier-review/matrix-atelier-fire-01.jpg) | 5 | 0.04% | — |
| [matrix-atelier/ruby-diving-bell](../../castables/handoff/atelier-review/matrix-atelier-blood-01.jpg) | 5 | 0.04% | — |
| [matrix-atelier/torsion-release](../../castables/handoff/atelier-review/matrix-atelier-force-01.jpg) | 5 | 0.04% | — |
| [codex/bilelance](../../castables/handoff/standard-review/codex-09.jpg) | 4 | 0.03% | — |
| [codex/leywhip](../../castables/handoff/standard-review/codex-25.jpg) | 4 | 0.03% | — |
| [codex/seedstorm](../../castables/handoff/standard-review/codex-02.jpg) | 4 | 0.03% | — |
| [codex/prismfault](../../castables/handoff/standard-review/codex-16.jpg) | 2 | 0.03% | — |
| [codex/shardchoir](../../castables/handoff/standard-review/codex-16.jpg) | 4 | 0.03% | — |
| [codex/rewindsnare](../../castables/handoff/standard-review/codex-14.jpg) | 5 | 0.03% | — |
| [handcast/flux](../../castables/handoff/standard-review/handcast-01.jpg) | 1 | 0.03% | — |
| [linear-extended/ink](../../castables/handoff/standard-review/linear-extended-02.jpg) | 2 | 0.03% | — |
| [matrix-expansion/umbra-exchange](../../castables/handoff/standard-review/matrix-expansion-08.jpg) | 4 | 0.03% | — |
| [vfx-shots-2/maelstrom](../../castables/handoff/standard-review/vfx-shots-2-02.jpg) | 5 | 0.03% | — |
| [matrix-atelier/cairnfall](../../castables/handoff/atelier-review/matrix-atelier-earth-01.jpg) | 3 | 0.03% | — |
| [matrix-atelier/slug-script](../../castables/handoff/atelier-review/matrix-atelier-poison-01.jpg) | 4 | 0.03% | — |
| [matrix-atelier/bitter-capsule](../../castables/handoff/atelier-review/matrix-atelier-poison-01.jpg) | 5 | 0.03% | — |
| [matrix-atelier/marrow-lamprey](../../castables/handoff/atelier-review/matrix-atelier-blood-01.jpg) | 2 | 0.03% | — |
| [casting/reliquary](../../castables/handoff/standard-review/casting-02.jpg) | 2 | 0.02% | — |
| [codex/hollowvolley](../../castables/handoff/standard-review/codex-24.jpg) | 4 | 0.02% | — |
| [codex/afterimage](../../castables/handoff/standard-review/codex-27.jpg) | 2 | 0.02% | — |
| [codex/glamour](../../castables/handoff/standard-review/codex-27.jpg) | 1 | 0.02% | — |
| [codex/aureole](../../castables/handoff/standard-review/codex-19.jpg) | 4 | 0.02% | — |
| [codex/venturi](../../castables/handoff/standard-review/codex-17.jpg) | 5 | 0.02% | — |
| [codex/tensor](../../castables/handoff/standard-review/codex-30.jpg) | 3 | 0.02% | — |
| [codex/stasisbell](../../castables/handoff/standard-review/codex-15.jpg) | 2 | 0.02% | — |
| [matrix-expansion/thunderhead-parasite](../../castables/handoff/standard-review/matrix-expansion-01.jpg) | 4 | 0.02% | — |
| [matrix-expansion/daybreak-exposure](../../castables/handoff/standard-review/new-daybreakExposure.jpg) | 1 | 0.02% | — |
| [matrix-atelier/brimminggrail](../../castables/handoff/atelier-review/matrix-atelier-holy-01.jpg) | 5 | 0.02% | — |
| [matrix-atelier/ventricle-bellows](../../castables/handoff/atelier-review/matrix-atelier-blood-01.jpg) | 3 | 0.02% | — |
| [casting/shark](../../castables/handoff/standard-review/casting-01.jpg) | 1 | 0.02% | — |
| [codex/manawell](../../castables/handoff/standard-review/codex-25.jpg) | 5 | 0.02% | — |
| [codex/briar](../../castables/handoff/standard-review/codex-08.jpg) | 4 | 0.02% | — |
| [codex/vectorhalo](../../castables/handoff/standard-review/codex-30.jpg) | 4 | 0.02% | — |
| [collective/sonic](../../castables/handoff/standard-review/collective-02.jpg) | 2 | 0.02% | — |
| [matrix-expansion/strata-exchange](../../castables/handoff/standard-review/matrix-expansion-06.jpg) | 4 | 0.02% | — |
| [matrix-atelier/brandskipper](../../castables/handoff/atelier-review/matrix-atelier-fire-01.jpg) | 2 | 0.02% | — |
| [codex/noonblade](../../castables/handoff/standard-review/codex-20.jpg) | 2 | 0.01% | — |
| [codex/clangor](../../castables/handoff/standard-review/codex-18.jpg) | 3 | 0.01% | — |
| [codex/sigilvolley](../../castables/handoff/standard-review/codex-26.jpg) | 1 | 0.01% | — |
| [codex/shearorbit](../../castables/handoff/standard-review/codex-23.jpg) | 1 | 0.01% | — |
| [codex/katabatic](../../castables/handoff/standard-review/codex-17.jpg) | 3 | 0.01% | — |
| [codex/impulse](../../castables/handoff/standard-review/codex-30.jpg) | 2 | 0.01% | — |
| [codex/redshift](../../castables/handoff/standard-review/codex-21.jpg) | 3 | 0.01% | — |
| [codex/vectorlance](../../castables/handoff/standard-review/codex-28.jpg) | 1 | 0.01% | — |
| [codex/nightfall](../../castables/handoff/standard-review/codex-03.jpg) | 3 | 0.01% | Recover the silhouette with a broader grazing highlight or facet shading |
| [linear-ext/boost](../../castables/handoff/standard-review/linear-ext-02.jpg) | 3 | 0.01% | — |
| [matrix-expansion/ashen-doppelganger](../../castables/handoff/standard-review/matrix-expansion-01.jpg) | 1 | 0.01% | — |
| [codex/riftpendulum](../../castables/handoff/standard-review/codex-24.jpg) | 5 | 0.01% | — |
| [codex/glissando](../../castables/handoff/standard-review/codex-19.jpg) | 2 | 0.01% | — |
| [codex/surgewell](../../castables/handoff/standard-review/codex-29.jpg) | 2 | 0.01% | — |
| [codex/zodiac](../../castables/handoff/standard-review/codex-21.jpg) | 5 | 0.01% | — |
| [linear-extended/venom](../../castables/handoff/standard-review/linear-extended-01.jpg) | 5 | 0.01% | — |
| [matrix-expansion/mirage-procession](../../castables/handoff/standard-review/matrix-expansion-04.jpg) | 5 | 0.01% | — |
| [vfx-shots-2/paper](../../castables/handoff/standard-review/vfx-shots-2-01.jpg) | 4 | 0.01% | — |
| [matrix-atelier/chimneycoil](../../castables/handoff/atelier-review/matrix-atelier-fire-01.jpg) | 4 | 0.01% | — |
| [matrix-atelier/iceauger](../../castables/handoff/atelier-review/matrix-atelier-frost-01.jpg) | 3 | 0.01% | — |
| [matrix-atelier/scooptide](../../castables/handoff/atelier-review/matrix-atelier-water-01.jpg) | 1 | 0.01% | — |
| [matrix-atelier/trilithon](../../castables/handoff/atelier-review/matrix-atelier-earth-01.jpg) | 1 | 0.01% | — |
| [matrix-atelier/taluszipper](../../castables/handoff/atelier-review/matrix-atelier-earth-01.jpg) | 2 | 0.01% | — |
| [matrix-atelier/mortarwheel](../../castables/handoff/atelier-review/matrix-atelier-earth-01.jpg) | 4 | 0.01% | — |
| [matrix-atelier/gall-retort](../../castables/handoff/atelier-review/matrix-atelier-poison-01.jpg) | 1 | 0.01% | — |
| [matrix-atelier/vesper-pomander](../../castables/handoff/atelier-review/matrix-atelier-poison-01.jpg) | 3 | 0.01% | — |
| [matrix-atelier/luxweaver](../../castables/handoff/atelier-review/matrix-atelier-light-01.jpg) | 2 | 0.01% | — |
| [matrix-atelier/vesperscales](../../castables/handoff/atelier-review/matrix-atelier-holy-01.jpg) | 4 | 0.01% | — |
| [matrix-atelier/inversionrain](../../castables/handoff/atelier-review/matrix-atelier-gravity-01.jpg) | 3 | 0.01% | — |
| [matrix-atelier/nightgnomon](../../castables/handoff/atelier-review/matrix-atelier-shadow-01.jpg) | 3 | 0.01% | — |
| [matrix-atelier/thornstitch](../../castables/handoff/atelier-review/matrix-atelier-shadow-01.jpg) | 5 | 0.01% | — |
| [matrix-atelier/red-seamstress](../../castables/handoff/atelier-review/matrix-atelier-blood-01.jpg) | 1 | 0.01% | — |
| [matrix-atelier/pick-and-place](../../castables/handoff/atelier-review/matrix-atelier-tech-01.jpg) | 1 | 0.01% | — |
| [codex/latebolt](../../castables/handoff/standard-review/codex-27.jpg) | 3 | 0.00% | — |
| [codex/veinlattice](../../castables/handoff/standard-review/codex-13.jpg) | 4 | 0.00% | — |
| [codex/caustic](../../castables/handoff/standard-review/codex-19.jpg) | 3 | 0.00% | — |
| [codex/photonwell](../../castables/handoff/standard-review/codex-19.jpg) | 5 | 0.00% | — |
| [codex/bindrune](../../castables/handoff/standard-review/codex-25.jpg) | 3 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/quietus](../../castables/handoff/standard-review/codex-25.jpg) | 1 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/unspire](../../castables/handoff/standard-review/codex-25.jpg) | 2 | 0.00% | — |
| [codex/dustmarch](../../castables/handoff/standard-review/codex-08.jpg) | 2 | 0.00% | — |
| [codex/mycelium](../../castables/handoff/standard-review/codex-08.jpg) | 5 | 0.00% | — |
| [codex/shearwall](../../castables/handoff/standard-review/codex-08.jpg) | 1 | 0.00% | — |
| [codex/censers](../../castables/handoff/standard-review/codex-20.jpg) | 4 | 0.00% | — |
| [codex/filament](../../castables/handoff/standard-review/codex-20.jpg) | 1 | 0.00% | — |
| [codex/latticeflare](../../castables/handoff/standard-review/codex-20.jpg) | 3 | 0.00% | — |
| [codex/reliclash](../../castables/handoff/standard-review/codex-20.jpg) | 5 | 0.00% | — |
| [codex/crosscut](../../castables/handoff/standard-review/codex-18.jpg) | 1 | 0.00% | — |
| [codex/overtone](../../castables/handoff/standard-review/codex-18.jpg) | 4 | 0.00% | — |
| [codex/subtone](../../castables/handoff/standard-review/codex-18.jpg) | 2 | 0.00% | — |
| [codex/whisperwell](../../castables/handoff/standard-review/codex-18.jpg) | 5 | 0.00% | — |
| [codex/voidbloom](../../castables/handoff/standard-review/codex-12.jpg) | 1 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/falsefloor](../../castables/handoff/standard-review/codex-26.jpg) | 3 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/feintcage](../../castables/handoff/standard-review/codex-26.jpg) | 5 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/mirrorhalo](../../castables/handoff/standard-review/codex-26.jpg) | 4 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/downburst](../../castables/handoff/standard-review/codex-02.jpg) | 2 | 0.00% | — |
| [codex/duskspire](../../castables/handoff/standard-review/codex-23.jpg) | 4 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/mournhalo](../../castables/handoff/standard-review/codex-23.jpg) | 5 | 0.00% | — |
| [codex/penumbra](../../castables/handoff/standard-review/codex-23.jpg) | 3 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/needleglass](../../castables/handoff/standard-review/codex-17.jpg) | 2 | 0.00% | — |
| [codex/geodecage](../../castables/handoff/standard-review/codex-16.jpg) | 3 | 0.00% | Recover the silhouette with a broader grazing highlight or facet shading |
| [codex/keystone](../../castables/handoff/standard-review/codex-16.jpg) | 1 | 0.00% | — |
| [codex/shearforce](../../castables/handoff/standard-review/codex-30.jpg) | 5 | 0.00% | — |
| [codex/whiteout](../../castables/handoff/standard-review/codex-05.jpg) | 5 | 0.00% | — |
| [codex/hymnwell](../../castables/handoff/standard-review/codex-21.jpg) | 2 | 0.00% | — |
| [codex/magnetar](../../castables/handoff/standard-review/codex-21.jpg) | 4 | 0.00% | — |
| [codex/vowcage](../../castables/handoff/standard-review/codex-21.jpg) | 1 | 0.00% | — |
| [codex/orbitpendulum](../../castables/handoff/standard-review/codex-28.jpg) | 4 | 0.00% | — |
| [codex/shearstep](../../castables/handoff/standard-review/codex-28.jpg) | 3 | 0.00% | — |
| [codex/slingvolley](../../castables/handoff/standard-review/codex-28.jpg) | 2 | 0.00% | — |
| [codex/loess](../../castables/handoff/standard-review/codex-15.jpg) | 5 | 0.00% | — |
| [codex/scarp](../../castables/handoff/standard-review/codex-15.jpg) | 3 | 0.00% | — |
| [codex/sinter](../../castables/handoff/standard-review/codex-15.jpg) | 4 | 0.00% | — |
| [codex/masslance](../../castables/handoff/standard-review/codex-22.jpg) | 5 | 0.00% | — |
| [codex/perigee](../../castables/handoff/standard-review/codex-22.jpg) | 4 | 0.00% | — |
| [codex/quarkspire](../../castables/handoff/standard-review/codex-22.jpg) | 1 | 0.00% | — |
| [codex/slingwell](../../castables/handoff/standard-review/codex-22.jpg) | 2 | 0.00% | — |
| [codex/tidebar](../../castables/handoff/standard-review/codex-22.jpg) | 3 | 0.00% | — |
| [codex/miasma](../../castables/handoff/standard-review/codex-03.jpg) | 1 | 0.00% | — |
| [codex/nebula](../../castables/handoff/standard-review/codex-03.jpg) | 2 | 0.00% | — |
| [codex/moment](../../castables/handoff/standard-review/codex-31.jpg) | 1 | 0.00% | — |
| [codex/presslance](../../castables/handoff/standard-review/codex-31.jpg) | 2 | 0.00% | — |
| [collective/dune](../../castables/handoff/standard-review/collective-01.jpg) | 2 | 0.00% | — |
| [collective/graviton](../../castables/handoff/standard-review/collective-01.jpg) | 5 | 0.00% | — |
| [collective/tempest](../../castables/handoff/standard-review/collective-01.jpg) | 1 | 0.00% | — |
| [linear-ext/fire](../../castables/handoff/standard-review/linear-ext-02.jpg) | 5 | 0.00% | — |
| [linear-ext/earth](../../castables/handoff/standard-review/linear-ext-01.jpg) | 4 | 0.00% | — |
| [linear-ext/electrical](../../castables/handoff/standard-review/linear-ext-01.jpg) | 3 | 0.00% | — |
| [linear-ext/portal](../../castables/handoff/standard-review/linear-ext-01.jpg) | 5 | 0.00% | — |
| [linear-extended/quake](../../castables/handoff/standard-review/linear-extended-02.jpg) | 1 | 0.00% | — |
| [matrix-expansion/tidal-memory](../../castables/handoff/standard-review/matrix-expansion-01.jpg) | 5 | 0.00% | — |
| [matrix-expansion/vector-breakwater](../../castables/handoff/standard-review/matrix-expansion-05.jpg) | 4 | 0.00% | — |
| [matrix-expansion/toxin-evolution](../../castables/handoff/standard-review/matrix-expansion-03.jpg) | 2 | 0.00% | — |
| [matrix-expansion/cinder-crown](../../castables/handoff/standard-review/matrix-expansion-10.jpg) | 3 | 0.00% | — |
| [matrix-expansion/faultwake-bastion](../../castables/handoff/standard-review/matrix-expansion-02.jpg) | 1 | 0.00% | — |
| [matrix-expansion/predatory-canopy](../../castables/handoff/standard-review/matrix-expansion-02.jpg) | 5 | 0.00% | — |
| [matrix-expansion/inertia-verdict](../../castables/handoff/standard-review/new-inertiaVerdict.jpg) | 1 | 0.00% | — |
| [matrix-new/umbra](../../castables/handoff/standard-review/matrix-new-01.jpg) | 3 | 0.00% | — |
| [matrix-new/bloodroot](../../castables/handoff/standard-review/matrix-new-02.jpg) | 2 | 0.00% | — |
| [vfx-shots/aurora](../../castables/handoff/standard-review/vfx-shots-01.jpg) | 5 | 0.00% | — |
| [vfx-shots/chrono](../../castables/handoff/standard-review/vfx-shots-01.jpg) | 4 | 0.00% | — |
| [vfx-shots/djinn](../../castables/handoff/standard-review/vfx-shots-02.jpg) | 1 | 0.00% | — |
| [matrix-atelier/rimedial](../../castables/handoff/atelier-review/matrix-atelier-frost-01.jpg) | 1 | 0.00% | — |
| [matrix-atelier/snowshoeprints](../../castables/handoff/atelier-review/matrix-atelier-frost-01.jpg) | 2 | 0.00% | — |
| [matrix-atelier/brinicles](../../castables/handoff/atelier-review/matrix-atelier-frost-01.jpg) | 5 | 0.00% | — |
| [matrix-atelier/samara-return](../../castables/handoff/atelier-review/matrix-atelier-nature-01.jpg) | 1 | 0.00% | — |
| [matrix-atelier/oakfall-cache](../../castables/handoff/atelier-review/matrix-atelier-nature-01.jpg) | 5 | 0.00% | — |
| [matrix-atelier/adder-fan](../../castables/handoff/atelier-review/matrix-atelier-poison-01.jpg) | 2 | 0.00% | — |
| [matrix-atelier/lanterncrossing](../../castables/handoff/atelier-review/matrix-atelier-light-01.jpg) | 1 | 0.00% | — |
| [matrix-atelier/rochelimit](../../castables/handoff/atelier-review/matrix-atelier-gravity-01.jpg) | 1 | 0.00% | — |
| [matrix-atelier/tidalterrace](../../castables/handoff/atelier-review/matrix-atelier-gravity-01.jpg) | 2 | 0.00% | — |
| [matrix-atelier/masscalipers](../../castables/handoff/atelier-review/matrix-atelier-gravity-01.jpg) | 4 | 0.00% | — |
| [matrix-atelier/gloammoth](../../castables/handoff/atelier-review/matrix-atelier-shadow-01.jpg) | 1 | 0.00% | — |
| [matrix-atelier/longhound](../../castables/handoff/atelier-review/matrix-atelier-shadow-01.jpg) | 2 | 0.00% | — |
| [matrix-atelier/carmine-pennon](../../castables/handoff/atelier-review/matrix-atelier-blood-01.jpg) | 4 | 0.00% | — |
## Mechanics

| Entry | Row | Peak near-white area | Focus |
|---|---:|---:|---|
| [mechanics/stance/diamond-sovereign](../../castables/handoff/expansion-forty-five/diamond-sovereign.jpg) | — | 1.50% | Silhouette and filament separation |
| [mechanics/worldshape/consecrated-ground](../../castables/handoff/expansion-forty-five/consecrated-ground.jpg) | — | 1.08% | Element-specific aim pattern and pulse cue |
| [mechanics/worldshape/stormground](../../castables/handoff/mechanics-review/stormground.jpg) | — | 0.85% | Element-specific aim pattern and pulse cue |
| [mechanics/counter/feedback-execution](../../castables/handoff/mechanics-review/feedback-execution.jpg) | — | 0.41% | Return filament and ground mark contrast |
| [mechanics/stance/maestro-of-ruin](../../castables/handoff/expansion-forty-five/maestro-of-ruin.jpg) | — | 0.40% | Silhouette and filament separation |
| [mechanics/worldshape/the-inverted-expanse](../../castables/handoff/final-48/the-inverted-expanse.jpg) | — | 0.37% | Element-specific aim pattern and pulse cue |
| [mechanics/worldshape/the-endless-dusk](../../castables/handoff/final-48/the-endless-dusk.jpg) | — | 0.35% | Element-specific aim pattern and pulse cue |
| [mechanics/worldshape/epoch-overlap](../../castables/handoff/final-48/epoch-overlap.jpg) | — | 0.34% | Element-specific aim pattern and pulse cue |
| [mechanics/worldshape/unreliable-reality](../../castables/handoff/final-48/unreliable-reality.jpg) | — | 0.32% | Element-specific aim pattern and pulse cue |
| [mechanics/counter/shatterpoint-reversal](../../castables/handoff/mechanics-review/shatterpoint-reversal.jpg) | — | 0.29% | Return filament and ground mark contrast |
| [mechanics/stance/aegis-exemplar](../../castables/handoff/mechanics-review/aegis-exemplar.jpg) | — | 0.29% | Silhouette and filament separation |
| [mechanics/worldshape/celestial-fracture](../../castables/handoff/expansion-forty-five/celestial-fracture.jpg) | — | 0.29% | Element-specific aim pattern and pulse cue |
| [mechanics/stance/eternal-second](../../castables/handoff/final-48/eternal-second.jpg) | — | 0.29% | Silhouette and filament separation |
| [mechanics/convergence/atmospheric-ascension](../../castables/handoff/expansion-forty-five/atmospheric-ascension.jpg) | — | 0.28% | Charge filament and ground mark contrast |
| [mechanics/weave/helios-array](../../castables/handoff/expansion-forty-five/helios-array.jpg) | — | 0.28% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/bastion-geometry](../../castables/handoff/final-48/bastion-geometry.jpg) | — | 0.28% | Element-specific aim pattern and pulse cue |
| [mechanics/stance/skybreaker-form](../../castables/handoff/expansion-forty-five/skybreaker-form.jpg) | — | 0.26% | Silhouette and filament separation |
| [mechanics/stance/solar-ascendant](../../castables/handoff/expansion-forty-five/solar-ascendant.jpg) | — | 0.26% | Silhouette and filament separation |
| [mechanics/weave/vector-rail](../../castables/handoff/final-48/vector-rail.jpg) | — | 0.26% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/nanoforge-territory](../../castables/handoff/final-48/nanoforge-territory.jpg) | — | 0.26% | Element-specific aim pattern and pulse cue |
| [mechanics/counter/false-opening](../../castables/handoff/final-48/false-opening.jpg) | — | 0.24% | Return filament and ground mark contrast |
| [mechanics/worldshape/the-glass-labyrinth](../../castables/handoff/mechanics-review/the-glass-labyrinth.jpg) | — | 0.22% | Element-specific aim pattern and pulse cue |
| [mechanics/stance/the-pale-monarch](../../castables/handoff/mechanics-review/the-pale-monarch.jpg) | — | 0.20% | Silhouette and filament separation |
| [mechanics/worldshape/glaciers-dominion](../../castables/handoff/mechanics-review/glaciers-dominion.jpg) | — | 0.19% | Element-specific aim pattern and pulse cue |
| [mechanics/stance/seraphic-judgment](../../castables/handoff/expansion-forty-five/seraphic-judgment.jpg) | — | 0.19% | Silhouette and filament separation |
| [mechanics/worldshape/leyline-dominion](../../castables/handoff/final-48/leyline-dominion.jpg) | — | 0.19% | Element-specific aim pattern and pulse cue |
| [mechanics/stance/the-thousand-faced-sovereign](../../castables/handoff/final-48/the-thousand-faced-sovereign.jpg) | — | 0.18% | Silhouette and filament separation |
| [mechanics/stance/leviathans-mantle](../../castables/handoff/mechanics-review/leviathans-mantle.jpg) | — | 0.17% | Silhouette and filament separation |
| [mechanics/counter/dissonance-break](../../castables/handoff/expansion-forty-five/dissonance-break.jpg) | — | 0.15% | Return filament and ground mark contrast |
| [mechanics/weave/lagrangian-architecture](../../castables/handoff/expansion-forty-five/lagrangian-architecture.jpg) | — | 0.14% | Raised strand spine and darker shoulders |
| [mechanics/convergence/absolute-crystallization](../../castables/handoff/mechanics-review/absolute-crystallization.jpg) | — | 0.13% | Charge filament and ground mark contrast |
| [mechanics/convergence/singularity-infusion](../../castables/handoff/final-48/singularity-infusion.jpg) | — | 0.13% | Charge filament and ground mark contrast |
| [mechanics/stance/vector-ascendant](../../castables/handoff/final-48/vector-ascendant.jpg) | — | 0.13% | Silhouette and filament separation |
| [mechanics/weave/constellation-engine](../../castables/handoff/expansion-forty-five/constellation-engine.jpg) | — | 0.13% | Raised strand spine and darker shoulders |
| [mechanics/weave/nullspace-topology](../../castables/handoff/final-48/nullspace-topology.jpg) | — | 0.13% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/kinetic-landscape](../../castables/handoff/final-48/kinetic-landscape.jpg) | — | 0.13% | Element-specific aim pattern and pulse cue |
| [mechanics/stance/singularity-sovereign](../../castables/handoff/final-48/singularity-sovereign.jpg) | — | 0.11% | Silhouette and filament separation |
| [mechanics/stance/astral-imperator](../../castables/handoff/final-48/astral-imperator.jpg) | — | 0.10% | Silhouette and filament separation |
| [mechanics/stance/venom-regent](../../castables/handoff/expansion-forty-five/venom-regent.jpg) | — | 0.10% | Silhouette and filament separation |
| [mechanics/weave/sanctum-concord](../../castables/handoff/expansion-forty-five/sanctum-concord.jpg) | — | 0.10% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/the-crimson-biome](../../castables/handoff/final-48/the-crimson-biome.jpg) | — | 0.10% | Element-specific aim pattern and pulse cue |
| [mechanics/convergence/prismatic-multiplication](../../castables/handoff/mechanics-review/prismatic-multiplication.jpg) | — | 0.10% | Charge filament and ground mark contrast |
| [mechanics/weave/harmonic-interference](../../castables/handoff/expansion-forty-five/harmonic-interference.jpg) | — | 0.08% | Raised strand spine and darker shoulders |
| [mechanics/weave/distributed-combat-network](../../castables/handoff/final-48/distributed-combat-network.jpg) | — | 0.08% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/resonant-amphitheater](../../castables/handoff/expansion-forty-five/resonant-amphitheater.jpg) | — | 0.08% | Element-specific aim pattern and pulse cue |
| [mechanics/convergence/storm-catalyst](../../castables/handoff/mechanics-review/storm-catalyst.jpg) | — | 0.07% | Charge filament and ground mark contrast |
| [mechanics/stance/king-of-the-last-night](../../castables/handoff/final-48/king-of-the-last-night.jpg) | — | 0.07% | Silhouette and filament separation |
| [mechanics/weave/impossible-geometry](../../castables/handoff/final-48/impossible-geometry.jpg) | — | 0.07% | Raised strand spine and darker shoulders |
| [mechanics/convergence/universal-spellforge](../../castables/handoff/final-48/universal-spellforge.jpg) | — | 0.07% | Charge filament and ground mark contrast |
| [mechanics/stance/archmage-unbound](../../castables/handoff/final-48/archmage-unbound.jpg) | — | 0.06% | Silhouette and filament separation |
| [mechanics/worldshape/the-hollow-frontier](../../castables/handoff/final-48/the-hollow-frontier.jpg) | — | 0.06% | Element-specific aim pattern and pulse cue |
| [mechanics/weave/hydrostatic-labyrinth](../../castables/handoff/mechanics-review/hydrostatic-labyrinth.jpg) | — | 0.05% | Raised strand spine and darker shoulders |
| [mechanics/counter/divine-intercession](../../castables/handoff/expansion-forty-five/divine-intercession.jpg) | — | 0.05% | Return filament and ground mark contrast |
| [mechanics/stance/the-unwritten-form](../../castables/handoff/final-48/the-unwritten-form.jpg) | — | 0.05% | Silhouette and filament separation |
| [mechanics/stance/thundergod-conduction](../../castables/handoff/mechanics-review/thundergod-conduction.jpg) | — | 0.05% | Silhouette and filament separation |
| [mechanics/weave/runic-compiler](../../castables/handoff/final-48/runic-compiler.jpg) | — | 0.05% | Raised strand spine and darker shoulders |
| [mechanics/stance/warframe-overdrive](../../castables/handoff/final-48/warframe-overdrive.jpg) | — | 0.04% | Silhouette and filament separation |
| [mechanics/weave/hemodynamic-conduit](../../castables/handoff/final-48/hemodynamic-conduit.jpg) | — | 0.04% | Raised strand spine and darker shoulders |
| [mechanics/counter/nocturne-riposte](../../castables/handoff/final-48/nocturne-riposte.jpg) | — | 0.04% | Return filament and ground mark contrast |
| [mechanics/weave/neural-thunder-grid](../../castables/handoff/mechanics-review/neural-thunder-grid.jpg) | — | 0.04% | Raised strand spine and darker shoulders |
| [mechanics/convergence/hydrodynamic-synthesis](../../castables/handoff/mechanics-review/hydrodynamic-synthesis.jpg) | — | 0.03% | Charge filament and ground mark contrast |
| [mechanics/stance/crimson-archon](../../castables/handoff/final-48/crimson-archon.jpg) | — | 0.03% | Silhouette and filament separation |
| [mechanics/weave/chronometric-lattice](../../castables/handoff/final-48/chronometric-lattice.jpg) | — | 0.03% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/jetstream-province](../../castables/handoff/expansion-forty-five/jetstream-province.jpg) | — | 0.03% | Element-specific aim pattern and pulse cue |
| [mechanics/convergence/symbiotic-bloom](../../castables/handoff/expansion-forty-five/symbiotic-bloom.jpg) | — | 0.02% | Charge filament and ground mark contrast |
| [mechanics/counter/facet-reprisal](../../castables/handoff/mechanics-review/facet-reprisal.jpg) | — | 0.02% | Return filament and ground mark contrast |
| [mechanics/counter/mass-reversal](../../castables/handoff/final-48/mass-reversal.jpg) | — | 0.02% | Return filament and ground mark contrast |
| [mechanics/counter/sigil-interception](../../castables/handoff/final-48/sigil-interception.jpg) | — | 0.02% | Return filament and ground mark contrast |
| [mechanics/counter/undertow-reversal](../../castables/handoff/mechanics-review/undertow-reversal.jpg) | — | 0.02% | Return filament and ground mark contrast |
| [mechanics/weave/cryostasis-mesh](../../castables/handoff/mechanics-review/cryostasis-mesh.jpg) | — | 0.02% | Raised strand spine and darker shoulders |
| [mechanics/weave/kinetic-truss](../../castables/handoff/final-48/kinetic-truss.jpg) | — | 0.02% | Raised strand spine and darker shoulders |
| [mechanics/convergence/chrono-convergence](../../castables/handoff/final-48/chrono-convergence.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/cybernetic-integration](../../castables/handoff/final-48/cybernetic-integration.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/mutagenic-confluence](../../castables/handoff/expansion-forty-five/mutagenic-confluence.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/phantasmal-synthesis](../../castables/handoff/final-48/phantasmal-synthesis.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/promethean-ignition](../../castables/handoff/mechanics-review/promethean-ignition.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/sacred-concordance](../../castables/handoff/expansion-forty-five/sacred-concordance.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/vector-fusion](../../castables/handoff/final-48/vector-fusion.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/counter/adaptive-countermeasure](../../castables/handoff/final-48/adaptive-countermeasure.jpg) | — | 0.01% | Return filament and ground mark contrast |
| [mechanics/counter/briar-retribution](../../castables/handoff/expansion-forty-five/briar-retribution.jpg) | — | 0.01% | Return filament and ground mark contrast |
| [mechanics/counter/faultline-retort](../../castables/handoff/mechanics-review/faultline-retort.jpg) | — | 0.01% | Return filament and ground mark contrast |
| [mechanics/counter/stellar-return](../../castables/handoff/expansion-forty-five/stellar-return.jpg) | — | 0.01% | Return filament and ground mark contrast |
| [mechanics/counter/vacuum-riposte](../../castables/handoff/expansion-forty-five/vacuum-riposte.jpg) | — | 0.01% | Return filament and ground mark contrast |
| [mechanics/worldshape/solar-meridian](../../castables/handoff/expansion-forty-five/solar-meridian.jpg) | — | 0.01% | Element-specific aim pattern and pulse cue |
| [mechanics/convergence/annihilation-interface](../../castables/handoff/final-48/annihilation-interface.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/harmonic-amplification](../../castables/handoff/expansion-forty-five/harmonic-amplification.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/convergence/photonic-transmutation](../../castables/handoff/expansion-forty-five/photonic-transmutation.jpg) | — | 0.01% | Charge filament and ground mark contrast |
| [mechanics/counter/antivenom-paradox](../../castables/handoff/expansion-forty-five/antivenom-paradox.jpg) | — | 0.01% | Return filament and ground mark contrast |
| [mechanics/stance/crown-of-the-first-ember](../../castables/handoff/mechanics-review/crown-of-the-first-ember.jpg) | — | 0.01% | Silhouette and filament separation |
| [mechanics/weave/infernal-circuit](../../castables/handoff/mechanics-review/infernal-circuit.jpg) | — | 0.01% | Raised strand spine and darker shoulders |
| [mechanics/weave/jetstream-loom](../../castables/handoff/mechanics-review/jetstream-loom.jpg) | — | 0.01% | Raised strand spine and darker shoulders |
| [mechanics/weave/plague-circuit](../../castables/handoff/expansion-forty-five/plague-circuit.jpg) | — | 0.01% | Raised strand spine and darker shoulders |
| [mechanics/weave/worldroot-network](../../castables/handoff/expansion-forty-five/worldroot-network.jpg) | — | 0.01% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/the-living-floodplain](../../castables/handoff/mechanics-review/the-living-floodplain.jpg) | — | 0.01% | Element-specific aim pattern and pulse cue |
| [mechanics/convergence/elemental-lithification](../../castables/handoff/mechanics-review/elemental-lithification.jpg) | — | 0.00% | Charge filament and ground mark contrast |
| [mechanics/convergence/kinetic-convergence](../../castables/handoff/final-48/kinetic-convergence.jpg) | — | 0.00% | Charge filament and ground mark contrast |
| [mechanics/convergence/stellar-synthesis](../../castables/handoff/expansion-forty-five/stellar-synthesis.jpg) | — | 0.00% | Charge filament and ground mark contrast |
| [mechanics/convergence/umbra-convergence](../../castables/handoff/final-48/umbra-convergence.jpg) | — | 0.00% | Charge filament and ground mark contrast |
| [mechanics/convergence/vital-covenant](../../castables/handoff/final-48/vital-covenant.jpg) | — | 0.00% | Charge filament and ground mark contrast |
| [mechanics/counter/backdraft-reprisal](../../castables/handoff/mechanics-review/backdraft-reprisal.jpg) | — | 0.00% | Return filament and ground mark contrast |
| [mechanics/counter/causality-riposte](../../castables/handoff/final-48/causality-riposte.jpg) | — | 0.00% | Return filament and ground mark contrast |
| [mechanics/counter/flashpoint-riposte](../../castables/handoff/expansion-forty-five/flashpoint-riposte.jpg) | — | 0.00% | Return filament and ground mark contrast |
| [mechanics/counter/heartbeat-reversal](../../castables/handoff/final-48/heartbeat-reversal.jpg) | — | 0.00% | Return filament and ground mark contrast |
| [mechanics/counter/newtonian-judgment](../../castables/handoff/final-48/newtonian-judgment.jpg) | — | 0.00% | Return filament and ground mark contrast |
| [mechanics/counter/null-verdict](../../castables/handoff/final-48/null-verdict.jpg) | — | 0.00% | Return filament and ground mark contrast |
| [mechanics/counter/trajectory-reversal](../../castables/handoff/final-48/trajectory-reversal.jpg) | — | 0.00% | Return filament and ground mark contrast |
| [mechanics/stance/the-elderwild-avatar](../../castables/handoff/expansion-forty-five/the-elderwild-avatar.jpg) | — | 0.00% | Silhouette and filament separation |
| [mechanics/stance/titan-of-the-deep-strata](../../castables/handoff/mechanics-review/titan-of-the-deep-strata.jpg) | — | 0.00% | Silhouette and filament separation |
| [mechanics/weave/penumbra-web](../../castables/handoff/expansion-forty-five/penumbra-web.jpg) | — | 0.00% | Raised strand spine and darker shoulders |
| [mechanics/weave/prismatic-cathedral](../../castables/handoff/mechanics-review/prismatic-cathedral.jpg) | — | 0.00% | Raised strand spine and darker shoulders |
| [mechanics/weave/tectonic-triangulation](../../castables/handoff/mechanics-review/tectonic-triangulation.jpg) | — | 0.00% | Raised strand spine and darker shoulders |
| [mechanics/worldshape/blight-territory](../../castables/handoff/expansion-forty-five/blight-territory.jpg) | — | 0.00% | Element-specific aim pattern and pulse cue |
| [mechanics/worldshape/continental-uprising](../../castables/handoff/mechanics-review/continental-uprising.jpg) | — | 0.00% | Element-specific aim pattern and pulse cue |
| [mechanics/worldshape/primeval-reclamation](../../castables/handoff/expansion-forty-five/primeval-reclamation.jpg) | — | 0.00% | Element-specific aim pattern and pulse cue |
| [mechanics/worldshape/the-scorched-kingdom](../../castables/handoff/mechanics-review/the-scorched-kingdom.jpg) | — | 0.00% | Element-specific aim pattern and pulse cue |
