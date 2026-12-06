# Linear pack gameplay review

Each row in the Atelier sheets follows one cast from its first visible motion to its exit. Read across the row to see what travels, where it hits, how the target responds, and what remains after contact.

The final visual review puts the **115 Atelier casts, 115 mechanics and 13 revised earlier casts at the 9/10 threshold for readability in the sampled gameplay views**. That judgment uses the original Linear pack's silhouette, direction of travel, contact and visible aftermath. All 115 Atelier casts hit a target through manual aim and retired through the touch spellbook. Both control routes produced a distinct trigger and an observed combat outcome for every mechanic. The 295 other earlier casts were screened from historical gameplay footage. Their existing grades stand.

Facet Reprisal was the final hold. Its initial capture showed the violet guard twice and made the restored shield hard to see. The revised payoff throws crystal fragments around the struck attacker and fits a separate turquoise plate to the caster's forearm. Both control routes recorded a returned hit and a shield increase from 0.00 to 0.15. [Counter before and after](mechanic-corrections.jpg) · [Final gameplay sheet](mechanics/counter-1.webp)

## Missing Carriage and the caster

The production tablet layout supplied a repeatable full-frame failure at about one second into Missing Carriage. Eleven invalid source pixels spread through bloom until the whole image was black. Bounding the HDR color before bloom kept the complete output finite. The head, chest and armor also keep their texture in deep shade. The coach now grows inside the first doorway, leaving space around the casting pose. [Frozen before/after comparison and measurements](../../../../evidence/arena-lighting/README.md)

The [tablet spellbook replay](missing-carriage.webp) shows one frame per 100 ms of simulated action, then the recovered pose. At recovery, 964 torso pixels changed when the actor was hidden. The upper quartile of their brightest display channels was 157/255.

The reported device was an iPad. The captures here use Chromium and software WebGL. The exact sequence leading to the user's screenshot and performance on physical iPad hardware remain unverified.

## Reference casts

Cinder Fall lights the ground before the rock lands and leaves dark, raised fissures afterward. Nova Beam opens at the caster's hands and keeps a distinct core through the sustained shot. Glacial Crown preserves an open center as the surrounding ice grows. All three were recaptured at 8 m for this comparison.

![Cinder Fall, Nova Beam and Glacial Crown in the sandbox](linear.webp)

## Elemental Atelier

[Fire through Sound review](atelier-notes-a.md) · [Nature through Void review](atelier-notes-b.md) · [Blood through Force, per-cast notes](atelier-notes-c.tsv)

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

## Tablet spellbook captures

All 115 cards were tapped in the staged production shell at the normal camera distance. Each page shows the cast at 52% of its lifetime. After each cast retired, the replay hid and restored the actor at a fixed camera and sampled the torso. The upper-quartile channel value ranged from 156 to 161 out of 255, with at least 945 changed torso pixels per cast. The touch sweep used software WebGL and reduced shadow resolution. [Per-cast measurements and manual gameplay frames](atelier.json)

- [Kiln Shutters through Fulgur Kite](tablet/page-01.webp)
- [Rotary Spark Gap through Quern and Runner](tablet/page-02.webp)
- [Scree Abacus through Hammered Interval](tablet/page-03.webp)
- [Bent Note through Vesper Pomander](tablet/page-04.webp)
- [Slug Script through Brimming Grail](tablet/page-05.webp)
- [Spectral Binary through Long Hound](tablet/page-06.webp)
- [Night Gnomon through Carmine Pennon](tablet/page-07.webp)
- [Ruby Diving Bell through Almanac Fall](tablet/page-08.webp)
- [Meridian Trial through Optical Checksum](tablet/page-09.webp)
- [Jacquard Punch through Torsion Release](tablet/page-10.webp)

## What to look for in combat

[Before and after in the same encounters](mechanic-corrections.jpg)

The mechanics review follows the charge and the first resolved family action from both spellbook **Cast** and manual **Arm**. Each route starts from its own encounter. The manual run supplies a practice attacker or a compatible imprint when the mechanic requires one. Each payoff is recorded only when the combat simulation reports the corresponding result.

| Family | Observable payoff |
| --- | --- |
| Covenant Weaving | The third anchor closes all three live links. In Nullspace Topology the automated encounter also sends an incoming bolt across the seam. |
| Sovereign Stances | The finisher hits a target and consumes the form. The armor opens around the caster's head and shoulders during release. |
| Resonant Counters | The window consumes a hostile hit and the returned attack hits a target. |
| Worldshaping | The terrain exists at the aimed position with its registered radius. |
| Convergence Casting | The recorded ingredients resolve into the resulting element at contact. |

### Gameplay sheets by family

Each sheet contains up to eight mechanics in catalog order. The four columns show the trigger and payoff for each of the two controls. [All input sequences, event ticks and observed outcomes](mechanics.json) · [Independent visual review](mechanic-art-review.md)

| Family | Entries 1–8 | Entries 9–16 | Entries 17–23 |
| --- | --- | --- | --- |
| Covenant Weaving | [Sheet 1](mechanics/weave-1.webp) | [Sheet 2](mechanics/weave-2.webp) | [Sheet 3](mechanics/weave-3.webp) |
| Sovereign Stances | [Sheet 1](mechanics/stance-1.webp) | [Sheet 2](mechanics/stance-2.webp) | [Sheet 3](mechanics/stance-3.webp) |
| Resonant Counters | [Sheet 1](mechanics/counter-1.webp) | [Sheet 2](mechanics/counter-2.webp) | [Sheet 3](mechanics/counter-3.webp) |
| Worldshaping | [Sheet 1](mechanics/worldshape-1.webp) | [Sheet 2](mechanics/worldshape-2.webp) | [Sheet 3](mechanics/worldshape-3.webp) |
| Convergence Casting | [Sheet 1](mechanics/convergence-1.webp) | [Sheet 2](mechanics/convergence-2.webp) | [Sheet 3](mechanics/convergence-3.webp) |

## Earlier casts

[Review of the 308 earlier casts](earlier-casts.md) · [First seven corrected casts](legacy/group-1-1.webp) · [Remaining six](legacy/group-1-2.webp) · [Antiphase intercept](field-contacts/antiphase.webp) · [Lagrange Trap return](field-contacts/lagrange-trap.webp)

## Reproducing the review

Run from the repository root after installing the root and sandbox dependencies. Set `CHROMIUM_EXECUTABLE` and `PLAYWRIGHT_MODULE` if the browser and Playwright are installed outside the project.

```sh
npm run build
npm test
node tools/capture-standard-catalog.mjs /tmp/linear-reference linear/meteor linear/beam linear/glacier --dist --frames=9,23,42,64
node tools/capture-standard-catalog.mjs /tmp/atelier-review matrix-atelier --dist
node tools/review-tablet-casts.mjs /tmp/tablet-review matrix-atelier/missing-carriage --film=missing-carriage
MECHANICS_EVIDENCE_DIR=/tmp/mechanics-review node tools/live-combat.mjs weave --invocations
```
