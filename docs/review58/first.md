# Castable visual review, entries 1–212

This covers the first 212 live castables in `catalogRoster()` order. I compared sampled gameplay frames for silhouette, target occlusion, impact readability and contrast. The archive table describes the linked 8 m gameplay sheets from earlier work. Those findings are retest priorities. They may have changed on this branch.

## Latest arena retakes

These seven observations supersede the earlier findings below for the same casts. Frame numbers refer to the [arena index](arena/cast.md).

| Cast | Latest observation |
|---|---|
| [`linear-ext/kraken`](arena/cast-02.webp) | The tallest tips now clear the upper edge at 24 and 48. The near tentacles still screen the center at 48. |
| [`handcast/voidslash`](arena/cast-05.webp) | At 8, one dark outline shows through the left edge of the shards. The central figures remain hard to separate until the burst clears at 24. |
| [`vfx-shots-2/horizon`](arena/cast-10.webp) | At 98, the caster and pale outlines of the struck figures remain distinct against the violet rings. The outer wave extends past the frame. |
| [`vfx-shots-2/starfall`](arena/cast-11.webp) | At 98, the fireball sits above the central strike mark. Three fallen figures are visible, though a foreground rock covers part of the nearest one. |
| [`codex/acidchoir`](arena/cast-24.webp) | Dark silhouettes stand out against the lime folds at 24. At 48, the central spray still conceals much of the group. |
| [`codex/quarkspire`](arena/cast-34.webp) | The violet haze tapers into the ground at 24 and 48. The previous straight edge on the left is no longer apparent. |
| [`atlas/relay`](arena/cast-15.webp) | Separate floor rings and legs remain visible at 48. The white arc still merges the heads and shoulders. |

## Arena retakes, entries 1–210

The [current index](arena/cast.md) and [initial index](arena/before/cast.md) use the same row order and frame numbers. These observations compare the changed captures side by side.

| ID | Initial | Retake | Change observed |
|---|---|---|
| `linear-ext/kraken` | [cast-02 / 2](arena/before/cast-02.webp) | [cast-02 / 2](arena/cast-02.webp) | More tips fit at 24. Several tentacles still cross the top edge at 48. |
| `linear-extended/quake` | [cast-04 / 4](arena/before/cast-04.webp) | [cast-04 / 4](arena/cast-04.webp) | The tallest stone now fits at 24, 60 and 108. The outline remains visible through the dust. |
| `linear-extended/astral` | [cast-04 / 6](arena/before/cast-04.webp) | [cast-04 / 6](arena/cast-04.webp) | The initial orb now has a narrow margin above its rim. The suspended figure remains clear at 24. |
| `atlas/relay` | [cast-15 / 5](arena/before/cast-15.webp) | [cast-15 / 5](arena/cast-15.webp) | The blue floor rings remain distinct at 24. The white contact flash still merges the figures at 48. |
| `codex/acidchoir` | [cast-24 / 3](arena/before/cast-24.webp) | [cast-24 / 3](arena/cast-24.webp) | The lower scalloped rim reveals more of the targets at 24. Bright overlapping layers still hide the center at 48. |
| `codex/clotarmor` | [cast-27 / 2](arena/before/cast-27.webp) | [cast-27 / 2](arena/cast-27.webp) | The red shell sits lower and the green light at its base is gone. The fallen figure is visible beside the rim at 48. |
| `codex/mindlattice` | [cast-28 / 4](arena/before/cast-28.webp) | [cast-28 / 4](arena/cast-28.webp) | The raised triangular roof fits above the upright bars at 24. The crossing bars still crowd the center at 48. |
| `codex/censers` | [cast-33 / 5](arena/before/cast-33.webp) | [cast-33 / 5](arena/cast-33.webp) | Fewer sparks and a dimmer floor reveal the hanging bowls and the central figure at 24. |
| `codex/vowcage` | [cast-34 / 1](arena/before/cast-34.webp) | [cast-34 / 1](arena/cast-34.webp) | The bright circular seal gives way to angular lines. The gaps between gold arches are easier to see at 48. |
| `codex/hymnwell` | [cast-34 / 2](arena/before/cast-34.webp) | [cast-34 / 2](arena/cast-34.webp) | The thin curved floor tracing leaves the pipes and their bases visible at 24 and 48. |
| `codex/quarkspire` | [cast-34 / 6](arena/before/cast-34.webp) | [cast-34 / 6](arena/cast-34.webp) | The wide horizontal fog edge clears at 24. A smaller flat edge remains beneath the purple cloud on the left at 48. |

## PR 58 initial arena pass

I inspected [36 initial arena sheets](arena/before/cast.md) covering the first 212 IDs. Focused retakes show Crosscut and Glacial Prison between standard samples. The sheets show selected stills. They cannot establish motion quality, performance or a grade above 8.5.

The initial pass includes targeted retakes. Fire Boost and Dragonfire Circle now keep their main subjects in view. Void Slash still masks struck figures at frame 8. Starfall Barrage still obscures the center at frame 98. Check these two impacts in motion to measure how long the silhouettes disappear.

Reproduce standard samples with `node tools/capture-standard-catalog.mjs <output-directory> <uid>` and the [capture instructions](../../tools/capture-standard-catalog.mjs). The two focused strips use frames 19 and 46. Particle placement and target positions can vary.

| ID | Sheet and row | PR 58 observation |
|---|---|---|
| `linear/ice` | [cast-01 / 1](arena/before/cast-01.webp) | The tallest ice tips now fit tightly within frame 48. The white mist still obscures the feet at 8. |
| `linear/thunder` | [cast-01 / 2](arena/before/cast-01.webp) | The blue speckled floor remains prominent after the lightning disappears at frame 48. |
| `linear/meteor` | [cast-01 / 3](arena/before/cast-01.webp) | The orange launch plume briefly covers the caster but the branching impact scar remains clear. |
| `linear/beam` | [cast-01 / 4](arena/before/cast-01.webp) | At frame 24 the large ground circles compete with the central white spiral. |
| `linear/snare` | [cast-01 / 5](arena/before/cast-01.webp) | The violet strands are distinct and fallen bodies remain visible near the rim at frame 48. |
| `linear/glacier` | [cast-01 / 6](arena/before/cast-01.webp) | The initial white dome is very bright. Individual spikes separate more clearly at full rise. |
| `linear-ext/pyre` | [cast-02 / 1](arena/before/cast-02.webp) | White tips merge over the middle of the ring but red lower facets stay visible. |
| `linear-ext/kraken` | [cast-02 / 2](arena/before/cast-02.webp) | The tallest tips brush the upper edge at 24 and several extend beyond it at 48. |
| `linear-ext/electrical` | [cast-02 / 3](arena/before/cast-02.webp) | The orange sphere remains clear above the socket even with the blue floor pattern. |
| `linear-ext/earth` | [cast-02 / 4](arena/before/cast-02.webp) | The pointed tip fits at 24 and 48. The gold outline helps separate the dark stone from the background. |
| `linear-ext/portal` | [cast-02 / 5](arena/before/cast-02.webp) | The leafy arch now fits tightly within frame 108. The central green spiral remains distinct from the dark stones. |
| `linear-ext/aether` | [cast-02 / 6](arena/before/cast-02.webp) | The upright blue spiral resolves clearly at frame 108, well after the floor rings. |
| `linear-ext/firePortal` | [cast-03 / 1](arena/before/cast-03.webp) | The orange ring contrasts against a dark center. The initial flame hides part of the caster. |
| `linear-ext/boost` | [cast-03 / 2](arena/before/cast-03.webp) | White foot ring stays legible inside the blue arcs even after the wider opening ring fades. |
| `linear-ext/magic` | [cast-03 / 3](arena/before/cast-03.webp) | A bright electric outline around the feet competes with the subtler violet ribbon at frame 48. |
| `linear-ext/fire` | [cast-03 / 4](arena/before/cast-03.webp) | At 8 the caster is visible inside the white ring. The orange floor cracks persist after the ring fades. |
| `linear-extended/ward` | [cast-03 / 5](arena/before/cast-03.webp) | The translucent red wall preserves a clear view of rock spires around the central spark. |
| `linear-extended/acid` | [cast-03 / 6](arena/before/cast-03.webp) | The circular edge is sharply defined while the fine green vapor blends into the pool. |
| `linear-extended/growth` | [cast-04 / 1](arena/before/cast-04.webp) | Thin vine tendrils surround the seed. The top of the orb extends above the panel at 60. |
| `linear-extended/cyber` | [cast-04 / 2](arena/before/cast-04.webp) | The head and its bright mesh are visible at frame 8. The cyan ground pattern dominates by frame 24. |
| `linear-extended/venom` | [cast-04 / 3](arena/before/cast-04.webp) | The lower purple cluster stands out against green light but mist softens the tallest tips. |
| `linear-extended/quake` | [cast-04 / 4](arena/before/cast-04.webp) | Tall columns leave frame at peak, while individual stones at the base remain readable through the dust. |
| `linear-extended/ink` | [cast-04 / 5](arena/before/cast-04.webp) | The white foam border persists after the central spray has cleared. The dark interior retains a cyan ripple. |
| `linear-extended/astral` | [cast-04 / 6](arena/before/cast-04.webp) | The bright upper rim touches the top edge at 8. The smaller orb fits above the airborne figure at 24. |
| `linear-extended/cascade` | [cast-05 / 1](arena/before/cast-05.webp) | The teal star retains a sharp core, but the upper rays leave frame from 24 onward. |
| `linear-extended/rend` | [cast-05 / 2](arena/before/cast-05.webp) | The central beam now retains visible coil edges at 108. The figure behind the beam is obscured. |
| `handcast/flux` | [cast-05 / 3](arena/before/cast-05.webp) | Red filaments burst outward at 24, leaving a readable hollow red shell at 60. |
| `handcast/voidslash` | [cast-05 / 4](arena/before/cast-05.webp) | At 8 white shards still mask the struck figures. The caster stays visible beside the burst and the flash recedes by 24. |
| `handcast/glacial` | [cast-05 / 5](arena/before/cast-05.webp) | The central spray blends into the bright ice cloud, which persists after the last airborne shards. |
| `handcast/shard` | [cast-05 / 6](arena/before/cast-05.webp) | Darker violet facets stay distinct beneath the star at 60 and 108. |
| `handcast/frost` | [cast-06 / 1](arena/before/cast-06.webp) | The nearer subject is visible behind the ice at 24 and 60, though the white base still partly hides the legs. The [focused retake](castables/frost-after.jpg) shows the same issue. |
| `handcast/toxic` | [cast-06 / 2](arena/before/cast-06.webp) | Pale green silhouettes blend into the brightest crossing lines at the bubble base. |
| `handcast/phoenix` | [cast-06 / 3](arena/before/cast-06.webp) | The two gold wing forms separate at 60. Upper feathers clip as they rise at 108. |
| `handcast/monowheel` | [cast-06 / 4](arena/before/cast-06.webp) | The red sweep changes direction clearly. The small wheel is difficult to distinguish near the caster at 108. |
| `handcast/drone` | [cast-06 / 5](arena/before/cast-06.webp) | The hovering drone reads most clearly at 24. Its red targeting sector is easier to track than its body later. |
| `casting/shark` | [cast-06 / 6](arena/before/cast-06.webp) | The shark breaks the left surface at 24 and the right pool splashes at 60. Both pools darken markedly by 108. |
| `casting/chains` | [cast-07 / 1](arena/before/cast-07.webp) | The upper ring partly clips at 24 but the fan of extended chains is visible at 60. |
| `casting/dragon` | [cast-07 / 2](arena/before/cast-07.webp) | The wings now fit above the targets at 60. The dragon and curved flame sweep are both visible at 108. |
| `casting/gyro` | [cast-07 / 3](arena/before/cast-07.webp) | A narrow purple column gives way to a distinct spinning frame, then a saturated white core at 108. |
| `casting/amethyst` | [cast-07 / 4](arena/before/cast-07.webp) | Individual floating purple stones are distinct at 60. Their shatter leaves a small pink mark. |
| `casting/tome` | [cast-07 / 5](arena/before/cast-07.webp) | A faint book appears at 24. The much brighter blue dial at 108 competes with the book itself. |
| `casting/reliquary` | [cast-07 / 6](arena/before/cast-07.webp) | The leaf arch preserves a clear opening around the suspended silhouette at 108. |
| `casting/lance` | [cast-08 / 1](arena/before/cast-08.webp) | Caster and target circles are both bright at 24, which shortens the apparent path of the lance. |
| `casting/wolf` | [cast-08 / 2](arena/before/cast-08.webp) | The wolf clears the right portal at 24. The portal rims remain much brighter than the body. |
| `vfx-shots/prism` | [cast-08 / 3](arena/before/cast-08.webp) | The stained-glass facade remains visible around a very bright rose window before breaking apart at 142. |
| `vfx-shots/mercury` | [cast-08 / 4](arena/before/cast-08.webp) | Three silver necks arc above the floor at 60, though the center head clips. The remaining pool has a clean reflective edge. |
| `vfx-shots/solar` | [cast-08 / 5](arena/before/cast-08.webp) | The orange disc and petal veins remain legible at 60 before long spokes spread across the floor. |
| `vfx-shots/chrono` | [cast-08 / 6](arena/before/cast-08.webp) | Gold discs frame the raised cyan figure. Scattered dark floor plates are less legible at 142. |
| `vfx-shots/aurora` | [cast-09 / 1](arena/before/cast-09.webp) | The upper teal crest leaves frame at 60 and 98. A dense fan of rays covers the center at 142. |
| `vfx-shots/djinn` | [cast-09 / 2](arena/before/cast-09.webp) | Raised arms crop at 60, but the figure and thrown boulders separate clearly against the ground at 98. |
| `vfx-shots/cryo` | [cast-09 / 3](arena/before/cast-09.webp) | The transparent shell reveals the targets at 60. At 98 the bright center merges with several pieces of ice. |
| `vfx-shots/spore` | [cast-09 / 4](arena/before/cast-09.webp) | The red cap and yellow roots are distinct at 60. Large foreground curls compete with the center at 98. |
| `vfx-shots/orbital` | [cast-09 / 5](arena/before/cast-09.webp) | A narrow red guide precedes a white strike. The gray smoke column has a clear stem and base at 142. |
| `vfx-shots/banshee` | [cast-09 / 6](arena/before/cast-09.webp) | The turquoise spirits overlap at 60. A distinct white figure rises above the beam at 98. |
| `vfx-shots-2/ink` | [cast-10 / 1](arena/before/cast-10.webp) | Dark arms are difficult to separate at 60, but gold inner edges make their loops legible at 98. |
| `vfx-shots-2/horizon` | [cast-10 / 2](arena/before/cast-10.webp) | At 98 the radial flash still dominates the scene, but the caster and two pale figures stand out against the purple rings. |
| `vfx-shots-2/tempest` | [cast-10 / 3](arena/before/cast-10.webp) | The bright blue strike changes to broad orange cracks at 98. The smoke funnel above remains comparatively dim. |
| `vfx-shots-2/paper` | [cast-10 / 4](arena/before/cast-10.webp) | The white folded body reads clearly at 60. The deep blue paper cloud partially covers the caster at 142. |
| `vfx-shots-2/blades` | [cast-10 / 5](arena/before/cast-10.webp) | Most blades sit above frame during anticipation. Their central fall is clear inside the cyan impact dome. |
| `vfx-shots-2/eclipse` | [cast-10 / 6](arena/before/cast-10.webp) | The dark disc remains visible over the red crossing trails before the vertical beam connects at 98. |
| `vfx-shots-2/glitch` | [cast-11 / 1](arena/before/cast-11.webp) | The cyan grid covers the visible floor at 98 and draws attention away from the fractured cube. |
| `vfx-shots-2/sakura` | [cast-11 / 2](arena/before/cast-11.webp) | The pale pink canopy holds its shape through the orbiting ribbons, but loose petals dominate at 142. |
| `vfx-shots-2/starfall` | [cast-11 / 3](arena/before/cast-11.webp) | Three strike marks separate clearly at 60. At 98 the outer strikes remain distinct but the central explosion and airborne rocks still hide the targets. |
| `vfx-shots-2/maelstrom` | [cast-11 / 4](arena/before/cast-11.webp) | The curved jet stays distinct above the white foam. Wide surface ripples reach the visible boundary by 98. |
| `collective/tempest` | [cast-11 / 5](arena/before/cast-11.webp) | The dark funnel is clear against the targets at 24, but the upper bands blend into the background at 108. |
| `collective/dune` | [cast-11 / 6](arena/before/cast-11.webp) | Airborne sand covers the caster at 24. The ridges of the settled sand are more distinct at 108. |
| `collective/prism` | [cast-12 / 1](arena/before/cast-12.webp) | White light briefly washes out the prism at 24 before separating into visible green, cyan and orange beams. |
| `collective/chain` | [cast-12 / 2](arena/before/cast-12.webp) | Dense white discharge partly hides the caster at 8. The later dark purple impact is easier to separate from the blue floor. |
| `collective/graviton` | [cast-12 / 3](arena/before/cast-12.webp) | The black center has a clear violet rim at 60. The suspended spiral remains separate from the ground well. |
| `collective/blink` | [cast-12 / 4](arena/before/cast-12.webp) | The near white-edged rift fills most of the foreground at 24 and clips at the lower edge. |
| `collective/sonic` | [cast-12 / 5](arena/before/cast-12.webp) | The purple wave is now easy to locate against the navy background, especially at the bright upper rim. |
| `collective/crimson` | [cast-12 / 6](arena/before/cast-12.webp) | A red disc hangs above a clearly drawn symbol at 24. Green light under the red residue changes the color read at 108. |
| `collective/swarm` | [cast-13 / 1](arena/before/cast-13.webp) | Individual meteor trajectories are difficult to judge. Two bright impact domes merge at 60. |
| `collective/aegis` | [cast-13 / 2](arena/before/cast-13.webp) | The hex pattern stays clear through the dome, with a small bright highlight toward the top at 108. |
| `collective/spore` | [cast-13 / 3](arena/before/cast-13.webp) | Pale mushroom caps are distinct from the green plume. Fine roots merge at the center. |
| `collective/chrono` | [cast-13 / 4](arena/before/cast-13.webp) | At 60 the targets are visible through gaps between the gold arcs. The dense lower band still crosses their legs. |
| `matrix-new/gale` | [cast-13 / 5](arena/before/cast-13.webp) | The two outer funnels frame a dimmer central spiral as the initial cloud dissipates. |
| `matrix-new/emberveil` | [cast-13 / 6](arena/before/cast-13.webp) | The diamond openings remain readable low on the dome, though the upper left intersections merge at 48. |
| `matrix-new/umbra` | [cast-14 / 1](arena/before/cast-14.webp) | Purple fingers overlap the dark standing figures at 24. A bright ground edge helps locate the grasp. |
| `matrix-new/geode` | [cast-14 / 2](arena/before/cast-14.webp) | The opaque stone completely encloses its targets at 24. Seams emerge by 48, before the break is visible. |
| `matrix-new/aetherblade` | [cast-14 / 3](arena/before/cast-14.webp) | The blade is legible at launch. The upper end crops as the bright runes overlap the targets at 24. |
| `matrix-new/mirage` | [cast-14 / 4](arena/before/cast-14.webp) | The pale duplicate partly merges with the targets, especially where the translucent faces overlap at 48. |
| `matrix-new/bloodroot` | [cast-14 / 5](arena/before/cast-14.webp) | The raised red branches remain distinct at 24 but merge with the sprawling lower thorns at 48. |
| `matrix-new/ionstorm` | [cast-14 / 6](arena/before/cast-14.webp) | Two figures are silhouetted against the bright column at 24. The separate blue arcs remain visible around its sides. |
| `matrix-new/obsidianwall` | [cast-15 / 1](arena/before/cast-15.webp) | Dark stone faces now read brown against the dust. The taller slabs leave frame and hide the target group at 24. |
| `matrix-new/starfall` | [cast-15 / 2](arena/before/cast-15.webp) | The star pattern has distinct outer points. The left pair merge at 24 while the targets remain visible below. |
| `matrix-new/voidstep` | [cast-15 / 3](arena/before/cast-15.webp) | The rift leaves a violet trail at 48. The green patch is gone. |
| `matrix-new/crystallineheart` | [cast-15 / 4](arena/before/cast-15.webp) | The pink heart and hanging diamond strands remain distinct over an open center. |
| `atlas/relay` | [cast-15 / 5](arena/before/cast-15.webp) | Blue contact rings separate at 24. The white flash still merges the central targets at 48. |
| `atlas/recall` | [cast-15 / 6](arena/before/cast-15.webp) | Receding gold silhouettes show the path well. The nearest figure clips the lower edge at 24. |
| `atlas/parallax` | [cast-16 / 1](arena/before/cast-16.webp) | The faceted blue portals dominate the view at 24. The nearer one partially crops at the bottom by 48. |
| `atlas/sanctuary` | [cast-16 / 2](arena/before/cast-16.webp) | The gold floor fills with light at 48, but the dark standing figures still separate from the brighter interior. |
| `atlas/polarity` | [cast-16 / 3](arena/before/cast-16.webp) | Blue and red nodes are distinct at 24. Their connecting arcs turn almost white where they cross at 48. |
| `atlas/echoes` | [cast-16 / 4](arena/before/cast-16.webp) | The glowing copies are distinguishable in the two central mirrors at 48. The leftmost reflection is washed out. |
| `atlas/chakram` | [cast-16 / 5](arena/before/cast-16.webp) | The opening disc overlaps the caster at 8. A bright curved trail makes the departing direction clearer at 24. |
| `atlas/reversal` | [cast-16 / 6](arena/before/cast-16.webp) | Thin dark plates assemble into a cyan shield behind the group, retaining a clear target silhouette at 48. |
| `atlas/stillpoint` | [cast-17 / 1](arena/before/cast-17.webp) | The gold rim now separates the violet dome from the floor. The internal lattice partially hides the figures. |
| `atlas/refractor` | [cast-17 / 2](arena/before/cast-17.webp) | The blue prism outline reads clearly at 24 before the narrow rainbow column overlaps its faces. |
| `codex/solarlash` | [cast-17 / 3](arena/before/cast-17.webp) | A bright hooked trail passes through the caster at 8 and shrinks to a distinct molten groove by 48. |
| `codex/permafrost` | [cast-17 / 4](arena/before/cast-17.webp) | Dark seams separate several outer ice slabs, while the central crown and ice bed merge at 24. |
| `codex/avalanche` | [cast-17 / 5](arena/before/cast-17.webp) | The caster stays visible through the snow at 8 and 24. Target outlines remain faint inside the ice at 24. |
| `codex/maelstrom` | [cast-17 / 6](arena/before/cast-17.webp) | Two dark figures remain visible against the bright circular surge at 24. A foam crescent persists at 48. |
| `codex/riptide` | [cast-18 / 1](arena/before/cast-18.webp) | The low curling wave stands clear at 24. A second bright ring competes with the breaking wave at 48. |
| `codex/zephyr` | [cast-18 / 2](arena/before/cast-18.webp) | A translucent dome encloses the narrow part of the funnel at 24. The upper funnel extends beyond the view. |
| `codex/downburst` | [cast-18 / 3](arena/before/cast-18.webp) | The dark blue upper gust separates into lobes at 24. Thin floor streaks are less visible over the blue ground. |
| `codex/pollen` | [cast-18 / 4](arena/before/cast-18.webp) | The pink flower opens around the dark figures. Bright leaves overlap the caster’s feet at 24. |
| `codex/seedstorm` | [cast-18 / 5](arena/before/cast-18.webp) | The dense yellow-green foliage completely covers the group at 24. Recheck visibility through the trunk during lift. |
| `codex/plague` | [cast-18 / 6](arena/before/cast-18.webp) | A thin yellow boundary precedes the pool. Standing figures remain visible in the rising green spray at 48. |
| `codex/miasma` | [cast-19 / 1](arena/before/cast-19.webp) | A tall green drop gives way to a clearly edged splash. The surrounding speckled light is larger than the puddle at 48. |
| `codex/nebula` | [cast-19 / 2](arena/before/cast-19.webp) | Violet stars stay distinct above the targets. The edge of the ground field blends into the blue mist. |
| `codex/nightfall` | [cast-19 / 3](arena/before/cast-19.webp) | The short purple crescent is visible at 8 but the dark trailing cloud merges with the caster at 24. |
| `codex/wraiths` | [cast-19 / 4](arena/before/cast-19.webp) | Violet edges pick out three raised spirits at 48. The dark bodies blend with the sky behind them. |
| `codex/sanguine` | [cast-19 / 5](arena/before/cast-19.webp) | The crown and pool now share a red palette, with a crisp outer ring at 48. |
| `codex/glyphs` | [cast-19 / 6](arena/before/cast-19.webp) | At 24 the two overlapping floor seals are still readable. Airborne figures nearly leave the shot by 48. |
| `codex/hourglass` | [cast-20 / 1](arena/before/cast-20.webp) | The hourglass waist remains visible against the gold rings. The bright foreground bubble overlaps the dial at 24. |
| `codex/basalt` | [cast-20 / 2](arena/before/cast-20.webp) | The floor fractures are clear at 24. Raised black columns obscure most of the target group by 48. |
| `codex/seraph` | [cast-20 / 3](arena/before/cast-20.webp) | Only the lower feathers appear at 24 and 48. Paired light shafts preserve visibility over the floor mark. |
| `codex/balllightning` | [cast-20 / 4](arena/before/cast-20.webp) | The small white sphere loses most surface detail against the lightning. The blue floor pattern persists below it. |
| `codex/railgun` | [cast-20 / 5](arena/before/cast-20.webp) | The open dark shell at 24 leaves the launcher visible. At 48 a narrow amber line leads toward the receding ring. |
| `codex/orbital` | [cast-20 / 6](arena/before/cast-20.webp) | The red guide starts at the left edge and reaches the central cluster by 48. Perimeter posts stay distinct. |
| `codex/hoarfrost` | [cast-21 / 1](arena/before/cast-21.webp) | Targets stand out in the dark mirror opening at 24 but blend into a nearly white burst at 48. |
| `codex/rimehalo` | [cast-21 / 2](arena/before/cast-21.webp) | Separated blue teeth close around the circular marker. A thin gap remains visible underneath the front row. |
| `codex/whiteout` | [cast-21 / 3](arena/before/cast-21.webp) | No vertical seams remain visible. Rising ice contrasts with the fog, though targets fade into it at 24. |
| `codex/calving` | [cast-21 / 4](arena/before/cast-21.webp) | The luminous floor grid draws more attention than the low blue barrier. The mist masks the right end of the wall. |
| `codex/fulgur` | [cast-21 / 5](arena/before/cast-21.webp) | The front vertical bolt briefly crosses the caster. Horizontal arcs remain distinct between the posts at 48. |
| `codex/brine` | [cast-21 / 6](arena/before/cast-21.webp) | The turquoise plume clips at 24. A saturated white pool merges with the lower column at 48. |
| `codex/glasstide` | [cast-22 / 1](arena/before/cast-22.webp) | A tight cluster of white rings conceals the impact at 24. Loose transparent fragments are clearer after separation. |
| `codex/undertow` | [cast-22 / 2](arena/before/cast-22.webp) | Chain links form a visible cross at 24 but merge into the filled blue surface at 48. |
| `codex/pearltempest` | [cast-22 / 3](arena/before/cast-22.webp) | Individual beads surround the caster at 8. Their edges disappear against white spray at 24. |
| `codex/faultchoir` | [cast-22 / 4](arena/before/cast-22.webp) | The ochre spire is dark against the upper background. The fan at its base shows direction clearly at 48. |
| `codex/quartzspire` | [cast-22 / 5](arena/before/cast-22.webp) | The pale central crystal reaches the upper edge at 48 and briefly obscures the figures between the smaller crystals. |
| `codex/sirennote` | [cast-22 / 6](arena/before/cast-22.webp) | Turquoise ribbons remain distinct from the yellow center as they tighten above the branching floor mark. |
| `codex/vortexbell` | [cast-23 / 1](arena/before/cast-23.webp) | The broad white wave washes over most of the bell mouth at 24. Suspended lower ribs are clearer at 48. |
| `codex/shearwall` | [cast-23 / 2](arena/before/cast-23.webp) | Bright horizontal strips form a hard rectangular front at 8. The two banks separate around an open lane by 48. |
| `codex/dustmarch` | [cast-23 / 3](arena/before/cast-23.webp) | The nearest sand column crosses the caster at 24. A clearer central gap opens between the funnels at 48. |
| `codex/harmonic` | [cast-23 / 4](arena/before/cast-23.webp) | The gold mouths remain separate, but the bright overlapping sound rings cover the lower target group at 48. |
| `codex/briar` | [cast-23 / 5](arena/before/cast-23.webp) | Individual roots and red thorns remain visible. The canopy junction is above the top edge by 48. |
| `codex/mycelium` | [cast-23 / 6](arena/before/cast-23.webp) | The warm orange caps remain distinct from the cool stems even as the lower tendrils overlap the caster. |
| `codex/thornvolley` | [cast-24 / 1](arena/before/cast-24.webp) | The green points rise into a clearly spaced arc at 24, then settle into a narrow band across the target line. |
| `codex/bloomcrown` | [cast-24 / 2](arena/before/cast-24.webp) | Red blossoms and a pink seal remain distinct at 24. The green cloud partly hides the caster during that beat. |
| `codex/acidchoir` | [cast-24 / 3](arena/before/cast-24.webp) | The lime layers have distinct scalloped rims. The bright center still conceals targets at 48. |
| `codex/bilelance` | [cast-24 / 4](arena/before/cast-24.webp) | The dark splash is easier to see against the green ground light than against the background at 48. |
| `codex/sporecoffin` | [cast-24 / 5](arena/before/cast-24.webp) | The ribbed shell stays open at 24. The interior brightens until the targets blend into the lower filaments at 48. |
| `codex/noxioushalo` | [cast-24 / 6](arena/before/cast-24.webp) | A clear air gap separates the upper and lower rings. The hanging liquid partly overlaps target heads at 48. |
| `codex/vitriol` | [cast-25 / 1](arena/before/cast-25.webp) | The dense yellow rain merges with the pool at 48. The lower silhouettes are difficult to follow. |
| `codex/haloguillotine` | [cast-25 / 2](arena/before/cast-25.webp) | The blade separates clearly from the suspended halo at 24. The final flare sits close to the caster’s shoulder. |
| `codex/reliquarydawn` | [cast-25 / 3](arena/before/cast-25.webp) | The gold enclosure reads clearly at 24 before its bright interior merges with the lower rays at 48. |
| `codex/horizon` | [cast-25 / 4](arena/before/cast-25.webp) | The transparent cylinder preserves the target silhouettes at 24, then collapses into separated violet rings. |
| `codex/pulsar` | [cast-25 / 5](arena/before/cast-25.webp) | The horizontal white streak overlaps the actors at 8. Its vertical turn is distinct at 48. |
| `codex/darkwell` | [cast-25 / 6](arena/before/cast-25.webp) | A jagged violet ridge rises around the figures at 24, contracting into a separate central crown at 48. |
| `codex/cometharpoon` | [cast-26 / 1](arena/before/cast-26.webp) | A violet core remains visible between the white contact spikes. The thin shaft nearly disappears at 48. |
| `codex/orbitlock` | [cast-26 / 2](arena/before/cast-26.webp) | The orbit expands into clearly separated satellites by 48. The nearest globe overlaps the caster. |
| `codex/umbral` | [cast-26 / 3](arena/before/cast-26.webp) | A thin chain connects the dark crescent to the upper pivot. The lower purple ring is distinct when the blade lands. |
| `codex/voidbloom` | [cast-26 / 4](arena/before/cast-26.webp) | Separated violet petals frame the targets at 24. A bright central ring reads clearly at 48. |
| `codex/shadepuppet` | [cast-26 / 5](arena/before/cast-26.webp) | The threads separate above the puppets at 48. Their common suspension point touches the top edge. |
| `codex/eclipseneedle` | [cast-26 / 6](arena/before/cast-26.webp) | A small dark core is visible within the purple field at 24. Dense smoke hides most of the remaining trail by 48. |
| `codex/hemorrhage` | [cast-27 / 1](arena/before/cast-27.webp) | A red tracer completes the ring at 24. The transparent dome keeps the two upright figures visible at 48. |
| `codex/clotarmor` | [cast-27 / 2](arena/before/cast-27.webp) | The front row of opaque red plates hides the center at 24 and 48. Little space remains between adjacent plates. |
| `codex/arterial` | [cast-27 / 3](arena/before/cast-27.webp) | The whip is clearest at 8. The large green pool of light under the red return dominates the last two frames. |
| `codex/baptism` | [cast-27 / 4](arena/before/cast-27.webp) | A bright red column joins the pool to the top of the dome. A narrow green fringe remains below the rim at 48. |
| `codex/heartstake` | [cast-27 / 5](arena/before/cast-27.webp) | The heart and trunk stand out above a green ground patch. Thin red roots separate from the darker base at 48. |
| `codex/veinlattice` | [cast-27 / 6](arena/before/cast-27.webp) | A broad red diamond grid fills the center. The far side of the dome merges with the dark upper edge. |
| `codex/sigilgate` | [cast-28 / 1](arena/before/cast-28.webp) | The upright seal crops at the top at 24. Once flat, the white floor flash partly masks the falling bodies. |
| `codex/prismlie` | [cast-28 / 2](arena/before/cast-28.webp) | The three tall crystal tips retain separate colors at 48. The horizontal rainbow spreads beyond the narrower base. |
| `codex/runemeteor` | [cast-28 / 3](arena/before/cast-28.webp) | The descending white sphere is clear at 24, with two thin rune circles crossing behind it by 48. |
| `codex/mindlattice` | [cast-28 / 4](arena/before/cast-28.webp) | Cyan and magenta bars overlap tightly at 48 and obscure the figures inside. Recheck the gap between front bars. |
| `codex/secondself` | [cast-28 / 5](arena/before/cast-28.webp) | The matching gold body is distinct at 8 but merges with the larger clock face behind it at 24. |
| `codex/rewindsnare` | [cast-28 / 6](arena/before/cast-28.webp) | The bright gold disk supports distinct dark figures at 24. The clock hands blend into the dial as they brighten. |
| `codex/pendulum` | [cast-29 / 1](arena/before/cast-29.webp) | The curved blade is clear at 8 and 24. Its tether and the upper clock extend beyond the top left by 48. |
| `codex/stasisbell` | [cast-29 / 2](arena/before/cast-29.webp) | The gold bell is legible early but shares a similar value with the floor and completed cage at 48. |
| `codex/scarp` | [cast-29 / 3](arena/before/cast-29.webp) | The stratified wall spans most of the lane, leaving a narrow central notch. The lower rays show the contact at 24. |
| `codex/sinter` | [cast-29 / 4](arena/before/cast-29.webp) | The plates approach from both sides at 8. Broad rays draw attention away from the short central spikes at 24. |
| `codex/loess` | [cast-29 / 5](arena/before/cast-29.webp) | The dust plume has a hard horizontal lower edge at 8. Its dark settled mound has little contrast at 48. |
| `codex/keystone` | [cast-29 / 6](arena/before/cast-29.webp) | Three inscribed blocks close into a visible lock. Their gold marks remain distinct through the falling debris. |
| `codex/prismfault` | [cast-30 / 1](arena/before/cast-30.webp) | Blue and pink facet highlights separate the side blades. The front crystal overlaps the caster’s shoulder at 24. |
| `codex/geodecage` | [cast-30 / 2](arena/before/cast-30.webp) | The dark geode obscures the interior at 24. Bright violet cut faces reveal the break clearly at 48. |
| `codex/shardchoir` | [cast-30 / 3](arena/before/cast-30.webp) | The separate pink and blue tips cluster at 24. At 48 the pale ground patch helps the dark outer edges stand out. |
| `codex/lensewell` | [cast-30 / 4](arena/before/cast-30.webp) | The violet tips are clear at 24. The tall beam clips at 48 and leaves most surrounding spikes in shadow. |
| `codex/facetvolley` | [cast-30 / 5](arena/before/cast-30.webp) | Bright facets mark a narrow diagonal line. The nearest row merges into the caster’s left side at 24. |
| `codex/needleglass` | [cast-30 / 6](arena/before/cast-30.webp) | A pale dust cloud hides thin needle edges at 24. The tall, dark branching cluster separates to the right by 48. |
| `codex/katabatic` | [cast-31 / 1](arena/before/cast-31.webp) | Bright streaks define the leading wave at 8 but most of the cropped upper funnel persists after the gust fades. |
| `codex/rotor` | [cast-31 / 2](arena/before/cast-31.webp) | The close stack of cyan and gold blades merges into a dense middle band. The lower tips remain visible over the pale pool. |
| `codex/venturi` | [cast-31 / 3](arena/before/cast-31.webp) | The green lines converge at a clear waist by 48. The same narrow region partly hides the standing group. |
| `codex/crosscut` | [cast-31 / 4](arena/before/cast-31.webp) | The mint X is distinct at 8. The [focused strip](castables/crosscut.jpg) shows the tips at 19. Leaves dominate by 24. |
| `codex/subtone` | [cast-31 / 5](arena/before/cast-31.webp) | The pale launch bubble overlaps the lower brass mouths. Their circular openings separate better by 48. |
| `codex/clangor` | [cast-31 / 6](arena/before/cast-31.webp) | Narrow gold bands outline the dark posts, but the rear row merges with the deep green floor shadow. |
| `codex/overtone` | [cast-32 / 1](arena/before/cast-32.webp) | The separated bells at 8 gather into an overlapping brass cluster at 48. The surrounding ripples are faint. |
| `codex/whisperwell` | [cast-32 / 2](arena/before/cast-32.webp) | The round mouths open toward the viewer at 8. The central green plume partly leaves frame at 24. |
| `codex/cadence` | [cast-32 / 3](arena/before/cast-32.webp) | The green note trail is clearest at 24. The pipes and their shadow nearly merge when the base lights fade at 48. |
| `codex/glissando` | [cast-32 / 4](arena/before/cast-32.webp) | Descending pipe lengths remain legible along the top, though the dark front faces lose detail at 48. |
| `codex/caustic` | [cast-32 / 5](arena/before/cast-32.webp) | The white tip contrasts against the background. The gold attachment and the caster blend into the launch flash at 8. |
| `codex/aureole` | [cast-32 / 6](arena/before/cast-32.webp) | A bright sun sits above gold spires. The thin connecting rays remain visible across their darker faces at 48. |
| `codex/photonwell` | [cast-33 / 1](arena/before/cast-33.webp) | The beam strikes the bowl directly. A bright white flare covers the inner rim by 48. |
| `codex/filament` | [cast-33 / 2](arena/before/cast-33.webp) | The yellow threads form a diagonal strip. Their center briefly merges with the caster’s glow before the edges separate. |
| `codex/noonblade` | [cast-33 / 3](arena/before/cast-33.webp) | The angular edge remains visible beside a much brighter pillar. The wide foreground arc fades by 48. |
| `codex/latticeflare` | [cast-33 / 4](arena/before/cast-33.webp) | The crisscrossed struts remain distinct above the bronze base. White bursts mask details along the upper rail at 24. |
| `codex/censers` | [cast-33 / 5](arena/before/cast-33.webp) | Hanging bowls retain separate silhouettes, but large foreground sparks and the white seal compete with their thin chains. |
| `codex/reliclash` | [cast-33 / 6](arena/before/cast-33.webp) | The small upright gold object is hard to separate from the bright ring beneath it. The perimeter light is much clearer. |
| `codex/vowcage` | [cast-34 / 1](arena/before/cast-34.webp) | The arches leave gaps through the center, but a bright white floor mark and large sparks wash across their inner edges. |
| `codex/hymnwell` | [cast-34 / 2](arena/before/cast-34.webp) | The upright pipes form a distinct V at 8. The shared white floor seal nearly erases the shortest pipes at 24. |
| `codex/redshift` | [cast-34 / 3](arena/before/cast-34.webp) | A bright bevel traces the dark diagonal point against red hoops. The separate segments remain visible by 48. |
| `codex/magnetar` | [cast-34 / 4](arena/before/cast-34.webp) | The outer magenta spikes rise in two banks. Closely spaced pink loops crowd the lower center. |
| `codex/zodiac` | [cast-34 / 5](arena/before/cast-34.webp) | The raised blue tiles retain gold emblems. The pointer is harder to see through the dust once the ring drops. |
| `codex/quarkspire` | [cast-34 / 6](arena/before/cast-34.webp) | The raised spiral and orbiting stones separate well. The violet haze ends abruptly along a horizontal line at 24 and 48. |
| `codex/slingwell` | [cast-35 / 1](arena/before/cast-35.webp) | Dark heavy spheres spread beyond the gold grid. The nearest left sphere clips at 48. |
| `codex/tidebar` | [cast-35 / 2](arena/before/cast-35.webp) | The blue and gold blocks close on the central well. Their faces stand out against the much brighter grid. |
| `codex/perigee` | [cast-35 / 3](arena/before/cast-35.webp) | The raised copper hoop is distinct at 8 but loses its lower edge against the bright grid when it settles. |
| `codex/masslance` | [cast-35 / 4](arena/before/cast-35.webp) | The narrow dark shaft is visible against the sky. Its lower end blends with the bright central well. |
| `codex/shearorbit` | [cast-35 / 5](arena/before/cast-35.webp) | Individual stones separate well around the purple center at 24. The white grid is strongest under the nearest rock at 48. |
| `codex/plumbswing` | [cast-35 / 6](arena/before/cast-35.webp) | The dark weight hangs clearly above the grid. Its bright arc at 24 blends into the center before fading at the sides. |
| `codex/penumbra` | [cast-36 / 1](arena/before/cast-36.webp) | The dark spiral closes around the targets at 24. Its lower edge blends into the floor at 48. |
| `codex/duskspire` | [cast-36 / 2](arena/before/cast-36.webp) | Lit caps outline the spires at 24. Violet ground rays mark their bases as the pillars tilt outward. |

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
