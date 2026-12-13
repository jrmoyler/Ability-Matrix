# Arena mutation review

The live engine recorded 43 successful triggers and three partial transmutations. The two samples per mutation show the arena one and six simulation ticks after its first successful or partial trigger. [Trigger records](records.json) include the shipped carrier, partner if any, condition, mutation result, arena focus and file names. The clock runs at 30 Hz. Frame links are labelled with the mutation engine tick.

The capture uses the production sandbox, the live mutation engine, the arena combat manager, Genesis and Catalyst. The harness spawns shipped carrier genomes directly, positions the actors, then advances combat and presentation on fixed ticks. It seeds the environmental and contact scenarios from the mutation probes. Rime Dendrite has a 7 m range for the end-of-travel trigger. For both blood scenarios, the harness submits a 0.55 damage hit attributed to the carrier on tick eight and checks that the combat manager committed it. The engine still evaluates the mutation conditions. No mutation result is injected.

Each pair uses a fixed camera. Most views center on the triggering body. The revised Absolution, Orbital Capture and Terminal Velocity samples use a wider side view to include the owner and travel path. For those three pairs, changes in apparent size and framing also reflect that camera adjustment. The trigger records include the revised camera positions. Chromium uses SwiftShader with 384 × 224 output and a 512-pixel sun shadow map. These samples test the resulting arena effect. They omit manual input, vendor animation, normal camera tracking, continuous playback, cancellation and physical-device performance. A successful trigger alone gives no visual grade.

To reproduce, build the sandbox and run `node tools/capture-arena-mutations.mjs` from the repository root with Playwright available. Set `CHROMIUM_PATH` for a custom executable or `CAPTURE_DIST_DIR` for a custom build. Append individual IDs to rerun selected cases.

## Before and after

Each sheet pairs the two earlier samples on the left with revised samples at the same ticks on the right. The raw links below open the revised frames.

[Fire to lightning](comparison-1.jpg) · [Water to crystal](comparison-2.jpg) · [Wind to nature](comparison-3.jpg) · [Poison to holy](comparison-4.jpg) · [Cosmic to shadow](comparison-5.jpg) · [Void to arcane](comparison-6.jpg) · [Illusion to motion](comparison-7.jpg) · [Tech and force](comparison-8.jpg)

## Recommendations

- Check Leader Fork against wet ground and Confluence against the caster at the default gameplay zoom. Their overlapping colors or silhouettes still compete.
- Repeat the three wider shots with the standard gameplay camera. For Orbital Capture, extend playback through a full revolution to check the transition from the returning projectile to the orbit.
- Verify that both blood mutations trigger through ordinary player input as well as these attributed combat events. Recheck the revised effects at full speed, with reduced motion and on a physical phone before assigning numerical scores.

| Mutation | Trigger tick | Samples | Comparison |
|---|---|---|---|
| `fire/ignition-front` | 5 | [6](fire-ignition-front-6.webp) · [11](fire-ignition-front-11.webp) | The lower glow restores the orange blade’s top edge. The staggered flame teeth still read as a moving front. |
| `fire/fuel-draft` | 3 | [4](fire-fuel-draft-4.webp) · [9](fire-fuel-draft-9.webp) | The red field is now separate from the gold braid. Tighter intake arcs leave the actors’ heads clear. |
| `frost/rime-dendrite` | 20 | [21](frost-rime-dendrite-21.webp) · [26](frost-rime-dendrite-26.webp) | The raised center remains bright, but six spokes read clearly as the lattice develops. |
| `frost/hygroscopic-bloom` | 1 | [2](frost-hygroscopic-bloom-2.webp) · [7](frost-hygroscopic-bloom-7.webp) | A new inner frost ring expands visibly between ticks. The near edge still extends past the frame. |
| `storm/arc-relay` | 2 | [3](storm-arc-relay-3.webp) · [8](storm-arc-relay-8.webp) | The node keeps more violet detail and the thin white arc remains easy to follow. |
| `storm/leader-fork` | 1 | [2](storm-leader-fork-2.webp) · [7](storm-leader-fork-7.webp) | The three branches still compete with the brighter speckled terrain. Darken the ground directly beneath them. |
| `water/undertow-recall` | 15 | [16](water-undertow-recall-16.webp) · [21](water-undertow-recall-21.webp) | The teal body is less luminous. Its small hook and droplets still identify the turn. |
| `water/confluence` | 1 | [2](water-confluence-2.webp) · [7](water-confluence-7.webp) | The two smaller lobes now sit farther apart. The caster still overlaps the ice center. |
| `earth/ballast-roll` | 6 | [7](earth-ballast-roll-7.webp) · [12](earth-ballast-roll-12.webp) | The gold stone’s edges are clearer, and the intermittent dry trail remains visible beneath it. |
| `earth/mudslide` | 1 | [2](earth-mudslide-2.webp) · [7](earth-mudslide-7.webp) | Teal tracks now distinguish the wet slide from Ballast Roll. The two bright rails look unusually straight for flowing mud. |
| `crystal/facet-split` | 23 | [24](crystal-facet-split-24.webp) · [29](crystal-facet-split-29.webp) | Reduced glow helps distinguish the four satellites. Their individual footprints remain visible. |
| `crystal/harmonic-lattice` | 1 | [2](crystal-harmonic-lattice-2.webp) · [7](crystal-harmonic-lattice-7.webp) | The new peaked violet outline makes the cage easier to identify beyond the caster’s shoulder. |
| `wind/shear-vortex` | 4 | [5](wind-shear-vortex-5.webp) · [10](wind-shear-vortex-10.webp) | Smooth circular turns replace the angular mint spiral. The fading tail still gives a clear direction. |
| `wind/carrier-current` | 1 | [2](wind-carrier-current-2.webp) · [7](wind-carrier-current-7.webp) | A warmer rim and smoother curls separate the wind from the deposit. The first curl still crosses the caster. |
| `sound/standing-wave` | 20 | [21](sound-standing-wave-21.webp) · [26](sound-standing-wave-26.webp) | The translucent pink arches retain clear edges and the central wave is easier to separate from the outer rings. |
| `sound/echo-choir` | 1 | [2](sound-echo-choir-2.webp) · [7](sound-echo-choir-7.webp) | The smaller echo now separates from the caster earlier. The wide floor rings remain distinct. |
| `nature/rootbound-anchor` | 1 | [2](nature-rootbound-anchor-2.webp) · [7](nature-rootbound-anchor-7.webp) | The roots appear earlier and extend farther from the boots. The green canopy still intersects the torso. |
| `nature/symbiosis` | 1 | [2](nature-symbiosis-2.webp) · [7](nature-symbiosis-7.webp) | The two outer nodes move farther apart, giving the central spiral a cleaner silhouette. |
| `poison/corrosive-decay` | 20 | [21](poison-corrosive-decay-21.webp) · [26](poison-corrosive-decay-26.webp) | Distinct purple pits open within the poison pool. Their small bubbles now read separately from the perimeter. |
| `poison/miasma` | 3 | [4](poison-miasma-4.webp) · [9](poison-miasma-9.webp) | Clearing the washed-out fog restores the distant silhouettes. The white ribbons still cross the far edge. |
| `light/sightline-lock` | 3 | [4](light-sightline-lock-4.webp) · [9](light-sightline-lock-9.webp) | Golden brackets, an overhead marker and a continuous beam identify the left target in both frames. The earlier glare no longer hides the line. |
| `light/lens-focus` | 3 | [4](light-lens-focus-4.webp) · [9](light-lens-focus-9.webp) | The narrow golden beam still meets the lit patch at a clear diagonal. The change is subtle. |
| `holy/consecration-chorus` | 1 | [2](holy-consecration-chorus-2.webp) · [7](holy-consecration-chorus-7.webp) | The halo and thin spokes now resolve against the darker ground. First contact still overlaps the caster. |
| `holy/absolution` | 2 | [3](holy-absolution-3.webp) · [8](holy-absolution-8.webp) | A blue line connects the purple body to the newly marked caster on the right at tick 3. The link is gone at tick 8 following impact on tick 5. |
| `cosmic/orbital-capture` | 18 | [19](cosmic-orbital-capture-19.webp) · [24](cosmic-orbital-capture-24.webp) | The caster and dotted orbit ring now stay in view as the cluster moves toward them. The two samples show the return but end before a full orbit. |
| `cosmic/stellar-ignition` | 21 | [22](cosmic-stellar-ignition-22.webp) · [27](cosmic-stellar-ignition-27.webp) | Reduced central glare reveals individual gold orbital paths and the rear actors. The field rim still exceeds the view. |
| `gravity/lensing-topology` | 10 | [11](gravity-lensing-topology-11.webp) · [16](gravity-lensing-topology-16.webp) | The darker center separates the radial marks and improves the contrast of the three actors. |
| `gravity/accretion-merge` | 1 | [2](gravity-accretion-merge-2.webp) · [7](gravity-accretion-merge-7.webp) | Longer red and gold curves show two incoming paths. The flame still hides part of the caster early. |
| `shadow/umbral-slip` | 6 | [7](shadow-umbral-slip-7.webp) · [12](shadow-umbral-slip-12.webp) | The purple shell is dimmer. Its thin outline separates from the ground ring but the core is barely visible. |
| `shadow/umbral-siphon` | 4 | [5](shadow-umbral-siphon-5.webp) · [10](shadow-umbral-siphon-10.webp) | A larger luminous intake spiral now distinguishes this from Umbral Slip early. That cue disappears by the second sample. |
| `void/hollow-conversion` | 1 | [2](void-hollow-conversion-2.webp) · [7](void-hollow-conversion-7.webp) | The deeper purple interior helps the crossed loops read as two different forms. The later body still overlaps the dummy. |
| `void/entropic-sink` | 1 | [2](void-entropic-sink-2.webp) · [7](void-entropic-sink-7.webp) | The new violet bridge joins the stationary intake and the travelling flame, clarifying their relationship. |
| `blood/sanguine-apotheosis` | 20 | [21](blood-sanguine-apotheosis-21.webp) · [26](blood-sanguine-apotheosis-26.webp) | The central target is now visible from the first sample. Floor veins stay readable around its feet. |
| `blood/hemophage` | 8 | [9](blood-hemophage-9.webp) · [14](blood-hemophage-14.webp) | The softer rose body reveals inner strands. It still passes directly over the target on the first sample. |
| `arcane/rune-amplifier` | 1 | [2](arcane-rune-amplifier-2.webp) · [7](arcane-rune-amplifier-7.webp) | New forked glyphs remain visible beneath the flame through both samples. |
| `arcane/spell-weave` | 3 | [4](arcane-spell-weave-4.webp) · [9](arcane-spell-weave-9.webp) | Reduced teal haze lets the radial weave and the three actors read separately against the pool. |
| `illusion/mirror-decoys` | 5 | [6](illusion-mirror-decoys-6.webp) · [11](illusion-mirror-decoys-11.webp) | The pink decoys remain soft at the split. Slightly dimmer centers help separate the wide fan in the later sample. |
| `illusion/misdirection` | 2 | [3](illusion-misdirection-3.webp) · [8](illusion-misdirection-8.webp) | A thicker dashed line makes the redirected path clear, although it now approaches the flame in brightness. |
| `time/rewind-loop` | 8 | [9](time-rewind-loop-9.webp) · [14](time-rewind-loop-14.webp) | The clock rings are clearer beneath the gold core. The first frame still hides much of the caster. |
| `time/temporal-decay` | 1 | [2](time-temporal-decay-2.webp) · [7](time-temporal-decay-7.webp) | A new segmented dial loses teeth between the two samples, making the lost lifetime much easier to read. |
| `motion/terminal-velocity` | 5 | [6](motion-terminal-velocity-6.webp) · [11](motion-terminal-velocity-11.webp) | The side view holds the caster and spear in both frames. The pressure arc opens around the tip as the bright trail lengthens. |
| `motion/ricochet` | 1 | [2](motion-ricochet-2.webp) · [7](motion-ricochet-7.webp) | The dimmer core reveals the angular return markers. The body clears the actor in the second sample. |
| `tech/smart-seeker` | 2 | [3](tech-smart-seeker-3.webp) · [8](tech-smart-seeker-8.webp) | The cyan brackets and segmented path identify the left target at tick 3. The engine records impact on that target at tick 5, explaining why the marker has cleared by tick 8. |
| `tech/drone-fabrication` | 1 | [2](tech-drone-fabrication-2.webp) · [7](tech-drone-fabrication-7.webp) | Both wireframe cubes now stand out from the speckled ground even when the caster overlaps the nearer one. |
| `force/kinetic-bulwark` | 19 | [20](force-kinetic-bulwark-20.webp) · [25](force-kinetic-bulwark-25.webp) | The pale wall and its individual fins remain clear. The distant actors still provide little scale at the end of the cast. |
| `force/overpressure` | 11 | [12](force-overpressure-12.webp) · [17](force-overpressure-17.webp) | The center flare is small enough to retain all three silhouettes. The later target ring separates from the expanding edge. |
