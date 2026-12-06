# Balance report — all packs

Inputs: `presets/balance.json` (2026-12-06T05:10:27.938Z), 423 live castables; sources measured 423. Governance: `role-budgets@1`.
Raw measurement: 10 HP per blow, one blow per body per 0.45 s, against a Cluster(7) of Standard dummies that never leave the volume, 20 s cap. That number is `measured` / `governance.rawStationaryDamage`. It is an upper bound for a target that stands still.
What the duel spends is `governance.stationaryDamage` (role window; never an Archmage's 150) and the simulator's value/s is built from that. `governance.competitiveDamage` is the moving-target expectation (stationary × the role's movement factor). It is not a second sandbox run and it is not a win rate.
Simulator: seed 1, 4 mirror trials per ability, mirror = head-to-head vs the 3 abilities nearest the roster median (`codex/haloguillotine, collective/chrono, matrix-atelier/leap-second`, median value/s 14.76; trials split between them).
Regenerate: `node tools/measure-balance.mjs` then `node tools/rebalance-roster.mjs` then `node tools/balance-summary.mjs`.

## Key findings

1. **Stationary is not the duel.** Raw blow counts still use 10 HP every 0.45 s on a body that never leaves the volume. Role budgets compress that into a damage window. Roster roles: strike 356, persistent 32, zone 20, conditional 7, support 5, summon 2, defense 1. Median stationary damage by role: conditional 0, defense 0, persistent 50, strike 32, summon 58, support 0, zone 44.
2. **No cast deletes an Archmage.** Wizard HP is apprentice 90, adept 120, archmage 150. Casts whose raw stationary measurement reaches 150: handcast/drone raw 190 → stationary 58 / competitive 26 (summon); handcast/monowheel raw 170 → stationary 58 / competitive 26 (summon); linear-ext/aether raw 430 → stationary 48 / competitive 17 (persistent); linear-ext/firePortal raw 430 → stationary 48 / competitive 17 (persistent); linear-ext/kraken raw 160 → stationary 53 / competitive 19 (persistent); linear-ext/portal raw 430 → stationary 48 / competitive 17 (persistent); linear-extended/acid raw 160 → stationary 52 / competitive 19 (persistent); linear-extended/quake raw 170 → stationary 48 / competitive 17 (persistent). Casts whose governed stationary damage still reaches 150: none. Competitive expectations are lower still, because a moving target does not stand in the volume for the whole window.
3. **Persistent visuals outlive the damage.** 5 casts were still live at the 20 s measurement cap (handcast/drone, handcast/monowheel, linear-ext/aether, linear-ext/firePortal, linear-ext/portal). Their meshes are not shortened. Blows after the role window add 0 HP. Summons stay out until recalled; their damage window is the summon budget.
4. **Pack medians were a measurement artifact.** Raw median damage per target by pack: atelier 10, atlas 10, casting 10, codex 10, expansion 10, matrix-new 10, vfx-shots 10, vfx-shots-2 10, collective 50, linear 85, handcast 90, linear-ext 125, linear-extended 135. After the role window, median stationary damage: casting 26, atlas 30, atelier 30, expansion 32, matrix-new 35, codex 35, vfx-shots 36, vfx-shots-2 36, collective 41, linear 47, linear-ext 48, handcast 49, linear-extended 50. A lingering Linear gate and a one-blow Codex strike no longer share a duel just because one of them ticks for 20 s.
5. **Zero damage is a role, not a hole.** 13 casts have stationary damage 0. Defense and support (atlas/sanctuary (defense), linear-ext/boost (support), linear-ext/fire (support), linear-ext/magic (support), matrix-expansion/absolution (support), matrix-expansion/pulse-covenant (support)) are scored by shield and heal, not by chip damage. Conditionals (atlas/parallax, matrix-expansion/antiphase, matrix-expansion/inertia-verdict, matrix-expansion/lagrange-trap, matrix-expansion/nightshade-inheritance, matrix-expansion/paradox-audience, matrix-expansion/thunderhead-parasite) stay at 0 until primed; the mirror that never primes them will still mark them dead, which is the gate working. See [balance-data.md](balance-data.md) and [ability-ai.md](ability-ai.md).
6. **Cooldowns follow the role.** Packs whose median duel cooldown is 4 s or more: casting 7 s, expansion 5.5 s, handcast 5 s, linear-ext 4.5 s, linear-extended 4.5 s. The slowest cast to land is casting/dragon (7.93 s from cast to first blow). Persistent, summon and ultimate roles pay the longer floors on purpose.
7. **Fusions stay inside budget; a few combos do not.** The strongest pair is matrix-expansion/inertia-verdict → matrix-expansion/signal-jack (Autonomous Bastion), 1.92 × the two solos. 5 pairs exceed the 1.75 × combo-overtuned line. 0 fusions are over budget. A separate check (tests/framework/role-budgets.test.mjs) stacks every cast with all 115 mechanics and requires cast + mechanic × 0.45 to stay under 150.

## Does the mirror discriminate?

Cross-pack mirror win rates: median 0.75, 195 of 423 at 1.0 and 122 at 0.0 (75 % saturated).
The old baseline (a 10-damage strike kit plus the ability, against that kit) put every ability at 1.0 once real numbers were in. Two fixes went into the simulator:

- **Median reference.** Each ability now duels, alone, a panel of the 3 abilities nearest the roster median by value/s (trials split between them), so the fair result is 0.5 and one quirky reference does not skew every row.
- **No interrupts for sandbox casts.** A balance entry's `castTime` is the measured time to the first blow (travel, rise), not a wind-up, and the duel never cancels a cast. Compiled entries carry `extra.uninterruptible`. Before this, the faster of two equal casts knocked the other out of every wind-up and won 100 % of trials (linear-extended/quake, 170 damage a cast, lost every duel to a 10-damage zone).

The rest of the saturation is real. Many abilities are far from the median (finding 1), and the duel is close to deterministic, so two casts of similar value end 1.0 or 0.0 depending on which lands first. 128 abilities deal within ±0.1 of an even damage share against the median, and 42 of those still show 1.0 or 0.0. The reports therefore print the **damage share** (this ability's share of all damage dealt in the mirror; 0.5 = even), which is continuous: quartiles 0.4 / 0.54 / 0.71. A win-rate flag also needs the damage share more than 0.1 off even.

## Per pack

| pack | abilities | sources | median value/s | median dmg/cast (1 target) | median cooldown | over | under | degenerate | dead | combo-overtuned pairs | report |
|---|---|---|---|---|---|---|---|---|---|---|---|
| atelier | 115 | measured 115 | 11.13 | 30 | 3.4 | 10 | 0 | 0 | 0 | 0 | [balance-report-atelier.md](balance-report-atelier.md) |
| atlas | 10 | measured 10 | 14.61 | 30 | 1.5 | 0 | 1 | 0 | 1 | 0 | [balance-report-atlas.md](balance-report-atlas.md) |
| casting | 9 | measured 9 | 5.39 | 26 | 7 | 0 | 0 | 0 | 0 | 0 | [balance-report-casting.md](balance-report-casting.md) |
| codex | 152 | measured 152 | 22.99 | 35 | 1.5 | 11 | 21 | 0 | 0 | 0 | [balance-report-codex.md](balance-report-codex.md) |
| collective | 12 | measured 12 | 21.98 | 41 | 2 | 0 | 0 | 0 | 0 | 0 | [balance-report-collective.md](balance-report-collective.md) |
| expansion | 58 | measured 58 | 7.52 | 32 | 5.5 | 1 | 6 | 0 | 6 | 5 | [balance-report-expansion.md](balance-report-expansion.md) |
| handcast | 9 | measured 9 | 12.88 | 49 | 5 | 2 | 0 | 0 | 0 | 0 | [balance-report-handcast.md](balance-report-handcast.md) |
| linear | 6 | measured 6 | 19.84 | 47 | 3.25 | 0 | 0 | 0 | 0 | 0 | [balance-report-linear.md](balance-report-linear.md) |
| linear-ext | 10 | measured 10 | 17.96 | 48 | 4.5 | 0 | 0 | 0 | 0 | 0 | [balance-report-linear-ext.md](balance-report-linear-ext.md) |
| linear-extended | 10 | measured 10 | 14.75 | 50 | 4.5 | 0 | 0 | 0 | 0 | 0 | [balance-report-linear-extended.md](balance-report-linear-extended.md) |
| matrix-new | 12 | measured 12 | 18.15 | 35 | 1.5 | 0 | 0 | 0 | 0 | 0 | [balance-report-matrix-new.md](balance-report-matrix-new.md) |
| vfx-shots | 10 | measured 10 | 13.99 | 36 | 1.5 | 0 | 0 | 0 | 0 | 0 | [balance-report-vfx-shots.md](balance-report-vfx-shots.md) |
| vfx-shots-2 | 10 | measured 10 | 15.38 | 36 | 1.5 | 2 | 0 | 0 | 0 | 0 | [balance-report-vfx-shots-2.md](balance-report-vfx-shots-2.md) |

## Strongest abilities across the roster (z of value/s vs the whole roster)

| ability | element | source | dmg/cast (1 target) | targets hit (of 7) | cooldown | first hit (s) | live (s) | value/s | 1v3 value/s | mirror win | dmg share | z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| codex/heartstake | blood | measured | 37 | 7 | 1.5 | 0.4 | 3.63 | 39.67 | 81.15 | 1 | 0.79 | 2.99 |
| codex/hemorrhage | blood | measured | 36 | 7 | 1.5 | 0.57 | 4.5 | 36.51 | 94.7 | 1 | 0.78 | 2.61 |
| codex/solarlash | fire | measured | 31 | 3 | 1.5 | 0.6 | 3.63 | 35.82 | 64.56 | 1 | 0.86 | 2.52 |
| codex/baptism | blood | measured | 35 | 7 | 1.5 | 0.6 | 4.77 | 35.76 | 108.56 | 1 | 0.75 | 2.52 |
| codex/bilelance | poison | measured | 32 | 4 | 1.5 | 0.67 | 4 | 34.18 | 66.73 | 1 | 0.88 | 2.33 |
| handcast/flux | blood | measured | 32 | 3 | 1.5 | 0.7 | 2.8 | 34 | 82.41 | 1 | 0.95 | 2.31 |
| codex/arterial | blood | measured | 31 | 3 | 1.5 | 0.67 | 4.37 | 33.62 | 60.17 | 1 | 0.92 | 2.26 |
| codex/veinlattice | blood | measured | 46 | 7 | 2 | 0.6 | 4.43 | 32.9 | 99.18 | 1 | 0.76 | 2.17 |
| codex/clotarmor | blood | measured | 46 | 7 | 2 | 0.6 | 4.47 | 32.67 | 100.87 | 1 | 0.77 | 2.15 |
| collective/swarm | fire | measured | 43 | 7 | 2 | 1.43 | 5.3 | 30.7 | 90.66 | 1 | 0.84 | 1.91 |
| codex/acidchoir | poison | measured | 41 | 7 | 2 | 0.7 | 5.17 | 30.54 | 92.31 | 1 | 0.72 | 1.89 |
| collective/crimson | blood | measured | 40 | 6 | 2 | 1.17 | 4.2 | 29.42 | 89.94 | 1 | 0.69 | 1.76 |
| codex/impulse | force | measured | 37 | 7 | 1.5 | 0.5 | 3.03 | 29.39 | 64.22 | 1 | 0.79 | 1.75 |
| codex/vitriol | poison | measured | 45 | 7 | 2 | 2 | 4.97 | 29.28 | 87.85 | 1 | 0.81 | 1.74 |
| linear-ext/boost | storm | measured | 0 | 0 | 2.2 | 0 | 13.7 | 29 | 29 | 0.5 | 0 | 1.71 |

## Weakest abilities across the roster

| ability | element | source | dmg/cast (1 target) | targets hit (of 7) | cooldown | first hit (s) | live (s) | value/s | 1v3 value/s | mirror win | dmg share | z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-expansion/thunderhead-parasite | storm | measured | 0 | 0 | 7 | 0 | 7.03 | 0 | 0 | 0 | 0 | -1.77 |
| matrix-expansion/paradox-audience | illusion | measured | 0 | 0 | 5.5 | 0 | 4.77 | 0 | 0 | 0 | 0 | -1.77 |
| matrix-expansion/nightshade-inheritance | shadow | measured | 0 | 0 | 9 | 0 | 9.63 | 0 | 0 | 0 | 0 | -1.77 |
| matrix-expansion/lagrange-trap | gravity | measured | 0 | 0 | 5.5 | 0 | 4.57 | 0 | 0 | 0 | 0 | -1.77 |
| matrix-expansion/inertia-verdict | force | measured | 0 | 0 | 5.5 | 0 | 4.73 | 0 | 0 | 0 | 0 | -1.77 |
| matrix-expansion/antiphase | sound | measured | 0 | 0 | 5.5 | 0 | 4.4 | 0 | 0 | 0 | 0 | -1.77 |
| atlas/parallax | motion | measured | 0 | 0 | 2.8 | 0 | 2.83 | 0 | 0 | 0 | 0 | -1.77 |
| casting/chains | holy | measured | 24 | 1 | 7 | 0.7 | 6.83 | 3.83 | 12.02 | 0 | 0.22 | -1.31 |
| matrix-expansion/hollow-meridian | void | measured | 26 | 1 | 7 | 1.9 | 4.2 | 3.84 | 12.63 | 0 | 0.22 | -1.31 |
| matrix-expansion/existence-tax | void | measured | 26 | 1 | 6 | 2.47 | 4.37 | 4.18 | 12.45 | 0 | 0.22 | -1.27 |
| casting/amethyst | crystal | measured | 26 | 1 | 7 | 2.87 | 6.63 | 4.19 | 12.52 | 0 | 0.22 | -1.27 |
| casting/reliquary | nature | measured | 26 | 1 | 9 | 2.4 | 11.07 | 4.27 | 12.33 | 0 | 0.18 | -1.26 |
| matrix-expansion/celestial-cartography | cosmic | measured | 27 | 1 | 9 | 1.73 | 8.07 | 4.33 | 13.37 | 0 | 0.22 | -1.25 |
| matrix-expansion/adaptive-fabricator | tech | measured | 29 | 1 | 8 | 3.43 | 7.43 | 4.58 | 14.31 | 0 | 0.24 | -1.22 |
| matrix-expansion/synaptic-override | storm | measured | 36 | 6 | 6.5 | 1.67 | 3.1 | 5.32 | 17 | 0 | 0.34 | -1.13 |

Across the roster 9 abilities are flagged overtuned and 0 undertuned (|z| > 2, or a mirror win rate significantly more than 0.3 from 0.5 with a damage share more than 0.1 off even).

## Degenerate and dead

No ability is degenerate: no measured cast holds a lock with ≥ 0.9 control uptime, and every cooldown is at least the duel floor of 1.5 s.

Never cast by the AI in the mirror (7):
- **atlas/parallax** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Mobility — two chrome irises open a ring corridor; you dissolve into one and reassemble out of the other"; role conditional; stationary upper bound 0 (raw 0 over 2.83 s); competitive expectation 0 against a moving target)
- **matrix-expansion/antiphase** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Twin forks cancel up to two incoming drill or duel line attacks that enter their field."; role conditional; stationary upper bound 0 (raw 0 over 4.4 s); competitive expectation 0 against a moving target)
- **matrix-expansion/inertia-verdict** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Directional rails constrain the duelling wizard. Other enemies moving across the rails receive a single impulse."; role conditional; stationary upper bound 0 (raw 0 over 4.73 s); competitive expectation 0 against a moving target)
- **matrix-expansion/lagrange-trap** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Incoming drill or duel line attacks enter orbit, then return to the source position."; role conditional; stationary upper bound 0 (raw 0 over 4.57 s); competitive expectation 0 against a moving target)
- **matrix-expansion/nightshade-inheritance** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Mark an enemy; on its defeat the shadow strikes and marks a nearby enemy. Elemental reactions require combat."; role conditional; stationary upper bound 0 (raw 0 over 9.63 s); competitive expectation 0 against a moving target)
- **matrix-expansion/paradox-audience** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Three masked witnesses trade places. Inside the ring, a mask draws the opposing wizard or drill attacker’s aim."; role conditional; stationary upper bound 0 (raw 0 over 4.77 s); competitive expectation 0 against a moving target)
- **matrix-expansion/thunderhead-parasite** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "A storm attaches to a target and shocks it when it attacks."; role conditional; stationary upper bound 0 (raw 0 over 7.03 s); competitive expectation 0 against a moving target)

## Combos (within each pack)

20128 pairs simulated; 5 flagged combo-overtuned (best order > 1.75 × the two solos); 0 fusions over budget.

| pack | A | B | reaction A→B | solo A | solo B | best | synergy |
|---|---|---|---|---|---|---|---|
| expansion | matrix-expansion/inertia-verdict | matrix-expansion/signal-jack | Autonomous Bastion (authored) | 0 | 34.4 | 65.9 | 1.92 |
| expansion | matrix-expansion/signal-jack | matrix-expansion/thunderhead-parasite | Overload (rule) | 34.4 | 0 | 63.6 | 1.85 |
| expansion | matrix-expansion/antiphase | matrix-expansion/refraction-tribunal | Resonance Fracture (authored) | 0 | 37.8 | 69 | 1.83 |
| expansion | matrix-expansion/adaptive-fabricator | matrix-expansion/inertia-verdict | Autonomous Bastion (authored) | 31.3 | 0 | 54.5 | 1.74 |
| expansion | matrix-expansion/antiphase | matrix-expansion/prism-choir | Resonance Fracture (authored) | 0 | 34.6 | 58.2 | 1.68 |
| expansion | matrix-expansion/adaptive-fabricator | matrix-expansion/thunderhead-parasite | Overload (rule) | 31.3 | 0 | 52 | 1.66 |
| expansion | matrix-expansion/antiphase | matrix-expansion/glacier-bell | Fracture Chorus (rule) | 0 | 46.9 | 77.8 | 1.66 |
| codex | codex/facetvolley | codex/overtone | Resonance Fracture (authored) | 31.6 | 35.2 | 110.5 | 1.65 |
| expansion | matrix-expansion/lagrange-trap | matrix-expansion/prism-choir | Crush Shatter (rule) | 0 | 34.6 | 56.7 | 1.64 |
| expansion | matrix-expansion/inertia-verdict | matrix-expansion/prism-choir | Splinter Break (rule) | 0 | 34.6 | 56.5 | 1.63 |
| expansion | matrix-expansion/celestial-cartography | matrix-expansion/lagrange-trap | Celestial Orbit (authored) | 27.5 | 0 | 44.6 | 1.62 |
| expansion | matrix-expansion/lagrange-trap | matrix-expansion/refraction-tribunal | Crush Shatter (rule) | 0 | 37.8 | 61.1 | 1.62 |
| codex | codex/needleglass | codex/overtone | Resonance Fracture (authored) | 31.1 | 35.2 | 107 | 1.61 |
| codex | codex/harmonic | codex/prismfault | Resonance Fracture (authored) | 32.8 | 31 | 102.6 | 1.61 |
| atelier | matrix-atelier/amethyst-carillon | matrix-atelier/hammered-interval | Resonance Fracture (authored) | 34.6 | 35.6 | 112.6 | 1.6 |

## Measured extremes

Raw stationary measurement, summed over all 7 bodies (10 HP × blows). This is not the HP the duel spends. The duel spends `governance.stationaryDamage` on the most-hit body, inside the role window.

- linear-ext/aether: 1290 (129 blows on 3 bodies, live 20 s; still live at the 20 s cap; role persistent; stationary upper bound 48 (raw 430 over 20 s); competitive expectation 17 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-ext/firePortal: 1290 (129 blows on 3 bodies, live 20 s; still live at the 20 s cap; role persistent; stationary upper bound 48 (raw 430 over 20 s); competitive expectation 17 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-ext/portal: 1290 (129 blows on 3 bodies, live 20 s; still live at the 20 s cap; role persistent; stationary upper bound 48 (raw 430 over 20 s); competitive expectation 17 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-ext/kraken: 1120 (112 blows on 7 bodies, live 7.43 s; role persistent; stationary upper bound 53 (raw 160 over 7.43 s); competitive expectation 19 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-extended/acid: 1120 (112 blows on 7 bodies, live 7.33 s; role persistent; stationary upper bound 52 (raw 160 over 7.33 s); competitive expectation 19 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-ext/pyre: 980 (98 blows on 7 bodies, live 6.77 s; role persistent; stationary upper bound 53 (raw 140 over 6.77 s); competitive expectation 19 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-extended/ink: 980 (98 blows on 7 bodies, live 7.63 s; role persistent; stationary upper bound 52 (raw 140 over 7.63 s); competitive expectation 19 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-extended/rend: 980 (98 blows on 7 bodies, live 8.87 s; role persistent; stationary upper bound 53 (raw 140 over 8.87 s); competitive expectation 19 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear-extended/ward: 980 (98 blows on 7 bodies, live 6.73 s; role persistent; stationary upper bound 54 (raw 140 over 6.73 s); competitive expectation 19 against a moving target; damage window 3.6 s, visual lifetime unchanged)
- linear/glacier: 980 (98 blows on 7 bodies, live 6.6 s; role persistent; stationary upper bound 53 (raw 140 over 6.6 s); competitive expectation 19 against a moving target; damage window 3.6 s, visual lifetime unchanged)

Slowest to land (time from cast to first blow):

- casting/dragon: 7.93 s
- matrix-new/emberveil: 5.67 s
- codex/pollen: 5.37 s
- codex/plague: 4.53 s
- casting/tome: 4.17 s
- codex/hourglass: 3.77 s
- atlas/stillpoint: 3.73 s
- vfx-shots/aurora: 3.57 s

Casts whose governed stationary damage is a single raw blow scaled into a role floor (raw ≤ 10): 292. Casts that hit all 7 bodies: 150. No governed stationary total is 10; the old "exactly 10 HP" scale is the raw measurement only.
