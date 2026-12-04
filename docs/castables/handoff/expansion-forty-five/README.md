# Expansion gameplay review

This wave adds nine standard castables and 36 moves across five mechanic families. Individual desktop scores range from 9.0 to 9.4/10. Each link opens the move’s gameplay frames.

## Review setup

Standard casts run through sandbox selection, arming and ground confirmation with three dummies at the 8 m camera. Mechanic captures exercise their respective commands in isolation and repeat them at a 10.5 m camera with six opponents. The harness stages incoming attacks, compatible elemental imprints or actor positions for conditional effects and verifies the expected presentation state before recording the frame. Reviewers judged the resulting silhouette, motion, material, contact and target readability.

## Reproduce

Run from the repository root after installing root and sandbox dependencies and Playwright with Chromium. Replace the example IDs with those printed on the gameplay sheets.

```sh
node tools/capture-standard-catalog.mjs /tmp/matrix-wave matrix-expansion/lithic-momentum --frames=8,22,42,75
node tools/capture-mechanics.mjs /tmp/matrix-wave vacuum-riposte
node tools/capture-mechanics.mjs /tmp/matrix-wave vacuum-riposte --crowd
```

## Standard castables

| Move | In play | Score / 10 | Visual observation |
|---|---|---:|---|
| [Lithic Momentum](../standard-review/new-lithicMomentum.jpg) | A basalt wheel gathers mass with each metre. The rolling edge hits once per body. | 9.1 | The wheel approaches edge-on above paired tread marks, slews broadside to reveal a layered axle and broken basalt plates, then settles into its track. |
| [Diamond Remembrance](../standard-review/new-diamondRemembrance.jpg) | The crystal records impacts inside its facets, then strikes the recorded locations again. | 9.2 | Blue striations separate the orbiting facets from the hovering pale crystal. The footprint echoes the triangular facets as they open and draw inward. |
| [Antiphase](../standard-review/new-antiphase.jpg) | Twin forks cancel up to two incoming drill or duel line attacks that enter their field. | 9.0 | Two ribbed jade forks frame an opposing pair of pale waves. The waveform traced on the ground follows the vibrating tines. |
| [Daybreak Exposure](../standard-review/new-daybreakExposure.jpg) | A solar aperture resolves on the nearest enemy. A precisely centred exposure deals more damage. | 9.2 | A dark opening becomes visible between the two ranks of gold rays as six shutters turn. The small light at its center holds focus as the surrounding sundial fades. |
| [Absolution](../standard-review/new-absolution.jpg) | The chalice converts up to three hostile ailments on each allied UCSM actor in its circle into shielding. | 9.3 | The bronze chalice has luminous gold handles, etched bands and a curling white plume that changes silhouette above the flower-shaped sanctuary. |
| [Lagrange Trap](../standard-review/new-lagrangeTrap.jpg) | Incoming drill or duel line attacks enter orbit, then return to the source position. | 9.1 | The dark and violet gyroscope rotates around a distinct central mass, with three pale satellites exchanging height above crossed orbital traces. |
| [Spatial Excision](../standard-review/new-spatialExcision.jpg) | A rift severs incoming drill or duel lines. The seam cuts crossing enemies and blocks the duelling wizard. | 9.0 | A pair of dark torn panels opens around two wavering lilac edges. Loose splinters change height on both sides of the narrow floor seam. |
| [Paradox Audience](../standard-review/new-paradoxAudience.jpg) | Three masked witnesses trade places. Inside the ring, a mask draws the opposing wizard or drill attacker’s aim. | 9.2 | The three crowned witnesses turn between frontal and profile views. Angled brows, projecting nose bridges and thin eye slits remain visible over three linked marks. |
| [Inertia Verdict](../standard-review/new-inertiaVerdict.jpg) | Directional rails constrain the duelling wizard. Other enemies moving across the rails receive a single impulse. | 9.0 | Paired rows of bronze jaws close at different angles over exposed crossbars. The dark forward rails and floor chevrons keep the axis readable between the teeth. |

## Covenant Weaving

| Move | In play | Score / 10 | Visual observation |
|---|---|---:|---|
| [Harmonic Interference](harmonic-interference.jpg) | Close the triangle. Sound bursts at each junction where two conduits meet. | 9.3 | Blue-steel tuning forks, brass channels and suspended strikers read from the first placement. In the six-target scene a pale standing wave links the forks and three bright junction rings mark the closed resonance. |
| [Worldroot Network](worldroot-network.jpg) | Crossing roots bind opponents. Wounded allies on a connected root regain health. | 9.2 | Folded foliage and branching trunks distinguish individual trees at crowd distance. Dark green conduits stay close to the ground and a green root spiral wraps the opponent where it crosses the linked roots. |
| [Plague Circuit](plague-circuit.jpg) | Contamination travels from the first anchor along each conduit. Step over the moving front to avoid infection. | 9.1 | The three exposed yellow-green glass vessels keep their silhouettes against the crowd. Separate yellow packets travel along the conduits and the contaminated crossing flashes the same color as the liquid. |
| [Helios Array](helios-array.jpg) | Collectors focus on one enemy crossing a lane. Complete the triangle to concentrate a third ray. | 9.2 | Gold mirror petals cup a white sun in each collector. From the wide camera, three amber rays converge at the occupied crossing, visibly distinct from the outline of the triangle. |
| [Sanctum Concord](sanctum-concord.jpg) | Stand on a consecrated path to reduce incoming damage. Breaking its shrines removes the protection. | 9.1 | Winged ivory shrines frame the lane with gold halos. On hostile contact the crossing flashes gold around the protected character while opponents outside the consecrated path stay readable. |
| [Constellation Engine](constellation-engine.jpg) | Three linked stars aim a falling strike at their common center. Moving an anchor changes the impact point. | 9.3 | Tilted brass orreries and suspended stars distinguish the anchors. The crowd view clearly separates the vertical violet strike at the triangle center from the three perimeter stars. |
| [Lagrangian Architecture](lagrangian-architecture.jpg) | Orbiting equilibrium points on each span divert hostile projectiles crossing their field. | 9.1 | Opposed blue yokes frame black and white masses. The wide contact view shows a blue-white diversion arc on the protected span, visually distinct from the thin orbit paths. |
| [Penumbra Web](penumbra-web.jpg) | Step onto your shadow lane to slip unseen to the farther anchor. Leave the lane before entering again. | 9.1 | Open crescent blades frame the landing points. The crowd contact frame shows a violet streak joining the former position to the occupied far gate, with the third gate readable behind them. |

## Sovereign Stances

| Move | In play | Score / 10 | Visual observation |
|---|---|---:|---|
| [Diamond Sovereign](diamond-sovereign.jpg) | Blocks unfold three blade facets. Every second block adds 0.35 shield, up to one shield. | 9.1 | Blue-violet facets flank the caster and lengthen on block. Six paired crystal blades open above a lavender disc, leaving the caster and nearby knocked-down targets visible. |
| [Skybreaker Form](skybreaker-form.jpg) | Every three metres raises an aerial step and banks 0.3 power. Standard hits during the step juggle a target. Release for a cyclone dive. | 9.3 | Swept teal vanes give the shoulders a horizontal span. Four curved banks of vanes twist into a pale cyclone around the open center, and the struck front target lifts inside its rim. |
| [Maestro of Ruin](maestro-of-ruin.jpg) | Land three distinct casts 0.3–1.25 s apart to bank 0.85 power. | 9.2 | Two graduated ranks of violet pipes bracket the shoulders. Paired tuning forks rise from five positions around the finisher, with the floor ripples visible between them. |
| [The Elderwild Avatar](the-elderwild-avatar.jpg) | A block plants a 2.2 m living root bed that lasts two seconds. Bark can sprout once every 1.5 s. | 9.1 | The worn branches open above the shoulders. Forked trunks rise out of the cracked green bed at release, and raised veins separate the leaves from the dark bark. |
| [Venom Regent](venom-regent.jpg) | Link distinct casts within two seconds to evolve three venom stages. Poisoned foes feed the bank. Stage three lands a toxic bite. | 9.1 | Emerald glands frame the dark jaws. On release the recurved ivory fangs turn inward above a violet disc, giving the teeth a clear silhouette against the bodies in the ring. |
| [Solar Ascendant](solar-ascendant.jpg) | Cross two cast trails within 2.5 seconds to strike foes within 1.35 m of the crossing and bank 0.45 power. | 9.3 | A thin solar disc rises behind a fan of gold blades. Seven sweeping sabres describe the release over a branching gold field, with open gaps around the caster. |
| [Seraphic Judgment](seraphic-judgment.jpg) | A block wards the most injured visible ally within six metres with 75% of the blocked damage, up to one shield. | 9.2 | Overlapping feathers and a narrow halo remain distinct over the shoulders after the shading pass. Four fans open at the rim and leave the center clear on release. |

## Resonant Counters

| Move | In play | Score / 10 | Visual observation |
|---|---|---:|---|
| [Vacuum Riposte](vacuum-riposte.jpg) | Slip a melee strike at close range and drive a pressure blade back along its contact plane. | 9.2 | Five curved pressure blades open around a clear centre. The pale inlays stay visible on the opposite shoulder, where the teal trail ends at the attacker’s feet. |
| [Dissonance Break](dissonance-break.jpg) | A tuning fork cancels a pulse and extends its source’s mechanic recovery by 0.65 s. | 9.0 | Bright fork tines split against burgundy metal. The outgoing pink pulse terminates in a staggered bank of forks over the struck opponent, leaving the nearby fighters clear. |
| [Briar Retribution](briar-retribution.jpg) | Thorns bind the attacker. Its next ordinary strike deals half damage while entangled. | 9.0 | Green hooks interlock above the guard. Pale branching veins and the two woody stems keep the enlarged thicket readable against the green contact patch. |
| [Antivenom Paradox](antivenom-paradox.jpg) | Isolate a poison hit, shed your poison and return a dose proportional to the toxin’s intensity. | 9.1 | Four violet fangs curl around bright toxin channels. Hanging droplets bridge the gaps above the mottled ground mark, and the returning green line points to the captured dose. |
| [Flashpoint Riposte](flashpoint-riposte.jpg) | A pinhole lens marks the attacker. Your team’s next hit while it is illuminated deals 35% more damage. | 9.3 | A recessed dark lens sits between eight bevelled gold rays. The crowd view preserves the aperture and separates the sharp light trail from the circular mark at contact. |
| [Divine Intercession](divine-intercession.jpg) | Intercept a hit on yourself or an ally within six metres and shield the protected target. | 9.4 | The paired gold wings rise from an open ward. Each feather retains a central shaft and stepped barbs as the wings spread around the target and the return line fades. |
| [Stellar Return](stellar-return.jpg) | Compress an incoming ranged hit into a star. The return banks up to 1.2 extra damage. | 9.1 | Pink orbit lines carry the faceted star between dark violet comet tips. The angled tail and offset satellites remain identifiable beyond the attacker in the crowded aftershock. |

## Worldshaping

| Move | In play | Score / 10 | Visual observation |
|---|---|---:|---|
| [Jetstream Province](jetstream-province.jpg) | The wind terrace lifts your feet and carries movement downstream between two turbine vanes. The field lasts 10 s. | 9.1 | The intake narrows while the taller exhaust opens outward. Moving cyan stream markers run up the stepped metal deck between them. The far rim and the caster’s feet remain visible. |
| [Resonant Amphitheater](resonant-amphitheater.jpg) | The baffles halve sound damage in the center. The outer chamber pulses and reflects hostile sound back to its source. The field lasts 10 s. | 9.2 | Three sets of flared organ pipes stand on the previewed circles. The copper echo brightens the outer chamber while the dark center and gaps between the pipes remain readable. |
| [Primeval Reclamation](primeval-reclamation.jpg) | A living terrace entangles invaders. Water doubles its reach to the rim; fire suppresses the vines. The field lasts 10 s. | 9.1 | A fern and a broad-leaf crown grow on opposite sides of a mossy slope. Thick roots cross the cracked soil and green veins gather underfoot without hiding the fighters. |
| [Blight Territory](blight-territory.jpg) | The central mycelium infects the ground. A poisoned host seeds nearby enemies within the field. The field lasts 10 s. | 9.2 | Two colonies show plum and ochre caps at staggered heights. Smaller spore bodies mark the center before the yellow and magenta bloom spreads between the colonies. |
| [Solar Meridian](solar-meridian.jpg) | A rotating shaft of sunlight illuminates its narrow lane and strips obscured status on contact. The field lasts 10 s. | 9.2 | The brass sun wheels flank a paired gold line. Its bearing changes between the raised and sustained frames, with the caster and the sector markings still visible through the pulse. |
| [Consecrated Ground](consecrated-ground.jpg) | Inside the sanctuary, allies gain a small shield and shed one hostile ailment each liturgy. The field lasts 10 s. | 9.0 | Ivory lancet frames enclose differently tinted panels above shallow basins. The white pulse crosses the quatrefoil floor lines and leaves the open center easy to navigate. |
| [Celestial Fracture](celestial-fracture.jpg) | Two suspended meteor cores bend incoming drill projectiles sideways. Crossing the seam draws a cosmic strike. The field lasts 10 s. | 9.1 | Pale mineral faces and tilted brass orbits outline two broken meteor cores. A jagged violet seam runs between them and stays visible in the gaps between the six opponents. |

## Convergence Casting

| Move | In play | Score / 10 | Visual observation |
|---|---|---:|---|
| [Atmospheric Ascension](atmospheric-ascension.jpg) | Carry the first imprint through two updrafts downwind. | 9.2 | Three mint updrafts diminish along the cast direction. The curling blades leave the blue contact pools visible between the caster and the downwind targets. |
| [Harmonic Amplification](harmonic-amplification.jpg) | A tuning fork sounds the center and echoes along its two tines. | 9.0 | Two steel hammer heads mark the fork above its bronze resonator. The side view separates the two tine lanes and shows the gap that enemies can stand in. |
| [Symbiotic Bloom](symbiotic-bloom.jpg) | Three blooms root in a triangle and release the consumed element as pollen. | 9.3 | Three coral flowers open over separate pollen circles. Gold kernels lift inside the cups while the green inherited field spreads beneath them. |
| [Mutagenic Confluence](mutagenic-confluence.jpg) | A toxin culture ruptures at the center and spreads to two offset colonies. | 9.1 | Purple seed cases stand between the green ribs of three unequal pods. The lower rupture fields stay visible around their bases as the response reaches the outer colonies. |
| [Photonic Transmutation](photonic-transmutation.jpg) | Focus a narrow beam through three lenses. Its light exposes targets along the sightline. | 9.1 | Three blue lenses stand on bronze carriages along a single sightline. The side view exposes the narrow beam and the open space on either side of it. |
| [Sacred Concordance](sacred-concordance.jpg) | Consecrate an archway. Allies sheltering below it gain a shield. | 9.2 | Four feet carry two open gold arches over the ward. Its suspended violet votive, segmented perimeter and unobstructed center distinguish the sheltered area. |
| [Stellar Synthesis](stellar-synthesis.jpg) | Four stellar nodes hand off a captured element along a tilted orbit. | 9.2 | Four armillaries rise over separate orange pools. The pale moons separate from the amber cores while the orbital frames leave room to see nearby targets. |


### Standard cast walkthroughs

Use the sandbox spellbook to equip each cast. Confirm a ground target in the arena and watch from the side of the cast lane. For field interactions, enable combat and the incoming attack drill or the Arch-Wizard duel. The static target formation in the linked standard sheets demonstrates the visual phases. The combat tests exercise the conditional triggers below.

| Cast | Set up the trigger | What to follow from launch to release |
|---|---|---|
| Lithic Momentum | Line two opponents up at different distances along the same lane. | The rolling wheel grows through the lane. The farther contact carries more force. The outer basalt plates separate before the wheel recedes. |
| Diamond Remembrance | Cast at one opponent. Land another hit inside the crystal field during its opening. Move one opponent clear of its recorded position. | Facets open around the moving central gem. The delayed pulse revisits the stored locations, so the opponent that moved can escape the replay. |
| Antiphase | Place the forks between the caster and the drill or duelling wizard. Let successive line attacks cross the field. | The travelling forks open around a counter-oscillating line. Each of the first two intercepted attacks pulses the field. A later attack can cross before the forks fade. |
| Daybreak Exposure | Compare a cast centered on an opponent with one that leaves the same opponent near the edge. | A rotating iris opens on the sightline. After its opening interval the nearest eligible target takes one strike, with a stronger impulse at the center. |
| Absolution | Apply a hostile ailment to an allied UCSM actor or the caster, then place the chalice over that actor. | The vessel rises and its incense winds above the engraved bowl. On landing it exchanges up to three hostile ailments per ally for shielding. A clean ally gives no conversion response. |
| Lagrange Trap | Place the orbit between a hostile line attack and its target. Keep an opponent near the original firing position, then repeat with the source moved. | The orbiting weights catch an eligible line and hold its return for 0.54 s. The return strikes the recorded firing position, which the source can vacate. |
| Spatial Excision | Aim across the duelling wizard’s path, then send a hostile line through the opening. | Two jaws separate around the bright seam. The line is severed, a crossing opponent is cut once and the active seam prevents the opposing wizard from walking across it. |
| Paradox Audience | Stand inside the audience circle while the drill or duelling wizard is aiming at the caster. | Three masks take their places and rotate around the field. Aim is displaced to an active witness, which changes as the masks trade positions. The distraction expires with the field. |
| Inertia Verdict | Deploy the rails across the wizard’s intended movement. Have an arena opponent cross the marked lane sideways. | The rails rise along the cast direction. They constrain a wizard’s lateral step, while an opponent that moves far enough across the rails receives a single corrective impulse. |
