# Playable mechanics review

All 31 selectable moves in the PR #27 handoff received an individual desktop review at the 8 m gameplay camera. The scores combine a visual judgment of the move in use with a check that the input, visible effect and combat result agree. An 8 requires a legible move with working counterplay. At 9, the silhouette and the decisive beat also stay distinct at play distance. The 9.8 target would require equally clear action across viewing angles and crowded fights.

Each move links to its gameplay frames. “First visual pass” identifies the frame that informed an art correction. Remaining panels show the reviewed version.

## Reproduce the review

Run `npm ci` at the root and in `packs/sandbox`. With Playwright and Chromium available, run `node tools/capture-mechanics.mjs`. The tool accepts an output directory followed by optional family names or move IDs. Run `npm test` for combat and presentation regressions and `npm run build` for production staging.

Capture used an 832 × 520 desktop viewport, Chromium software WebGL, 512 px shadows, and a fixed 30 Hz simulation. Stances and counters received staged hostile hits through UCSM. Convergences received a compatible practice imprint. The 390 × 844 viewport check covered the family picker and all 31 buttons. Physical-device frame time and human playtest ratings are unmeasured.

## Covenant Weaving

Placement predicts the links that terrain and range allow. Blocked casts refund their cost. Crowded crossings select eligible targets before applying the target limit.

| Move and gameplay frames | Score / 10 | Review at play distance |
|---|---:|---|
| [Infernal Circuit](infernal-circuit.jpg) | 9.2 | Flame-tipped braziers and bright edges make the three-anchor circuit easy to trace. |
| [Cryostasis Mesh](cryostasis-mesh.jpg) | 9.0 | Dark blue facets separate the pylons from their pale frost edges. |
| [Neural Thunder Grid](neural-thunder-grid.jpg) | 8.8 | Terminals stand out against dark coil windings. The far coils overlap at this angle. |
| [Hydrostatic Labyrinth](hydrostatic-labyrinth.jpg) | 9.0 | Blue reservoirs sit inside bronze cradles. The water marks the space enclosed by the triangle. |
| [Tectonic Triangulation](tectonic-triangulation.jpg) | 8.8 | Offset fault faces give each anchor weight. The ground links have less contrast than Infernal Circuit’s. |
| [Prismatic Cathedral](prismatic-cathedral.jpg) | 9.1 | Gold collars separate the purple crystal bodies from the pale edges of the network. |
| [Jetstream Loom](jetstream-loom.jpg) | 9.1 | Swept rotor blades remain distinct from the brass hubs and narrow air lanes. |

## Sovereign Stances

The held form displays its bank and remaining time. Selecting a different form preserves the bank. Selecting the held form releases it. The arc from Thundergod Conduction now chooses the nearest reachable hostile.

| Move and gameplay frames | Score / 10 | Review at play distance |
|---|---:|---|
| [Crown of the First Ember](crown-of-the-first-ember.jpg) | 9.0 | The flame crown holds its shape through charge. The molten release expands away from the fighter. |
| [The Pale Monarch](the-pale-monarch.jpg) | 8.7 | Narrow frost streamers leave room to see the fighter through the crown and fracture wave. |
| [Thundergod Conduction](thundergod-conduction.jpg) | 8.8 | Dark coils separate the stored charge from the branching arcs around the fighter. |
| [Leviathan's Mantle](leviathans-mantle.jpg) | 8.6 | Nacre fins and thinner tide strokes leave the center of the mantle open. |
| [Titan of the Deep Strata](titan-of-the-deep-strata.jpg) | 8.6 | Basalt pauldrons sit at shoulder height. Amber fissures carry the release onto the floor. |
| [Aegis Exemplar](aegis-exemplar.jpg) | 8.6 | The steel-and-brass shields frame the fighter. The full shield ring crowds the bank markers. |

## Resonant Counters

All six guards show their opening, partial block and whiff. A perfect return lands its visual impact on the damage tick. A moving defender’s position and elevation determine where the return starts.

| Move and gameplay frames | Score / 10 | Review at play distance |
|---|---:|---|
| [Backdraft Reprisal](backdraft-reprisal.jpg) | 9.0 | The orange talons read at guard opening and direct attention back to the incoming hit. |
| [Shatterpoint Reversal](shatterpoint-reversal.jpg) | 9.0 | A fractured ice fan opens around the guard above a readable cracked ward. |
| [Feedback Execution](feedback-execution.jpg) | 8.8 | Dark forked blades separate from the lilac strike. Overlapping branches crowd the return. |
| [Undertow Reversal](undertow-reversal.jpg) | 8.8 | Two curling breakers hold their shape through the guard and frame the return. |
| [Faultline Retort](faultline-retort.jpg) | 8.6 | Broken stone layers distinguish the compact guard. Its depth is hardest to read head-on. |
| [Facet Reprisal](facet-reprisal.jpg) | 8.6 | Amethyst faces separate from the cooler ward. The bright return shares its shock treatment with other counters. |

## Worldshaping

The placement preview and wind-up use the collision system’s ridge positions. Invalid placements identify the obstruction. Floodplain drift uses the actual distance traveled through water, including during dashes.

| Move and gameplay frames | Score / 10 | Review at play distance |
|---|---:|---|
| [The Scorched Kingdom](the-scorched-kingdom.jpg) | 8.8 | Basalt cuts and molten seams mark the field while leaving the actor and the lane visible. |
| [Glacier's Dominion](glaciers-dominion.jpg) | 8.8 | Overlapping pressure plates rise from a dark walkable ramp. Fine frost fractures leave the fighter visible. |
| [Stormground](stormground.jpg) | 8.6 | A visible arc connects forked cover above branching ground channels. |
| [The Living Floodplain](the-living-floodplain.jpg) | 8.5 | Braided foam and shoals communicate current direction. The long streaks repeat near the edge. |
| [Continental Uprising](continental-uprising.jpg) | 8.6 | Three fractured outcrops mark collision on the sloping ground. Their bedding still looks regular at this distance. |
| [The Glass Labyrinth](the-glass-labyrinth.jpg) | 8.7 | Four beveled clusters frame navigable corridors. Broken pane lines on the floor reinforce the route. |

## Convergence Casting

Aim shows which imprints will survive the charge. Two casts resolving on one tick cannot consume the same imprint. A refused cast refunds its cost. A full board can exchange an ingredient without evicting unrelated terrain.

| Move and gameplay frames | Score / 10 | Review at play distance |
|---|---:|---|
| [Promethean Ignition](promethean-ignition.jpg) | 8.7 | The fire spiral frames the central brazier. Its concentric ground rings compete at peak. |
| [Absolute Crystallization](absolute-crystallization.jpg) | 9.0 | Six satellite crystals frame the reaction. Blue shadow planes define the gaps between them and the center. |
| [Storm Catalyst](storm-catalyst.jpg) | 8.8 | The coil and electrical discharge are distinct. The ground arcs draw attention away from the emitter. |
| [Hydrodynamic Synthesis](hydrodynamic-synthesis.jpg) | 8.7 | Foam follows the lip of the folded teal wave and points down the channel. The camera foreshortens the trough. |
| [Elemental Lithification](elemental-lithification.jpg) | 8.5 | Three dark, bedded eruptions mark the strike order. Their aligned ground rings still lead the eye at peak. |
| [Prismatic Multiplication](prismatic-multiplication.jpg) | 8.9 | Three colored cuts fan out across the reaction. Their separated beams show the three strike paths. |

## Verification

All 1,037 regression tests passed. The full production build staged 432 files. A separate browser opened the staged sandbox, placed Continental Uprising, and confirmed the active terrain rendered with zero page, console or HTTP errors. The 31 review sheets contain 80 final gameplay frames. Generated geometry, vendored pack sources and the original castable presets matched PR #27.
