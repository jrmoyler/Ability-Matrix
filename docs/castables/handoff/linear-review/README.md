# Linear pack gameplay review

Each row in the Atelier sheets follows one cast from its first visible motion to its exit. Read across the row to see what travels, where it hits, how the target responds, and what remains after contact.

## Missing Carriage and the caster

The production tablet layout supplied a repeatable full-frame failure at about one second into Missing Carriage. Eleven invalid source pixels spread through bloom until the whole image was black. Bounding the HDR color before bloom kept the complete output finite. The head, chest and armor also keep their texture in deep shade. The coach now grows inside the first doorway, leaving space around the casting pose. [Frozen before/after comparison and measurements](../../../../evidence/arena-lighting/README.md)

The reported device was an iPad. The captures here use Chromium and software WebGL. The exact sequence leading to the user's screenshot and performance on physical iPad hardware remain unverified.

## Reference casts

Cinder Fall lights the ground before the rock lands and leaves dark, raised fissures afterward. Nova Beam opens at the caster's hands and keeps a distinct core through the sustained shot. Glacial Crown preserves an open center as the surrounding ice grows. All three were recaptured at 8 m for this comparison.

![Cinder Fall, Nova Beam and Glacial Crown in the sandbox](linear.webp)

## Elemental Atelier

The five columns sample 10%, 33%, 55%, 79% and 94% of each cast's lifetime. A fixed 30 Hz simulation advances the normal movement, animation and combat systems. The manual route arms the selected spell, points the ground indicator at 5.4 m and confirms. Each sheet uses the same 8 m camera. Its frames are ordered by elapsed simulation time, so the precise contact column varies with the spell.

| Element | Five casts in display order |
| --- | --- |
| [Fire](atelier/fire.webp) | Kiln Shutters, Skipping Brand, Matchbook Requiem, Chimney Swift, Slag Ladle |
| [Frost](atelier/frost.webp) | Rime Sundial, Snowshoe Stride, Glacial Auger, Concertina Glacier, Brinicle Buoy |
| [Storm](atelier/storm.webp) | Jacob’s Lift, Fulgur Kite, Rotary Spark Gap, Stormstitch, Thunder Stylus |
| [Water](atelier/water.webp) | Tide Dippers, Nautilus Wake, Upwelling Steps, Rain Comb, Capillary Chain |
| [Earth](atelier/earth.webp) | Walking Trilithon, Talus Zipper, Cantilever Cairn, Quern and Runner, Scree Abacus |
| [Crystal](atelier/crystal.webp) | Cleavage Keel, Amethyst Carillon, Tourmaline Suture, Beryl Escapement, Opal Stairwell |
| [Wind](atelier/wind.webp) | Swallowtail Tack, Sirocco Bellows, Eyewall Iris, Leeward Ladder, Dustwing Migration |
| [Sound](atelier/sound.webp) | Hammered Interval, Bent Note, Pedal Reeds, Skin and Rim, Rest Scissors |
| [Nature](atelier/nature.webp) | Samara Return, Sundew Palms, Lantern Husks, Bramble Shuttle, Oakfall Cache |
| [Poison](atelier/poison.webp) | Gall Retort, Adder Fan, Vesper Pomander, Slug Script, Bitter Capsule |
| [Light](atelier/light.webp) | Lantern Crossing, Luxweaver, Camera Obscura, Heliograph Relay, Chromafold |
| [Holy](atelier/holy.webp) | Pilgrim Stair, Doors of Mercy, Living Rubric, Vesper Scales, Brimming Grail |
| [Cosmic](atelier/cosmic.webp) | Spectral Binary, Ladle of Stars, Cartwheel Galaxy, Heliopause Sail, Violet Transit |
| [Gravity](atelier/gravity.webp) | Roche Limit, Tidal Terrace, Inversion Rain, Mass Calipers, Monolith Cascade |
| [Shadow](atelier/shadow.webp) | Gloam Moth, Long Hound, Night Gnomon, Cellar Door, Thornstitch |
| [Void](atelier/void.webp) | Oubliette Reel, Missing Carriage, Negative Keel, Hollow Spindle, Blank Monument |
| [Blood](atelier/blood.webp) | Red Seamstress, Marrow Lamprey, Ventricle Bellows, Carmine Pennon, Ruby Diving Bell |
| [Arcane](atelier/arcane.webp) | Royal Imprimatur, Meridian Divider, Casting Bones, Quill of Erasure, Folio Falcon |
| [Illusion](atelier/illusion.webp) | Venetian Wink, Painted Ladies, Three-Card Omen, Impossible Stair, Borrowed Faces |
| [Time](atelier/time.webp) | Almanac Fall, Meridian Trial, Long Exposure, Escapement Bite, Leap Second |
| [Motion](atelier/motion.webp) | Vaulting Spar, Banked Slalom, Figure Eight Silk, Relay Handoff, Skipjack Trio |
| [Tech](atelier/tech.webp) | Pick and Place, Pen Plotter, Optical Checksum, Jacquard Punch, Packet Switch |
| [Force](atelier/force.webp) | Recoil Brake, Caustic Hammer, Cradle Transfer, Fulcrum Flip, Torsion Release |
