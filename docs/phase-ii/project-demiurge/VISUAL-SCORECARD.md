# Independent visual review · Project Demiurge

**The table below scores the strips captured before the readability pass. It is not a current approval.** Those strips granted zero visual approvals. Finish sat between 4 and 7. The 9/10 release gate still requires a recapture at combat distance, then a full-speed gameplay review.

The pass after these scores:

- The Foundry camera no longer frames the entire travel path. It holds a combat-distance shot on the caster and the live effect, and widens only for beams.
- Beams, braided tethers, wakes and contact crowns have a minimum thickness that survives a 340×210 strip.
- Each of the 23 elements has its own core (flame tongues, staggered icicles, a lightning bolt, an eddy, clock hands, a spindle, a door slab, a void pupil, glyph marks, and the others) so shared delivery shapes stop reading as the same pellet.
- Area mantles open in the center so the actor is not buried.
- Glass, ember and metal keep a dark-to-hot interior instead of adding white until the surface clips.
- Catalyst signatures start larger. The mutation lab camera moves in and raises the smallest body radius.

Recapture with `node tools/capture-demiurge.mjs` and `node tools/capture-catalyst.mjs`, then rescore. Do not average the old numbers into an approval.

The Foundry webps linked below were recaptured after this pass. The integers in that table are the previous review, not scores of the new files. A direct look at the new strips:

| Strip | Was | What the new frames show |
|---|---|---|
| Copper Tap | 4 across | A jagged bolt between the sentinels, not a tiny mote. |
| Switchyard Rain | 4 across | Forked bolt plus swept streaks. Not one pale sphere. |
| Cinder Tack | finish 5 | A thick beam ending in a flame crown and a contact plume. |
| Sunken Clock | finish 4 | A face and two hands. It no longer matches the motion projectile. |
| Spindle Rush | finish 4 | A long tapered spindle, separate from the clock. |
| Pressure Door | finish 4 | A standing slab at the destination. The travel wake is still bulky. |
| Lenticular Fault | 4 across | Crystal shards and both actors at midrange. They are not specks. |
| Null Pupil | orig 4 | A dark pupil inside a ring on a thick beam. |
| Proof Mark | 4 across | A ring of glyph marks over the receiver. |
| Mantle of Kilns | finish 7 | Flame crown with both sentinels still readable beside it. |

That sample clears the old “critical cue missing” failures. It is not a 9/10 release approval. Shader close-ups, continuous motion and live-arena integration are still unrated.

## Standard and evidence

I compared the strips against the original Linear pack's [Cinder Fall](../../../packs/linear/docs/screenshots/cinder-fall.jpg) and [impact](../../../packs/linear/docs/screenshots/cinder-fall-impact.jpg), [charged](../../../packs/linear/docs/screenshots/nova-beam-charge.jpg) and [released Nova Beam](../../../packs/linear/docs/screenshots/nova-beam.jpg), [Frost Lance](../../../packs/linear/docs/screenshots/frost-lance.jpg), [Glacial Crown](../../../packs/linear/docs/screenshots/glacial-crown.jpg), [Storm Lance](../../../packs/linear/docs/screenshots/storm-lance.jpg) and [Voltaic Snare](../../../packs/linear/docs/screenshots/voltaic-snare-snap.jpg). These references make a trajectory readable from the caster, give the hit its own silhouette and retain depth inside bright surfaces. Frost Lance is especially useful for assessing shard scale, ground contact, refraction and mist.

Each row links to a sequence. The adjacent capture manifests record tick indices and the render environment. This review used the progression across frames, including entry, peak, branch or impact when visible, and the last supplied frame. On a compact contact sheet, secondary elements should still convey their purpose. Real-time playback, a matched camera in the live arena, contested fights and physical phone displays were unavailable for this review. The absence of a visible effect in these frames does not prove a gameplay event failed.

Seven columns give independent integer judgments out of ten. **ID** measures elemental identity. **Comp** covers framing and visual hierarchy. **Geo** covers visible shape fidelity. **Mat** assesses the visible surface treatment. **Read** covers interpretation of the intended effect in this view. **Orig** covers distinctness within the collection. **Finish** assesses visible overall polish. A 4 means a critical cue is missing or obscured, 5 means weak differentiation, 6 means functional but visibly limited, 7 means a convincing signature with conspicuous issues, 8 means a strong result with a localized issue and 9 requires a release-quality demonstration. These judgments are provisional and are never averaged into approval.

Three further criteria remain **unrated for every entry**. Shader sophistication needs material close-ups, lighting or camera changes and a shader review. Motion quality needs continuous playback including transitions, speed changes and interruption. Environmental integration needs terrain, combatants and persistent consequences in context. The strips cannot establish those three scores. Recheck each flagged cue under reduced motion and overlapping casts. The visible shortcomings below already block approval.

## Foundry demonstration collection · 69

A seeded stationary encounter in the preview renderer spans telegraph to termination in four to eight samples. A short snapshot after a hit can miss later consequences. The second visual pass separates the straight beam of Null Pupil from the spiral of Shade Staple and keeps more trajectories in frame. A further fog correction improved six wide shots. Lenticular Fault still reduces the actors to specks. Sunken Clock and Spindle Rush need a stronger distinction at combat distance. [Tick manifest](evidence/foundry/captures.json)

| Sequence | ID | Comp | Geo | Mat | Read | Orig | Finish | Observation and corrective pass |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [foundry/cinder-tack](evidence/foundry/foundry-cinder-tack.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 5 | Thin orange beam terminates in a small flame. Thicken the impact plume. |
| [foundry/orchard-kiln](evidence/foundry/foundry-orchard-kiln.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | Orange projectile and target trace are legible. Show the reaction spreading beyond the hit. |
| [foundry/mantle-of-kilns](evidence/foundry/foundry-mantle-of-kilns.webp) | 7 | 7 | 7 | 6 | 7 | 6 | 7 | Strong flame crown. Hollow the core and retain a view of the target inside. |
| [foundry/blue-caliper](evidence/foundry/foundry-blue-caliper.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | The bright spiral holds the link. Separate the ice splinters from the contact ring. |
| [foundry/spindle-rime](evidence/foundry/foundry-spindle-rime.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | White spindles merge near the strike. Stagger their tips during the split. |
| [foundry/hail-parliament](evidence/foundry/foundry-hail-parliament.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | Clear primary and secondary ice crowns. Add cold mist and depth between spikes. |
| [foundry/copper-tap](evidence/foundry/foundry-copper-tap.webp) | 4 | 5 | 4 | 4 | 4 | 4 | 4 | The tiny violet mote lacks a clear electrical strike. Add a readable contact branch. |
| [foundry/switchyard-rain](evidence/foundry/foundry-switchyard-rain.webp) | 4 | 5 | 4 | 4 | 4 | 4 | 4 | The storm reaction reads as one pale sphere. Extend arcs over the charged ground. |
| [foundry/bell-of-storms](evidence/foundry/foundry-bell-of-storms.webp) | 7 | 6 | 6 | 5 | 6 | 6 | 6 | Forking arcs distinguish both endpoints. Thicken the main lightning route. |
| [foundry/brine-stitch](evidence/foundry/foundry-brine-stitch.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | The undulating blue link is clearer. Make the recovery cue distinct from Blue Caliper. |
| [foundry/sluice-return](evidence/foundry/foundry-sluice-return.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | A cyan pellet and brief splash leave little return path. Carry the eddy back along the route. |
| [foundry/confluence-house](evidence/foundry/foundry-confluence-house.webp) | 5 | 4 | 5 | 5 | 5 | 4 | 5 | Distant small whirlpool sits inside a much larger disc. Fill the active footprint. |
| [foundry/red-survey](evidence/foundry/foundry-red-survey.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | Stone panels have weight. Leave a viewing gap for the actor. |
| [foundry/rattle-moraine](evidence/foundry/foundry-rattle-moraine.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Golden streaks obscure the rock projectile. Break fragments off along the trajectory. |
| [foundry/buried-assembly](evidence/foundry/foundry-buried-assembly.webp) | 7 | 6 | 6 | 6 | 5 | 6 | 6 | The stone cage hides the receiver. Stage the panels opening in sequence. |
| [foundry/glass-wedge](evidence/foundry/foundry-glass-wedge.webp) | 6 | 5 | 6 | 5 | 5 | 5 | 5 | The fixed camera retains both endpoints. Give the returning wedge a clearer splinter trail. |
| [foundry/lenticular-fault](evidence/foundry/foundry-lenticular-fault.webp) | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Fog correction reveals the floor, but the wide view reduces actors and shard children to specks. Restore midrange scale. |
| [foundry/diadem-quarry](evidence/foundry/foundry-diadem-quarry.webp) | 7 | 6 | 7 | 6 | 6 | 6 | 6 | Large crystal silhouette. Bright pink grain hides interior detail and refraction. |
| [foundry/lee-notch](evidence/foundry/foundry-lee-notch.webp) | 5 | 5 | 5 | 5 | 5 | 4 | 5 | Pale link resembles other beam casts. Weave a wind vortex along its length. |
| [foundry/vane-ladder](evidence/foundry/foundry-vane-ladder.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | The whole mutation now fits, yet its spiral still vanishes beside the bright core. Enlarge the moving strands. |
| [foundry/sailing-cathedral](evidence/foundry/foundry-sailing-cathedral.webp) | 6 | 5 | 6 | 5 | 5 | 5 | 5 | The fixed view now retains the wind path. Strengthen the thin traveling line between the curls. |
| [foundry/quarter-rest](evidence/foundry/foundry-quarter-rest.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Fine pink waves disappear in travel. Establish a visible rest between pulses. |
| [foundry/bellwether-seam](evidence/foundry/foundry-bellwether-seam.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | The expanding circle overwhelms fine oscillations. Show the change in amplitude at contact. |
| [foundry/choir-of-ledges](evidence/foundry/foundry-choir-of-ledges.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | The spiral link reads but overlapping loops obscure the receiver. Offset the peaks. |
| [foundry/triage-moss](evidence/foundry/foundry-triage-moss.webp) | 7 | 6 | 6 | 6 | 6 | 6 | 6 | Leaf fan frames the healed ally. Make the health return separate from leaf growth. |
| [foundry/marsh-binding](evidence/foundry/foundry-marsh-binding.webp) | 6 | 5 | 5 | 5 | 6 | 5 | 5 | A green pellet shares the generic systemic traveling shape. Hold visible roots on impact. |
| [foundry/crown-nursery](evidence/foundry/foundry-crown-nursery.webp) | 6 | 5 | 5 | 5 | 5 | 5 | 5 | A single small rosette repeats the healing silhouette. Show a secondary seedling. |
| [foundry/bitter-needle](evidence/foundry/foundry-bitter-needle.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Small acid mote is visible but lacks a pointed needle profile. Sharpen its tail. |
| [foundry/vapor-tithe](evidence/foundry/foundry-vapor-tithe.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Swept yellow streaks track well. Add a suspended vapor body. |
| [foundry/twelvefold-blight](evidence/foundry/foundry-twelvefold-blight.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 6 | Twelve blades read as a solid fan. Break up their timing and add depth. |
| [foundry/lens-suture](evidence/foundry/foundry-lens-suture.webp) | 5 | 6 | 5 | 5 | 5 | 4 | 5 | Cream beam is readable. Add a distinct restoration cue at the receiving end. |
| [foundry/prism-compass](evidence/foundry/foundry-prism-compass.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Small pearl and white trails lack a directional compass. Establish a prismatic split. |
| [foundry/noon-orrery](evidence/foundry/foundry-noon-orrery.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 6 | The fan of fine rays reaches the foreground edge. Give it a stable central lens. |
| [foundry/mercy-seat](evidence/foundry/foundry-mercy-seat.webp) | 6 | 7 | 6 | 6 | 6 | 6 | 6 | Gold ribbon canopy holds. Separate the benefitting ally from the bright center. |
| [foundry/pilgrim-loom](evidence/foundry/foundry-pilgrim-loom.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | Gold spirals move across the field. A more distinct destination would clarify the reaction. |
| [foundry/censer-convocation](evidence/foundry/foundry-censer-convocation.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 6 | Both gold knots are visible at impact, but merge into a white center at peak. Keep the inner ribbons apart. |
| [foundry/dusk-transit](evidence/foundry/foundry-dusk-transit.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Purple ringed projectile is tiny at contact. Extend a visible transit trail. |
| [foundry/apsis-needle](evidence/foundry/foundry-apsis-needle.webp) | 6 | 5 | 6 | 5 | 5 | 5 | 5 | The orbit fits the frame but the upper actor is faint. Carry brightness toward the destination. |
| [foundry/satellite-choir](evidence/foundry/foundry-satellite-choir.webp) | 7 | 6 | 7 | 6 | 6 | 6 | 6 | Large orbital silhouette reads. Offset the parent and child so loops avoid covering actors. |
| [foundry/mass-pin](evidence/foundry/foundry-mass-pin.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 6 | Concentric ridges surround the actor. Pull stray ground fragments toward the pin. |
| [foundry/counterweight-court](evidence/foundry/foundry-counterweight-court.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | The large pulse dominates a tight violet cluster. Give the mass transfer a visible trajectory. |
| [foundry/collapsed-exchange](evidence/foundry/foundry-collapsed-exchange.webp) | 6 | 5 | 5 | 5 | 5 | 5 | 5 | Small pale vortex hides the exchange inside a wide field. Separate the two masses. |
| [foundry/shade-staple](evidence/foundry/foundry-shade-staple.webp) | 5 | 6 | 6 | 5 | 6 | 4 | 5 | The new undulating tether distinguishes it from Null Pupil. Give the endpoint a shadow seam. |
| [foundry/canopy-slip](evidence/foundry/foundry-canopy-slip.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | Rose streak and bead are brighter than the shadow. Use a darker enclosing canopy. |
| [foundry/court-of-eaves](evidence/foundry/foundry-court-of-eaves.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 6 | Purple spirals build a coherent shell. Reveal gaps along the silhouette. |
| [foundry/null-pupil](evidence/foundry/foundry-null-pupil.webp) | 5 | 5 | 5 | 5 | 5 | 4 | 5 | Straight purple beam now differs from Shade Staple. Make the void a negative-space pupil. |
| [foundry/hollow-inflection](evidence/foundry/foundry-hollow-inflection.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Small looping violet field gives little sign of the reaction. Sustain the hollowed center. |
| [foundry/missing-meridian](evidence/foundry/foundry-missing-meridian.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Interlocking rings are prominent. Separate the foreground loops from the affected actor. |
| [foundry/donor-knot](evidence/foundry/foundry-donor-knot.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 6 | Red leaves cross the ally. Distinguish the heal from the hostile red effects. |
| [foundry/marrow-meter](evidence/foundry/foundry-marrow-meter.webp) | 6 | 7 | 6 | 6 | 6 | 6 | 6 | The bright tether connects both participants. Make the metered transfer visible along it. |
| [foundry/scarlet-consort](evidence/foundry/foundry-scarlet-consort.webp) | 7 | 7 | 7 | 6 | 6 | 6 | 7 | Two red fans are clear. Vary their scale and prevent the second from masking its actor. |
| [foundry/proof-mark](evidence/foundry/foundry-proof-mark.webp) | 4 | 5 | 4 | 4 | 4 | 4 | 4 | The tiny violet light obscures the mark. Raise a readable glyph over the receiver. |
| [foundry/mnemonic-array](evidence/foundry/foundry-mnemonic-array.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | A wide pulse covers a small knot of glyphs. Place an array across the footprint. |
| [foundry/unfinished-canon](evidence/foundry/foundry-unfinished-canon.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Small book-like fan loses detail at this distance. Spread individual symbols beyond the center. |
| [foundry/borrowed-angle](evidence/foundry/foundry-borrowed-angle.webp) | 6 | 5 | 6 | 5 | 5 | 5 | 5 | The entire pink fold fits now. Bring the nearby actors out of shadow so its direction reads. |
| [foundry/feint-loom](evidence/foundry/foundry-feint-loom.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | A bright bead leads a thin pink fold. Hold the deceptive duplicate through impact. |
| [foundry/masque-of-doors](evidence/foundry/foundry-masque-of-doors.webp) | 6 | 6 | 6 | 5 | 5 | 5 | 6 | Overlapping pink folds become a solid mass. Leave dark gaps between the doors. |
| [foundry/second-lien](evidence/foundry/foundry-second-lien.webp) | 4 | 6 | 5 | 5 | 5 | 4 | 5 | The spiral link resembles Brine Stitch. Add a delayed ghost of the impact to establish time. |
| [foundry/sunken-clock](evidence/foundry/foundry-sunken-clock.webp) | 4 | 5 | 5 | 4 | 5 | 4 | 4 | A cyan orb repeats the motion and tech projectile shape. Restore visible clock hands. |
| [foundry/leap-calendar](evidence/foundry/foundry-leap-calendar.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | Small turquoise dial barely stands out from the marker. Enlarge the moving hands. |
| [foundry/vector-slip](evidence/foundry/foundry-vector-slip.webp) | 4 | 5 | 4 | 4 | 4 | 4 | 4 | Brief cyan point shows little trajectory. Hold a directional wake for the strike. |
| [foundry/spindle-rush](evidence/foundry/foundry-spindle-rush.webp) | 4 | 5 | 5 | 4 | 5 | 4 | 4 | Tiny sphere and short streak resemble Sunken Clock. Add a longer tapered spindle. |
| [foundry/relay-of-arches](evidence/foundry/foundry-relay-of-arches.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | The arch route is now visible end to end. Increase the launch marker scale and reinforce the travel line. |
| [foundry/service-swarm](evidence/foundry/foundry-service-swarm.webp) | 6 | 6 | 6 | 6 | 6 | 6 | 6 | Distinct blue panels around the ally. Give the swarm independent visible movement. |
| [foundry/switchback-bus](evidence/foundry/foundry-switchback-bus.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | The cyan strands merge beside the actor. Trace the redirected path on the ground. |
| [foundry/foundry-semaphore](evidence/foundry/foundry-foundry-semaphore.webp) | 7 | 7 | 7 | 6 | 6 | 6 | 7 | Separate luminous panel banks and clear beam. Stagger the antennae to expose the target. |
| [foundry/impact-key](evidence/foundry/foundry-impact-key.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | Golden impact reads and the target now stays in frame. Strengthen the connection between contact and departure. |
| [foundry/pressure-door](evidence/foundry/foundry-pressure-door.webp) | 4 | 5 | 5 | 4 | 5 | 4 | 4 | Travel looks like a small yellow pellet. Show a plane opening at the destination. |
| [foundry/march-of-pylons](evidence/foundry/foundry-march-of-pylons.webp) | 6 | 5 | 5 | 5 | 5 | 5 | 5 | Central spike fan is clear. Extend the repeated pylon pattern across the area. |

## Catalyst reaction signatures · 69

Reaction Lab presents five to seven samples including activation, transformation, peak, decay or propagation and expiry. The clean stage isolates the shapes, but gives no reliable target scale. The two smallest void effects and the similar force silhouettes are priorities. [Tick manifest](evidence/catalyst/captures.json)

| Sequence | ID | Comp | Geo | Mat | Read | Orig | Finish | Observation and corrective pass |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [catalyst:fire:kiln-rib](evidence/catalyst/fire-kiln-rib.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | Kiln slabs read clearly. Build a hotter interior behind thin flame strokes. |
| [catalyst:fire:ash-shutter](evidence/catalyst/fire-ash-shutter.webp) | 7 | 6 | 7 | 6 | 6 | 6 | 6 | Shutter slats merge under a flat sheet of orange. Preserve the gaps. |
| [catalyst:fire:wick-bridge](evidence/catalyst/fire-wick-bridge.webp) | 7 | 7 | 6 | 6 | 7 | 7 | 7 | The two banks separate well. Give the central flare more height. |
| [catalyst:frost:needle-seam](evidence/catalyst/frost-needle-seam.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Radial shards hug the floor. Raise a frozen seam and add cold mist. |
| [catalyst:frost:cold-bearing](evidence/catalyst/frost-cold-bearing.webp) | 5 | 6 | 7 | 5 | 6 | 6 | 6 | Circular bearings read before the frost. Add cloudy ice cores. |
| [catalyst:frost:hoar-ladder](evidence/catalyst/frost-hoar-ladder.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Both tracks look like silver plates. Introduce larger fractures. |
| [catalyst:storm:coil-heart](evidence/catalyst/storm-coil-heart.webp) | 6 | 6 | 7 | 5 | 6 | 6 | 6 | The coil silhouette survives. Electricity barely extends beyond it. |
| [catalyst:storm:grounding-comb](evidence/catalyst/storm-grounding-comb.webp) | 5 | 5 | 5 | 5 | 4 | 5 | 5 | A slim rail hides the comb. Connect brighter discharge tips. |
| [catalyst:storm:stepping-arc](evidence/catalyst/storm-stepping-arc.webp) | 7 | 7 | 7 | 5 | 7 | 7 | 7 | Arcs bridge the peaks visibly. Increase separation from the thin ground lines. |
| [catalyst:water:tide-lens](evidence/catalyst/water-tide-lens.webp) | 5 | 6 | 5 | 5 | 6 | 5 | 5 | A pale orb dominates four spines. Show suspended water and lensing. |
| [catalyst:water:brake-basin](evidence/catalyst/water-brake-basin.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Make the overlapping silver ridges crest as a moving wave. |
| [catalyst:water:capillary-stitch](evidence/catalyst/water-capillary-stitch.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | The source and follow-up look unrelated. Carry a visible flow between them. |
| [catalyst:earth:vault-keystone](evidence/catalyst/earth-vault-keystone.webp) | 8 | 7 | 7 | 6 | 7 | 7 | 7 | Convincing block arch. Seat the ends into disturbed ground. |
| [catalyst:earth:scree-brake](evidence/catalyst/earth-scree-brake.webp) | 6 | 5 | 5 | 5 | 5 | 5 | 5 | The brake reads as a single short bar. Separate failing rock faces. |
| [catalyst:earth:fault-zipper](evidence/catalyst/earth-fault-zipper.webp) | 7 | 6 | 7 | 6 | 7 | 6 | 6 | Strong stepped tracks. Vary fracture depth so they read as broken terrain. |
| [catalyst:crystal:facet-register](evidence/catalyst/crystal-facet-register.webp) | 7 | 7 | 6 | 6 | 6 | 7 | 6 | Faceted crown holds. A background shift through the core would sell refraction. |
| [catalyst:crystal:split-prism](evidence/catalyst/crystal-split-prism.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | The split loses separation at the apex. Redirect refracted highlights. |
| [catalyst:crystal:seed-lattice](evidence/catalyst/crystal-seed-lattice.webp) | 6 | 5 | 6 | 5 | 5 | 6 | 5 | Small spikes crowd both rows. Establish a focal splitting plane. |
| [catalyst:wind:lift-pocket](evidence/catalyst/wind-lift-pocket.webp) | 5 | 6 | 5 | 5 | 6 | 5 | 5 | Thin silver ribbons show little lift. Give the updraft a vertical profile. |
| [catalyst:wind:scent-shear](evidence/catalyst/wind-scent-shear.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Bent sheets establish direction. Let the ends dissolve into smaller curls. |
| [catalyst:wind:draft-stair](evidence/catalyst/wind-draft-stair.webp) | 6 | 6 | 7 | 6 | 6 | 6 | 6 | Distinct orange and white banks. The stairs need a continuous wind path. |
| [catalyst:sound:choir-lock](evidence/catalyst/sound-choir-lock.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Rectangular notes hold shape. Reduce competing floor scribbles. |
| [catalyst:sound:null-beat](evidence/catalyst/sound-null-beat.webp) | 7 | 7 | 7 | 5 | 7 | 6 | 6 | Strong wave symbol. Separate its null interval from the secondary wave. |
| [catalyst:sound:echo-bridge](evidence/catalyst/sound-echo-bridge.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Echoes have readable spacing. Thicken the note stems at this distance. |
| [catalyst:nature:sap-splint](evidence/catalyst/nature-sap-splint.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | Good central leaf fan. Differentiate the emerging stem from scattered leaves. |
| [catalyst:nature:root-sieve](evidence/catalyst/nature-root-sieve.webp) | 6 | 6 | 7 | 6 | 6 | 6 | 6 | The crossing roots become a green patch. Open the sieve at peak. |
| [catalyst:nature:burr-line](evidence/catalyst/nature-burr-line.webp) | 7 | 6 | 7 | 6 | 6 | 6 | 6 | Visible propagation. Distinguish the hooked burrs from the surrounding foliage. |
| [catalyst:poison:venom-ink](evidence/catalyst/poison-venom-ink.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | Clear toadstools. Show the toxic ink running beneath the caps. |
| [catalyst:poison:nerve-latch](evidence/catalyst/poison-nerve-latch.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Tiny green mass lacks a recognizable latch. Open the jaws before closure. |
| [catalyst:poison:bloom-blister](evidence/catalyst/poison-bloom-blister.webp) | 7 | 6 | 6 | 6 | 6 | 6 | 6 | Separate the blister shells from the base pool with translucent rims. |
| [catalyst:light:sightline](evidence/catalyst/light-sightline.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Aperture and rails are visible. Carry light down the sight axis. |
| [catalyst:light:truth-seam](evidence/catalyst/light-truth-seam.webp) | 5 | 6 | 6 | 5 | 6 | 6 | 6 | Pink spikes resemble crystals. Add a bright traveling seam. |
| [catalyst:light:mirror-relay](evidence/catalyst/light-mirror-relay.webp) | 6 | 7 | 7 | 6 | 6 | 7 | 6 | Fan and rail read separately. Show the reflected path between them. |
| [catalyst:holy:oath-stitch](evidence/catalyst/holy-oath-stitch.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Linked crescents persist. Strengthen the tiny cross above them. |
| [catalyst:holy:absolution](evidence/catalyst/holy-absolution.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Pale overlapping petals flatten together. Carve a distinct central opening. |
| [catalyst:holy:votive-chain](evidence/catalyst/holy-votive-chain.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Repeated banks are clear. Let the votive flames stand above the frames. |
| [catalyst:cosmic:binary-anchor](evidence/catalyst/cosmic-binary-anchor.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | The orbital lines are delicate and disappear near the floor. Enlarge the anchors. |
| [catalyst:cosmic:eclipse-shunt](evidence/catalyst/cosmic-eclipse-shunt.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | Strong intertwined arcs. Add a readable occlusion boundary. |
| [catalyst:cosmic:meteor-script](evidence/catalyst/cosmic-meteor-script.webp) | 7 | 6 | 7 | 6 | 7 | 6 | 6 | Gold side banks overwhelm the violet meteor trail. Separate their timing. |
| [catalyst:gravity:mass-collar](evidence/catalyst/gravity-mass-collar.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Clean spiral, weak center. Show mass being pulled below the plane. |
| [catalyst:gravity:vector-well](evidence/catalyst/gravity-vector-well.webp) | 6 | 6 | 6 | 5 | 5 | 6 | 6 | Brown arcs flatten into their shadows. Lift the vector tips. |
| [catalyst:gravity:tidal-pinion](evidence/catalyst/gravity-tidal-pinion.webp) | 6 | 5 | 5 | 5 | 5 | 5 | 5 | The two spirals collide visually. Keep a dark gap around the pivot. |
| [catalyst:shadow:penumbra-fold](evidence/catalyst/shadow-penumbra-fold.webp) | 6 | 6 | 6 | 5 | 5 | 6 | 6 | Violet silhouette needs stronger edges against dark ground. |
| [catalyst:shadow:blind-contact](evidence/catalyst/shadow-blind-contact.webp) | 5 | 5 | 5 | 5 | 4 | 5 | 5 | The folded shell loses its interior. Separate the dark core and outer folds. |
| [catalyst:shadow:ink-trellis](evidence/catalyst/shadow-ink-trellis.webp) | 6 | 6 | 6 | 5 | 5 | 6 | 6 | Tendrils emerge well. Increase contrast on the trellis beneath them. |
| [catalyst:void:hollow-rivet](evidence/catalyst/void-hollow-rivet.webp) | 5 | 5 | 5 | 5 | 4 | 5 | 5 | Violet rivets nearly disappear. Maintain a bright negative-space rim. |
| [catalyst:void:rune-erasure](evidence/catalyst/void-rune-erasure.webp) | 5 | 5 | 5 | 5 | 4 | 5 | 5 | The erasure gesture vanishes into the floor. Sustain the missing glyph outline. |
| [catalyst:void:lacuna-train](evidence/catalyst/void-lacuna-train.webp) | 6 | 6 | 6 | 5 | 5 | 6 | 6 | Repeated loops hold shape. Give each void a clearer internal edge. |
| [catalyst:blood:marrow-braid](evidence/catalyst/blood-marrow-braid.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | Distinct red braid. Use wet highlights to separate its strands. |
| [catalyst:blood:clot-gate](evidence/catalyst/blood-clot-gate.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | The gate curls inward but stays low. Establish a distinct opening. |
| [catalyst:blood:pulse-suture](evidence/catalyst/blood-pulse-suture.webp) | 6 | 6 | 7 | 6 | 6 | 6 | 6 | Red pulses overlap in the center. Preserve a visible seam between banks. |
| [catalyst:arcane:rune-doubler](evidence/catalyst/arcane-rune-doubler.webp) | 7 | 7 | 6 | 5 | 7 | 6 | 6 | Geometric doubling reads. Show the second rune pulling away in depth. |
| [catalyst:arcane:unbinding](evidence/catalyst/arcane-unbinding.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | The ribbon coil resembles storm and cosmic forms. Leave broken glyph fragments. |
| [catalyst:arcane:relay-script](evidence/catalyst/arcane-relay-script.webp) | 7 | 6 | 7 | 6 | 6 | 6 | 6 | The rows are readable. Separate relay channels where the bars overlap. |
| [catalyst:illusion:afterimage-loom](evidence/catalyst/illusion-afterimage-loom.webp) | 7 | 7 | 7 | 5 | 7 | 7 | 7 | Good nested pink portals. Offset their edges in depth before they close. |
| [catalyst:illusion:false-bearing](evidence/catalyst/illusion-false-bearing.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Three pink facets lack a deceptive second direction. Enlarge the false lead. |
| [catalyst:illusion:whisper-copy](evidence/catalyst/illusion-whisper-copy.webp) | 7 | 6 | 7 | 5 | 7 | 6 | 6 | Copies propagate visibly. Differentiate the source by material. |
| [catalyst:time:dwell-anchor](evidence/catalyst/time-dwell-anchor.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 6 | The tiered block reads as earth. Make the temporal dial visible earlier. |
| [catalyst:time:interval-lock](evidence/catalyst/time-interval-lock.webp) | 6 | 5 | 6 | 5 | 5 | 6 | 5 | Tiny gold ticks orbit an empty center. Thicken the locking hands. |
| [catalyst:time:seconds-hand](evidence/catalyst/time-seconds-hand.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | The clock hand and dial read well. Retain the thin markings during decay. |
| [catalyst:motion:flywheel](evidence/catalyst/motion-flywheel.webp) | 7 | 7 | 7 | 6 | 7 | 7 | 7 | The wheel and long streaks convey spin. Show the speed change on the rim. |
| [catalyst:motion:glancing-track](evidence/catalyst/motion-glancing-track.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | The track flattens to a sliver. Exaggerate the deflection angle. |
| [catalyst:motion:slipstream](evidence/catalyst/motion-slipstream.webp) | 6 | 6 | 7 | 6 | 6 | 6 | 6 | Crossing ribbons have two colors. Clarify the wake direction at their intersection. |
| [catalyst:tech:bus-coupler](evidence/catalyst/tech-bus-coupler.webp) | 7 | 6 | 6 | 6 | 6 | 6 | 6 | Board silhouette holds. Separate the conductive path from the cyan plate. |
| [catalyst:tech:phase-scrambler](evidence/catalyst/tech-phase-scrambler.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Plate cluster covers the scrambled traces. Expose a staggered signal. |
| [catalyst:tech:trace-via](evidence/catalyst/tech-trace-via.webp) | 7 | 7 | 7 | 5 | 7 | 7 | 7 | Two trace banks and relay plates separate well. Add a directional pulse. |
| [catalyst:force:rivet-plane](evidence/catalyst/force-rivet-plane.webp) | 5 | 6 | 5 | 5 | 6 | 5 | 5 | Gold bar reads like earth. Illustrate the plane with an expanding contact edge. |
| [catalyst:force:impulse-sink](evidence/catalyst/force-impulse-sink.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | A narrow ridge hides the sink. Bend the central region visibly inward. |
| [catalyst:force:pressure-key](evidence/catalyst/force-pressure-key.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Repeated blocks resemble the other force variants. Show a compressed core. |

## Metamorphosis signatures · 46

Each probe samples the approach, mutation and three later frames through 28 ticks after transformation. Many end before termination. Compare Hollow Conversion with Entropic Sink. In a separate pass, reduce clipped highlights in Overpressure and Stellar Ignition and keep Orbital Capture inside the camera bounds. [Tick manifest](evidence/mutation/captures.json)

| Sequence | ID | Comp | Geo | Mat | Read | Orig | Finish | Observation and corrective pass |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [fire/ignition-front](evidence/mutation/fire-ignition-front.webp) | 8 | 7 | 7 | 6 | 7 | 7 | 7 | Readable fire front and sustained hot track. The leading body collapses into white. |
| [fire/fuel-draft](evidence/mutation/fire-fuel-draft.webp) | 7 | 6 | 6 | 5 | 7 | 6 | 6 | Hot disc expands convincingly. Preserve flame detail through the central flash. |
| [frost/rime-dendrite](evidence/mutation/frost-rime-dendrite.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Six arms emerge but remain thin beside the perimeter graphics. Raise the ice branches. |
| [frost/hygroscopic-bloom](evidence/mutation/frost-hygroscopic-bloom.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | The pale border dominates water-blue rings. Add frost volume within the bloom. |
| [storm/arc-relay](evidence/mutation/storm-arc-relay.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Three node positions survive. Lightning connections vanish beside the emitters. |
| [storm/leader-fork](evidence/mutation/storm-leader-fork.webp) | 8 | 7 | 7 | 6 | 7 | 7 | 7 | Clear fork paths. The initial saturated flare hides the fork origin. |
| [water/undertow-recall](evidence/mutation/water-undertow-recall.webp) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | The return strand reads as a thin beam. Curl the returning water around it. |
| [water/confluence](evidence/mutation/water-confluence.webp) | 5 | 5 | 5 | 4 | 4 | 5 | 5 | White cores erase the boundary between the two parents. Preserve separate current shapes. |
| [earth/ballast-roll](evidence/mutation/earth-ballast-roll.webp) | 4 | 5 | 5 | 4 | 5 | 5 | 4 | The rolling mass resembles a small light. Reveal a rock cross section during travel. |
| [earth/mudslide](evidence/mutation/earth-mudslide.webp) | 4 | 5 | 5 | 4 | 5 | 5 | 4 | The flash resembles Ballast Roll. Leave a wide, dark wet trail. |
| [crystal/facet-split](evidence/mutation/crystal-facet-split.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Fan of diverging shards is clear. A bright core hides the refracting split. |
| [crystal/harmonic-lattice](evidence/mutation/crystal-harmonic-lattice.webp) | 5 | 5 | 5 | 4 | 4 | 5 | 5 | Interlocking circles dominate. Establish a visible crystal lattice between endpoints. |
| [wind/shear-vortex](evidence/mutation/wind-shear-vortex.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | Pale spiral threads vanish at travel scale. Build a thicker tornado profile. |
| [wind/carrier-current](evidence/mutation/wind-carrier-current.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | The warm floor competes with the tiny vortex. Lift the captured color upward. |
| [sound/standing-wave](evidence/mutation/sound-standing-wave.webp) | 7 | 7 | 7 | 5 | 7 | 7 | 7 | Good curved wave envelope. Keep the crossing strands away from the target marker. |
| [sound/echo-choir](evidence/mutation/sound-echo-choir.webp) | 7 | 6 | 6 | 5 | 6 | 6 | 6 | Echo spacing is clear. An enlarged second source could show the response. |
| [nature/rootbound-anchor](evidence/mutation/nature-rootbound-anchor.webp) | 4 | 5 | 5 | 4 | 4 | 5 | 4 | The small green flare barely separates from the target marker. Extend visible roots. |
| [nature/symbiosis](evidence/mutation/nature-symbiosis.webp) | 5 | 5 | 5 | 4 | 4 | 5 | 5 | Two colored circles collapse to white. Carry a vine bridge into the merged form. |
| [poison/corrosive-decay](evidence/mutation/poison-corrosive-decay.webp) | 7 | 6 | 6 | 5 | 6 | 6 | 6 | Acid hue and widening footprint read well. Give the decay front an irregular edge. |
| [poison/miasma](evidence/mutation/poison-miasma.webp) | 6 | 6 | 6 | 5 | 6 | 5 | 5 | The bright segmented ring dominates the haze. Keep a toxic cloud above it. |
| [light/sightline-lock](evidence/mutation/light-sightline-lock.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | Small sight rings compete with actor outlines. Show directional locking. |
| [light/lens-focus](evidence/mutation/light-lens-focus.webp) | 6 | 6 | 5 | 5 | 6 | 5 | 5 | Long focus ray holds direction. Increase the lens bend at interception. |
| [holy/consecration-chorus](evidence/mutation/holy-consecration-chorus.webp) | 6 | 6 | 5 | 4 | 6 | 5 | 5 | A bright cylindrical boundary overwhelms the inner chorus. Lower its opacity. |
| [holy/absolution](evidence/mutation/holy-absolution.webp) | 6 | 6 | 5 | 4 | 6 | 5 | 5 | The incoming violet form is distinct. The transformed center is almost white. |
| [cosmic/orbital-capture](evidence/mutation/cosmic-orbital-capture.webp) | 4 | 4 | 4 | 4 | 3 | 4 | 4 | The flight exits the frame and the capture point is cut off. Reframe both endpoints. |
| [cosmic/stellar-ignition](evidence/mutation/cosmic-stellar-ignition.webp) | 6 | 5 | 5 | 4 | 5 | 4 | 5 | The opening flash washes over nearby targets. Keep a dark star core visible. |
| [gravity/lensing-topology](evidence/mutation/gravity-lensing-topology.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Dark interior reads against the rim. Emphasize visible warping near the boundary. |
| [gravity/accretion-merge](evidence/mutation/gravity-accretion-merge.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Converging warm nodes are legible. Distinguish parents at contact with contrasting silhouettes. |
| [shadow/umbral-slip](evidence/mutation/shadow-umbral-slip.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | The tiny violet body disappears at the orange impact. Extend the phase trail. |
| [shadow/umbral-siphon](evidence/mutation/shadow-umbral-siphon.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | Gold and purple merge into a white dot. Sustain a dark siphon channel. |
| [void/hollow-conversion](evidence/mutation/void-hollow-conversion.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | Thin curved tracks overlap the sink variant. Give conversion a distinct color reversal. |
| [void/entropic-sink](evidence/mutation/void-entropic-sink.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | The field closely matches Hollow Conversion. Show matter pulling into the central sink. |
| [blood/sanguine-apotheosis](evidence/mutation/blood-sanguine-apotheosis.webp) | 7 | 6 | 6 | 5 | 6 | 6 | 6 | The red field reads well before the white flare. Carry the blood rhythm onto the rim. |
| [blood/hemophage](evidence/mutation/blood-hemophage.webp) | 4 | 5 | 5 | 4 | 4 | 5 | 4 | Small red spot lacks a readable transfer path. Trace the drain back toward the caster. |
| [arcane/rune-amplifier](evidence/mutation/arcane-rune-amplifier.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | Segmented perimeter overpowers the rune. Expose the amplified glyph above the field. |
| [arcane/spell-weave](evidence/mutation/arcane-spell-weave.webp) | 5 | 6 | 5 | 4 | 5 | 5 | 5 | The weave center blooms away. Reveal the woven threads before the flash. |
| [illusion/mirror-decoys](evidence/mutation/illusion-mirror-decoys.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Distinct split but the top copies leave frame. Recenter to show the whole fan. |
| [illusion/misdirection](evidence/mutation/illusion-misdirection.webp) | 5 | 6 | 5 | 5 | 5 | 5 | 5 | Multiple decoy circles share weight. Make the false target direction visible. |
| [time/rewind-loop](evidence/mutation/time-rewind-loop.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Clock ticks and retraced path stand out. Show the reversal cue outside the flash. |
| [time/temporal-decay](evidence/mutation/time-temporal-decay.webp) | 7 | 6 | 6 | 5 | 6 | 6 | 6 | Clear dial count and amber residue. Distinguish the decayed interval on the rim. |
| [motion/terminal-velocity](evidence/mutation/motion-terminal-velocity.webp) | 5 | 5 | 5 | 4 | 5 | 5 | 5 | The speed streak clips at the upper edge. Keep the trajectory in frame. |
| [motion/ricochet](evidence/mutation/motion-ricochet.webp) | 6 | 6 | 5 | 5 | 5 | 5 | 5 | Impact markers are visible. Extend the reflected path before the camera pans. |
| [tech/smart-seeker](evidence/mutation/tech-smart-seeker.webp) | 6 | 6 | 6 | 5 | 6 | 6 | 6 | Wireframe cube survives travel. Highlight the selected acquisition path. |
| [tech/drone-fabrication](evidence/mutation/tech-drone-fabrication.webp) | 6 | 7 | 6 | 5 | 6 | 6 | 6 | Child cubes form clearly. Give each body a visible solid core. |
| [force/kinetic-bulwark](evidence/mutation/force-kinetic-bulwark.webp) | 7 | 7 | 6 | 5 | 7 | 6 | 6 | Strong transition to a fence. Improve contrast between individual slats. |
| [force/overpressure](evidence/mutation/force-overpressure.webp) | 5 | 5 | 5 | 3 | 4 | 4 | 4 | The pale full-screen pulse hides the field boundary and targets. Reduce exposure and radius of glare. |
