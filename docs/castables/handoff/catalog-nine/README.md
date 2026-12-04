# Ability Matrix catalog review

Coverage follows the live base, expansion and mechanic catalogs on this branch. Each name links to the reviewed gameplay sequence. The row number locates that cast on its sheet.

The [45-entry expansion review](../expansion-forty-five/README.md) covers the preceding wave. The [final 48 mechanic reviews](../final-48/README.md) link the Cast and manual Arm gameplay for each new move.

## Results

| Pack | Reviewed | At least 9 | Lowest | Highest |
|---|---:|---:|---:|---:|
| [atlas](#atlas) | 10 | 10 | 9.0 | 9.3 |
| [casting](#casting) | 9 | 9 | 9.1 | 9.5 |
| [codex](#codex) | 152 | 152 | 9.0 | 9.5 |
| [collective](#collective) | 12 | 12 | 9.0 | 9.5 |
| [handcast](#handcast) | 9 | 9 | 9.0 | 9.5 |
| [linear](#linear) | 6 | 6 | 9.0 | 9.4 |
| [linear-ext](#linear-ext) | 10 | 10 | 9.0 | 9.6 |
| [linear-extended](#linear-extended) | 10 | 10 | 9.0 | 9.5 |
| [matrix-expansion](#matrix-expansion) | 58 | 58 | 9.0 | 9.3 |
| [matrix-new](#matrix-new) | 12 | 12 | 9.0 | 9.4 |
| [mechanics](#mechanics) | 115 | 115 | 9.0 | 9.7 |
| [vfx-shots](#vfx-shots) | 10 | 10 | 9.1 | 9.6 |
| [vfx-shots-2](#vfx-shots-2) | 10 | 10 | 9.1 | 9.6 |

**423 of 423** met the visual review threshold. The lowest individual judgment was 9.0/10.

## Review conditions

The desktop review considers silhouette, motion, material, impact and target readability. Standard castable sheets show three target dummies from an 8 m camera, with 480 × 300 source frames, fixed 30 Hz simulation and 512 px shadows. The VFX Shots sheets include the browser’s composited effect layer. Scores are editorial judgments. The standard capture tool exercises aim and cast, buff activation or summon deployment in the sandbox. The earlier mechanic sheets include solo and crowded views. Each final-wave sheet records a trigger and payoff for both Cast and manual Arm. Thirty mechanic sheets carry forward from PR #28 and Stormground was recaptured. A physical-phone performance grade requires hardware measurements.

Catalog accounting includes 308 live castables and 115 mechanics. The base catalog separately lists seven archived entries and eleven movement or pack controls. These have no castable grade.

The [machine-readable scorecard](scorecard.json) includes each UID and the SHA-256 of its reviewed sheet.

## Reproducing a cast

Install the root and sandbox dependencies, build the sandbox, and make Playwright with Chromium available. Use the frame numbers listed on the sheet. For example, the following command captures Sand Djinn through its falling debris and dust.

```sh
node tools/capture-standard-catalog.mjs /tmp/matrix-review vfx-shots/djinn --dist --frames=18,60,98,142
```

## Next validation

Profile a crowded fight on the Galaxy A15 and measure frame times during overlapping effects. Start with Nova Beam, Arc Relay and Vortex Bell, where the visual pass reduced overlapping light at contact. Use the linked desktop frames as references when checking target visibility with touch controls.

## atlas

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Dawn Sanctuary](../standard-review/atlas-01.jpg) | 4 | 9.0 | The illuminated field widens around the standing group. Its leafy perimeter stays visible when the pale green light rises from the center. |
| [Vector Chakram](../standard-review/atlas-02.jpg) | 2 | 9.0 | The sweeping gold crescent travels beyond its first contact and leaves distinct rotating loops. The outermost returning arc frames the caster. |
| [Arc Relay](../standard-review/atlas-01.jpg) | 1 | 9.1 | Electrical tethers connect the rising blue cages before their points splay around the white discharge. Two grounding rings and separate steel prongs survive into the cooling frame. |
| [Parallax Blink](../standard-review/atlas-01.jpg) | 3 | 9.1 | A segmented metallic rim gives the twin violet gates depth. The nearer gate expands in the last sample while the offset rim remains visible behind it. |
| [Stillpoint](../standard-review/atlas-02.jpg) | 4 | 9.2 | Angled pieces rise from an open ring into a violet half-dome. Its shaded, translucent faces preserve the silhouette of the group inside. |
| [Aegis Reversal](../standard-review/atlas-02.jpg) | 3 | 9.3 | Airborne blue shield plates assemble into a legible segmented disc. The brighter concentric response travels across its face without hiding its rim. |
| [Chrono Recall](../standard-review/atlas-01.jpg) | 2 | 9.3 | The gold afterimages stand on successive time rings. As the body returns, the warm trail separates from the cooler silhouettes left behind. |
| [Hall of Echoes](../standard-review/atlas-02.jpg) | 1 | 9.3 | Separate mirror panels rise behind the floor dial. One face catches a gold silhouette while translucent figures repeat across the purple interior. |
| [Polarity Garden](../standard-review/atlas-01.jpg) | 5 | 9.3 | Red and blue fixtures detach, descend, and settle onto individual marked circles. Contrasting vertical streaks reveal where each unit discharges. |
| [Prism Refractor](../standard-review/atlas-02.jpg) | 5 | 9.3 | The striped front and split teal edges define a solid prism before its spectrum lights up. Projected floor rings make the point of arrival clear. |

## casting

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Chains of Penance](../standard-review/casting-01.jpg) | 2 | 9.1 | Dark chains stretch from the trapped group to separate hanging gold seals. Their angles tighten before the seals vanish and the floor mark persists. |
| [Astral Tome](../standard-review/casting-02.jpg) | 1 | 9.2 | The hovering book resolves above the marked blue dial. Its orbit lines build around a white central light while the square binding remains visible below. |
| [Starbreaker Lance](../standard-review/casting-02.jpg) | 3 | 9.2 | The caster-side rings line up with a second circular mark at the target. The bright contact collapses first, leaving the fine gold aiming dial visible in the fade. |
| [Amethyst Verdict](../standard-review/casting-01.jpg) | 5 | 9.4 | A set of pink seals places separate faceted stones around the target. They lift clear of their mounts before the crystals collapse into sparks. |
| [Stormheart Gyroscope](../standard-review/casting-01.jpg) | 4 | 9.4 | A violet shaft reveals a brass gimbal over a finely marked dial. The axis tilts as its core brightens and the outer floor ring flashes. |
| [Abyssal Maw](../standard-review/casting-01.jpg) | 1 | 9.5 | Two submerged pools frame the opponents. The shark breaches the left pool, and the splash in the right leaves a short-lived ring of foam. |
| [Astral Fang](../standard-review/casting-02.jpg) | 4 | 9.5 | Opalescent portals bracket the group, and a pale wolf lunges horizontally from one mouth. Ground rings linger individually after the animal and portals disappear. |
| [Dragonfire Circle](../standard-review/casting-01.jpg) | 3 | 9.5 | The red telegraph precedes the dragon’s diving pass. Its wings bank over the opponents while the sustained breath traces a curved, burning perimeter across the floor. |
| [Wildroot Reliquary](../standard-review/casting-02.jpg) | 2 | 9.5 | Thorny green branches meet overhead to form an arch around the targets. A translucent teal membrane fills it and frames a suspended defender. |

## codex

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Acid Choir](../standard-review/codex-09.jpg) | 3 | 9.0 | Rippling liquid walls around a singing central bulb expand into separate concentric crests. Dark green troughs and bodies are visible at impact, with dense yellow foam at the final peak. |
| [Avalanche Wake](../standard-review/codex-01.jpg) | 3 | 9.0 | The snow front rolls across the lane in separate blue-grey billows, a compression ring marks contact, and a granular strip with scattered boulders remains. The peak is still dense. |
| [Ball Lightning](../standard-review/codex-04.jpg) | 5 | 9.0 | The charged white core stays compact while violet arcs branch out toward the target; during discharge its central detail briefly merges. |
| [Briar Cathedral](../standard-review/codex-08.jpg) | 4 | 9.0 | Thorned green pillars lean inward around a dark opening, making the transition to a cage legible. The roots read better than the crown at the close camera angle. |
| [Caustic Lance](../standard-review/codex-19.jpg) | 3 | 9.0 | The tilted green lens has an identifiable gold rim and casts a thin zigzag path beneath it. The bright edge holds its profile through the linger, though the far bodies overlap it. |
| [Dust Devil March](../standard-review/codex-08.jpg) | 2 | 9.0 | Several ochre funnels travel with separate feet and open paths between them. Their crowns extend above the standard close camera, while their bases and movement remain clear. |
| [Facet Volley](../standard-review/codex-17.jpg) | 1 | 9.0 | Distinct points pick out a diagonal path through the crystal cluster. The purple smoke clears to reveal the terminal burst of short facets, though the near clusters overlap from behind. |
| [False Floor](../standard-review/codex-26.jpg) | 3 | 9.0 | A faint grid under the targets gives way to a sharply cut opening, with tiled walls and a black center. The airborne bodies and small rim fractures keep the simple trap readable. |
| [Filament Volley](../standard-review/codex-20.jpg) | 1 | 9.0 | A braided orange line connects the volley, with individual turns of filament and a pointed end visible as the glow subsides. The coils overlap at the far end. |
| [Glass Tide](../standard-review/codex-06.jpg) | 4 | 9.0 | Glass gathers in an upright wave, surges over the impact rings, then scatters into discrete reflective chips. The crest briefly blends with the ring at impact. |
| [Glyph Barrage](../standard-review/codex-04.jpg) | 1 | 9.0 | Stacked violet seals and a dark tablet rise on separate planes, then the column thins around its last mark. The final column reads more faintly at distance. |
| [Halo Guillotine](../standard-review/codex-10.jpg) | 3 | 9.0 | A horizontal gold ring turns into a vertical blade, then the strike leaves straight burning grooves inside a circular falloff. The hottest hinge briefly reads as solid white. |
| [Harmonic Reed](../standard-review/codex-08.jpg) | 3 | 9.0 | The pitched reed tips stand at different heights above the ground ripples, and the translucent final shell reveals their bodies. The clustered horizontal interference rings still overlap. |
| [Hoarfrost Mirror](../standard-review/codex-05.jpg) | 3 | 9.0 | The upright arch retains an open center through the throw, with a spiked crystalline rim and a separate ground ring. The peak still briefly outshines the dummies behind it. |
| [Hollow Volley](../standard-review/codex-24.jpg) | 4 | 9.0 | A line of silver-tipped projectiles runs along violet-edged hollows. After impact, the separate lips and deep centers remain visible along the entire firing lane. |
| [Ley Whip](../standard-review/codex-25.jpg) | 4 | 9.0 | Alternating black plates and bright violet joints trace a zigzag from the caster to the targets. The joints remain visible after the pale tip flashes disperse. |
| [Mass Lance](../standard-review/codex-22.jpg) | 5 | 9.0 | The long copper point and guard remain readable above a dense dark base; the impact fans out an amber floor mark as the struck bodies separate. The shaft is thin at distance. |
| [Nebula Collapse](../standard-review/codex-03.jpg) | 2 | 9.0 | The purple cloud gathers above the target, with stars, several separate vortices and a dimmer floor patch. Violet-on-blue recesses lose contrast at thumbnail scale. |
| [Needle Glass](../standard-review/codex-17.jpg) | 2 | 9.0 | The purple fracture races along the floor, segmented plates turn outward, and tall narrow needles rise at the end. The dark glass depends on edge reflections beside the farther bodies. |
| [Orbit Pendulum](../standard-review/codex-28.jpg) | 4 | 9.0 | The suspended spiked weight moves across a fixed red pivot and drops into its dark circular landing scar. |
| [Orbital Strike](../standard-review/codex-05.jpg) | 2 | 9.0 | The segmented red targeting reticle winds around the group before the narrow orbital beam locks onto its center. |
| [Permafrost Bloom](../standard-review/codex-01.jpg) | 2 | 9.0 | Blue fissures break up the low frost sheet, separating it from the faceted white needles around the frozen targets. |
| [Plague Swarm](../standard-review/codex-02.jpg) | 5 | 9.0 | The hive opens inside a marked circle and releases a cloud of separate green insects above the toxin. Their movement stays visible around the standing targets. |
| [Press Lance](../standard-review/codex-31.jpg) | 2 | 9.0 | The red pressure faces slide inside separate brass frames along the attack lane, with a spark burst at the forward jaw. |
| [Prism Fault](../standard-review/codex-16.jpg) | 2 | 9.0 | An asymmetric fan of blue-violet crystal teeth advances along the fighter line, overlapping into a compact fractured stack. |
| [Pulsar Lash](../standard-review/codex-11.jpg) | 1 | 9.0 | The paired violet beams pivot around the moving star and then line up vertically. The pin is bright, with the floor tracks still visible around it. |
| [Quietus Halo](../standard-review/codex-25.jpg) | 1 | 9.0 | Six arched blades lift above the purple serrated iris and fold over the fighters, leaving a tightly closed pupil on the floor. |
| [Railgun Lance](../standard-review/codex-05.jpg) | 1 | 9.0 | The dark blue barrel and cobalt coil frame the firing direction, then contract behind a scorched orange trench. |
| [Second Self](../standard-review/codex-14.jpg) | 4 | 9.0 | A golden double peels from the caster into a chain of running silhouettes and finishes standing inside the time dial. |
| [Seedstorm Volley](../standard-review/codex-02.jpg) | 4 | 9.0 | A small seed front erupts into distinct trunks, branches and leafy crowns along the lane. An airborne target clears the canopy as the rings spread. |
| [Sling Volley](../standard-review/codex-28.jpg) | 2 | 9.0 | An orange flare reveals the leading projectile before a red wake curls downward. Detached fragments and a tapering red trail carry the throw past the contact point. |
| [Arterial Whip](../standard-review/codex-13.jpg) | 1 | 9.1 | A red-black whip arches above the bodies, then recoils into separate lobes, droplets and a spray on the ground. The airborne targets clearly show when it lands. |
| [Bile Lance](../standard-review/codex-09.jpg) | 4 | 9.1 | A bright traveling bile bulb tracks a dark liquid lance; the contact pool gives way to a branching green-black spout with detached droplets. The fade retains distinct wet highlights. |
| [Bind Rune](../standard-review/codex-25.jpg) | 3 | 9.1 | Branching violet staves stand around the bound target as the floor brightens, then buckle outward and expose the center. The outer strokes remain low-contrast in the first frame. |
| [Brine Geyser](../standard-review/codex-06.jpg) | 3 | 9.1 | A cracked salt bed marks the target before a turquoise geyser spreads into a dripping crown. The bright salt footprint stays beneath it as the column contracts. |
| [Cadence Volley](../standard-review/codex-19.jpg) | 1 | 9.1 | Stepped tuning forks define a diagonal series of hits. Bright fork roots and successive pools show the cadence, then recede to a dark green sequence as the effect fades. |
| [Clot Armor](../standard-review/codex-12.jpg) | 5 | 9.1 | Crimson rays converge before a low necklace of angled plates rises around the target. The bright outer ring on the last frame separates the clot from the floor. |
| [Crimson Baptism](../standard-review/codex-13.jpg) | 2 | 9.1 | The first floor seam develops into a red fountain, transparent returning sheets, and a pool marked by droplets. The central column and raised targets separate beneath a bright crest. |
| [Doppel Lance](../standard-review/codex-26.jpg) | 2 | 9.1 | The solid dark lance plants diagonally while the magenta duplicate separates into angular fragments across the target. The pieces flatten and the surviving shaft remains clear. |
| [Eclipse Needle](../standard-review/codex-12.jpg) | 3 | 9.1 | An eclipsed black center holds its silhouette as violet needles flare radially, then contracts into a narrow dark-purple residue. The radial burst clearly marks the hit. |
| [Event Cage](../standard-review/codex-24.jpg) | 2 | 9.1 | Violet pendants descend onto a diffuse surface, then their marked rods close around a well-defined black center. The tallest tips briefly touch the top of the close travel frame. |
| [Event Horizon](../standard-review/codex-10.jpg) | 5 | 9.1 | The dark seed opens into a cylindrical horizon with a star field visible through its walls. Targets remain visible before it shears into crossing discs and a narrow vertical beam. |
| [Fault Choir](../standard-review/codex-07.jpg) | 2 | 9.1 | The cast raises a sequence of separate gold-edged slivers, followed by a larger central spire and a low fan of ground rays. A few outer slivers are small. |
| [Feint Cage](../standard-review/codex-26.jpg) | 5 | 9.1 | The solid pink-tipped pillars swing past transparent violet copies, then bend inward toward the target. The dark floor and alternating brightness distinguish the feint from the trap. |
| [Fulgur Cage](../standard-review/codex-06.jpg) | 2 | 9.1 | An empty center and a luminous floor circuit make the cage legible as lightning pillars connect across its sides. The descending bolts extend past the camera edge. |
| [Glacier Calving](../standard-review/codex-06.jpg) | 1 | 9.1 | Low teeth and a fractured footprint lead into a blue striated wall with its entire serrated summit in frame. A tall powder plume rises beyond the rock. |
| [Glamour Sweep](../standard-review/codex-27.jpg) | 1 | 9.1 | A tall steel-edged crescent sweeps away from the bright pink floor cut. Their contrasting shapes stay distinct as the false image peels away, although the last few shards are small. |
| [Hemorrhage Ring](../standard-review/codex-12.jpg) | 4 | 9.1 | A luminous head traces a red rope around the targets before it rises into a wet, scalloped wall. The reduced height and translucent streaks keep the enclosed bodies visible. |
| [Late Bolt](../standard-review/codex-27.jpg) | 3 | 9.1 | A diagonal formation of black rods strikes through a bright orange contact flash. Ember-red pockets show where the rods remain embedded as the light recedes. |
| [Lens Well](../standard-review/codex-16.jpg) | 5 | 9.1 | Small mineral tips around the intake grow into a broken ring of faceted lenses. The outgoing violet beam is distinct against the darker pool; the beam extends above the close camera. |
| [Loess Curtain](../standard-review/codex-15.jpg) | 5 | 9.1 | The ochre sheet lifts the near target before dropping into dark drifts. Dust and the solid resting mound have separate edges and values at impact and fade. |
| [Maelstrom Vortex](../standard-review/codex-01.jpg) | 4 | 9.1 | The blue pool forms at contact and collapses to an open, scalloped vortex rim around a visible target. The mid-cast lip remains broad. |
| [Miasma Spit](../standard-review/codex-03.jpg) | 1 | 9.1 | A sickly pool rises into a ribbed green bowl, then subsides into a dark puddle with scattered motes. The center stays open enough to track the target. |
| [Moment Swing](../standard-review/codex-31.jpg) | 1 | 9.1 | A long suspended arm carries its rectangular head through the target. Red fragments spread around the head and a thin fan of amber streaks marks the last contact. |
| [Noxious Halo](../standard-review/codex-10.jpg) | 1 | 9.1 | Heavy green pockets sag from a rippling filament; wisps descend to an independent floor boundary. The open center keeps the target legible as the ring tightens. |
| [Overtone Halo](../standard-review/codex-18.jpg) | 4 | 9.1 | Bronze bells lean outward around the targets, settle toward one side and leave the fighters visible between their mouths. |
| [Pearl Tempest](../standard-review/codex-07.jpg) | 1 | 9.1 | The fan of pearls opens into separate crowns of displaced water, then an outward-spinning white wake. |
| [Perigee Halo](../standard-review/codex-22.jpg) | 4 | 9.1 | The rust-colored segmented ring tips from standing to near-horizontal and leaves a heated contact patch below it. |
| [Plumb Swing](../standard-review/codex-23.jpg) | 2 | 9.1 | The weighted point crosses the target on a taut cable, passes through vertical and settles above the curved floor strike. |
| [Press Cage](../standard-review/codex-29.jpg) | 1 | 9.1 | The red-hot lower jaws enclose the targets with gaps between the tall dark rams. The bright central compression follows their inward movement. |
| [Quark Spire](../standard-review/codex-22.jpg) | 1 | 9.1 | Gold bands turn around a dark suspended core while small masses separate above the violet field. |
| [Raster Lance](../standard-review/codex-29.jpg) | 4 | 9.1 | The heavy scanner traverses a cyan grid. Its open frame leaves the thin firing ray visible beneath the barrel. |
| [Relic Lash](../standard-review/codex-20.jpg) | 5 | 9.1 | The gold links sweep in a bowed chain around the fighters before drawing tight at the terminal seal. |
| [Reliquary Dawn](../standard-review/codex-10.jpg) | 4 | 9.1 | A golden shrine rises from the dark target disk. Its panels part around the relic and release a broad radial flash. |
| [Rewind Snare](../standard-review/codex-14.jpg) | 5 | 9.1 | A strip of gold completes the outer dial, the interior fills with concentric tracks and the highlighted targets hang over the markings. |
| [Riptide Lash](../standard-review/codex-01.jpg) | 5 | 9.1 | The thin water jet builds into a blue crest, then breaks into a low foam ring that leaves the fighter's silhouette visible. |
| [Rotor Stack](../standard-review/codex-17.jpg) | 4 | 9.1 | The offset green rotor blades form a stepped stack. Separate lit blade edges show the upper and lower rotors turning. |
| [Sanguine Tide](../standard-review/codex-03.jpg) | 5 | 9.1 | A deep-red tide rises above its glossy trail and bursts into a jagged airborne splash crown, with the target still visible underneath. |
| [Shear Orbit](../standard-review/codex-23.jpg) | 1 | 9.1 | Faceted stone fragments curl closely around the group before spreading into distinct orbits. The widening gaps expose a compact burst at their center. |
| [Sigil Volley](../standard-review/codex-26.jpg) | 1 | 9.1 | Several engraved pieces sit face-on above the target before turning edge-on into a compact row. Fine blue bursts trace their movement against the gold edges. |
| [Sinter Plate](../standard-review/codex-15.jpg) | 4 | 9.1 | Separated plates of orange rock move together into one low disc. The outward burst briefly outlines their joined edge before raised spikes settle into view. |
| [Subtone Lance](../standard-review/codex-18.jpg) | 2 | 9.1 | Clustered brass horn mouths face out over a fine green wave pattern. A separate circular ripple moves clear of the foremost horn as the green bursts fade. |
| [Tide Bars](../standard-review/codex-22.jpg) | 3 | 9.1 | Two upright articulated bands fold into a low ring. A brief radial streak marks the moment their alternating plates come level with the targets. |
| [Unspire](../standard-review/codex-25.jpg) | 2 | 9.1 | A pool of violet light throws up a twisting vertical column. As the ground glow recedes, successive open coils remain suspended above the dark base. |
| [Vector Halo](../standard-review/codex-30.jpg) | 4 | 9.1 | A dark ring of arrowheads rides above a red-lined footprint. The head-to-tail sequence breaks apart toward the perimeter while the center falls dark. |
| [Vector Lance](../standard-review/codex-28.jpg) | 1 | 9.1 | A wedge tips forward over a fan of curved red motion lines. A brief trail of red particles marks the strike without covering the wedge's bright leading edge. |
| [Vein Lattice](../standard-review/codex-13.jpg) | 4 | 9.1 | Small red lights at the fighters' feet lead into a crisscrossed red dome. The outer pulse widens beyond the woven cage as figures leave the enclosure. |
| [Vitriol Rain](../standard-review/codex-10.jpg) | 2 | 9.1 | Acid beads stretch downward from a suspended yellow-green cloud. Small pools multiply beneath the falling strands and collect inside the initial circular footprint. |
| [Void Bloom](../standard-review/codex-12.jpg) | 1 | 9.1 | A dark violet bud opens into pointed upright petals while a second layer of broad petals spreads flat around the footprint. The lit upper edges trace the opening. |
| [Whiteout Needle](../standard-review/codex-05.jpg) | 5 | 9.1 | Long, thin icicles spear down over a compact wall of frost. The suspended needles disappear first and the lower formation gradually goes translucent. |
| [Zephyr Shuriken](../standard-review/codex-02.jpg) | 1 | 9.1 | A narrow spinning white blade opens into a crosshatched wind funnel. The hollow pressure pulse clears by frame 48, leaving the braided air and fallen fighters in view. |
| [Absence Lance](../standard-review/codex-24.jpg) | 3 | 9.2 | The planted dark lance retains distinct cruciform fins and an angular negative silhouette; the floor fissure beneath it contracts as the far tip brightens during its exit. |
| [Afterimage Swing](../standard-review/codex-27.jpg) | 2 | 9.2 | A dark crimson blade retains its slim lit edge as a second crescent separates and travels out past the target. The final clear gap between them identifies the afterimage. |
| [Aureole Ring](../standard-review/codex-19.jpg) | 4 | 9.2 | A gilded sun sits above separate upright rays; their radial footprints darken around a concentrated golden floor star. Open gaps between rays expose the targets. |
| [Basalt Columns](../standard-review/codex-04.jpg) | 3 | 9.2 | Bright fissures announce the eruption before dark basalt plates rise above a molten orange seam. The plate silhouette is clear against the lit floor. |
| [Censer March](../standard-review/codex-20.jpg) | 4 | 9.2 | Five suspended brass bowls swing on distinct hangers. Dark smoke rises from inside the formation while the illuminated footprints cool, leaving the central target visible. |
| [Chrono Well](../standard-review/codex-27.jpg) | 4 | 9.2 | A narrow stream connects two gold bowls inside an hourglass frame. An outward sheet of sand marks impact, then clears to reveal a toothed base and the lower pile. |
| [Comet Harpoon](../standard-review/codex-11.jpg) | 3 | 9.2 | A thin tether and dark-blue nucleus are visible through the first strike ring; bright ice petals open outward and remain separated around the nucleus. The hit throws the targets clear. |
| [Crosscut Gust](../standard-review/codex-18.jpg) | 1 | 9.2 | Two teal blades cross above the targets; the impact scatters leaves across the second sweep with a separate crescent underneath. The near and far paths remain readable. |
| [Dark Matter Well](../standard-review/codex-11.jpg) | 2 | 9.2 | A thin violet perimeter first appears around the targets, then the gridded floor folds into a jagged circular throat. The stationary caster stays outside its initial footprint. |
| [Downburst](../standard-review/codex-02.jpg) | 2 | 9.2 | A high blue pressure cloud, transparent descending shell and outward ground streaks give three distinct directional cues. The target remains visible. |
| [Dusk Spire](../standard-review/codex-23.jpg) | 4 | 9.2 | Dim mineral tips rise into cracked obelisks with narrow lit bands; the outer spires tilt as violet rays converge on the jagged central tower. |
| [Gimbal Whip](../standard-review/codex-29.jpg) | 5 | 9.2 | Three dark gimbal rings turn across different axes around a cyan hub. Their small lit index marks and the curling floor trace show the rotation and direction of the strike. |
| [Hardpoint Halo](../standard-review/codex-30.jpg) | 1 | 9.2 | Twin-barrel pods, raised faceted housings, and their cyan power traces make the orientation of the halo clear. The barrel tips flash, then cool as the targets separate. |
| [Hymn Well](../standard-review/codex-21.jpg) | 2 | 9.2 | Two staggered banks of gold pipes cradle an open center. The spiraling notes and lifted targets travel through that opening, and the floor stays legible beneath it. |
| [Katabatic Sheet](../standard-review/codex-17.jpg) | 3 | 9.2 | White streamlines burst outward across a low, ragged sheet of dust. The sheet stretches downrange and thins while a few bright lines continue beyond it. |
| [Kinetic Halo](../standard-review/codex-28.jpg) | 5 | 9.2 | A tilted metal wheel cuts down into the orange floor track and settles flat. The dark rim, copper working teeth and hot groove remain distinct around the fallen targets. |
| [Lattice Flare](../standard-review/codex-20.jpg) | 3 | 9.2 | Short gold pillars unfold into crossed braces with star-shaped terminals over a marked footprint. Different faces of the braced structure stay distinct as it darkens. |
| [Magnetar Volley](../standard-review/codex-21.jpg) | 4 | 9.2 | Each magenta magnet has a separate polar head and ringed body; paired banks tip inward over stamped footprints. The near row frames the distant targets. |
| [Mana Well](../standard-review/codex-25.jpg) | 5 | 9.2 | Purple fragments lift from the footprint and two curved upright prongs rise through its center. A visible gap remains between them during the final fade. |
| [Mourn Halo](../standard-review/codex-23.jpg) | 5 | 9.2 | Dozens of pin flames line a dark suspended iron ring. It contracts and descends before the lights extinguish into smoke, giving the cast an identifiable exit. |
| [Mycelium Wake](../standard-review/codex-08.jpg) | 5 | 9.2 | A low green wake produces an ochre fungal crown, then a cluster of luminous branching roots. The distinct silhouettes stay local to the path. |
| [Noon Blade](../standard-review/codex-20.jpg) | 2 | 9.2 | The long amber cutting edge stays visibly clear of the ground and targets; the struck bodies move across it as the floor arc fades. Its raised tip retains a clean silhouette. |
| [Null Well](../standard-review/codex-24.jpg) | 1 | 9.2 | The small black seed opens above a rotating violet floor spiral. A narrow rim separates the dark core from the ground. |
| [Penumbra Sheet](../standard-review/codex-23.jpg) | 3 | 9.2 | Five deep-purple crescents start fanned apart and overlap into a shutter with a clear opening at its center. |
| [Photon Well](../standard-review/codex-19.jpg) | 5 | 9.2 | Hinged green-and-brass leaves open away from a bright center. The narrow rising filament and scattered rays remain distinct. |
| [Quartz Spire](../standard-review/codex-07.jpg) | 3 | 9.2 | Unequal translucent points emerge around the targets before the taller central spike rises through the ring of fragments. |
| [Redshift Lance](../standard-review/codex-21.jpg) | 3 | 9.2 | The dark lance tilts upward, separates into individual segments and leaves a hot red line at the fighter. |
| [Rift Pendulum](../standard-review/codex-24.jpg) | 5 | 9.2 | A purple suspension point holds the heavy, dark crescent above the group. Lit edges show the blade tipping across the attack line. |
| [Rime Halo](../standard-review/codex-05.jpg) | 4 | 9.2 | The dark-blue needles tilt inward around a pale circular boundary, with open gaps between the spikes and the targets. |
| [Rune Meteor](../standard-review/codex-14.jpg) | 2 | 9.2 | The bright descending core lands inside the runic circle; individual inscribed stones rise into a henge before the field breaks into sparks. |
| [Scarp Break](../standard-review/codex-15.jpg) | 3 | 9.2 | Asymmetric sediment beds heave across the lane. Their alternating dark seams stay clear through the central strike and settling motion. |
| [Seraphic Descent](../standard-review/codex-04.jpg) | 4 | 9.2 | Paired feathered wings send two distinct shafts down onto a gold, inscribed target ring. The ring stays visible between the shafts as the feathers lift. |
| [Servo Pylon](../standard-review/codex-29.jpg) | 3 | 9.2 | Slender posts with pale caps surround the formation. Cyan sparks and fragments jump between their bases, then clear to reveal a glowing recessed center. |
| [Shard Choir](../standard-review/codex-16.jpg) | 4 | 9.2 | Pink and blue crystal spires begin spaced around the fighters, then draw tightly inward. The contrasting crystal faces remain readable above the pale dust footprint. |
| [Shear Force](../standard-review/codex-30.jpg) | 5 | 9.2 | Two tall blades swing down to form a peaked wedge over the target. The bright inner faces meet above the narrow orange contact point as debris flies sideways. |
| [Shear Step](../standard-review/codex-28.jpg) | 3 | 9.2 | Opposed serrated gold plates spring apart across the target line. Their lit teeth and the gap between the two plates define the hit even after the red sparks fade. |
| [Siren Note](../standard-review/codex-07.jpg) | 4 | 9.2 | Several mint ribbons arch around a tapered central spiral. They tighten into a short helix above a branching floor mark as the outside loops fall away. |
| [Sling Well](../standard-review/codex-22.jpg) | 2 | 9.2 | Heavy spheres hang around a ribbed funnel. They separate radially on impact while the funnel stays planted, making the direction of the throw readable. |
| [Solar Lash](../standard-review/codex-01.jpg) | 1 | 9.2 | The gold lash curls into a bright loop before breaking into sparks at the two ends. The scorched central streak stays in place as the fighters fly away. |
| [Surge Well](../standard-review/codex-29.jpg) | 2 | 9.2 | Copper and teal vanes open into a low spiral inside a faint circular wave. Their broad outside edges curl inward toward one dark central opening. |
| [Tensor Cage](../standard-review/codex-30.jpg) | 3 | 9.2 | Three upright brackets lean together into a closed angular arch. A broad red pulse travels across the floor as their orange faces meet. |
| [Thorn Volley](../standard-review/codex-09.jpg) | 1 | 9.2 | Pointed green stems surround the fighters, lift apart with visible leaves and scatter outward. Their sharp two-tone profiles remain distinct against the ground. |
| [Tick Cage](../standard-review/codex-27.jpg) | 5 | 9.2 | Separate brass wedges hinge around the group, leaving gaps between their narrow upper ends. A muted floor pulse identifies the instant the cage settles. |
| [Undertow Chains](../standard-review/codex-06.jpg) | 5 | 9.2 | An open ring of blue water encircles the group, then linked loops cross the turbulent center. The last shot settles back into an unbroken circular current. |
| [Vortex Bell](../standard-review/codex-07.jpg) | 5 | 9.2 | The suspended bell lands over concentric floor ripples. The bright outer pressure wave clears the bell mouth, exposing the lifted silhouettes and the crossing wind lines on its walls. |
| [Whisper Well](../standard-review/codex-18.jpg) | 5 | 9.2 | Several dark spherical resonators give way to stacked shallow brass rings. A narrow twisting column rises through the rings while a diffuse ground ripple spreads below. |
| [Bloom Crown](../standard-review/codex-09.jpg) | 2 | 9.3 | Red flowers rise above the target, bend into an arched crown, and fall back to a fine pink floor seal. Flowers stay distinct from the stems. |
| [Clangor Cage](../standard-review/codex-18.jpg) | 3 | 9.3 | Polished tubes of graduated length hang from a bronze hoop. Their upper collars stay anchored while their lower ends swing independently over the group. |
| [Geode Cage](../standard-review/codex-16.jpg) | 3 | 9.3 | Dark mineral slabs fold over the targets to make a continuous shell. Bright purple crystalline interiors become visible as the shell parts along its seams. |
| [Glissando Sweep](../standard-review/codex-19.jpg) | 2 | 9.3 | A descending row of tuned pipes tilts as one end sweeps past the targets. The brass rims pick out the changing pipe heights against the floor. |
| [Heartstake](../standard-review/codex-13.jpg) | 3 | 9.3 | A hooked vertical stake remains distinct from its glossy crown, while root blades and fine branching red veins grow outward beneath the knocked-back targets. |
| [Impulse Well](../standard-review/codex-30.jpg) | 2 | 9.3 | The orange fracture circle appears beneath the targets before discrete slabs rise out of it, revealing lit undersides. They land around a cooling, legible impact ring. |
| [Keystone Drop](../standard-review/codex-16.jpg) | 1 | 9.3 | A taller central key and angled flank blocks give the suspended assembly a clear construction. The pieces settle at different heights after the hit, shedding smaller masonry on the floor. |
| [Mind Lattice](../standard-review/codex-14.jpg) | 3 | 9.3 | The suspended diamond opens into a polygonal floor and vertical struts; the struts lean into a lattice as the targets tumble. The open sides preserve line of sight. |
| [Mirror Halo](../standard-review/codex-26.jpg) | 4 | 9.3 | Faceted black mirrors rise in a pink-edged ring. Their bright edges converge toward the center and then fracture into smaller tracery on the standing faces. |
| [Nightfall Scythe](../standard-review/codex-03.jpg) | 3 | 9.3 | The crescent passes across the player before collecting into a tight violet vortex, then breaks into black wisps. The two silhouettes stay distinct. |
| [Orbit Lock](../standard-review/codex-11.jpg) | 4 | 9.3 | A single thrown star opens into intersecting planet orbits and a dark well. The target floor stays clear through the first impact frame. |
| [Pendulum Cleaver](../standard-review/codex-15.jpg) | 1 | 9.3 | The suspended crescent swings through the formation. The metallic edge and successive pale sweeps show the direction of the arc. |
| [Pollen Nova](../standard-review/codex-02.jpg) | 3 | 9.3 | A compact pink bud rises over radially spread leaves and opens into a layered bloom around the standing targets. |
| [Shear Wall](../standard-review/codex-08.jpg) | 1 | 9.3 | A corrugated wall of air advances with dust along its foot. Its two halves separate sideways, leaving a clear lane through the moving front. |
| [Sigil Gate](../standard-review/codex-13.jpg) | 5 | 9.3 | A standing silver dial turns down over the fighters. Its etched spokes and two flanking uprights remain distinct as the center lands flush with the ground. |
| [Spore Coffin](../standard-review/codex-09.jpg) | 5 | 9.3 | A thin green perimeter grows into arched ribs hung with round spores. The open gaps between the ribs keep the enclosure legible as its floor brightens. |
| [Umbral Guillotine](../standard-review/codex-11.jpg) | 5 | 9.3 | A luminous crescent hangs from a dotted purple tether. Its tip swings past the central group and resolves into twin spikes rising from a compact seal. |
| [Venturi Gate](../standard-review/codex-17.jpg) | 5 | 9.3 | Short ribs create a narrow throat across the front. Translucent green ribbons lengthen toward the viewer while remaining pinched around that fixed waist. |
| [Vow Cage](../standard-review/codex-21.jpg) | 1 | 9.3 | Gilded pointed arches surround an open center. Two linked lines reach toward the foreground during closure, then vanish as the arches settle upright. |
| [Zodiac Halo](../standard-review/codex-21.jpg) | 5 | 9.3 | Blue-and-gold plaques hang above the fighters before dropping into a dial. A gold pointer sweeps between the plaques as struck figures move beyond its perimeter. |
| [Prism Lie](../standard-review/codex-14.jpg) | 1 | 9.4 | Three differently colored crystal decoys split apart. The surviving pink spire throws a spectral fan along the floor. |
| [Shade Puppets](../standard-review/codex-12.jpg) | 2 | 9.4 | A single thread becomes a canopy of fine dotted strings. At full extension, jointed purple figures stand around the still-visible center of the control ring. |
| [Stasis Bell](../standard-review/codex-15.jpg) | 2 | 9.4 | A suspended brass bell frames a bare target circle before upright prongs rise around it. Closely spaced horizontal hoops join the prongs at closure. |
| [Wraith Host](../standard-review/codex-03.jpg) | 4 | 9.4 | A violet-edged floor seal expands around the targets. Three pale wraiths rise to different heights above its scalloped edge. |
| [Hourglass Sunder](../standard-review/codex-04.jpg) | 2 | 9.5 | The horizontal cut opens into two opposing gold bowls, a pinched waist, and a graduated floor dial. Uprights and fine rings survive the sand surge. |

## collective

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Resonance Pulse](../standard-review/collective-02.jpg) | 2 | 9.0 | A bright rim travels along the rolling front of broken earth. Its impact leaves the purple nodal pattern exposed within the crater, and the dirt recedes before the energy ring. |
| [Dune Scourge](../standard-review/collective-01.jpg) | 2 | 9.1 | The sand erupts at the caster’s feet, then forms a high crest downrange. Vertical erosion lines distinguish its face from the rippled bed exposed as the ridge settles. |
| [Graviton Collapse](../standard-review/collective-01.jpg) | 5 | 9.1 | The dark purple eye remains distinct from the brighter ring below it as bodies move inward. The floor shuts down to a smoky mark after the collapse. |
| [Chain Arc](../standard-review/collective-01.jpg) | 4 | 9.2 | The branching leader lights the clustered bodies before they separate. A bed of dark fulgurites and violet arcs shows where the mobile strike grounded. |
| [Tempest Spiral](../standard-review/collective-01.jpg) | 1 | 9.2 | A narrow dark funnel grows from the dust. Bands of light reveal its twist as debris and defenders lift around the widening shoulder. |
| [Aegis Bulwark](../standard-review/collective-02.jpg) | 5 | 9.3 | The forming blue dome reveals individual hexagonal cells over the defenders. An intense pulse moves across the shield without obscuring its grounded rim. |
| [Blink Step](../standard-review/collective-02.jpg) | 1 | 9.3 | Two torn teal apertures mark the path between departure and arrival. Their dark centers separate the fractures from the bright rims, leaving a thin marker at the far end. |
| [Spore Bloom](../standard-review/collective-03.jpg) | 1 | 9.3 | A seed-like green projectile opens into a small cloud at contact. Pale fruiting bodies rise from a branching luminous network that spreads under the targets. |
| [Chrono Fracture](../standard-review/collective-03.jpg) | 2 | 9.4 | Gold hoops tilt inside a transparent globe. The white fracture spreads across its shell before the hoops fall out of alignment over a pale broken floor. |
| [Crimson Rite](../standard-review/collective-02.jpg) | 3 | 9.4 | A red moon gains a fiery rim over an inscribed seal. Upright crimson spikes puncture the floor beneath it before the seal darkens. |
| [Meteor Swarm](../standard-review/collective-02.jpg) | 4 | 9.4 | An orange circle gains an interlaced warning pattern before distinct incandescent rocks descend. Their dark cores remain visible against overlapping tails and the cooling impact bed. |
| [Sunfall Prism](../standard-review/collective-01.jpg) | 3 | 9.5 | The hovering crystal retains distinct colored facets under the sunbeam. At the split, separate green, yellow and red rays strike a marked pool before the crystal scatters into glints. |

## handcast

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Glacial Prison](../standard-review/handcast-01.jpg) | 5 | 9.0 | The initial white contact band grows into a tall translucent ice wall. Cracks travel up it, and loose blocks scatter outward while the trapped silhouettes remain visible. |
| [Void Slash](../standard-review/handcast-01.jpg) | 2 | 9.0 | Tight purple spirals carry a star-shaped tip toward the group. The fine angular lattice breaks into separate white blades at impact, leaving a pinpoint and violet fragments. |
| [Monowheel Bot](../standard-review/handcast-02.jpg) | 3 | 9.2 | The low wheel rolls clear of the caster and turns its lit face toward the targets. The graduated range ring and changing sector mark the sweep separately. |
| [Sentinel Drone](../standard-review/handcast-02.jpg) | 4 | 9.2 | The drone’s horizontal rotor silhouette holds above its blue targeting sector. The sector turns red toward the opponents as a narrow tracer descends from the aircraft. |
| [Glacial Shard Storm](../standard-review/handcast-01.jpg) | 3 | 9.3 | A small frosted shell breaks into an asymmetric cloud of tumbling chips. The largest white shards separate visibly from the finer blue mist. |
| [Shimmering Flux](../standard-review/handcast-01.jpg) | 1 | 9.3 | A crimson net arches around the target and branches into a spray of dark red splinters. Its outline becomes visible again as the bright center fades. |
| [Toxic Shield](../standard-review/handcast-02.jpg) | 1 | 9.3 | Separate green plates rise from a rim of radial light, then close into a globe. Crossing seams and falling fragments keep its surface readable over the defenders. |
| [Corrupted Shard](../standard-review/handcast-01.jpg) | 4 | 9.4 | A magenta spike breaks the seal, followed by a cluster of unequal pointed crystals. A violet star stays suspended between their tips. |
| [Serpent Tide Field](../standard-review/handcast-02.jpg) | 2 | 9.5 | A copper flare opens into a winged, ribbon-tailed form. Its looping flight over the ember bed changes the outline from one sample to the next. |

## linear

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Storm Lance](../standard-review/linear-01.jpg) | 2 | 9.0 | A bright ionized rim frames the first strike and contracts into a blue knot over the target. The brief fade leaves little trace by the final sample. |
| [Nova Beam](../standard-review/linear-01.jpg) | 4 | 9.1 | The small charge in the fighter’s palm opens into a luminous helix. Its individual turns can be followed inside the pressure shell and through the narrowing tail. |
| [Cinder Fall](../standard-review/linear-01.jpg) | 3 | 9.3 | The flaming rock retains a dark, broken core in flight. A shallow copper pressure front opens over it at impact, and the branching fissures outlast the glow. |
| [Frost Lance](../standard-review/linear-01.jpg) | 1 | 9.3 | Separate refracting spikes rise in succession along the lane. The highest cluster is at the far end, and the chipped base stays readable against the floor. |
| [Voltaic Snare](../standard-review/linear-01.jpg) | 5 | 9.3 | Purple braided arcs repeatedly gather over the same point. The inscribed floor circle and its bright rim stay visible behind the fallen targets. |
| [Glacial Crown](../standard-review/linear-02.jpg) | 1 | 9.4 | A pale front runs around the target before spear-like crystals grow along its circumference. The lower center stays open between the tallest points, framing the fallen bodies. |

## linear-ext

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Earthen Spire](../standard-review/linear-ext-01.jpg) | 4 | 9.0 | The cut cap rises out of a small orange ring. A backlit edge traces the tall spire through settling dust, while broken stone clusters at its foot. |
| [Electric Boost](../standard-review/linear-ext-02.jpg) | 3 | 9.1 | A blue web dances around the fighter’s ankles and climbs the silhouette. The initial broad white activation ring clears while the tighter electrical field persists. |
| [Electrical Sphere](../standard-review/linear-ext-01.jpg) | 3 | 9.1 | An orange plasma globe floats free of its ground electrode. Fine filaments reach sideways while concentric dark gaps keep the red floor pulses distinct. |
| [Fire Boost](../standard-review/linear-ext-02.jpg) | 5 | 9.1 | The orange-lit body stands above a bed of fractured coals. After the wide activation ring fades, the scorched circle continues to identify the active buff. |
| [Magic Boost](../standard-review/linear-ext-02.jpg) | 4 | 9.2 | A violet helix loops around the raised arm above a compact pool of light. The persistent aura leaves nearby targets easy to distinguish. |
| [Tidewrought Ring](../standard-review/linear-ext-02.jpg) | 1 | 9.2 | The target starts as a shallow blue pool with a bright rim; an upright hollow whirlpool eventually rises above it. Dark blue water inside the white foam makes the rotation easy to follow. |
| [Fire Portal](../standard-review/linear-ext-02.jpg) | 2 | 9.3 | The small point of ignition throws a fan of sparks sideways before the orange aperture burns a clean silhouette into the dark arena. |
| [Verdant Gate](../standard-review/linear-ext-01.jpg) | 5 | 9.3 | Two low courses of blocks rise into a suspended arch. The completed stone surround gives a hard dark edge to the twisting lime portal inside it. |
| [Kraken Crown](../standard-review/linear-ext-01.jpg) | 2 | 9.4 | Separate suction rings mark where wet, two-tone arms rise, then bend toward the center. The nearest limbs fill the foreground during the fold. |
| [Pyre Crown](../standard-review/linear-ext-01.jpg) | 1 | 9.6 | An ember bed outlines the target before a jagged corona grows around it. Deep red bases and nearly white tips separate the overlapping spikes. |

## linear-extended

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Caustic Bloom](../standard-review/linear-extended-01.jpg) | 2 | 9.0 | The caustic pool keeps a sharply lit boundary around a mottled green surface. Individual transparent bubbles break free into the drifting gas, though the ring draws the eye first. |
| [Cyber Serpent](../standard-review/linear-extended-01.jpg) | 4 | 9.0 | The segmented blue coil advances above a tiled floor projection and tightens around the struck group. Its thin outer traces dissolve first, exposing the faceted body. |
| [Baleful Cascade](../standard-review/linear-extended-02.jpg) | 4 | 9.3 | Thin strands rise from a cyan floor ring and meet in an irregular fan of glasslike blades overhead. The targets remain visible between the filaments. |
| [Venom Surge](../standard-review/linear-extended-01.jpg) | 5 | 9.3 | A pale crust breaks into a long bed of violet crystals. Yellow-green vapor still rises from between the dark facets after the shock ring fades. |
| [Arborist's Growth](../standard-review/linear-extended-01.jpg) | 3 | 9.4 | Vines stitch a rounded cage around the targets before the translucent flower opens above it. Leaves, thin stems and the central flash remain distinguishable. |
| [Astral Void Blast](../standard-review/linear-extended-02.jpg) | 3 | 9.4 | The bright crescent defines the edge of a near-black sphere. A violet cloud folds around it while a narrower dark column locates the ground contact. |
| [Celestial Rend](../standard-review/linear-extended-02.jpg) | 5 | 9.4 | A small suspended cross forms above a gold seal. Loose spirals accumulate around its axis before the descending light fills the marked area. |
| [Monolith Rift](../standard-review/linear-extended-02.jpg) | 1 | 9.4 | Flagstones kick up before the mass of weathered columns rises. Loose blocks cast independent shadows and settle beside fractures that continue beyond the pillars. |
| [Sumi Tide](../standard-review/linear-extended-02.jpg) | 2 | 9.4 | Dark ink rises in a breaking crest above the pale frothy perimeter. The pointed splash drops into a still recognizable inky wash as the spray falls back. |
| [Volcanic Ward](../standard-review/linear-extended-01.jpg) | 1 | 9.5 | The transparent red wall reveals an interior of cooled rock towers and lava. Separate gold markings keep its upper and lower edges readable as the targets fall. |

## matrix-expansion

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Adaptive Fabricator](../standard-review/matrix-expansion-05.jpg) | 3 | 9.0 | The turret rises from a blue range grid. A translucent scanner wedge rotates from right to left across the floor while leaving the chassis visible. |
| [Fulminant Relay](../standard-review/matrix-expansion-01.jpg) | 3 | 9.0 | A narrow feeder bolt meets the violet relay. Its open cage repeatedly silhouettes the body before a branching vertical flash completes the discharge. |
| [Heliostat Verdict](../standard-review/matrix-expansion-03.jpg) | 4 | 9.0 | Upright gold mirrors deploy around the group and turn toward the overhead collector. Their dark undersides separate the supporting stems from the bright faces. |
| [Martyr's Accord](../standard-review/matrix-expansion-08.jpg) | 1 | 9.0 | A gold heart forms inside a spiked halo before the swords converge. The final central flash is bright and brief, with hilts still readable outside it. |
| [Mass Weft](../standard-review/matrix-expansion-04.jpg) | 1 | 9.0 | Segmented purple arches run toward the target with dark gaps between spans. Narrow white threads descend onto them, distinguishing the drop from its supports. |
| [Momentum Ledger](../standard-review/matrix-expansion-05.jpg) | 2 | 9.0 | The upright copper flywheel is distinct from its flat engraved dial. Its bright sectors and central winding surface carry the charge read. |
| [Strata Exchange](../standard-review/matrix-expansion-06.jpg) | 4 | 9.0 | Two layered earth plugs lift clear of individually marked sockets. Their rough upper lips, taper and different heights communicate the exchange. |
| [Toxin Evolution](../standard-review/matrix-expansion-03.jpg) | 2 | 9.0 | The luminous seed deforms into a cluster of growing tendrils. Its spore tips and separated glossy puddles show the spread at ground level. |
| [Vector Breakwater](../standard-review/matrix-expansion-05.jpg) | 4 | 9.0 | The orange pressure front has a rounded leading edge with distinct braces. The spent wave collapses into two parallel gouges marking its path. |
| [Ashen Doppelganger](../standard-review/matrix-expansion-01.jpg) | 1 | 9.1 | The orange double stands forward of the marked group. Dark-edged spikes pierce the hot floor behind it, leaving both the figure and the impact visible. |
| [Celestial Cartography](../standard-review/matrix-expansion-03.jpg) | 1 | 9.1 | A small star opens into a tilted armillary above the chart. The outer horizontal scale stays distinct as the inner arcs intersect over the fighters. |
| [Cinder Crown](../standard-review/matrix-expansion-10.jpg) | 3 | 9.1 | Raised gold points frame the red-hot center and mark its perimeter. The fallen blue silhouettes outside the ring separate impact from the persisting crown. |
| [Countermand Sigil](../standard-review/matrix-expansion-09.jpg) | 2 | 9.1 | A toothed exterior surrounds two purple rune tracks. The diagonal bar locks across their opening on rejection while the ring lettering remains visible. |
| [Existence Tax](../standard-review/matrix-expansion-08.jpg) | 5 | 9.1 | The stamped writ opens into a raised violet throat. The falling pieces, inner void and bright rim distinguish the collection point from its floor. |
| [False Victory](../standard-review/matrix-expansion-09.jpg) | 3 | 9.1 | A tilted serrated purple crown surrounds the standing figures. Its open center exposes the change from upright figures to separated fragments. |
| [Faultwake Bastion](../standard-review/matrix-expansion-02.jpg) | 1 | 9.1 | The forked molten fissure remains visible beneath two separate earthen columns. Dark strata and scattered chips keep the emerging wall readable through its dust. |
| [Hematite Arsenal](../standard-review/matrix-expansion-09.jpg) | 1 | 9.1 | The red weapons fan out above the targets before landing at different angles. Dark steel pommels and crossguards stand clear of the red pool below them. |
| [Pressure Inversion](../standard-review/matrix-expansion-02.jpg) | 3 | 9.1 | The tight twisting neck widens into a funnel over the fighters. The floor's inward spiral and airborne ribbons reinforce the pull. |
| [Refraction Tribunal](../standard-review/matrix-expansion-06.jpg) | 5 | 9.1 | Three faceted judges surround the glyph, then lean into a triangular closure. Dark violet faces separate each body from the light joining its neighbors. |
| [Skyhook Draft](../standard-review/matrix-expansion-07.jpg) | 1 | 9.1 | The hooked wind column rises clearly over the fighters. Its tapered tip and loose strands establish the lift while the lower sweep dissipates. |
| [Symbiotic Exchange](../standard-review/matrix-expansion-07.jpg) | 3 | 9.1 | A thin germination arc frames the seed before green and ochre roots extend in different directions. The upright leaves remain distinct above the roots. |
| [Synaptic Override](../standard-review/matrix-expansion-06.jpg) | 2 | 9.1 | Blue dendrites join isolated luminous nodes before the firing pulse spans them. The lower network stays visible beneath the brighter activation beat. |
| [Temporal Mortgage](../standard-review/matrix-expansion-09.jpg) | 4 | 9.1 | A blue helical ramp coils up from the dial and catches a traveling white highlight. The pointer and the outer ring remain distinct below it. |
| [Umbra Exchange](../standard-review/matrix-expansion-08.jpg) | 4 | 9.1 | The dark upright effigy catches violet edge light above the shadow disc. A radial pulse opens beneath it, and separate hooked strands reach outward on the final beat. |
| [Vigil of Embers](../standard-review/matrix-expansion-03.jpg) | 5 | 9.1 | Gold arches rise from a thin outer ring around the marked fighter. Bell and crown silhouettes resolve early and remain readable through the bright pulse. |
| [Absolute Zero Thread](../standard-review/matrix-expansion-01.jpg) | 2 | 9.2 | A staggered seam of ice leads to a rounded shell around the targets. Tall blue-tipped spines emerge behind the white fracture and outlast it. |
| [Combustion Debt](../standard-review/matrix-expansion-05.jpg) | 5 | 9.2 | A dark copper helix wraps the marked group before its lower turns glow orange. Dark turns above the charge line preserve the spring profile. |
| [Equivalence Engine](../standard-review/matrix-expansion-08.jpg) | 3 | 9.2 | The two suspended masses read on opposite ends of a pivot. The tilt, shifting weight and settling central mass communicate the exchange. |
| [Hollow Meridian](../standard-review/matrix-expansion-04.jpg) | 2 | 9.2 | A folded violet lip opens around a visibly darker throat. The surrounding ground wave expands and thins without masking the central opening. |
| [Hydraulic Marionette](../standard-review/matrix-expansion-06.jpg) | 3 | 9.2 | The suspended crossbar and taut liquid strings read together. As the controls descend the streams break into a pool beneath the puppet. |
| [Nightshade Inheritance](../standard-review/matrix-expansion-03.jpg) | 3 | 9.2 | The violet petals rise around one fighter and fold into a dark bell. Thin bright edges retain the hanging silhouette above its shadow. |
| [Overtone Spiral](../standard-review/matrix-expansion-02.jpg) | 4 | 9.2 | A circular aperture forms between the green tines. A violet sound wave advances inside an outer green front while both leave the center readable. |
| [Predatory Canopy](../standard-review/matrix-expansion-02.jpg) | 5 | 9.2 | The curled seed opens into a layered canopy with distinct leaf tips, hanging thorns and a web of roots beneath. |
| [Pulse Covenant](../standard-review/matrix-expansion-04.jpg) | 3 | 9.2 | The swollen heart and its attached arteries remain readable as separate masses. The broad pulse advances out of the heart across the blood pool. |
| [Resonance Theft](../standard-review/matrix-expansion-07.jpg) | 2 | 9.2 | The red horn's flared mouth and coiled neck sit above a ring of small teeth. Highlights move along the curved neck as the teeth light in sequence. |
| [Spellwright's Gambit](../standard-review/matrix-expansion-04.jpg) | 4 | 9.2 | The suspended glyph turns within two upright arcs over an inscribed circle. Side shards drop toward the seal while its central crystal remains visible. |
| [Thunderhead Parasite](../standard-review/matrix-expansion-01.jpg) | 4 | 9.2 | Blue-gray billows resolve along both the rising crown and the lower cloud bank. A forked tether reaches the marked host and remains visible after the bright contact sphere clears. |
| [Tidal Memory](../standard-review/matrix-expansion-01.jpg) | 5 | 9.2 | The curled blue crest gathers broadside, then breaks back across the caster's line as separate whitecaps and a returning wake. |
| [Trajectory Hijack](../standard-review/matrix-expansion-10.jpg) | 1 | 9.2 | The bronze stators visibly enclose the incoming darts. Bright tracks bend around the compass hub before the volley leaves on its new heading. |
| [Vacuum Genesis](../standard-review/matrix-expansion-08.jpg) | 2 | 9.2 | The half-dome lifts around a suspended cluster of dark violet fragments. White crossing lines and a low circular rim locate them within the volume. |
| [Venom Mimicry](../standard-review/matrix-expansion-07.jpg) | 4 | 9.2 | The poison seed unfolds into an unmistakable hood with two pale eye markings. The deposited venom and coiled base ground the silhouette. |
| [Winter's Borrowed Breath](../standard-review/matrix-expansion-06.jpg) | 1 | 9.2 | Separate ice plates settle around the group to form a cyan enclosure. Dark blue faces and bright seams distinguish neighboring plates after the first flash. |
| [Borrowed Tomorrow](../standard-review/matrix-expansion-05.jpg) | 1 | 9.3 | A gold clock face hangs between two thin horizontal rings. Its release leaves a small vertical shower of light centered on the dial's footprint. |
| [Glacier Bell](../standard-review/matrix-expansion-10.jpg) | 4 | 9.3 | The fluted bell lands above a thin radial snowflake. Jagged blue ice rises behind the advancing frost front with darker facet faces still visible. |
| [Impact Dividend](../standard-review/matrix-expansion-09.jpg) | 5 | 9.3 | The incoming slug seats in a dark, stepped bronze bud. Its plates hinge outward on release, exposing contrasting inner faces and their lit seams. |
| [Mirage Procession](../standard-review/matrix-expansion-04.jpg) | 5 | 9.3 | Three carved masks rise independently, with eye sockets and open mouths readable during procession and the downward turn. |
| [Photon Doppel](../standard-review/matrix-expansion-07.jpg) | 5 | 9.3 | The gold silhouette resolves into an arms-out double above the ring. Its orbiting ribbons separate clearly from both the figure and the surrounding fighters. |
| [Prism Choir](../standard-review/matrix-expansion-02.jpg) | 2 | 9.3 | Floating seeds divide their light into three colored wedges. Pink, blue and green spires then rise at different points around the floor mark. |
| [Signal Jack](../standard-review/matrix-expansion-10.jpg) | 2 | 9.3 | The magenta dish tilts above a square trace network. The circular scan reaches its edge and fades, revealing individual traces below the mast. |
| [Lithic Momentum](../standard-review/new-lithicMomentum.jpg) | 1 | 9.1 | The wheel approaches edge-on above paired tread marks, slews broadside to reveal a layered axle and broken basalt plates, then settles into its track. |
| [Diamond Remembrance](../standard-review/new-diamondRemembrance.jpg) | 1 | 9.2 | Blue striations separate the orbiting facets from the hovering pale crystal. The footprint echoes the triangular facets as they open and draw inward. |
| [Antiphase](../standard-review/new-antiphase.jpg) | 1 | 9.0 | Two ribbed jade forks frame an opposing pair of pale waves. The waveform traced on the ground follows the vibrating tines. |
| [Daybreak Exposure](../standard-review/new-daybreakExposure.jpg) | 1 | 9.2 | A dark opening becomes visible between the two ranks of gold rays as six shutters turn. The small light at its center holds focus as the surrounding sundial fades. |
| [Absolution](../standard-review/new-absolution.jpg) | 1 | 9.3 | The bronze chalice has luminous gold handles, etched bands and a curling white plume that changes silhouette above the flower-shaped sanctuary. |
| [Lagrange Trap](../standard-review/new-lagrangeTrap.jpg) | 1 | 9.1 | The dark and violet gyroscope rotates around a distinct central mass, with three pale satellites exchanging height above crossed orbital traces. |
| [Spatial Excision](../standard-review/new-spatialExcision.jpg) | 1 | 9.0 | A pair of dark torn panels opens around two wavering lilac edges. Loose splinters change height on both sides of the narrow floor seam. |
| [Paradox Audience](../standard-review/new-paradoxAudience.jpg) | 1 | 9.2 | The three crowned witnesses turn between frontal and profile views. Angled brows, projecting nose bridges and thin eye slits remain visible over three linked marks. |
| [Inertia Verdict](../standard-review/new-inertiaVerdict.jpg) | 1 | 9.0 | Paired rows of bronze jaws close at different angles over exposed crossbars. The dark forward rails and floor chevrons keep the axis readable between the teeth. |

## matrix-new

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Aetherblade Cascade](../standard-review/matrix-new-01.jpg) | 5 | 9.0 | The upright sword resolves against the pale circle. Its blue edges keep a distinct contour during landing, although the highest tip exceeds this camera angle. |
| [Bloodroot Thorns](../standard-review/matrix-new-02.jpg) | 2 | 9.0 | The red roots cross the darker floor in distinct paths, with upright thorns catching highlights around the trapped fighter. |
| [Geode Eruption](../standard-review/matrix-new-01.jpg) | 4 | 9.0 | The stone shell bulges under the group and separates along lit violet seams. The overbright splitting beat gives way to individual plates with rough dark faces. |
| [Ion Storm Pillar](../standard-review/matrix-new-02.jpg) | 3 | 9.0 | A ring of branching current spreads to either side of the white pillar. A translucent pressure dome recedes while the outer electrical perimeter stays visible. |
| [Voidstep Rift](../standard-review/matrix-new-03.jpg) | 1 | 9.0 | Two violet tears open on the same axis. Their serrated edges stay visible through the purple wash before both openings disappear. |
| [Gale Sever](../standard-review/matrix-new-01.jpg) | 1 | 9.1 | The opposed wind funnels separate above the scoured lane, and their taper and airborne dust make the cut legible through its release. |
| [Mirage Construct](../standard-review/matrix-new-02.jpg) | 1 | 9.1 | The copies separate into translucent figures and a brighter leading body. The low veil and pool stay visible under their feet. |
| [Obsidian Wall](../standard-review/matrix-new-02.jpg) | 4 | 9.1 | Glass faces catch narrow purple reflections as the wall grows. The cut rock and its roots stay visible inside the shock ring. |
| [Starfall Rite](../standard-review/matrix-new-02.jpg) | 5 | 9.1 | A single gold flare divides into a loose constellation over the circle. The descending streaks meet separate points of light around the fighters. |
| [Umbra Grasp](../standard-review/matrix-new-01.jpg) | 3 | 9.1 | The raised fingers separate against the arena before the fist closes. The violet ink edge anchors the grip without swallowing the dark palm. |
| [Emberveil Lattice](../standard-review/matrix-new-01.jpg) | 2 | 9.3 | The crossing ember ribs weave a complete copper cage around the marked fighter. Gaps between the strands keep the interior visible. |
| [Crystalline Heart](../standard-review/matrix-new-03.jpg) | 2 | 9.4 | An open lattice gives the pink heart a distinct profile above the fighters. Curved ribs descend from it and meet a complete floor ring. |

## mechanics

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Glacier's Dominion](../mechanics-review/glaciers-dominion.jpg) | — | 9.0 | Overlapping ice plates distinguish the ridge crests from the low ramp, though the smaller fragments merge in the wide view. |
| [The Glass Labyrinth](../mechanics-review/the-glass-labyrinth.jpg) | — | 9.0 | Reflections on sharp upper facets distinguish the cover clusters from the low violet floor cracks. |
| [The Living Floodplain](../mechanics-review/the-living-floodplain.jpg) | — | 9.0 | The shoals interrupt a continuous shallow current. Pale wakes clarify flow while the subdued bank edge remains harder to pick out at distance. |
| [The Scorched Kingdom](../mechanics-review/the-scorched-kingdom.jpg) | — | 9.0 | The two basalt cover masses retain their outlines among the branching fissures; the thinner ground markings recede against the dark floor. |
| [Continental Uprising](../mechanics-review/continental-uprising.jpg) | — | 9.1 | Three distinct stepped elevations remain readable behind the opponents, with shadowed ledges separating traversable ground from cover. |
| [Elemental Lithification](../mechanics-review/elemental-lithification.jpg) | — | 9.1 | Vertical fracture faces give the expanding impact a distinct mass. The nearest outcrop obscures part of the floor footprint. |
| [Hydrodynamic Synthesis](../mechanics-review/hydrodynamic-synthesis.jpg) | — | 9.1 | A high rear crest overtakes the lower leading current. Pale foam makes the direction clear in the wide shot. |
| [Absolute Crystallization](../mechanics-review/absolute-crystallization.jpg) | — | 9.2 | The wind-up spreads into separated blue ice crowns, with the central eruption framed by visible empty space. |
| [Prismatic Multiplication](../mechanics-review/prismatic-multiplication.jpg) | — | 9.2 | The diverging colored paths retain a common point of origin at impact and separate across the opposing group. |
| [Storm Catalyst](../mechanics-review/storm-catalyst.jpg) | — | 9.2 | The bright upper mast and radial lightning footprint read together on impact. Fine branches overlap during the late reaction. |
| [Stormground](../mechanics-review/stormground.jpg) | — | 9.2 | A continuous white-cored discharge and three descending leaders bridge the two dark spires. The bolt stays visible against the far fighter while the floor lane remains distinct. |
| [Thundergod Conduction](../mechanics-review/thundergod-conduction.jpg) | — | 9.2 | The tall forked release clears the fighter’s head, though the held circuitry competes with their silhouette from behind. |
| [Aegis Exemplar](../mechanics-review/aegis-exemplar.jpg) | — | 9.3 | The held steel shield profile gives way to a staggered gold-edged formation, leaving an open channel around the caster. |
| [Cryostasis Mesh](../mechanics-review/cryostasis-mesh.jpg) | — | 9.3 | The dark gaps between the ice forks preserve each anchor silhouette. The chill response reads more subtly at the wider distance. |
| [Promethean Ignition](../mechanics-review/promethean-ignition.jpg) | — | 9.3 | The compact furnace expands into a bright upcurl with dark gaps, keeping its outer silhouette legible among the fighters. |
| [Tectonic Triangulation](../mechanics-review/tectonic-triangulation.jpg) | — | 9.3 | The staggered strata retain depth in the reverse view, and a localized ground break marks contact along the network. |
| [Titan of the Deep Strata](../mechanics-review/titan-of-the-deep-strata.jpg) | — | 9.3 | The displaced slabs and copper strata give the release weight. The closest slab occupies much of the lower solo view. |
| [Hydrostatic Labyrinth](../mechanics-review/hydrostatic-labyrinth.jpg) | — | 9.4 | Open spillway mouths and the connected water surface communicate retention and flooding at different points in the cast. |
| [Leviathan's Mantle](../mechanics-review/leviathans-mantle.jpg) | — | 9.4 | Four breakers with pale tips separate as the bank opens, while darker water preserves the curls in the wide frame. |
| [The Pale Monarch](../mechanics-review/the-pale-monarch.jpg) | — | 9.4 | The shoulder shells frame the character; the release leaves gaps between tall ice growths so the bank and opponents stay visible. |
| [Crown of the First Ember](../mechanics-review/crown-of-the-first-ember.jpg) | — | 9.5 | The held crown gives way to a wide fan of molten pinions. The warm silhouette stays prominent behind the fighter. |
| [Facet Reprisal](../mechanics-review/facet-reprisal.jpg) | — | 9.5 | Facets around the target rotate out of the purple guard’s silhouette. The bright return line identifies the recipient. |
| [Faultline Retort](../mechanics-review/faultline-retort.jpg) | — | 9.5 | The opposing banks of slabs read as ground displacement from either shoulder, with a clear gap at impact. |
| [Feedback Execution](../mechanics-review/feedback-execution.jpg) | — | 9.5 | The electrical return connects guard and electrode within a broad aftershock. Some outer forks overlap in the six-target view. |
| [Infernal Circuit](../mechanics-review/infernal-circuit.jpg) | — | 9.5 | The three orange links remain traceable around the fighters, and the contact flare singles out the crossed side. |
| [Jetstream Loom](../mechanics-review/jetstream-loom.jpg) | — | 9.5 | The angled vanes give the wind lane a direction that is still readable across the group. |
| [Neural Thunder Grid](../mechanics-review/neural-thunder-grid.jpg) | — | 9.5 | Coils stand apart from their dark mounts. A separate bright chain marks which opponents the linked terminals reached. |
| [Prismatic Cathedral](../mechanics-review/prismatic-cathedral.jpg) | — | 9.5 | The high arches enclose violet points while leaving the lanes open. The broken anchor remains distinguishable from the surviving pair. |
| [Shatterpoint Reversal](../mechanics-review/shatterpoint-reversal.jpg) | — | 9.6 | Separated ice blades frame the interception, then spread into a distinct fan around the attacker. |
| [Undertow Reversal](../mechanics-review/undertow-reversal.jpg) | — | 9.6 | From behind the caster, the return terminates in a tilted breaker with a foam rim and translucent face. |
| [Backdraft Reprisal](../mechanics-review/backdraft-reprisal.jpg) | — | 9.7 | The compact fire guard unwinds toward the attacker. A bright returning crest makes the endpoint readable across the crowd. |
| [Harmonic Interference](../expansion-forty-five/harmonic-interference.jpg) | — | 9.3 | Blue-steel tuning forks, brass channels and suspended strikers read from the first placement. In the six-target scene a pale standing wave links the forks and three bright junction rings mark the closed resonance. |
| [Worldroot Network](../expansion-forty-five/worldroot-network.jpg) | — | 9.2 | Folded foliage and branching trunks distinguish individual trees at crowd distance. Dark green conduits stay close to the ground and a green root spiral wraps the opponent where it crosses the linked roots. |
| [Plague Circuit](../expansion-forty-five/plague-circuit.jpg) | — | 9.1 | The three exposed yellow-green glass vessels keep their silhouettes against the crowd. Separate yellow packets travel along the conduits and the contaminated crossing flashes the same color as the liquid. |
| [Helios Array](../expansion-forty-five/helios-array.jpg) | — | 9.2 | Gold mirror petals cup a white sun in each collector. From the wide camera, three amber rays converge at the occupied crossing, visibly distinct from the outline of the triangle. |
| [Sanctum Concord](../expansion-forty-five/sanctum-concord.jpg) | — | 9.1 | Winged ivory shrines frame the lane with gold halos. On hostile contact the crossing flashes gold around the protected character while opponents outside the consecrated path stay readable. |
| [Constellation Engine](../expansion-forty-five/constellation-engine.jpg) | — | 9.3 | Tilted brass orreries and suspended stars distinguish the anchors. The crowd view clearly separates the vertical violet strike at the triangle center from the three perimeter stars. |
| [Lagrangian Architecture](../expansion-forty-five/lagrangian-architecture.jpg) | — | 9.1 | Opposed blue yokes frame black and white masses. The wide contact view shows a blue-white diversion arc on the protected span, visually distinct from the thin orbit paths. |
| [Penumbra Web](../expansion-forty-five/penumbra-web.jpg) | — | 9.1 | Open crescent blades frame the landing points. The crowd contact frame shows a violet streak joining the former position to the occupied far gate, with the third gate readable behind them. |
| [Diamond Sovereign](../expansion-forty-five/diamond-sovereign.jpg) | — | 9.1 | Blue-violet facets flank the caster and lengthen on block. Six paired crystal blades open above a lavender disc, leaving the caster and nearby knocked-down targets visible. |
| [Skybreaker Form](../expansion-forty-five/skybreaker-form.jpg) | — | 9.3 | Swept teal vanes give the shoulders a horizontal span. Four curved banks of vanes twist into a pale cyclone around the open center, and the struck front target lifts inside its rim. |
| [Maestro of Ruin](../expansion-forty-five/maestro-of-ruin.jpg) | — | 9.2 | Two graduated ranks of violet pipes bracket the shoulders. Paired tuning forks rise from five positions around the finisher, with the floor ripples visible between them. |
| [The Elderwild Avatar](../expansion-forty-five/the-elderwild-avatar.jpg) | — | 9.1 | The worn branches open above the shoulders. Forked trunks rise out of the cracked green bed at release, and raised veins separate the leaves from the dark bark. |
| [Venom Regent](../expansion-forty-five/venom-regent.jpg) | — | 9.1 | Emerald glands frame the dark jaws. On release the recurved ivory fangs turn inward above a violet disc, giving the teeth a clear silhouette against the bodies in the ring. |
| [Solar Ascendant](../expansion-forty-five/solar-ascendant.jpg) | — | 9.3 | A thin solar disc rises behind a fan of gold blades. Seven sweeping sabres describe the release over a branching gold field, with open gaps around the caster. |
| [Seraphic Judgment](../expansion-forty-five/seraphic-judgment.jpg) | — | 9.2 | Overlapping feathers and a narrow halo remain distinct over the shoulders after the shading pass. Four fans open at the rim and leave the center clear on release. |
| [Vacuum Riposte](../expansion-forty-five/vacuum-riposte.jpg) | — | 9.2 | Five curved pressure blades open around a clear centre. The pale inlays stay visible on the opposite shoulder, where the teal trail ends at the attacker’s feet. |
| [Dissonance Break](../expansion-forty-five/dissonance-break.jpg) | — | 9.0 | Bright fork tines split against burgundy metal. The outgoing pink pulse terminates in a staggered bank of forks over the struck opponent, leaving the nearby fighters clear. |
| [Briar Retribution](../expansion-forty-five/briar-retribution.jpg) | — | 9.0 | Green hooks interlock above the guard. Pale branching veins and the two woody stems keep the enlarged thicket readable against the green contact patch. |
| [Antivenom Paradox](../expansion-forty-five/antivenom-paradox.jpg) | — | 9.1 | Four violet fangs curl around bright toxin channels. Hanging droplets bridge the gaps above the mottled ground mark, and the returning green line points to the captured dose. |
| [Flashpoint Riposte](../expansion-forty-five/flashpoint-riposte.jpg) | — | 9.3 | A recessed dark lens sits between eight bevelled gold rays. The crowd view preserves the aperture and separates the sharp light trail from the circular mark at contact. |
| [Divine Intercession](../expansion-forty-five/divine-intercession.jpg) | — | 9.4 | The paired gold wings rise from an open ward. Each feather retains a central shaft and stepped barbs as the wings spread around the target and the return line fades. |
| [Stellar Return](../expansion-forty-five/stellar-return.jpg) | — | 9.1 | Pink orbit lines carry the faceted star between dark violet comet tips. The angled tail and offset satellites remain identifiable beyond the attacker in the crowded aftershock. |
| [Jetstream Province](../expansion-forty-five/jetstream-province.jpg) | — | 9.1 | The intake narrows while the taller exhaust opens outward. Moving cyan stream markers run up the stepped metal deck between them. The far rim and the caster’s feet remain visible. |
| [Resonant Amphitheater](../expansion-forty-five/resonant-amphitheater.jpg) | — | 9.2 | Three sets of flared organ pipes stand on the previewed circles. The copper echo brightens the outer chamber while the dark center and gaps between the pipes remain readable. |
| [Primeval Reclamation](../expansion-forty-five/primeval-reclamation.jpg) | — | 9.1 | A fern and a broad-leaf crown grow on opposite sides of a mossy slope. Thick roots cross the cracked soil and green veins gather underfoot without hiding the fighters. |
| [Blight Territory](../expansion-forty-five/blight-territory.jpg) | — | 9.2 | Two colonies show plum and ochre caps at staggered heights. Smaller spore bodies mark the center before the yellow and magenta bloom spreads between the colonies. |
| [Solar Meridian](../expansion-forty-five/solar-meridian.jpg) | — | 9.2 | The brass sun wheels flank a paired gold line. Its bearing changes between the raised and sustained frames, with the caster and the sector markings still visible through the pulse. |
| [Consecrated Ground](../expansion-forty-five/consecrated-ground.jpg) | — | 9.0 | Ivory lancet frames enclose differently tinted panels above shallow basins. The white pulse crosses the quatrefoil floor lines and leaves the open center easy to navigate. |
| [Celestial Fracture](../expansion-forty-five/celestial-fracture.jpg) | — | 9.1 | Pale mineral faces and tilted brass orbits outline two broken meteor cores. A jagged violet seam runs between them and stays visible in the gaps between the six opponents. |
| [Atmospheric Ascension](../expansion-forty-five/atmospheric-ascension.jpg) | — | 9.2 | Three mint updrafts diminish along the cast direction. The curling blades leave the blue contact pools visible between the caster and the downwind targets. |
| [Harmonic Amplification](../expansion-forty-five/harmonic-amplification.jpg) | — | 9.0 | Two steel hammer heads mark the fork above its bronze resonator. The side view separates the two tine lanes and shows the gap that enemies can stand in. |
| [Symbiotic Bloom](../expansion-forty-five/symbiotic-bloom.jpg) | — | 9.3 | Three coral flowers open over separate pollen circles. Gold kernels lift inside the cups while the green inherited field spreads beneath them. |
| [Mutagenic Confluence](../expansion-forty-five/mutagenic-confluence.jpg) | — | 9.1 | Purple seed cases stand between the green ribs of three unequal pods. The lower rupture fields stay visible around their bases as the response reaches the outer colonies. |
| [Photonic Transmutation](../expansion-forty-five/photonic-transmutation.jpg) | — | 9.1 | Three blue lenses stand on bronze carriages along a single sightline. The side view exposes the narrow beam and the open space on either side of it. |
| [Sacred Concordance](../expansion-forty-five/sacred-concordance.jpg) | — | 9.2 | Four feet carry two open gold arches over the ward. Its suspended violet votive, segmented perimeter and unobstructed center distinguish the sheltered area. |
| [Stellar Synthesis](../expansion-forty-five/stellar-synthesis.jpg) | — | 9.2 | Four armillaries rise over separate orange pools. The pale moons separate from the amber cores while the orbital frames leave room to see nearby targets. |
| [Nullspace Topology](../final-48/nullspace-topology.jpg) | — | 9.1 | A solid incoming tracer crosses the three dark and gold pylons. Two angled halves and detached shards remain at the seam after impact. The trace confirms 0.40 incoming damage prevented on both routes. |
| [Hemodynamic Conduit](../final-48/hemodynamic-conduit.jpg) | — | 9.2 | Red chambers focus on the crossing foe. A string of blood droplets rises visibly toward the caster at contact. Both routes deal 0.56 damage, recover 0.08 health and return surplus energy. |
| [Runic Compiler](../final-48/runic-compiler.jpg) | — | 9.3 | Three engraved supports compile different attacks. Cast produces a branched bolt above the target for 0.68 storm damage. The manual order instead raises a gold clock face and deals 0.61 time damage. |
| [Impossible Geometry](../final-48/impossible-geometry.jpg) | — | 9.1 | Three asymmetric turquoise frames form a plausible corridor around the caster. A tall pale doorway appears at the false destination, where the enemy’s recorded aim lands in both runs. |
| [Chronometric Lattice](../final-48/chronometric-lattice.jpg) | — | 9.2 | Three brass clockwork posts acquire the crossing. A large open dial marks the stored point. The opponent visibly reappears within its rim after a measured 1.10 m rewind in both routes. |
| [Vector Rail](../final-48/vector-rail.jpg) | — | 9.1 | Tilted yellow-green supports frame the runner at acquisition. Bright parallel rails and a flared terminal mark the exit when the opponent completes 1.45 m of travel on each route. |
| [Distributed Combat Network](../final-48/distributed-combat-network.jpg) | — | 9.2 | The three blue sensor heads share one crossing target. High return arcs from the spaced transmitters converge at that target, with all three contributing to the 1.35 damage result. |
| [Kinetic Truss](../final-48/kinetic-truss.jpg) | — | 9.1 | Three copper braces frame the incoming load. The lit horizontal bar and overhead return arcs connect them when the network sends the stored 0.22 force back to the source. |
| [Astral Imperator](../final-48/astral-imperator.jpg) | — | 9.1 | Attack input rotates the gold stars inside violet shoulder mounts. Seven mounts open around the caster on release. The wide manual view contains the full perimeter, while the stronger Cast fills the foreground. |
| [Singularity Sovereign](../final-48/singularity-sovereign.jpg) | — | 9.2 | Violet claws close around dark masses on the caster’s shoulders. The heavy stroke opens four black cores around the gravity field. The wider release frame shows the rings, displaced opponent and caster together. |
| [King of the Last Night](../final-48/king-of-the-last-night.jpg) | — | 9.3 | A violet double holds a distinct fighting pose beside the evading caster and strikes from the earlier position. The wider release view shows recurved black blades around the ring and the fighter visible between them. |
| [The Unwritten Form](../final-48/the-unwritten-form.jpg) | — | 9.1 | Pale, torn-looking plates sit apart above dark sockets during the phase cut. They separate across a segmented rim on release, with a clear sightline to the target through the center. |
| [Crimson Archon](../final-48/crimson-archon.jpg) | — | 9.3 | Two red, vein-lined lancets flank the caster during the precision sabre stroke. The release opens a ring of blood-colored plates around a branching floor mark, with the central fighter readable through the gaps. |
| [Archmage Unbound](../final-48/archmage-unbound.jpg) | — | 9.2 | Gold spines and lilac pages unfold beside the caster on the ward input. The composed sequence releases a 6.6 m holy finisher, with separated open books and illuminated loose leaves marking the area. |
| [The Thousand-Faced Sovereign](../final-48/the-thousand-faced-sovereign.jpg) | — | 9.2 | A pale fighter double absorbs the incoming hit beside the gold fighter. The split masks rotate out over the rose-colored finisher circle. The doubles clear before the next encounter. |
| [Eternal Second](../final-48/eternal-second.jpg) | — | 9.3 | Gold hourglasses flank the fighter as the attack records its first hit. On release, clocks mark the prior hit sites as two recorded strikes replay. The immediately preceding illusion encounter leaves the arena clear. |
| [Vector Ascendant](../final-48/vector-ascendant.jpg) | — | 9.2 | The crossing teal vanes turn sharply during the second, reverse-direction stroke. Three swept blades mark the 5 m release, which reaches full bank and 2.97 damage on both routes. |
| [Warframe Overdrive](../final-48/warframe-overdrive.jpg) | — | 9.1 | The ribbed shoulder assembly changes to a projecting rail during the long input. The opened tech panels surround a cross-shaped release at the floor, leaving the caster and affected opponent visible. |
| [Mass Reversal](../final-48/mass-reversal.jpg) | — | 9.0 | A compact violet collar catches the blow at the caster, then drops its bright core over a broad ground-contact ring at the attacker. Both returns apply heavy status and 0.78 damage. |
| [Nocturne Riposte](../final-48/nocturne-riposte.jpg) | — | 9.1 | The split dark mask and silver quills open around the caster on guard, then fan outward at the attacker. The defender steps 3.56 m behind the source on each reversal. |
| [Null Verdict](../final-48/null-verdict.jpg) | — | 9.2 | The mint inlays on the four dark cutting faces remain legible as the angular guard closes on the hostile source. A single touching hostile construct is removed in both routes. |
| [Heartbeat Reversal](../final-48/heartbeat-reversal.jpg) | — | 9.2 | Paired blood-red valves open from the caster toward the attacker over a pulsing floor mark. Both routes suppress 0.41 m of the first attempted step and schedule the next movement beat. |
| [Sigil Interception](../final-48/sigil-interception.jpg) | — | 9.1 | Five gold rune dies around a hollow center open into a return seal over the attacker. The matched storm return deals 0.54 damage, exactly 60% of the incoming spell. |
| [False Opening](../final-48/false-opening.jpg) | — | 9.2 | Two upright stacks of pink mirror shards frame the opening. At the reversal the target and defender have traded places, and the separated mirror halves clearly bracket the new occupant. |
| [Causality Riposte](../final-48/causality-riposte.jpg) | — | 9.2 | Unequal gold clock hands open around a cyan pivot. After the perfect guard the caster returns 0.85 m to its earlier position, with the standing attacker framed by the released dial. |
| [Trajectory Reversal](../final-48/trajectory-reversal.jpg) | — | 9.1 | Green railheads point across the original rush. Their diagonal fan terminates at the attacker’s new position after a measured 1.65 m sideways diversion in each route. |
| [Adaptive Countermeasure](../final-48/adaptive-countermeasure.jpg) | — | 9.1 | The bronze sensor unfolds into separated right-angle brackets. In the payoff a sampled module accompanies the caster’s guard while the return hits its source. Both traces record the fire-matched module. |
| [Newtonian Judgment](../final-48/newtonian-judgment.jpg) | — | 9.2 | Gold load arms pivot out from the catcher toward the source. The returning impulse moves the opponent 1.44 m away while the defender remains clear of the opened cradle. |
| [The Inverted Expanse](../final-48/the-inverted-expanse.jpg) | — | 9.2 | The spiral floor diagram becomes two elevated stones around the dark vortex. Curved lines from the center pick out the affected opponent, whose position shifts 1.25 m on both routes. |
| [The Endless Dusk](../final-48/the-endless-dusk.jpg) | — | 9.3 | Paired ring diagrams locate the two gates before dark crescent openings rise. Purple arcs trace the caster’s 3.7 m traversal between them, with both origin and destination visible. |
| [The Hollow Frontier](../final-48/the-hollow-frontier.jpg) | — | 9.0 | Parallel floor cuts identify the placement. Two broken, tiered teal pylons rise on either side of a jagged seam, which ruptures when the field consumes the hostile imprint and strikes the target. |
| [The Crimson Biome](../final-48/the-crimson-biome.jpg) | — | 9.2 | Fine crossing veins mark the plan before two red crystal growths rise outside the fighting lane. A bright arc links the bleeding target to the caster as the field deals 0.17 damage and restores vitality. |
| [Leyline Dominion](../final-48/leyline-dominion.jpg) | — | 9.2 | The conductor diagram marks three sockets and intersecting lanes. Separate arcs rise from the brass-and-purple pylons to the target standing at the junction, where the conducted spell deals 0.34 damage. |
| [Unreliable Reality](../final-48/unreliable-reality.jpg) | — | 9.1 | A nested triangle becomes hollow cyan mirage gates around the target. The opponent remains visible through the active frame. The terrain plan contains zero solid placements, and the targeted illusion deals 0.13 damage. |
| [Epoch Overlap](../final-48/epoch-overlap.jpg) | — | 9.2 | A looping floor timeline rises between two brass-framed hourglasses. The previously traversable floor returns and its recorded position takes a 0.40 damage strike. The target remains visible inside the central time ring. |
| [Kinetic Landscape](../final-48/kinetic-landscape.jpg) | — | 9.0 | Parallel forward chevrons mark the accelerator before two orange slatted housings rise. The shuttle and contact arcs show where the runway carries its occupant 1.35 m. |
| [Nanoforge Territory](../final-48/nanoforge-territory.jpg) | — | 9.1 | The circuit pattern resolves into a pale modular deck between two squat sensor towers. Twin targeting lines meet on the reacquired opponent, whose reinforced hit deals 0.32 damage in both routes. |
| [Bastion Geometry](../final-48/bastion-geometry.jpg) | — | 9.1 | The three planned positions resolve into a ribbed bridge and two crowned fortifications. The caster stands behind the violet shield while the forward shock connects with the target for 0.24 damage in both routes. |
| [Singularity Infusion](../final-48/singularity-infusion.jpg) | — | 9.2 | A central mark contracts under the target. The traveling black core rises clear of the slanted gold bands and the surrounding enemies, while the trace records the water moving into the contracting well. |
| [Umbra Convergence](../final-48/umbra-convergence.jpg) | — | 9.2 | A faint branched imprint becomes hooked violet vanes with open gaps between the ribs. The captured illusion emerges on the right wing and hits a target inside it on both routes. |
| [Annihilation Interface](../final-48/annihilation-interface.jpg) | — | 9.2 | Teal cutting surfaces rise in opposing directions over the arcane imprint. The hostile construct loses 42 ticks in Cast and 57 in manual Arm at their intersection, while the outer ends of the blades remain visible. |
| [Vital Covenant](../final-48/vital-covenant.jpg) | — | 9.2 | A heart with distinct outer vessels rises above the holy imprint and paired valves. The gold return pulse breaks away from the red vessel wall as a successful drain restores 0.09 health on each route. |
| [Universal Spellforge](../final-48/universal-spellforge.jpg) | — | 9.1 | The segmented gold diagram rises into a metal forge with a narrow cutting edge between the opened jaws. The crystal signature compiles into a damaging blade in both encounters. |
| [Phantasmal Synthesis](../final-48/phantasmal-synthesis.jpg) | — | 9.2 | Three pale stage marks become separate gold-and-violet masked figures. Their spacing makes the two copied attacks readable, and each resolves in its own chamber at 35% power. |
| [Chrono Convergence](../final-48/chrono-convergence.jpg) | — | 9.3 | A flat motion dial rotates upright into a large open clock face. Its two hands, weighted rim and the opponent inside remain individually visible as both recorded replay hits land. |
| [Vector Fusion](../final-48/vector-fusion.jpg) | — | 9.1 | Turquoise gates turn away from the initial casting line, and a bright moving front joins them at the bend. The manual angle shows the switchback clearly as separate targets take the inherited time effect. |
| [Cybernetic Integration](../final-48/cybernetic-integration.jpg) | — | 9.1 | The marked sockets become three freestanding devices. Tall forked rails on the hub contrast with the blue globe on the side relay, which discharges the captured force into its target. |
| [Kinetic Convergence](../final-48/kinetic-convergence.jpg) | — | 9.2 | Three raised piston heads and gold impact bands follow the cast axis. Successive contacts move the target down that line, with the staggered mechanisms visible from both camera angles. |

## vfx-shots

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Abyssal Spore Bloom](../standard-review/vfx-shots-02.jpg) | 3 | 9.1 | A translucent cap opens over the targets while cyan and purple tendrils run along the ground. Curled clouds differentiate the final spread, although they crowd the near edge. |
| [Aurora Leviathan](../standard-review/vfx-shots-01.jpg) | 5 | 9.3 | A translucent whale breaches from the gold circle, folding back through its own trail. Vertical curtains and a fan of teal and magenta light mark its return. |
| [Banshee Requiem](../standard-review/vfx-shots-02.jpg) | 5 | 9.3 | A bright aqua circle gathers spectral figures; dark violet ribbons sweep past them before the central spirit rises. Small blue flames mark their positions after the lift. |
| [Mercury Hydra](../standard-review/vfx-shots-01.jpg) | 2 | 9.3 | Three reflective necks rear from a single puddle, collapse in a crown of droplets, and settle into a thin silver pool. Highlights separate the liquid from the night floor. |
| [Sand Djinn](../standard-review/vfx-shots-02.jpg) | 1 | 9.4 | A sand funnel grows into a muscular figure with raised fists. Its slam ejects dark stone and leaves a horizontal bank of dust over glowing cracks. |
| [Chrono Fracture](../standard-review/vfx-shots-01.jpg) | 4 | 9.5 | Three fine gold dials fold over a levitating cyan figure. The lifted clockwork floor drops away as an hourglass takes over the center. |
| [Orbital Lance](../standard-review/vfx-shots-02.jpg) | 4 | 9.5 | A thin red targeting line becomes a thick white strike. The expanding blue front gives way to an orange crater and a mushroom-shaped column of cooling smoke. |
| [Solar Lotus](../standard-review/vfx-shots-01.jpg) | 3 | 9.5 | Bright outer petals open first; darker, veined inner petals cradle the sun as rays spread across the ground. The flower darkens around a small surviving core. |
| [Cryo Dendrite Nova](../standard-review/vfx-shots-02.jpg) | 2 | 9.6 | Six frosted branches expand beneath a clear blue dome, then the shell bursts outward. Ground crystals remain sharp through the cloud of flying fragments. |
| [Prism Cathedral](../standard-review/vfx-shots-01.jpg) | 1 | 9.6 | A falling white shaft raises an arched rose window above the gilded floor dial and its rainbow rays. The intact violet and cyan panes are recognizable in the shards that fly past the targets. |

## vfx-shots-2

| Cast or mechanic | Sheet row | Score / 10 | Observed in gameplay |
|---|---:|---:|---|
| [Event Horizon](../standard-review/vfx-shots-2-01.jpg) | 2 | 9.1 | Sparse gold and violet streaks contract toward the target before a bright purple front expands through it. The large front briefly obscures the caster, then settles into warped ground rings. |
| [Starfall Barrage](../standard-review/vfx-shots-2-02.jpg) | 4 | 9.2 | Separate floor marks predict the smaller impacts before a large fiery strike fills the central mark. The surviving embers and smoke distinguish those landing sites afterward. |
| [Thousand Blades](../standard-review/vfx-shots-2-01.jpg) | 5 | 9.2 | Raised blades hang above a clearly marked impact circle, plunge in a bright column, and scatter white splinters among the fallen targets. The upper rack partly leaves the normal camera view. |
| [Sakura Tempest](../standard-review/vfx-shots-2-02.jpg) | 3 | 9.4 | The pink canopy grows into a legible tree before a bright spiral carries petals past the targets. The trunk and its floor ring remain visible among the falling leaves. |
| [Tempest Crown](../standard-review/vfx-shots-2-01.jpg) | 3 | 9.4 | Slender conductors frame the empty center before the cloud connects them with branching violet lightning. Broken red-hot channels mark where the electricity struck. |
| [Blood Eclipse](../standard-review/vfx-shots-2-02.jpg) | 1 | 9.5 | A black disc with a red corona hangs above widening blood-red arcs. A vertical red beam connects it to the marked floor before it breaks into drifting fragments. |
| [Ink Kraken](../standard-review/vfx-shots-2-01.jpg) | 1 | 9.5 | Black arms curl out of a red seal, exposing gold inner edges as they fall. A white ink splash gives way to a flat, smoking stamp. |
| [Maelstrom Tide](../standard-review/vfx-shots-2-02.jpg) | 5 | 9.5 | A clear curling wall of water breaks upward from the ring and sends a white foam sheet across the floor. The surviving funnel winds back down into an animated pool. |
| [Paper Dragon](../standard-review/vfx-shots-2-01.jpg) | 4 | 9.5 | Loose white folds assemble into a sharply toothed, coiling dragon. A sweeping blue floor field carries the separated paper fragments clear of the target. |
| [Glitch Cascade](../standard-review/vfx-shots-2-02.jpg) | 2 | 9.6 | A cyan wire cube breaks into magenta tiles and a scrolling field of glyphs. The squared floor grid and pixel-sized debris carry the same visual language through the burst and fade. |
