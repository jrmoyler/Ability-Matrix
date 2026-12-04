# Independent gameplay review

The design references are the October 24, 2026 *Ability Matrix Unified Combat Spec*, section 4, and the corresponding *Ability Matrix Production Bible v1.0* dossiers 292–299, 312–321, 336–345, 359–368 and 382–391. The review covers the 48 mechanics proposed on main at `2dda2de`. Each linked sheet contains the trigger and payoff for the shell’s Cast button in the top row and manual Arm plus arena input in the bottom row. The adjacent trace records the simulation ticks and observed result for each frame.

Scores are reviewer judgments out of ten. I checked each move’s signature behavior against the original Unified Combat Spec, its route through both controls, and the readability of its trigger, payoff and target at the gameplay camera. A missing input route, missing signature outcome or unreadable payoff holds a move below 9.0 until corrected and reviewed again.

## Corrective review

| Move | First review | Correction verified in both controls |
| --- | ---: | --- |
| Nullspace Topology | 8.4 | The incoming projectile now crosses the seam visibly and splits into two solid sections with detached shards. |
| Hemodynamic Conduit | 8.6 | A wounded caster receives distinct returning droplets. Both traces show 0.08 health restored and surplus energy returned. |
| Runic Compiler | 8.7 | The storm program now produces a forked bolt. The time program produces a clock face. Their damage and visual outputs differ with placement order. |
| Bastion Geometry | 8.2 | Bare slabs obscured the bridge approach and its protection. Ribbed, metal-edged tread panels now lead between crowned force towers to the caster’s shield. The forward shock hits the target in both captures. |
| The Thousand-Faced Sovereign and Eternal Second | Reopened | A duplicate cue identifier left old fighter doubles in the next encounter. I reviewed both moves back-to-back after the fix. The illusion ends cleanly and the time finisher shows clocks at its two recorded hit sites. |

Additional capture passes widened stance finishers, clarified the gravity counter’s floor contact and recorded the first suppressed step for Heartbeat Reversal. Each Convergence trace requires its own secondary outcome after consuming a compatible imprint.

## Covenant Weaving

| Mechanic | Score | Gameplay and visual observation | Evidence |
| --- | ---: | --- | --- |
| Nullspace Topology | 9.1 | A solid incoming tracer crosses the three dark and gold pylons. Two angled halves and detached shards remain at the seam after impact. The trace confirms 0.40 incoming damage prevented on both routes. | [Frames](nullspace-topology.jpg) · [Trace](nullspace-topology.json) |
| Hemodynamic Conduit | 9.2 | Red chambers focus on the crossing foe. A string of blood droplets rises visibly toward the caster at contact. Both routes deal 0.56 damage, recover 0.08 health and return surplus energy. | [Frames](hemodynamic-conduit.jpg) · [Trace](hemodynamic-conduit.json) |
| Runic Compiler | 9.3 | Three engraved supports compile different attacks. Cast produces a branched bolt above the target for 0.68 storm damage. The manual order instead raises a gold clock face and deals 0.61 time damage. | [Frames](runic-compiler.jpg) · [Trace](runic-compiler.json) |
| Impossible Geometry | 9.1 | Three asymmetric turquoise frames form a plausible corridor around the caster. A tall pale doorway appears at the false destination, where the enemy’s recorded aim lands in both runs. | [Frames](impossible-geometry.jpg) · [Trace](impossible-geometry.json) |
| Chronometric Lattice | 9.2 | Three brass clockwork posts acquire the crossing. A large open dial marks the stored point. The opponent visibly reappears within its rim after a measured 1.10 m rewind in both routes. | [Frames](chronometric-lattice.jpg) · [Trace](chronometric-lattice.json) |
| Vector Rail | 9.1 | Tilted yellow-green supports frame the runner at acquisition. Bright parallel rails and a flared terminal mark the exit when the opponent completes 1.45 m of travel on each route. | [Frames](vector-rail.jpg) · [Trace](vector-rail.json) |
| Distributed Combat Network | 9.2 | The three blue sensor heads share one crossing target. High return arcs from the spaced transmitters converge at that target, with all three contributing to the 1.35 damage result. | [Frames](distributed-combat-network.jpg) · [Trace](distributed-combat-network.json) |
| Kinetic Truss | 9.1 | Three copper braces frame the incoming load. The lit horizontal bar and overhead return arcs connect them when the network sends the stored 0.22 force back to the source. | [Frames](kinetic-truss.jpg) · [Trace](kinetic-truss.json) |

## Sovereign Stances

| Mechanic | Score | Gameplay and visual observation | Evidence |
| --- | ---: | --- | --- |
| Astral Imperator | 9.1 | Attack input rotates the gold stars inside violet shoulder mounts. Seven mounts open around the caster on release. The wide manual view contains the full perimeter, while the stronger Cast fills the foreground. | [Frames](astral-imperator.jpg) · [Trace](astral-imperator.json) |
| Singularity Sovereign | 9.2 | Violet claws close around dark masses on the caster’s shoulders. The heavy stroke opens four black cores around the gravity field. The wider release frame shows the rings, displaced opponent and caster together. | [Frames](singularity-sovereign.jpg) · [Trace](singularity-sovereign.json) |
| King of the Last Night | 9.3 | A violet double holds a distinct fighting pose beside the evading caster and strikes from the earlier position. The wider release view shows recurved black blades around the ring and the fighter visible between them. | [Frames](king-of-the-last-night.jpg) · [Trace](king-of-the-last-night.json) |
| The Unwritten Form | 9.1 | Pale, torn-looking plates sit apart above dark sockets during the phase cut. They separate across a segmented rim on release, with a clear sightline to the target through the center. | [Frames](the-unwritten-form.jpg) · [Trace](the-unwritten-form.json) |
| Crimson Archon | 9.3 | Two red, vein-lined lancets flank the caster during the precision sabre stroke. The release opens a ring of blood-colored plates around a branching floor mark, with the central fighter readable through the gaps. | [Frames](crimson-archon.jpg) · [Trace](crimson-archon.json) |
| Archmage Unbound | 9.2 | Gold spines and lilac pages unfold beside the caster on the ward input. The composed sequence releases a 6.6 m holy finisher, with separated open books and illuminated loose leaves marking the area. | [Frames](archmage-unbound.jpg) · [Trace](archmage-unbound.json) |
| The Thousand-Faced Sovereign | 9.2 | A pale fighter double absorbs the incoming hit beside the gold fighter. The split masks rotate out over the rose-colored finisher circle. The doubles clear before the next encounter. | [Frames](the-thousand-faced-sovereign.jpg) · [Trace](the-thousand-faced-sovereign.json) |
| Eternal Second | 9.3 | Gold hourglasses flank the fighter as the attack records its first hit. On release, clocks mark the prior hit sites as two recorded strikes replay. The immediately preceding illusion encounter leaves the arena clear. | [Frames](eternal-second.jpg) · [Trace](eternal-second.json) |
| Vector Ascendant | 9.2 | The crossing teal vanes turn sharply during the second, reverse-direction stroke. Three swept blades mark the 5 m release, which reaches full bank and 2.97 damage on both routes. | [Frames](vector-ascendant.jpg) · [Trace](vector-ascendant.json) |
| Warframe Overdrive | 9.1 | The ribbed shoulder assembly changes to a projecting rail during the long input. The opened tech panels surround a cross-shaped release at the floor, leaving the caster and affected opponent visible. | [Frames](warframe-overdrive.jpg) · [Trace](warframe-overdrive.json) |

## Resonant Counters

| Mechanic | Score | Gameplay and visual observation | Evidence |
| --- | ---: | --- | --- |
| Mass Reversal | 9.0 | A compact violet collar catches the blow at the caster, then drops its bright core over a broad ground-contact ring at the attacker. Both returns apply heavy status and 0.78 damage. | [Frames](mass-reversal.jpg) · [Trace](mass-reversal.json) |
| Nocturne Riposte | 9.1 | The split dark mask and silver quills open around the caster on guard, then fan outward at the attacker. The defender steps 3.56 m behind the source on each reversal. | [Frames](nocturne-riposte.jpg) · [Trace](nocturne-riposte.json) |
| Null Verdict | 9.2 | The mint inlays on the four dark cutting faces remain legible as the angular guard closes on the hostile source. A single touching hostile construct is removed in both routes. | [Frames](null-verdict.jpg) · [Trace](null-verdict.json) |
| Heartbeat Reversal | 9.2 | Paired blood-red valves open from the caster toward the attacker over a pulsing floor mark. Both routes suppress 0.41 m of the first attempted step and schedule the next movement beat. | [Frames](heartbeat-reversal.jpg) · [Trace](heartbeat-reversal.json) |
| Sigil Interception | 9.1 | Five gold rune dies around a hollow center open into a return seal over the attacker. The matched storm return deals 0.54 damage, exactly 60% of the incoming spell. | [Frames](sigil-interception.jpg) · [Trace](sigil-interception.json) |
| False Opening | 9.2 | Two upright stacks of pink mirror shards frame the opening. At the reversal the target and defender have traded places, and the separated mirror halves clearly bracket the new occupant. | [Frames](false-opening.jpg) · [Trace](false-opening.json) |
| Causality Riposte | 9.2 | Unequal gold clock hands open around a cyan pivot. After the perfect guard the caster returns 0.85 m to its earlier position, with the standing attacker framed by the released dial. | [Frames](causality-riposte.jpg) · [Trace](causality-riposte.json) |
| Trajectory Reversal | 9.1 | Green railheads point across the original rush. Their diagonal fan terminates at the attacker’s new position after a measured 1.65 m sideways diversion in each route. | [Frames](trajectory-reversal.jpg) · [Trace](trajectory-reversal.json) |
| Adaptive Countermeasure | 9.1 | The bronze sensor unfolds into separated right-angle brackets. In the payoff a sampled module accompanies the caster’s guard while the return hits its source. Both traces record the fire-matched module. | [Frames](adaptive-countermeasure.jpg) · [Trace](adaptive-countermeasure.json) |
| Newtonian Judgment | 9.2 | Gold load arms pivot out from the catcher toward the source. The returning impulse moves the opponent 1.44 m away while the defender remains clear of the opened cradle. | [Frames](newtonian-judgment.jpg) · [Trace](newtonian-judgment.json) |

## Worldshaping

| Mechanic | Score | Gameplay and visual observation | Evidence |
| --- | ---: | --- | --- |
| The Inverted Expanse | 9.2 | The spiral floor diagram becomes two elevated stones around the dark vortex. Curved lines from the center pick out the affected opponent, whose position shifts 1.25 m on both routes. | [Frames](the-inverted-expanse.jpg) · [Trace](the-inverted-expanse.json) |
| The Endless Dusk | 9.3 | Paired ring diagrams locate the two gates before dark crescent openings rise. Purple arcs trace the caster’s 3.7 m traversal between them, with both origin and destination visible. | [Frames](the-endless-dusk.jpg) · [Trace](the-endless-dusk.json) |
| The Hollow Frontier | 9.0 | Parallel floor cuts identify the placement. Two broken, tiered teal pylons rise on either side of a jagged seam, which ruptures when the field consumes the hostile imprint and strikes the target. | [Frames](the-hollow-frontier.jpg) · [Trace](the-hollow-frontier.json) |
| The Crimson Biome | 9.2 | Fine crossing veins mark the plan before two red crystal growths rise outside the fighting lane. A bright arc links the bleeding target to the caster as the field deals 0.17 damage and restores vitality. | [Frames](the-crimson-biome.jpg) · [Trace](the-crimson-biome.json) |
| Leyline Dominion | 9.2 | The conductor diagram marks three sockets and intersecting lanes. Separate arcs rise from the brass-and-purple pylons to the target standing at the junction, where the conducted spell deals 0.34 damage. | [Frames](leyline-dominion.jpg) · [Trace](leyline-dominion.json) |
| Unreliable Reality | 9.1 | A nested triangle becomes hollow cyan mirage gates around the target. The opponent remains visible through the active frame. The terrain plan contains zero solid placements, and the targeted illusion deals 0.13 damage. | [Frames](unreliable-reality.jpg) · [Trace](unreliable-reality.json) |
| Epoch Overlap | 9.2 | A looping floor timeline rises between two brass-framed hourglasses. The previously traversable floor returns and its recorded position takes a 0.40 damage strike. The target remains visible inside the central time ring. | [Frames](epoch-overlap.jpg) · [Trace](epoch-overlap.json) |
| Kinetic Landscape | 9.0 | Parallel forward chevrons mark the accelerator before two orange slatted housings rise. The shuttle and contact arcs show where the runway carries its occupant 1.35 m. | [Frames](kinetic-landscape.jpg) · [Trace](kinetic-landscape.json) |
| Nanoforge Territory | 9.1 | The circuit pattern resolves into a pale modular deck between two squat sensor towers. Twin targeting lines meet on the reacquired opponent, whose reinforced hit deals 0.32 damage in both routes. | [Frames](nanoforge-territory.jpg) · [Trace](nanoforge-territory.json) |
| Bastion Geometry | 9.1 | The three planned positions resolve into a ribbed bridge and two crowned fortifications. The caster stands behind the violet shield while the forward shock connects with the target for 0.24 damage in both routes. | [Frames](bastion-geometry.jpg) · [Trace](bastion-geometry.json) |

## Convergence Casting

| Mechanic | Score | Gameplay and visual observation | Evidence |
| --- | ---: | --- | --- |
| Singularity Infusion | 9.2 | A central mark contracts under the target. The traveling black core rises clear of the slanted gold bands and the surrounding enemies, while the trace records the water moving into the contracting well. | [Frames](singularity-infusion.jpg) · [Trace](singularity-infusion.json) |
| Umbra Convergence | 9.2 | A faint branched imprint becomes hooked violet vanes with open gaps between the ribs. The captured illusion emerges on the right wing and hits a target inside it on both routes. | [Frames](umbra-convergence.jpg) · [Trace](umbra-convergence.json) |
| Annihilation Interface | 9.2 | Teal cutting surfaces rise in opposing directions over the arcane imprint. The hostile construct loses 42 ticks in Cast and 57 in manual Arm at their intersection, while the outer ends of the blades remain visible. | [Frames](annihilation-interface.jpg) · [Trace](annihilation-interface.json) |
| Vital Covenant | 9.2 | A heart with distinct outer vessels rises above the holy imprint and paired valves. The gold return pulse breaks away from the red vessel wall as a successful drain restores 0.09 health on each route. | [Frames](vital-covenant.jpg) · [Trace](vital-covenant.json) |
| Universal Spellforge | 9.1 | The segmented gold diagram rises into a metal forge with a narrow cutting edge between the opened jaws. The crystal signature compiles into a damaging blade in both encounters. | [Frames](universal-spellforge.jpg) · [Trace](universal-spellforge.json) |
| Phantasmal Synthesis | 9.2 | Three pale stage marks become separate gold-and-violet masked figures. Their spacing makes the two copied attacks readable, and each resolves in its own chamber at 35% power. | [Frames](phantasmal-synthesis.jpg) · [Trace](phantasmal-synthesis.json) |
| Chrono Convergence | 9.3 | A flat motion dial rotates upright into a large open clock face. Its two hands, weighted rim and the opponent inside remain individually visible as both recorded replay hits land. | [Frames](chrono-convergence.jpg) · [Trace](chrono-convergence.json) |
| Vector Fusion | 9.1 | Turquoise gates turn away from the initial casting line, and a bright moving front joins them at the bend. The manual angle shows the switchback clearly as separate targets take the inherited time effect. | [Frames](vector-fusion.jpg) · [Trace](vector-fusion.json) |
| Cybernetic Integration | 9.1 | The marked sockets become three freestanding devices. Tall forked rails on the hub contrast with the blue globe on the side relay, which discharges the captured force into its target. | [Frames](cybernetic-integration.jpg) · [Trace](cybernetic-integration.json) |
| Kinetic Convergence | 9.2 | Three raised piston heads and gold impact bands follow the cast axis. Successive contacts move the target down that line, with the staggered mechanisms visible from both camera angles. | [Frames](kinetic-convergence.jpg) · [Trace](kinetic-convergence.json) |
