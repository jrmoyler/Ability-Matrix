# Castable visual review, entries 1–212

This covers the first 212 live castables in `catalogRoster()` order. I compared sampled gameplay frames for silhouette, target occlusion, impact readability and contrast. The archive table describes the linked 8 m gameplay sheets from earlier work. Those findings are retest priorities. They may have changed on this branch.

## PR 58 samples

I inspected [14 new arena sheets](arena/cast.md) covering the first 84 IDs and a separate Crosscut retake. Another focused strip shows Glacial Prison between standard samples. The remaining 127 IDs have archived observations only. The sheets show selected stills. They cannot establish motion quality, performance or a grade above 8.5.

The most urgent retests are Fire Boost and Void Slash at frame 8, Chrono Fracture at 60, and Event Horizon and Starfall Barrage at 98. Look for loss of target visibility during peak intensity. Dragonfire Circle needs a longer sample beyond frame 108 to check whether the dragon ever fits in the shot.

Reproduce standard samples with `node tools/capture-standard-catalog.mjs <output-directory> <uid>` and the [capture instructions](../../tools/capture-standard-catalog.mjs). The two focused strips use frames 19 and 46. Particle placement and target positions can vary.

| ID | Sheet and row | PR 58 observation |
|---|---|---|
| `linear/ice` | [cast-01 / 1](arena/cast-01.webp) | The tallest ice tips now fit tightly within frame 48. The white mist still obscures the feet at 8. |
| `linear/thunder` | [cast-01 / 2](arena/cast-01.webp) | The blue speckled floor remains prominent after the lightning disappears at frame 48. |
| `linear/meteor` | [cast-01 / 3](arena/cast-01.webp) | The orange launch plume briefly covers the caster but the branching impact scar remains clear. |
| `linear/beam` | [cast-01 / 4](arena/cast-01.webp) | At frame 24 the large ground circles compete with the central white spiral. |
| `linear/snare` | [cast-01 / 5](arena/cast-01.webp) | The violet strands are distinct and fallen bodies remain visible near the rim at frame 48. |
| `linear/glacier` | [cast-01 / 6](arena/cast-01.webp) | The initial white dome is very bright. Individual spikes separate more clearly at full rise. |
| `linear-ext/pyre` | [cast-02 / 1](arena/cast-02.webp) | White tips merge over the middle of the ring but red lower facets stay visible. |
| `linear-ext/kraken` | [cast-02 / 2](arena/cast-02.webp) | The tentacles emerge from separate pools, but their curved tips leave the frame at 24 and 48. |
| `linear-ext/electrical` | [cast-02 / 3](arena/cast-02.webp) | The orange sphere remains clear above the socket even with the blue floor pattern. |
| `linear-ext/earth` | [cast-02 / 4](arena/cast-02.webp) | The pointed stone tip is visible at 8. The spire extends above view at 24 and 48, with weak surface contrast against brown dust. |
| `linear-ext/portal` | [cast-02 / 5](arena/cast-02.webp) | The leafy arch now fits tightly within frame 108. The central green spiral remains distinct from the dark stones. |
| `linear-ext/aether` | [cast-02 / 6](arena/cast-02.webp) | The upright blue spiral resolves clearly at frame 108, well after the floor rings. |
| `linear-ext/firePortal` | [cast-03 / 1](arena/cast-03.webp) | The orange ring contrasts against a dark center. The initial flame hides part of the caster. |
| `linear-ext/boost` | [cast-03 / 2](arena/cast-03.webp) | White foot ring stays legible inside the blue arcs even after the wider opening ring fades. |
| `linear-ext/magic` | [cast-03 / 3](arena/cast-03.webp) | A bright electric outline around the feet competes with the subtler violet ribbon at frame 48. |
| `linear-ext/fire` | [cast-03 / 4](arena/cast-03.webp) | The first very bright orange dome masks part of the caster. The heated floor is distinct later. |
| `linear-extended/ward` | [cast-03 / 5](arena/cast-03.webp) | The translucent red wall preserves a clear view of rock spires around the central spark. |
| `linear-extended/acid` | [cast-03 / 6](arena/cast-03.webp) | The circular edge is sharply defined while the fine green vapor blends into the pool. |
| `linear-extended/growth` | [cast-04 / 1](arena/cast-04.webp) | Thin vine tendrils surround the seed. The top of the orb extends above the panel at 60. |
| `linear-extended/cyber` | [cast-04 / 2](arena/cast-04.webp) | The head and its bright mesh are visible at frame 8. The cyan ground pattern dominates by frame 24. |
| `linear-extended/venom` | [cast-04 / 3](arena/cast-04.webp) | The lower purple cluster stands out against green light but mist softens the tallest tips. |
| `linear-extended/quake` | [cast-04 / 4](arena/cast-04.webp) | Tall columns leave frame at peak, while individual stones at the base remain readable through the dust. |
| `linear-extended/ink` | [cast-04 / 5](arena/cast-04.webp) | The white foam border persists after the central spray has cleared. The dark interior retains a cyan ripple. |
| `linear-extended/astral` | [cast-04 / 6](arena/cast-04.webp) | The first suspended dark orb crops at the top before receding. The airborne figure stands clear at frame 24. |
| `linear-extended/cascade` | [cast-05 / 1](arena/cast-05.webp) | The teal star retains a sharp core, but the upper rays leave frame from 24 onward. |
| `linear-extended/rend` | [cast-05 / 2](arena/cast-05.webp) | The central beam now retains visible coil edges at 108. The figure behind the beam is obscured. |
| `handcast/flux` | [cast-05 / 3](arena/cast-05.webp) | Red filaments burst outward at 24, leaving a readable hollow red shell at 60. |
| `handcast/voidslash` | [cast-05 / 4](arena/cast-05.webp) | The white slash masks the struck figures at 8 before shrinking to a small point by 24. |
| `handcast/glacial` | [cast-05 / 5](arena/cast-05.webp) | The central spray blends into the bright ice cloud, which persists after the last airborne shards. |
| `handcast/shard` | [cast-05 / 6](arena/cast-05.webp) | Darker violet facets stay distinct beneath the star at 60 and 108. |
| `handcast/frost` | [cast-06 / 1](arena/cast-06.webp) | The nearer subject is visible behind the ice at 24 and 60, though the white base still partly hides the legs. The [focused retake](castables/frost-after.jpg) shows the same issue. |
| `handcast/toxic` | [cast-06 / 2](arena/cast-06.webp) | Pale green silhouettes blend into the brightest crossing lines at the bubble base. |
| `handcast/phoenix` | [cast-06 / 3](arena/cast-06.webp) | The two gold wing forms separate at 60. Upper feathers clip as they rise at 108. |
| `handcast/monowheel` | [cast-06 / 4](arena/cast-06.webp) | The red sweep changes direction clearly. The small wheel is difficult to distinguish near the caster at 108. |
| `handcast/drone` | [cast-06 / 5](arena/cast-06.webp) | The hovering drone reads most clearly at 24. Its red targeting sector is easier to track than its body later. |
| `casting/shark` | [cast-06 / 6](arena/cast-06.webp) | The shark breaks the left surface at 24 and the right pool splashes at 60. Both pools darken markedly by 108. |
| `casting/chains` | [cast-07 / 1](arena/cast-07.webp) | The upper ring partly clips at 24 but the fan of extended chains is visible at 60. |
| `casting/dragon` | [cast-07 / 2](arena/cast-07.webp) | The red telegraph is clear. The dragon barely enters frame at 60 and remains mostly outside the shot during the flame sweep at 108. |
| `casting/gyro` | [cast-07 / 3](arena/cast-07.webp) | A narrow purple column gives way to a distinct spinning frame, then a saturated white core at 108. |
| `casting/amethyst` | [cast-07 / 4](arena/cast-07.webp) | Individual floating purple stones are distinct at 60. Their shatter leaves a small pink mark. |
| `casting/tome` | [cast-07 / 5](arena/cast-07.webp) | A faint book appears at 24. The much brighter blue dial at 108 competes with the book itself. |
| `casting/reliquary` | [cast-07 / 6](arena/cast-07.webp) | The leaf arch preserves a clear opening around the suspended silhouette at 108. |
| `casting/lance` | [cast-08 / 1](arena/cast-08.webp) | Caster and target circles are both bright at 24, which shortens the apparent path of the lance. |
| `casting/wolf` | [cast-08 / 2](arena/cast-08.webp) | The wolf clears the right portal at 24. The portal rims remain much brighter than the body. |
| `vfx-shots/prism` | [cast-08 / 3](arena/cast-08.webp) | The stained-glass facade remains visible around a very bright rose window before breaking apart at 142. |
| `vfx-shots/mercury` | [cast-08 / 4](arena/cast-08.webp) | Three silver necks arc above the floor at 60, though the center head clips. The remaining pool has a clean reflective edge. |
| `vfx-shots/solar` | [cast-08 / 5](arena/cast-08.webp) | The orange disc and petal veins remain legible at 60 before long spokes spread across the floor. |
| `vfx-shots/chrono` | [cast-08 / 6](arena/cast-08.webp) | Gold discs frame the raised cyan figure. Scattered dark floor plates are less legible at 142. |
| `vfx-shots/aurora` | [cast-09 / 1](arena/cast-09.webp) | The upper teal crest leaves frame at 60 and 98. A dense fan of rays covers the center at 142. |
| `vfx-shots/djinn` | [cast-09 / 2](arena/cast-09.webp) | Raised arms crop at 60, but the figure and thrown boulders separate clearly against the ground at 98. |
| `vfx-shots/cryo` | [cast-09 / 3](arena/cast-09.webp) | The transparent shell reveals the targets at 60. At 98 the bright center merges with several pieces of ice. |
| `vfx-shots/spore` | [cast-09 / 4](arena/cast-09.webp) | The red cap and yellow roots are distinct at 60. Large foreground curls compete with the center at 98. |
| `vfx-shots/orbital` | [cast-09 / 5](arena/cast-09.webp) | A narrow red guide precedes a white strike. The gray smoke column has a clear stem and base at 142. |
| `vfx-shots/banshee` | [cast-09 / 6](arena/cast-09.webp) | The turquoise spirits overlap at 60. A distinct white figure rises above the beam at 98. |
| `vfx-shots-2/ink` | [cast-10 / 1](arena/cast-10.webp) | Dark arms are difficult to separate at 60, but gold inner edges make their loops legible at 98. |
| `vfx-shots-2/horizon` | [cast-10 / 2](arena/cast-10.webp) | The purple radial flash fills nearly the entire view at 98. The actor is visible but the targets disappear in the burst. |
| `vfx-shots-2/tempest` | [cast-10 / 3](arena/cast-10.webp) | The bright blue strike changes to broad orange cracks at 98. The smoke funnel above remains comparatively dim. |
| `vfx-shots-2/paper` | [cast-10 / 4](arena/cast-10.webp) | The white folded body reads clearly at 60. The deep blue paper cloud partially covers the caster at 142. |
| `vfx-shots-2/blades` | [cast-10 / 5](arena/cast-10.webp) | Most blades sit above frame during anticipation. Their central fall is clear inside the cyan impact dome. |
| `vfx-shots-2/eclipse` | [cast-10 / 6](arena/cast-10.webp) | The dark disc remains visible over the red crossing trails before the vertical beam connects at 98. |
| `vfx-shots-2/glitch` | [cast-11 / 1](arena/cast-11.webp) | The cyan grid covers the visible floor at 98 and draws attention away from the fractured cube. |
| `vfx-shots-2/sakura` | [cast-11 / 2](arena/cast-11.webp) | The pale pink canopy holds its shape through the orbiting ribbons, but loose petals dominate at 142. |
| `vfx-shots-2/starfall` | [cast-11 / 3](arena/cast-11.webp) | Three impact marks are visible at 60. Overlapping fireballs and rock fragments hide the center at 98. |
| `vfx-shots-2/maelstrom` | [cast-11 / 4](arena/cast-11.webp) | The curved jet stays distinct above the white foam. Wide surface ripples reach the visible boundary by 98. |
| `collective/tempest` | [cast-11 / 5](arena/cast-11.webp) | The dark funnel is clear against the targets at 24, but the upper bands blend into the background at 108. |
| `collective/dune` | [cast-11 / 6](arena/cast-11.webp) | Airborne sand covers the caster at 24. The ridges of the settled sand are more distinct at 108. |
| `collective/prism` | [cast-12 / 1](arena/cast-12.webp) | White light briefly washes out the prism at 24 before separating into visible green, cyan and orange beams. |
| `collective/chain` | [cast-12 / 2](arena/cast-12.webp) | Dense white discharge partly hides the caster at 8. The later dark purple impact is easier to separate from the blue floor. |
| `collective/graviton` | [cast-12 / 3](arena/cast-12.webp) | The black center has a clear violet rim at 60. The suspended spiral remains separate from the ground well. |
| `collective/blink` | [cast-12 / 4](arena/cast-12.webp) | The near white-edged rift fills most of the foreground at 24 and clips at the lower edge. |
| `collective/sonic` | [cast-12 / 5](arena/cast-12.webp) | The purple wave is now easy to locate against the navy background, especially at the bright upper rim. |
| `collective/crimson` | [cast-12 / 6](arena/cast-12.webp) | A red disc hangs above a clearly drawn symbol at 24. Green light under the red residue changes the color read at 108. |
| `collective/swarm` | [cast-13 / 1](arena/cast-13.webp) | Individual meteor trajectories are difficult to judge. Two bright impact domes merge at 60. |
| `collective/aegis` | [cast-13 / 2](arena/cast-13.webp) | The hex pattern stays clear through the dome, with a small bright highlight toward the top at 108. |
| `collective/spore` | [cast-13 / 3](arena/cast-13.webp) | Pale mushroom caps are distinct from the green plume. Fine roots merge at the center. |
| `collective/chrono` | [cast-13 / 4](arena/cast-13.webp) | The dense white clock shell obscures the figures at 60. The thin remaining arcs are visible at 108. |
| `matrix-new/gale` | [cast-13 / 5](arena/cast-13.webp) | The two outer funnels frame a dimmer central spiral as the initial cloud dissipates. |
| `matrix-new/emberveil` | [cast-13 / 6](arena/cast-13.webp) | The diamond openings remain readable low on the dome, though the upper left intersections merge at 48. |
| `matrix-new/umbra` | [cast-14 / 1](arena/cast-14.webp) | Purple fingers overlap the dark standing figures at 24. A bright ground edge helps locate the grasp. |
| `matrix-new/geode` | [cast-14 / 2](arena/cast-14.webp) | The opaque stone completely encloses its targets at 24. Seams emerge by 48, before the break is visible. |
| `matrix-new/aetherblade` | [cast-14 / 3](arena/cast-14.webp) | The blade is legible at launch. The upper end crops as the bright runes overlap the targets at 24. |
| `matrix-new/mirage` | [cast-14 / 4](arena/cast-14.webp) | The pale duplicate partly merges with the targets, especially where the translucent faces overlap at 48. |
| `matrix-new/bloodroot` | [cast-14 / 5](arena/cast-14.webp) | The raised red branches remain distinct at 24 but merge with the sprawling lower thorns at 48. |
| `matrix-new/ionstorm` | [cast-14 / 6](arena/cast-14.webp) | Two figures are silhouetted against the bright column at 24. The separate blue arcs remain visible around its sides. |
| `codex/crosscut` | [Focused retake](castables/crosscut.jpg) | The mint tips are visible above the leaves at frame 19. The leaf cluster dominates at 46. |

## Archived gameplay

| ID | Sheet and row | Archive observation |
|---|---|---|
| `linear/ice` | [linear-01 / 1](../castables/handoff/standard-review/linear-01.jpg) | The tallest ice blade clips the upper border at full rise. |
| `linear/thunder` | [linear-01 / 2](../castables/handoff/standard-review/linear-01.jpg) | The early ring overpowers the very short blue discharge. |
| `linear/meteor` | [linear-01 / 3](../castables/handoff/standard-review/linear-01.jpg) | Orange flame contracts to a recognizable branching scar. |
| `linear/beam` | [linear-01 / 4](../castables/handoff/standard-review/linear-01.jpg) | Bright concentric coils merge at the beam origin. |
| `linear/snare` | [linear-01 / 5](../castables/handoff/standard-review/linear-01.jpg) | Vertical braids remain distinct above a wide violet footprint. |
| `linear/glacier` | [linear-02 / 1](../castables/handoff/standard-review/linear-02.jpg) | The hollow ice crown preserves negative space but loses detail at its brightest tips. |
| `linear-ext/pyre` | [linear-ext-01 / 1](../castables/handoff/standard-review/linear-ext-01.jpg) | A dark central gap separates the hot red spikes. |
| `linear-ext/kraken` | [linear-ext-01 / 2](../castables/handoff/standard-review/linear-ext-01.jpg) | Several long pink arms extend beyond the top edge. |
| `linear-ext/electrical` | [linear-ext-01 / 3](../castables/handoff/standard-review/linear-ext-01.jpg) | Thin arcs retain contrast around a clearly suspended red sphere. |
| `linear-ext/earth` | [linear-ext-01 / 4](../castables/handoff/standard-review/linear-ext-01.jpg) | The tall brown pillar blends with its dust and leaves the top of frame. |
| `linear-ext/portal` | [linear-ext-01 / 5](../castables/handoff/standard-review/linear-ext-01.jpg) | A green floor marker gives way to a clearly framed stone arch. |
| `linear-ext/aether` | [linear-ext-02 / 1](../castables/handoff/standard-review/linear-ext-02.jpg) | Concentric blue floor ripples precede an upright spiral. |
| `linear-ext/firePortal` | [linear-ext-02 / 2](../castables/handoff/standard-review/linear-ext-02.jpg) | The orange rim contrasts strongly with a nearly empty interior. |
| `linear-ext/boost` | [linear-ext-02 / 3](../castables/handoff/standard-review/linear-ext-02.jpg) | Electric pooling masks the lower legs. |
| `linear-ext/magic` | [linear-ext-02 / 4](../castables/handoff/standard-review/linear-ext-02.jpg) | A violet ribbon crosses the torso while the feet lift clear. |
| `linear-ext/fire` | [linear-ext-02 / 5](../castables/handoff/standard-review/linear-ext-02.jpg) | The floor cracks are clearer than the nearly solid golden figure. |
| `linear-extended/ward` | [linear-extended-01 / 1](../castables/handoff/standard-review/linear-extended-01.jpg) | The translucent wall leaves internal rock formations legible. |
| `linear-extended/acid` | [linear-extended-01 / 2](../castables/handoff/standard-review/linear-extended-01.jpg) | Luminous yellow edging dominates the green liquid texture. |
| `linear-extended/growth` | [linear-extended-01 / 3](../castables/handoff/standard-review/linear-extended-01.jpg) | Leaves sit below a very bright and briefly saturated central seed. |
| `linear-extended/cyber` | [linear-extended-01 / 4](../castables/handoff/standard-review/linear-extended-01.jpg) | The leading blue mesh is hard to separate from the actor at launch. |
| `linear-extended/venom` | [linear-extended-01 / 5](../castables/handoff/standard-review/linear-extended-01.jpg) | Green haze softens the purple thorn tips. |
| `linear-extended/quake` | [linear-extended-02 / 1](../castables/handoff/standard-review/linear-extended-02.jpg) | Dark vertical rocks lose internal detail after the initial dust clears. |
| `linear-extended/ink` | [linear-extended-02 / 2](../castables/handoff/standard-review/linear-extended-02.jpg) | The broad white foam rim remains visible after the dark center settles. |
| `linear-extended/astral` | [linear-extended-02 / 3](../castables/handoff/standard-review/linear-extended-02.jpg) | A bright figure briefly disappears against the lower edge of the violet sphere. |
| `linear-extended/cascade` | [linear-extended-02 / 4](../castables/handoff/standard-review/linear-extended-02.jpg) | The blue star remains sharp above the ring. |
| `linear-extended/rend` | [linear-extended-02 / 5](../castables/handoff/standard-review/linear-extended-02.jpg) | The final white pillar conceals the inner coils. |
| `handcast/flux` | [handcast-01 / 1](../castables/handoff/standard-review/handcast-01.jpg) | The web breaks into isolated red filaments with ample space around the caster. |
| `handcast/voidslash` | [handcast-01 / 2](../castables/handoff/standard-review/handcast-01.jpg) | The white slash briefly replaces the target silhouette entirely. |
| `handcast/glacial` | [handcast-01 / 3](../castables/handoff/standard-review/handcast-01.jpg) | The shattering burst leaves distinct loose shards at the edges. |
| `handcast/shard` | [handcast-01 / 4](../castables/handoff/standard-review/handcast-01.jpg) | The tall central crystal separates cleanly from the shorter purple facets. |
| `handcast/frost` | [handcast-01 / 5](../castables/handoff/standard-review/handcast-01.jpg) | The white wall masks the prisoners during the opening flash. |
| `handcast/toxic` | [handcast-02 / 1](../castables/handoff/standard-review/handcast-02.jpg) | Bubble latitude lines remain clear but the bright base obscures feet. |
| `handcast/phoenix` | [handcast-02 / 2](../castables/handoff/standard-review/handcast-02.jpg) | Flaming loops cross the targets repeatedly in the sampled positions. |
| `handcast/monowheel` | [handcast-02 / 3](../castables/handoff/standard-review/handcast-02.jpg) | The red sweep is legible, though the bot itself is tiny. |
| `handcast/drone` | [handcast-02 / 4](../castables/handoff/standard-review/handcast-02.jpg) | The drone is difficult to pick out above its wide red warning sector. |
| `casting/shark` | [casting-01 / 1](../castables/handoff/standard-review/casting-01.jpg) | Two separate pools mark emergence and return. |
| `casting/chains` | [casting-01 / 2](../castables/handoff/standard-review/casting-01.jpg) | The golden links are thin relative to their floor seal. |
| `casting/dragon` | [casting-01 / 3](../castables/handoff/standard-review/casting-01.jpg) | The dragon and flame dominate the lower right and hide the landing spot. |
| `casting/gyro` | [casting-01 / 4](../castables/handoff/standard-review/casting-01.jpg) | The purple column resolves into clearly nested rings. |
| `casting/amethyst` | [casting-01 / 5](../castables/handoff/standard-review/casting-01.jpg) | Individual floating stones are visible, with a weak final silhouette. |
| `casting/tome` | [casting-02 / 1](../castables/handoff/standard-review/casting-02.jpg) | There is little visible anticipation before the book and blue ring appear. |
| `casting/reliquary` | [casting-02 / 2](../castables/handoff/standard-review/casting-02.jpg) | Vines enclose the target without losing the opening in the arch. |
| `casting/lance` | [casting-02 / 3](../castables/handoff/standard-review/casting-02.jpg) | The launch cage competes with the similarly bright target sphere. |
| `casting/wolf` | [casting-02 / 4](../castables/handoff/standard-review/casting-02.jpg) | The white running figure overlaps the luminous exit portal. |
| `vfx-shots/prism` | [vfx-shots-01 / 1](../castables/handoff/standard-review/vfx-shots-01.jpg) | Rainbow spokes draw more attention than the narrow central spires. |
| `vfx-shots/mercury` | [vfx-shots-01 / 2](../castables/handoff/standard-review/vfx-shots-01.jpg) | Metal heads are distinct but the flattened puddle nearly disappears. |
| `vfx-shots/solar` | [vfx-shots-01 / 3](../castables/handoff/standard-review/vfx-shots-01.jpg) | Orange petals surround a well-defined solar disc. |
| `vfx-shots/chrono` | [vfx-shots-01 / 4](../castables/handoff/standard-review/vfx-shots-01.jpg) | The cyan figure separates from a gold clock and fractured floor. |
| `vfx-shots/aurora` | [vfx-shots-01 / 5](../castables/handoff/standard-review/vfx-shots-01.jpg) | The final radiating spikes cover much of the summoned body. |
| `vfx-shots/djinn` | [vfx-shots-02 / 1](../castables/handoff/standard-review/vfx-shots-02.jpg) | A brown dust bank hides nearly all details of the summoned figure at collapse. |
| `vfx-shots/cryo` | [vfx-shots-02 / 2](../castables/handoff/standard-review/vfx-shots-02.jpg) | Long blue crystals retain a radial arrangement through the burst. |
| `vfx-shots/spore` | [vfx-shots-02 / 3](../castables/handoff/standard-review/vfx-shots-02.jpg) | Foreground curls crowd the bottom third and wash over the caster. |
| `vfx-shots/orbital` | [vfx-shots-02 / 4](../castables/handoff/standard-review/vfx-shots-02.jpg) | The white strike blows out its center before a clear smoke plume. |
| `vfx-shots/banshee` | [vfx-shots-02 / 5](../castables/handoff/standard-review/vfx-shots-02.jpg) | Ghost silhouettes stay distinct around the rising central beam. |
| `vfx-shots-2/ink` | [vfx-shots-2-01 / 1](../castables/handoff/standard-review/vfx-shots-2-01.jpg) | Dark arms lose definition until the rim light appears. |
| `vfx-shots-2/horizon` | [vfx-shots-2-01 / 2](../castables/handoff/standard-review/vfx-shots-2-01.jpg) | Purple radial flash fills nearly the entire visible arena. |
| `vfx-shots-2/tempest` | [vfx-shots-2-01 / 3](../castables/handoff/standard-review/vfx-shots-2-01.jpg) | The central lightning strike transitions to a wide red fissure pattern. |
| `vfx-shots-2/paper` | [vfx-shots-2-01 / 4](../castables/handoff/standard-review/vfx-shots-2-01.jpg) | Blue ground surge and loose paper fragments compete around the center. |
| `vfx-shots-2/blades` | [vfx-shots-2-01 / 5](../castables/handoff/standard-review/vfx-shots-2-01.jpg) | Hanging blade tips are visible but most blade bodies sit above frame. |
| `vfx-shots-2/eclipse` | [vfx-shots-2-02 / 1](../castables/handoff/standard-review/vfx-shots-2-02.jpg) | The dark disc anchors the narrow red beam. |
| `vfx-shots-2/glitch` | [vfx-shots-2-02 / 2](../castables/handoff/standard-review/vfx-shots-2-02.jpg) | The cyan grid is stronger than the central silhouette at peak. |
| `vfx-shots-2/sakura` | [vfx-shots-2-02 / 3](../castables/handoff/standard-review/vfx-shots-2-02.jpg) | The pink canopy stays recognizable despite heavy petal scatter. |
| `vfx-shots-2/starfall` | [vfx-shots-2-02 / 4](../castables/handoff/standard-review/vfx-shots-2-02.jpg) | Several overlapping impacts mask the central target. |
| `vfx-shots-2/maelstrom` | [vfx-shots-2-02 / 5](../castables/handoff/standard-review/vfx-shots-2-02.jpg) | A distinct curved jet sits above expanding teal foam. |
| `collective/tempest` | [collective-01 / 1](../castables/handoff/standard-review/collective-01.jpg) | The dark funnel relies on thin highlights after the blue ring dissipates. |
| `collective/dune` | [collective-01 / 2](../castables/handoff/standard-review/collective-01.jpg) | The sand mound and swept floor blend into one tan shape. |
| `collective/prism` | [collective-01 / 3](../castables/handoff/standard-review/collective-01.jpg) | An overhead white ray divides into discrete colored paths. |
| `collective/chain` | [collective-01 / 4](../castables/handoff/standard-review/collective-01.jpg) | Short arcs crowd the target cluster and decay to a purple patch. |
| `collective/graviton` | [collective-01 / 5](../castables/handoff/standard-review/collective-01.jpg) | The dark suspended ring remains separate from the larger floor well. |
| `collective/blink` | [collective-02 / 1](../castables/handoff/standard-review/collective-02.jpg) | Two bright apertures overlap and briefly conceal the actor. |
| `collective/sonic` | [collective-02 / 2](../castables/handoff/standard-review/collective-02.jpg) | The brown travelling front is hard to see against the shadowed floor. |
| `collective/crimson` | [collective-02 / 3](../castables/handoff/standard-review/collective-02.jpg) | A thin red vertical link joins the suspended moon to a clear glyph. |
| `collective/swarm` | [collective-02 / 4](../castables/handoff/standard-review/collective-02.jpg) | The descending rocks retain dark cores inside the flames. |
| `collective/aegis` | [collective-02 / 5](../castables/handoff/standard-review/collective-02.jpg) | Hexagonal cells preserve the dome silhouette over a moving bright spot. |
| `collective/spore` | [collective-03 / 1](../castables/handoff/standard-review/collective-03.jpg) | The green plume fades into a dense pale ground tangle. |
| `collective/chrono` | [collective-03 / 2](../castables/handoff/standard-review/collective-03.jpg) | The white clockwork sphere becomes crowded with overlapping fine lines. |
| `matrix-new/gale` | [matrix-new-01 / 1](../castables/handoff/standard-review/matrix-new-01.jpg) | Two slender gusts flank an open lane after the initial flash. |
| `matrix-new/emberveil` | [matrix-new-01 / 2](../castables/handoff/standard-review/matrix-new-01.jpg) | The orange lattice is distinct but its brightest intersections merge. |
| `matrix-new/umbra` | [matrix-new-01 / 3](../castables/handoff/standard-review/matrix-new-01.jpg) | Dark fingers blend into the standing targets. |
| `matrix-new/geode` | [matrix-new-01 / 4](../castables/handoff/standard-review/matrix-new-01.jpg) | Bright seams erase surface facets just before the shell opens. |
| `matrix-new/aetherblade` | [matrix-new-01 / 5](../castables/handoff/standard-review/matrix-new-01.jpg) | The upright blue sword remains identifiable after the white burst. |
| `matrix-new/mirage` | [matrix-new-02 / 1](../castables/handoff/standard-review/matrix-new-02.jpg) | The mirage has a readable outline but its colors overlap the target. |
| `matrix-new/bloodroot` | [matrix-new-02 / 2](../castables/handoff/standard-review/matrix-new-02.jpg) | Red thorn branches and the ground stain merge late. |
| `matrix-new/ionstorm` | [matrix-new-02 / 3](../castables/handoff/standard-review/matrix-new-02.jpg) | The central white column eclipses targets despite readable lateral bolts. |
| `matrix-new/obsidianwall` | [matrix-new-02 / 4](../castables/handoff/standard-review/matrix-new-02.jpg) | Violet highlights separate the dark vertical blades. |
| `matrix-new/starfall` | [matrix-new-02 / 5](../castables/handoff/standard-review/matrix-new-02.jpg) | Large golden flares overlap the center of the constellation. |
| `matrix-new/voidstep` | [matrix-new-03 / 1](../castables/handoff/standard-review/matrix-new-03.jpg) | The nearer purple opening clips the bottom and tints the whole scene. |
| `matrix-new/crystallineheart` | [matrix-new-03 / 2](../castables/handoff/standard-review/matrix-new-03.jpg) | A delicate pink heart sits distinctly above the ribs. |
| `atlas/relay` | [atlas-01 / 1](../castables/handoff/standard-review/atlas-01.jpg) | White impact saturation obscures the relay path at contact. |
| `atlas/recall` | [atlas-01 / 2](../castables/handoff/standard-review/atlas-01.jpg) | Amber body echoes form a legible receding trail. |
| `atlas/parallax` | [atlas-01 / 3](../castables/handoff/standard-review/atlas-01.jpg) | The near portal fills the sight line and hides the actor. |
| `atlas/sanctuary` | [atlas-01 / 4](../castables/handoff/standard-review/atlas-01.jpg) | A small gold cap remains visible above pale green leaves. |
| `atlas/polarity` | [atlas-01 / 5](../castables/handoff/standard-review/atlas-01.jpg) | Blue and red nodes become less distinct as their bursts merge. |
| `atlas/echoes` | [atlas-02 / 1](../castables/handoff/standard-review/atlas-02.jpg) | Separate vertical mirror openings surround a clear center. |
| `atlas/chakram` | [atlas-02 / 2](../castables/handoff/standard-review/atlas-02.jpg) | The thrown edge is clearer in flight than at its bright launch. |
| `atlas/reversal` | [atlas-02 / 3](../castables/handoff/standard-review/atlas-02.jpg) | Dark blue armor plates assemble into a brighter round shield. |
| `atlas/stillpoint` | [atlas-02 / 4](../castables/handoff/standard-review/atlas-02.jpg) | Dim violet shell facets obscure figures behind them. |
| `atlas/refractor` | [atlas-02 / 5](../castables/handoff/standard-review/atlas-02.jpg) | A narrow cyan prism separates into bright colored vertical bars. |
| `codex/solarlash` | [codex-01 / 1](../castables/handoff/standard-review/codex-01.jpg) | Forked amber trail contracts to a compact orange scar. |
| `codex/permafrost` | [codex-01 / 2](../castables/handoff/standard-review/codex-01.jpg) | The central crown loses facet contrast against the white ice bed. |
| `codex/avalanche` | [codex-01 / 3](../castables/handoff/standard-review/codex-01.jpg) | Dense powder hides targets and most boulders in the first two panels. |
| `codex/maelstrom` | [codex-01 / 4](../castables/handoff/standard-review/codex-01.jpg) | The blue disk leaves a distinct crescent of foam as it subsides. |
| `codex/riptide` | [codex-01 / 5](../castables/handoff/standard-review/codex-01.jpg) | A low wave front develops into a clear white arc. |
| `codex/zephyr` | [codex-02 / 1](../castables/handoff/standard-review/codex-02.jpg) | A pale funnel remains visible through a translucent cap. |
| `codex/downburst` | [codex-02 / 2](../castables/handoff/standard-review/codex-02.jpg) | Dark wind streaks have weak separation from the navy ground. |
| `codex/pollen` | [codex-02 / 3](../castables/handoff/standard-review/codex-02.jpg) | The closed pink bud opening over green leaves is easy to follow. |
| `codex/seedstorm` | [codex-02 / 4](../castables/handoff/standard-review/codex-02.jpg) | Dense green foliage largely conceals the target. |
| `codex/plague` | [codex-02 / 5](../castables/handoff/standard-review/codex-02.jpg) | The bright green pool holds its outline through the droplet spray. |
| `codex/miasma` | [codex-03 / 1](../castables/handoff/standard-review/codex-03.jpg) | The initial vertical splash ends in a nearly black puddle with a thin rim. |
| `codex/nebula` | [codex-03 / 2](../castables/handoff/standard-review/codex-03.jpg) | Purple lights hover above a faint footprint whose radius is difficult to judge. |
| `codex/nightfall` | [codex-03 / 3](../castables/handoff/standard-review/codex-03.jpg) | The initial crescent is stronger than the dark trailing fragments. |
| `codex/wraiths` | [codex-03 / 4](../castables/handoff/standard-review/codex-03.jpg) | Light ghost bodies separate from the dark floor seal. |
| `codex/sanguine` | [codex-03 / 5](../castables/handoff/standard-review/codex-03.jpg) | The burgundy swell opens into sharply defined red points. |
| `codex/glyphs` | [codex-04 / 1](../castables/handoff/standard-review/codex-04.jpg) | The levitating figure nearly leaves frame above the narrow purple beam. |
| `codex/hourglass` | [codex-04 / 2](../castables/handoff/standard-review/codex-04.jpg) | Gold sand chambers retain a clean waist above the dial. |
| `codex/basalt` | [codex-04 / 3](../castables/handoff/standard-review/codex-04.jpg) | The hot lower edge clearly outlines the raised black platform. |
| `codex/seraph` | [codex-04 / 4](../castables/handoff/standard-review/codex-04.jpg) | Much of each wing extends beyond the top border. |
| `codex/balllightning` | [codex-04 / 5](../castables/handoff/standard-review/codex-04.jpg) | A small white core visually merges with the strongest arc. |
| `codex/railgun` | [codex-05 / 1](../castables/handoff/standard-review/codex-05.jpg) | The dark burst hides figures beneath its pale rim. |
| `codex/orbital` | [codex-05 / 2](../castables/handoff/standard-review/codex-05.jpg) | The narrow red line moves from the edge toward the center of the marked circle. |
| `codex/hoarfrost` | [codex-05 / 3](../castables/handoff/standard-review/codex-05.jpg) | The mirror opening fills with white and masks the target. |
| `codex/rimehalo` | [codex-05 / 4](../castables/handoff/standard-review/codex-05.jpg) | The toothed ring is readable through its gap before closing. |
| `codex/whiteout` | [codex-05 / 5](../castables/handoff/standard-review/codex-05.jpg) | The short ice spikes fade into the dark floor. |
| `codex/calving` | [codex-06 / 1](../castables/handoff/standard-review/codex-06.jpg) | A strong fracture network competes with the distant ice face. |
| `codex/fulgur` | [codex-06 / 2](../castables/handoff/standard-review/codex-06.jpg) | Several vertical bolts create a very bright foreground intersection. |
| `codex/brine` | [codex-06 / 3](../castables/handoff/standard-review/codex-06.jpg) | A visible turquoise lip gives way to almost solid white foam. |
| `codex/glasstide` | [codex-06 / 4](../castables/handoff/standard-review/codex-06.jpg) | The center of the splash loses detail against overlapping white rings. |
| `codex/undertow` | [codex-06 / 5](../castables/handoff/standard-review/codex-06.jpg) | Chains are clearest just before the blue surface turns opaque. |
| `codex/pearltempest` | [codex-07 / 1](../castables/handoff/standard-review/codex-07.jpg) | Several pearls merge with the bright crest before spreading around its edge. |
| `codex/faultchoir` | [codex-07 / 2](../castables/handoff/standard-review/codex-07.jpg) | The ochre spire stays narrow above a much wider fan of light. |
| `codex/quartzspire` | [codex-07 / 3](../castables/handoff/standard-review/codex-07.jpg) | The white central peak reaches the top border above shorter clear shards. |
| `codex/sirennote` | [codex-07 / 4](../castables/handoff/standard-review/codex-07.jpg) | The curved teal ribbon unwinds against a branching floor mark. |
| `codex/vortexbell` | [codex-07 / 5](../castables/handoff/standard-review/codex-07.jpg) | The bright circular wave briefly obscures the descending bell lip. |
| `codex/shearwall` | [codex-08 / 1](../castables/handoff/standard-review/codex-08.jpg) | The dark split gusts leave a rectangular shadow with an abrupt edge. |
| `codex/dustmarch` | [codex-08 / 2](../castables/handoff/standard-review/codex-08.jpg) | Tall dust columns crowd the view near the actor. |
| `codex/harmonic` | [codex-08 / 3](../castables/handoff/standard-review/codex-08.jpg) | The individual reed tops are clearer than their overlapping bases. |
| `codex/briar` | [codex-08 / 4](../castables/handoff/standard-review/codex-08.jpg) | Dark vine ribs arc out of view above an open interior. |
| `codex/mycelium` | [codex-08 / 5](../castables/handoff/standard-review/codex-08.jpg) | Gold caps emerge above a tight cluster of green tendrils. |
| `codex/thornvolley` | [codex-09 / 1](../castables/handoff/standard-review/codex-09.jpg) | A fan of pointed green shafts spreads wide before falling. |
| `codex/bloomcrown` | [codex-09 / 2](../castables/handoff/standard-review/codex-09.jpg) | Red flowers stand out from the pale stems and dark floor. |
| `codex/acidchoir` | [codex-09 / 3](../castables/handoff/standard-review/codex-09.jpg) | Overlapping yellow disks obscure the center. |
| `codex/bilelance` | [codex-09 / 4](../castables/handoff/standard-review/codex-09.jpg) | The dark green splash almost disappears after the initial bright contact. |
| `codex/sporecoffin` | [codex-09 / 5](../castables/handoff/standard-review/codex-09.jpg) | Bright spore nodes trace distinct arcs around the dome. |
| `codex/noxioushalo` | [codex-10 / 1](../castables/handoff/standard-review/codex-10.jpg) | A suspended yellow ring maintains a visible gap above its ground trace. |
| `codex/vitriol` | [codex-10 / 2](../castables/handoff/standard-review/codex-10.jpg) | The dense curtain of drops competes with the yellow pool for contrast. |
| `codex/haloguillotine` | [codex-10 / 3](../castables/handoff/standard-review/codex-10.jpg) | A slim white blade emerges distinctly from its halo. |
| `codex/reliquarydawn` | [codex-10 / 4](../castables/handoff/standard-review/codex-10.jpg) | Gold pillars wash to white as the outer burst expands. |
| `codex/horizon` | [codex-10 / 5](../castables/handoff/standard-review/codex-10.jpg) | The purple cylindrical boundary collapses into a much brighter disc. |
| `codex/pulsar` | [codex-11 / 1](../castables/handoff/standard-review/codex-11.jpg) | The white core merges with the moving stripe at its bend. |
| `codex/darkwell` | [codex-11 / 2](../castables/handoff/standard-review/codex-11.jpg) | A jagged violet crown separates from a dark starry disk. |
| `codex/cometharpoon` | [codex-11 / 3](../castables/handoff/standard-review/codex-11.jpg) | The impact spikes are clearer than the short approach. |
| `codex/orbitlock` | [codex-11 / 4](../castables/handoff/standard-review/codex-11.jpg) | Individual satellites spread into an easily traced elliptical orbit. |
| `codex/umbral` | [codex-11 / 5](../castables/handoff/standard-review/codex-11.jpg) | A pale crescent crosses from side to side beneath a visible tether. |
| `codex/voidbloom` | [codex-12 / 1](../castables/handoff/standard-review/codex-12.jpg) | Deep indigo petals lose definition against the dark center. |
| `codex/shadepuppet` | [codex-12 / 2](../castables/handoff/standard-review/codex-12.jpg) | Strings reach the top edge but the suspended puppets remain distinct. |
| `codex/eclipseneedle` | [codex-12 / 3](../castables/handoff/standard-review/codex-12.jpg) | The small dark core is legible through the spokes of the flash. |
| `codex/hemorrhage` | [codex-12 / 4](../castables/handoff/standard-review/codex-12.jpg) | A bright tracer leads a darker red ring into a low wall. |
| `codex/clotarmor` | [codex-12 / 5](../castables/handoff/standard-review/codex-12.jpg) | Glossy crimson plates conceal the target behind the front row. |
| `codex/arterial` | [codex-13 / 1](../castables/handoff/standard-review/codex-13.jpg) | The dark vertical whip loses its outline along the top shadow. |
| `codex/baptism` | [codex-13 / 2](../castables/handoff/standard-review/codex-13.jpg) | A red stream visibly connects the glowing apex and the pool. |
| `codex/heartstake` | [codex-13 / 3](../castables/handoff/standard-review/codex-13.jpg) | A thin stem and root network support a pronounced red crown. |
| `codex/veinlattice` | [codex-13 / 4](../castables/handoff/standard-review/codex-13.jpg) | Deep red crossings merge near the floor and obscure the actors. |
| `codex/sigilgate` | [codex-13 / 5](../castables/handoff/standard-review/codex-13.jpg) | The upright rune wheel crops at the top before flattening into a bright disc. |
| `codex/prismlie` | [codex-14 / 1](../castables/handoff/standard-review/codex-14.jpg) | Three pastel crystals give way to one sharp pink prism with a clear spectrum fan. |
| `codex/runemeteor` | [codex-14 / 2](../castables/handoff/standard-review/codex-14.jpg) | The bright sphere stands above upright slabs inside a legible ring. |
| `codex/mindlattice` | [codex-14 / 3](../castables/handoff/standard-review/codex-14.jpg) | Parallel purple bars intersect into a dense front grid. |
| `codex/secondself` | [codex-14 / 4](../castables/handoff/standard-review/codex-14.jpg) | A gold double remains legible against the darker caster. |
| `codex/rewindsnare` | [codex-14 / 5](../castables/handoff/standard-review/codex-14.jpg) | The concentric amber floor pattern nearly absorbs the matching gold detail. |
| `codex/pendulum` | [codex-15 / 1](../castables/handoff/standard-review/codex-15.jpg) | The bright swinging edge disappears toward the upper right. |
| `codex/stasisbell` | [codex-15 / 2](../castables/handoff/standard-review/codex-15.jpg) | The heavy gold enclosure overpowers the hovering bell once assembled. |
| `codex/scarp` | [codex-15 / 3](../castables/handoff/standard-review/codex-15.jpg) | Blocky strata are clear but the broad wall fills most of the visible lane. |
| `codex/sinter` | [codex-15 / 4](../castables/handoff/standard-review/codex-15.jpg) | The surface plates briefly vanish against the similarly colored radial flash. |
| `codex/loess` | [codex-15 / 5](../castables/handoff/standard-review/codex-15.jpg) | Dense brown dust gives way to a low dark mound. |
| `codex/keystone` | [codex-16 / 1](../castables/handoff/standard-review/codex-16.jpg) | Separate blocks with legible gold marks converge into a compact mass. |
| `codex/prismfault` | [codex-16 / 2](../castables/handoff/standard-review/codex-16.jpg) | Overlapping reflective shard edges remain distinguishable close to the torso. |
| `codex/geodecage` | [codex-16 / 3](../castables/handoff/standard-review/codex-16.jpg) | The dark shell is difficult to read until the purple interior opens. |
| `codex/shardchoir` | [codex-16 / 4](../castables/handoff/standard-review/codex-16.jpg) | Separated pink and blue shards converge above a pale dust mark. |
| `codex/lensewell` | [codex-16 / 5](../castables/handoff/standard-review/codex-16.jpg) | Nearly black crystals recede beneath the narrow purple column. |
| `codex/facetvolley` | [codex-17 / 1](../castables/handoff/standard-review/codex-17.jpg) | The purple cluster overlaps the actor and leaves little room to trace the volley. |
| `codex/needleglass` | [codex-17 / 2](../castables/handoff/standard-review/codex-17.jpg) | Thin violet needles are difficult to find against the fractured floor. |
| `codex/katabatic` | [codex-17 / 3](../castables/handoff/standard-review/codex-17.jpg) | White wind streaks disperse into a broad low patch. |
| `codex/rotor` | [codex-17 / 4](../castables/handoff/standard-review/codex-17.jpg) | Individual blades are visible but overlap heavily near the axis. |
| `codex/venturi` | [codex-17 / 5](../castables/handoff/standard-review/codex-17.jpg) | Mint ribbons show a visible pinch at the throat. |
| `codex/crosscut` | [codex-18 / 1](../castables/handoff/standard-review/codex-18.jpg) | The initial X disappears into the dark green leaves in later panels. |
| `codex/subtone` | [codex-18 / 2](../castables/handoff/standard-review/codex-18.jpg) | Gold trumpet mouths face forward but overlap at the center. |
| `codex/clangor` | [codex-18 / 3](../castables/handoff/standard-review/codex-18.jpg) | Warm vertical highlights pick out each dark metal post. |
| `codex/overtone` | [codex-18 / 4](../castables/handoff/standard-review/codex-18.jpg) | A ring of small bells gathers into a dense gold cluster. |
| `codex/whisperwell` | [codex-18 / 5](../castables/handoff/standard-review/codex-18.jpg) | The brass mouths remain legible but the final plume is thin and dark. |
| `codex/cadence` | [codex-19 / 1](../castables/handoff/standard-review/codex-19.jpg) | Thin green vertical forms become nearly black after the base glow fades. |
| `codex/glissando` | [codex-19 / 2](../castables/handoff/standard-review/codex-19.jpg) | The descending pipe lengths remain clear despite darkening faces. |
| `codex/caustic` | [codex-19 / 3](../castables/handoff/standard-review/codex-19.jpg) | A bright bevel separates the taper from the dim shaft. |
| `codex/aureole` | [codex-19 / 4](../castables/handoff/standard-review/codex-19.jpg) | The solar emblem stands above a crowded ring of gold spikes. |
| `codex/photonwell` | [codex-19 / 5](../castables/handoff/standard-review/codex-19.jpg) | The fine light jet is clearer than the dark green bowl. |
| `codex/filament` | [codex-20 / 1](../castables/handoff/standard-review/codex-20.jpg) | Bright threads merge into a dense gold strip beside the actor. |
| `codex/noonblade` | [codex-20 / 2](../castables/handoff/standard-review/codex-20.jpg) | A very wide gold arc competes with the smaller angular blade. |
| `codex/latticeflare` | [codex-20 / 3](../castables/handoff/standard-review/codex-20.jpg) | Overlapping amber struts make the interior difficult to inspect. |
| `codex/censers` | [codex-20 / 4](../castables/handoff/standard-review/codex-20.jpg) | The hanging vessels retain separate chains and clear spacing. |
| `codex/reliclash` | [codex-20 / 5](../castables/handoff/standard-review/codex-20.jpg) | The short gold object is hard to distinguish from its particle trail. |
| `codex/vowcage` | [codex-21 / 1](../castables/handoff/standard-review/codex-21.jpg) | Tall gold arches leave broad gaps around the target. |
| `codex/hymnwell` | [codex-21 / 2](../castables/handoff/standard-review/codex-21.jpg) | The V-shaped organ pipe arrangement stays visible above the dusty base. |
| `codex/redshift` | [codex-21 / 3](../castables/handoff/standard-review/codex-21.jpg) | A thin rim distinguishes the dark diagonal point before it segments. |
| `codex/magnetar` | [codex-21 / 4](../castables/handoff/standard-review/codex-21.jpg) | Two pink lanes remain separated but their red floor marks fade into shadow. |
| `codex/zodiac` | [codex-21 / 5](../castables/handoff/standard-review/codex-21.jpg) | A gold pointer settles into a darker ring of raised signs. |
| `codex/quarkspire` | [codex-22 / 1](../castables/handoff/standard-review/codex-22.jpg) | Thin gold bands distinguish the violet core from the orbiting fragments. |
| `codex/slingwell` | [codex-22 / 2](../castables/handoff/standard-review/codex-22.jpg) | Heavy spheres separate cleanly from the open central funnel. |
| `codex/tidebar` | [codex-22 / 3](../castables/handoff/standard-review/codex-22.jpg) | Paired blue and gold blocks close over the target. |
| `codex/perigee` | [codex-22 / 4](../castables/handoff/standard-review/codex-22.jpg) | The copper rim loses distinction when it settles against the brown ground mark. |
| `codex/masslance` | [codex-22 / 5](../castables/handoff/standard-review/codex-22.jpg) | The narrow dark lance relies on the bright orange ground burst. |
| `codex/shearorbit` | [codex-23 / 1](../castables/handoff/standard-review/codex-23.jpg) | Individual boulders remain visible around an open center. |
| `codex/plumbswing` | [codex-23 / 2](../castables/handoff/standard-review/codex-23.jpg) | A bright sweep marks the travel of the otherwise dark hanging weight. |
| `codex/penumbra` | [codex-23 / 3](../castables/handoff/standard-review/codex-23.jpg) | Dark folded lobes are hard to separate until the central gap opens. |
| `codex/duskspire` | [codex-23 / 4](../castables/handoff/standard-review/codex-23.jpg) | Violet caps define the spires more strongly than their black bodies. |
