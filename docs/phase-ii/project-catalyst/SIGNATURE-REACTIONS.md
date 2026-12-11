# Signature reactions

Catalyst defines three directed contacts per canonical element. “Resident” is the first input in sequential mode. “Arrival” is the second. Both reagents must meet the listed intensity threshold. Additional environmental requirements use normalized Genesis channels. The counter column gives the inhibitor that prevents activation when supplied in the contact context. Product IDs are stable across replays. Registry IDs take the form `catalyst:<resident>:<product>`.

Combat columns describe requests to the host combat resolver. Its target eligibility, protection and ownership checks determine the final combat result. The channel column gives the configured signed coefficient. The propagation column lists the maximum depth and inter-hop delay in ticks for a compatible connected region. All durations use simulation ticks. Cancellation, suppression and simulation limits can end a product earlier.

| Resident | Arrival | Behavior | Product ID | Family | Minimum intensity | Additional requirement | Combat request | Channel coefficient | Counter | Lifetime | Propagation | Visual form |
|---|---|---|---|---|---:|---|---|---|---|---:|---|---|
| fire | earth | Kiln Rib | kiln-rib | synthesis | 0.25 | — | shield | stability +0.24 | water | 48 | local | fused buttress |
| fire | light | Ash Shutter | ash-shutter | inhibition | 0.2 | — | interruption | concentration -0.32 | water | 27 | local | carbon louvers |
| fire | nature | Wick Bridge | wick-bridge | cascade | 0.12 | — | damage | temperature +0.26 | water | 30 | 2 hops / 3 ticks | glowing wick braid |
| frost | crystal | Needle Seam | needle-seam | phase-transition | 0.28 | — | shield | density +0.19 | fire | 60 | local | interlocking facets |
| frost | motion | Cold Bearing | cold-bearing | inhibition | 0.2 | — | status (chilled) | viscosity +0.37 | fire | 27 | local | locked rollers |
| frost | wind | Hoar Ladder | hoar-ladder | propagation | 0.12 | — | status (chilled) | temperature -0.21 | fire | 33 | 4 hops / 1 ticks | rimed feather ladder |
| storm | tech | Coil Heart | coil-heart | catalysis | 0.18 | — | shield | conductivity +0.24 | earth | 40 | local | wound copper coil |
| storm | arcane | Grounding Comb | grounding-comb | neutralization | 0.22 | — | interruption | resonance -0.32 | earth | 15 | local | forked corona teeth |
| storm | water | Stepping Arc | stepping-arc | propagation | 0.12 | — | damage | conductivity +0.29 | earth | 33 | 4 hops / 1 ticks | hopping leader filaments |
| water | light | Tide Lens | tide-lens | synthesis | 0.25 | — | status (illuminated) | concentration +0.22 | frost | 48 | local | convex water lens |
| water | force | Brake Basin | brake-basin | displacement | 0.24 | — | displacement | pressure -0.31 | frost | 21 | local | folded hydraulic baffle |
| water | nature | Capillary Stitch | capillary-stitch | propagation | 0.12 | moisture ≥ 0.18 | status (wet) | moisture +0.27 | frost | 33 | 4 hops / 1 ticks | branching meniscus |
| earth | force | Vault Keystone | vault-keystone | synthesis | 0.25 | — | shield | stability +0.31 | wind | 48 | local | compression arch |
| earth | motion | Scree Brake | scree-brake | displacement | 0.24 | — | displacement | density +0.21 | wind | 21 | local | angled scree chute |
| earth | sound | Fault Zipper | fault-zipper | cascade | 0.12 | — | damage | stability -0.28 | wind | 30 | 2 hops / 3 ticks | offset basalt teeth |
| crystal | sound | Facet Register | facet-register | resonance | 0.25 | resonance ≥ 0.22 | shield | resonance +0.31 | force | 45 | local | tuned facet bank |
| crystal | light | Split Prism | split-prism | decomposition | 0.3 | — | displacement | concentration -0.24 | force | 18 | local | cleaved triangular prisms |
| crystal | earth | Seed Lattice | seed-lattice | propagation | 0.12 | — | status (refracting) | density +0.26 | force | 33 | 4 hops / 1 ticks | dendritic seed nodes |
| wind | gravity | Lift Pocket | lift-pocket | phase-transition | 0.28 | — | displacement | pressure +0.25 | earth | 60 | local | folded airfoil |
| wind | poison | Scent Shear | scent-shear | displacement | 0.24 | — | displacement | contamination -0.33 | earth | 21 | local | swept vapor sheets |
| wind | motion | Draft Stair | draft-stair | propagation | 0.12 | — | displacement | pressure +0.18 | earth | 33 | 4 hops / 1 ticks | staggered pressure fins |
| sound | holy | Choir Lock | choir-lock | resonance | 0.25 | resonance ≥ 0.2 | shield | resonance +0.27 | void | 45 | local | paired organ reeds |
| sound | storm | Null Beat | null-beat | neutralization | 0.22 | — | interruption | resonance -0.28 | void | 15 | local | opposed wave crests |
| sound | crystal | Echo Bridge | echo-bridge | cascade | 0.12 | resonance ≥ 0.18 | status (resonating) | resonance +0.21 | void | 30 | 2 hops / 3 ticks | struck tuning forks |
| nature | blood | Sap Splint | sap-splint | synthesis | 0.25 | — | shield | stability +0.32 | fire | 48 | local | vascular bark splint |
| nature | poison | Root Sieve | root-sieve | inhibition | 0.2 | — | status (entangled) | contamination -0.3 | fire | 27 | local | woven root sieve |
| nature | motion | Burr Line | burr-line | propagation | 0.12 | — | status (entangled) | viscosity +0.22 | fire | 33 | 4 hops / 1 ticks | barbed seed chain |
| poison | shadow | Venom Ink | venom-ink | synthesis | 0.25 | — | status (poisoned) | concentration +0.28 | holy | 48 | local | ink sacs |
| poison | blood | Nerve Latch | nerve-latch | inhibition | 0.2 | concentration ≥ 0.2 | interruption | stability -0.22 | holy | 27 | local | barbed toxin latch |
| poison | water | Bloom Blister | bloom-blister | saturation | 0.15 | — | damage | contamination +0.24 | holy | 63 | local | swelling membrane cells |
| light | tech | Sightline | sightline | catalysis | 0.18 | — | status (illuminated) | concentration +0.31 | shadow | 40 | local | parallel aperture slats |
| light | illusion | Truth Seam | truth-seam | decomposition | 0.3 | — | interruption | stability -0.31 | shadow | 18 | local | separated spectral strips |
| light | crystal | Mirror Relay | mirror-relay | propagation | 0.12 | — | damage | resonance +0.2 | shadow | 33 | 4 hops / 1 ticks | pivoting mirror leaves |
| holy | force | Oath Stitch | oath-stitch | amplification | 0.34 | — | shield | stability +0.3 | void | 36 | local | gilded sutures |
| holy | poison | Absolution | absolution | neutralization | 0.22 | — | status (sanctified) | contamination -0.36 | void | 15 | local | peeling tarnish scales |
| holy | light | Votive Chain | votive-chain | cascade | 0.12 | stability ≥ 0.22 | shield | stability +0.18 | void | 30 | 2 hops / 3 ticks | successive votive flames |
| cosmic | gravity | Binary Anchor | binary-anchor | resonance | 0.25 | — | displacement | density +0.27 | time | 45 | local | binary orbit trails |
| cosmic | light | Eclipse Shunt | eclipse-shunt | inhibition | 0.2 | — | interruption | concentration -0.26 | time | 27 | local | crossing occultation discs |
| cosmic | fire | Meteor Script | meteor-script | cascade | 0.12 | temperature ≥ 0.18 | damage | temperature +0.22 | time | 30 | 2 hops / 3 ticks | staggered falling cinders |
| gravity | earth | Mass Collar | mass-collar | amplification | 0.34 | — | shield | density +0.35 | force | 36 | local | stacked compression collars |
| gravity | motion | Vector Well | vector-well | displacement | 0.24 | — | displacement | pressure +0.23 | force | 21 | local | curved vector channels |
| gravity | cosmic | Tidal Pinion | tidal-pinion | propagation | 0.12 | — | displacement | density +0.19 | force | 33 | 4 hops / 1 ticks | rotating tidal lobes |
| shadow | illusion | Penumbra Fold | penumbra-fold | synthesis | 0.25 | — | status (obscured) | stability +0.22 | light | 48 | local | pleated shadow curtain |
| shadow | tech | Blind Contact | blind-contact | inhibition | 0.2 | — | interruption | concentration -0.27 | light | 27 | local | blacked sensor shutters |
| shadow | nature | Ink Trellis | ink-trellis | propagation | 0.12 | — | status (obscured) | concentration +0.23 | light | 33 | 4 hops / 1 ticks | branching ink tendrils |
| void | force | Hollow Rivet | hollow-rivet | phase-transition | 0.28 | — | shield | pressure -0.25 | holy | 60 | local | hollow pinned seams |
| void | arcane | Rune Erasure | rune-erasure | neutralization | 0.22 | — | interruption | resonance -0.34 | holy | 15 | local | missing glyph segments |
| void | gravity | Lacuna Train | lacuna-train | cascade | 0.12 | — | displacement | density -0.24 | holy | 30 | 2 hops / 3 ticks | linked negative cavities |
| blood | earth | Marrow Braid | marrow-braid | synthesis | 0.25 | — | shield | stability +0.26 | frost | 48 | local | bone and vascular braid |
| blood | water | Clot Gate | clot-gate | inhibition | 0.2 | — | status (bleeding) | viscosity +0.34 | frost | 27 | local | thickening fibrin gate |
| blood | sound | Pulse Suture | pulse-suture | propagation | 0.12 | resonance ≥ 0.18 | status (bleeding) | resonance +0.2 | frost | 33 | 4 hops / 1 ticks | pulsing bifurcated vein |
| arcane | crystal | Rune Doubler | rune-doubler | amplification | 0.34 | resonance ≥ 0.2 | shield | resonance +0.33 | void | 36 | local | nested crystal glyphs |
| arcane | holy | Unbinding | unbinding | decomposition | 0.3 | — | interruption | stability -0.25 | void | 18 | local | unraveling ligatures |
| arcane | tech | Relay Script | relay-script | cascade | 0.12 | — | damage | conductivity +0.18 | void | 30 | 2 hops / 3 ticks | circuit runes |
| illusion | time | Afterimage Loom | afterimage-loom | synthesis | 0.25 | — | status (deceived) | resonance +0.22 | light | 48 | local | offset woven profiles |
| illusion | motion | False Bearing | false-bearing | displacement | 0.24 | — | displacement | stability -0.2 | light | 21 | local | reversed track impressions |
| illusion | sound | Whisper Copy | whisper-copy | propagation | 0.12 | — | status (deceived) | resonance +0.17 | light | 33 | 4 hops / 1 ticks | repeating whisper masks |
| time | earth | Dwell Anchor | dwell-anchor | catalysis | 0.18 | — | shield | stability +0.29 | arcane | 40 | local | sediment time bands |
| time | storm | Interval Lock | interval-lock | inhibition | 0.2 | — | interruption | volatility -0.3 | arcane | 27 | local | stalled arc segments |
| time | motion | Seconds Hand | seconds-hand | cascade | 0.12 | — | status (delayed) | resonance +0.19 | arcane | 30 | 2 hops / 3 ticks | stepped escapement teeth |
| motion | tech | Flywheel | flywheel | amplification | 0.34 | — | displacement | pressure +0.32 | gravity | 36 | local | weighted flywheel spokes |
| motion | force | Glancing Track | glancing-track | displacement | 0.24 | — | displacement | pressure -0.29 | gravity | 21 | local | banked deflection rails |
| motion | wind | Slipstream | slipstream | propagation | 0.12 | — | displacement | pressure -0.18 | gravity | 33 | 4 hops / 1 ticks | peeling wake ribbons |
| tech | storm | Bus Coupler | bus-coupler | catalysis | 0.18 | conductivity ≥ 0.25 | shield | conductivity +0.32 | water | 40 | local | interleaved bus bars |
| tech | illusion | Phase Scrambler | phase-scrambler | inhibition | 0.2 | — | interruption | resonance -0.26 | water | 27 | local | misaligned phase plates |
| tech | crystal | Trace Via | trace-via | propagation | 0.12 | conductivity ≥ 0.2 | damage | conductivity +0.2 | water | 33 | 4 hops / 1 ticks | etched conductor vias |
| force | crystal | Rivet Plane | rivet-plane | phase-transition | 0.28 | — | shield | density +0.24 | void | 60 | local | riveted force panels |
| force | gravity | Impulse Sink | impulse-sink | neutralization | 0.22 | — | interruption | pressure -0.35 | void | 15 | local | telescoping dampers |
| force | earth | Pressure Key | pressure-key | saturation | 0.15 | — | displacement | pressure +0.24 | void | 63 | local | depressed pressure keys |

## Family behavior and accounting

Each operator returns a deterministic material balance. Energy transfer is incoming intensity times the signature transfer coefficient. Local product energy and routed energy have separate balances. Amplification and resonance record gain against a resident reserve. Saturation records carried exposure as gain when it discharges. Decomposition divides available energy among its constituent products.

| Family | Contact result |
|---|---|
| Synthesis | Converts available material into a single product, with yield limited by the weakest quantity. |
| Decomposition | Splits one local energy budget across a primary material and a constituent residue. |
| Catalysis | Generates a product while leaving the measured catalyst dose available. |
| Inhibition | Reduces target intensity in proportion to incoming energy. |
| Amplification | Draws up to one quarter of the available resident intensity, capped at unit output. |
| Neutralization | Removes matching quantities of transferred energy and target intensity. |
| Phase transition | Reports the converted fraction of the substrate and yields a persistent material with a finite lifetime. |
| Propagation | Retains 35% of transferred energy locally and makes 65% available to connected regions. |
| Saturation | Accumulates exposure below 0.65; discharges once upon reaching the threshold. |
| Resonance | Draws from the resident reserve in proportion to available resonance, bounded by room in the output. |
| Displacement | Debits the displaced fraction from the resident and requests a host-resolved impulse. |
| Cascade | Retains 55% locally and assigns 45% to a delayed secondary front. |

Run `node --test tests/catalyst-signatures.test.mjs` for 69 directed contact scenarios, 12 isolated family balances, the roster check and the saturation discharge check. These scenarios verify simulation outcomes and product lifetime. Visual inspection belongs to the separate scorecard.
