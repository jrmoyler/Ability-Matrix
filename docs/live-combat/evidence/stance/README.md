# Sovereign Stances

Run `node tools/live-combat.mjs stance` for individual Cast and manual Arm routes, or append `pairs` for Aegis Exemplar with Backdraft Reprisal and Continental Uprising. The commands use the integrated sandbox bundle and the same browser environment as the main reproduction guide. Supply a move slug to reproduce one sheet.

The probe measures changes in target health plus shields across the simulation step that commits the named finisher. It requires a live stance with banked power, consumption of that stance, and damage to a named body. The four-frame sheet pairs the Cast and Arm triggers with those payoffs. The trace records additional per-form observations separately. A missing signature remains open in the independent scorecard.

Manual runs select the move without firing, press Arm, and click the arena. The public incoming-attack drill supplies the telegraphed attack that banks energy. Interactive forms receive projected player clicks. For combo-dependent forms the player also selects standard abilities and aims them in the arena. Seraphic Judgment has one explicitly staged, wounded allied dummy so its shield transfer can be measured. The fixture never writes an ally shield. Each route starts with fresh vitals and a fixed visible opponent formation.

[Before and after the practice-shield correction](regression/practice-shield.json). All ten royal forms finished without retaining practice armor on the candidate. The original Astral Imperator retained 45.7092 shield.

In manual combo encounters a fourth visible sparring partner starts on the flank at (−12, 8) and walks toward the player after their standard strikes. This keeps a release target available if the three initial opponents are knocked down. The partner uses an ordinary standing dummy with its normal health, collision and susceptibility to damage.

The Unwritten Form scenario starts all three visible opponents at one health and 0.6 shield. This explicit defensive loadout makes penetration observable. Each stroke records health lost, absorbed damage and remaining shield. The fourth attack vents the form.

In the manual Thundergod encounter, two visible opponents start with one shield each and stand within the same Synaptic Override field. The spell must apply both storm marks before a ground click can trigger the dash. The Solar Ascendant sparring partner pursues the player after the trails cross. The follow-up finisher must strike a visible target in both encounters.

The manual standard-ability controls move the pointer, advance the simulation one frame so the reticle follows it, then click. Movement keys go to the arena window. The combo encounters wait for the standard abilities to fade before releasing the stance so their effects leave the finisher visible.
