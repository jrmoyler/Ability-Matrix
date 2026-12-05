# Elemental Atelier combat comparison

PR #38 gave the sandbox five new casts for each of its 23 elements. Its archived review put 105 at 9.0 and ten at 9.1. In the owner's playthrough the pack read closer to 6/10. At the 8 m camera, the tiny gap between those earlier scores hid some substantial differences. The release from Slag Ladle was hard to distinguish from its vessel. Matchbook Requiem had a readable prop but its ignition scarcely carried beyond the match heads.

## In motion

![Skipping Brand, Roche Limit and Pen Plotter in the sandbox](gameplay.webp)

The three casts above play at their original speed, sampled every third frame from the 30 Hz simulation. The spells have different lifetimes. Skipping Brand ends first.

## What changed in combat

- All 115 casts have a separately authored path with its own cross section, timing and footprint. The trail folds along the movement of the spell. Its edge and surface vary by element.
- Contact raises a small piece of three-dimensional terrain where the spell actually strikes. Frost grows asymmetric spires, water throws arched sheets, storm forks across the ground, and tech lays traces and lifts pins. A cast retains up to six separate contact sites. Closely overlapping hits reuse the same area.
- The impact materials rise and dissipate on the combat clock. The extra motion respects the reduced-motion preference. Kiln Shutters also vents above its lintels, individual match heads shed burning sheets, and Slag Ladle carries a broad molten ribbon from the vessel to the basin.
- The existing damage, cooldowns, target selection and cast IDs carry through this pass.

## Gameplay sheets

Each spell occupies two adjacent rows. The upper row is the capture published with PR #38. The lower row uses PR #39 at the same frame numbers and camera distance. The five columns show approximately 10%, 33%, 55%, 79% and 94% of the cast lifetime. Character and particle poses can vary between runs.

| Element | Five casts in sheet order |
|---|---|
| [Fire](fire.jpg) | Kiln Shutters, Skipping Brand, Matchbook Requiem, Chimney Swift, Slag Ladle |
| [Frost](frost.jpg) | Rime Sundial, Snowshoe Stride, Glacial Auger, Concertina Glacier, Brinicle Buoy |
| [Storm](storm.jpg) | Jacob’s Lift, Fulgur Kite, Rotary Spark Gap, Stormstitch, Thunder Stylus |
| [Water](water.jpg) | Tide Dippers, Nautilus Wake, Upwelling Steps, Rain Comb, Capillary Chain |
| [Earth](earth.jpg) | Walking Trilithon, Talus Zipper, Cantilever Cairn, Quern and Runner, Scree Abacus |
| [Crystal](crystal.jpg) | Cleavage Keel, Amethyst Carillon, Tourmaline Suture, Beryl Escapement, Opal Stairwell |
| [Wind](wind.jpg) | Swallowtail Tack, Sirocco Bellows, Eyewall Iris, Leeward Ladder, Dustwing Migration |
| [Sound](sound.jpg) | Hammered Interval, Bent Note, Pedal Reeds, Skin and Rim, Rest Scissors |
| [Nature](nature.jpg) | Samara Return, Sundew Palms, Lantern Husks, Bramble Shuttle, Oakfall Cache |
| [Poison](poison.jpg) | Gall Retort, Adder Fan, Vesper Pomander, Slug Script, Bitter Capsule |
| [Light](light.jpg) | Lantern Crossing, Luxweaver, Camera Obscura, Heliograph Relay, Chromafold |
| [Holy](holy.jpg) | Pilgrim Stair, Doors of Mercy, Living Rubric, Vesper Scales, Brimming Grail |
| [Cosmic](cosmic.jpg) | Spectral Binary, Ladle of Stars, Cartwheel Galaxy, Heliopause Sail, Violet Transit |
| [Gravity](gravity.jpg) | Roche Limit, Tidal Terrace, Inversion Rain, Mass Calipers, Monolith Cascade |
| [Shadow](shadow.jpg) | Gloam Moth, Long Hound, Night Gnomon, Cellar Door, Thornstitch |
| [Void](void.jpg) | Oubliette Reel, Missing Carriage, Negative Keel, Hollow Spindle, Blank Monument |
| [Blood](blood.jpg) | Red Seamstress, Marrow Lamprey, Ventricle Bellows, Carmine Pennon, Ruby Diving Bell |
| [Arcane](arcane.jpg) | Royal Imprimatur, Meridian Divider, Casting Bones, Quill of Erasure, Folio Falcon |
| [Illusion](illusion.jpg) | Venetian Wink, Painted Ladies, Three-Card Omen, Impossible Stair, Borrowed Faces |
| [Time](time.jpg) | Almanac Fall, Meridian Trial, Long Exposure, Escapement Bite, Leap Second |
| [Motion](motion.jpg) | Vaulting Spar, Banked Slalom, Figure Eight Silk, Relay Handoff, Skipjack Trio |
| [Tech](tech.jpg) | Pick and Place, Pen Plotter, Optical Checksum, Jacquard Punch, Packet Switch |
| [Force](force.jpg) | Recoil Brake, Caustic Hammer, Cradle Transfer, Fulcrum Flip, Torsion Release |

## Validation

Chromium ran the production sandbox using software WebGL. All 115 casts went through manual Arm and ground confirmation, produced five gameplay frames, and completed within their configured lifetime. The capture recorded a struck target for 115 of the 115 casts. The suite passed all 1,494 tests, including coverage for distinct paths, finite geometry, pooling, separated hit sites and reflected casts. Physical-device frame rate remains unmeasured. The comparisons are provided for visual sign-off.

[Per-cast frame, phase and target-contact records](samples.json) · [Archived PR #38 review](../atelier-review/README.md)
