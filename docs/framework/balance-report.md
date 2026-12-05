# Balance report — all packs

Inputs: `presets/balance.json` (2026-12-05T19:51:09.098Z), 308 live castables; sources measured 308.
Numbers are the sandbox's own: 10 HP per blow, one blow per body per 0.45 s, duel cooldown max(preset, 1.5) s, one cast at a standard Cluster(7) of Standard dummies (see [balance-data.md](balance-data.md)).
Simulator: seed 1, 30 mirror trials per ability, mirror = head-to-head vs the 3 abilities nearest the roster median (`codex/nullwell, vfx-shots/chrono, collective/chain`, median value/s 8.13; trials split between them).
Regenerate: `node tools/measure-balance.mjs` then `node tools/balance-summary.mjs`.

## Key findings

1. **Two damage scales share one duel.** 199 of 308 casts land exactly one blow (10 HP) on one target per cast. Median damage per cast by pack runs from 10 (atlas) to 135 (linear-extended): atlas 10, casting 10, codex 10, expansion 10, matrix-new 10, vfx-shots 10, vfx-shots-2 10, collective 50, linear 85, handcast 90, linear-ext 125, linear-extended 135. Lingering zones and capsules strike a standing body every 0.45 s for as long as they touch it, so the Linear, Linear Ext, Linear Extended, Handcast and Collective casts sit 5–13× above the Codex, Atlas, VFX Shots and Matrix casts.
2. **One cast ends a duel.** Against the duel's wizard HP (apprentice 90, adept 120, archmage 150), 30 casts take an apprentice from full in one cast, 17 an adept and 8 an archmage (handcast/drone, handcast/monowheel, linear-ext/aether, linear-ext/firePortal, linear-ext/kraken, linear-ext/portal, linear-extended/acid, linear-extended/quake). This assumes the target stands in the cast (see the limits in balance-data.md).
3. **Casts that never end.** linear-ext/aether, linear-ext/firePortal, linear-ext/portal were still live at the 20 s measurement cap, hitting 3 bodies 43 times each: their damage per cast is bounded by the cap, not by the ability. They top the roster by z. The summons handcast/drone (190), handcast/monowheel (170) are also out until recalled.
4. **12 casts deal no damage at all** on the standard target set, even on a fresh-page retry: 9 conditional or support casts (atlas/sanctuary, matrix-expansion/absolution, matrix-expansion/antiphase, matrix-expansion/inertia-verdict, matrix-expansion/lagrange-trap, matrix-expansion/nightshade-inheritance, matrix-expansion/paradox-audience, matrix-expansion/pulse-covenant, matrix-expansion/thunderhead-parasite) that need allies, incoming attacks or a heartbeat, and 3 self buffs (linear-ext/boost, linear-ext/fire, linear-ext/magic) that only set a caster status. The duel AI never casts some of them (see Dead below). They need their own rule, not a damage number.
5. **Long cooldowns starve whole packs.** Packs whose median duel cooldown is 4 s or more: casting 7 s, expansion 5.5 s; their median value/s is the lowest in the table below. The slowest cast to land is casting/dragon (7.93 s from cast to first blow).
6. **No combo breaks the budget.** The strongest pair is codex/balllightning → codex/brine (Storm Conduction), 1.69 × the two solos; none passes the 1.75 × combo-overtuned threshold and no fusion is over budget. No ability is degenerate.

## Does the mirror discriminate?

Cross-pack mirror win rates: median 0.46, 89 of 308 at 1.0 and 13 at 0.0 (33 % saturated).
The old baseline (a 10-damage strike kit plus the ability, against that kit) put every ability at 1.0 once real numbers were in. Two fixes went into the simulator:

- **Median reference.** Each ability now duels, alone, a panel of the 3 abilities nearest the roster median by value/s (trials split between them), so the fair result is 0.5 and one quirky reference does not skew every row.
- **No interrupts for sandbox casts.** A balance entry's `castTime` is the measured time to the first blow (travel, rise), not a wind-up, and the duel never cancels a cast. Compiled entries carry `extra.uninterruptible`. Before this, the faster of two equal casts knocked the other out of every wind-up and won 100 % of trials (linear-extended/quake, 170 damage a cast, lost every duel to a 10-damage zone).

The rest of the saturation is real. Many abilities are far from the median (finding 1), and the duel is close to deterministic, so two casts that trade 10 HP blows end 1.0 or 0.0 depending on which lands first. 112 abilities deal within ±0.1 of an even damage share against the median, and 1 of those still show 1.0 or 0.0. The reports therefore print the **damage share** (this ability's share of all damage dealt in the mirror; 0.5 = even), which is continuous: quartiles 0.38 / 0.56 / 0.74. A win-rate flag also needs the damage share more than 0.1 off even.

## Per pack

| pack | abilities | sources | median value/s | median dmg/cast (1 target) | median cooldown | over | under | degenerate | dead | combo-overtuned pairs | report |
|---|---|---|---|---|---|---|---|---|---|---|---|
| atlas | 10 | measured 10 | 5.74 | 10 | 1.5 | 2 | 5 | 0 | 1 | 0 | [balance-report-atlas.md](balance-report-atlas.md) |
| casting | 9 | measured 9 | 2.48 | 10 | 7 | 3 | 0 | 0 | 0 | 0 | [balance-report-casting.md](balance-report-casting.md) |
| codex | 152 | measured 152 | 8.44 | 10 | 1.5 | 48 | 9 | 0 | 0 | 0 | [balance-report-codex.md](balance-report-codex.md) |
| collective | 12 | measured 12 | 36.43 | 50 | 1.5 | 6 | 4 | 0 | 0 | 0 | [balance-report-collective.md](balance-report-collective.md) |
| expansion | 58 | measured 58 | 3.03 | 10 | 5.5 | 5 | 0 | 0 | 0 | 0 | [balance-report-expansion.md](balance-report-expansion.md) |
| handcast | 9 | measured 9 | 45.63 | 90 | 2.5 | 4 | 4 | 0 | 0 | 0 | [balance-report-handcast.md](balance-report-handcast.md) |
| linear | 6 | measured 6 | 65.61 | 85 | 1.5 | 1 | 2 | 0 | 0 | 0 | [balance-report-linear.md](balance-report-linear.md) |
| linear-ext | 10 | measured 10 | 71.11 | 125 | 1.8 | 1 | 4 | 0 | 1 | 0 | [balance-report-linear-ext.md](balance-report-linear-ext.md) |
| linear-extended | 10 | measured 10 | 42.59 | 135 | 2.6 | 5 | 1 | 0 | 0 | 0 | [balance-report-linear-extended.md](balance-report-linear-extended.md) |
| matrix-new | 12 | measured 12 | 7.13 | 10 | 1.5 | 6 | 3 | 0 | 0 | 0 | [balance-report-matrix-new.md](balance-report-matrix-new.md) |
| vfx-shots | 10 | measured 10 | 5.47 | 10 | 1.5 | 1 | 0 | 0 | 0 | 0 | [balance-report-vfx-shots.md](balance-report-vfx-shots.md) |
| vfx-shots-2 | 10 | measured 10 | 4.85 | 10 | 1.5 | 2 | 0 | 0 | 0 | 0 | [balance-report-vfx-shots-2.md](balance-report-vfx-shots-2.md) |

## Strongest abilities across the roster (z of value/s vs the whole roster)

| ability | element | source | dmg/cast (1 target) | targets hit (of 7) | cooldown | first hit (s) | live (s) | value/s | 1v3 value/s | mirror win | dmg share | z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-ext/portal | nature | measured | 430 | 3 | 2.6 | 0.27 | 20 | 171.26 | 486.16 | 1 | 0.99 | 33.02 |
| linear-ext/firePortal | fire | measured | 430 | 3 | 3 | 0.2 | 20 | 152.09 | 474.57 | 1 | 1 | 29.14 |
| linear-ext/aether | water | measured | 430 | 3 | 2.8 | 0.23 | 20 | 132.36 | 145.93 | 0.97 | 0.77 | 25.15 |
| linear-extended/quake | earth | measured | 170 | 3 | 1.5 | 0.33 | 7.93 | 121.68 | 249.6 | 1 | 0.92 | 22.99 |
| linear-ext/pyre | fire | measured | 140 | 7 | 1.6 | 0.27 | 6.77 | 107.26 | 305.36 | 1 | 0.96 | 20.07 |
| linear-extended/venom | poison | measured | 130 | 3 | 1.5 | 0.33 | 6 | 103.7 | 209.64 | 1 | 0.93 | 19.35 |
| linear/glacier | frost | measured | 140 | 7 | 1.6 | 0.27 | 6.6 | 92.65 | 292.1 | 1 | 0.96 | 17.11 |
| linear/ice | frost | measured | 120 | 3 | 1.5 | 0.27 | 5.67 | 86.58 | 181.56 | 1 | 0.88 | 15.88 |
| linear-extended/acid | poison | measured | 160 | 7 | 2.2 | 0.23 | 7.33 | 79.72 | 241.83 | 1 | 0.95 | 14.49 |
| codex/maelstrom | water | measured | 110 | 7 | 1.5 | 0.83 | 7.37 | 74.84 | 214.66 | 1 | 0.93 | 13.5 |
| collective/aegis | force | measured | 100 | 6 | 1.5 | 0.37 | 6.1 | 74.71 | 158.74 | 1 | 0.9 | 13.48 |
| linear/meteor | fire | measured | 90 | 3 | 1.5 | 0.5 | 4.5 | 73.49 | 167.11 | 1 | 0.95 | 13.23 |
| linear-ext/kraken | water | measured | 160 | 7 | 2.2 | 0.3 | 7.43 | 73.38 | 218.01 | 1 | 0.95 | 13.21 |
| linear-extended/ward | fire | measured | 140 | 7 | 2.4 | 0.2 | 6.73 | 72.84 | 219.01 | 1 | 0.95 | 13.1 |
| codex/miasma | poison | measured | 90 | 4 | 1.5 | 0.8 | 5.77 | 71.79 | 215.72 | 1 | 0.91 | 12.89 |

## Weakest abilities across the roster

| ability | element | source | dmg/cast (1 target) | targets hit (of 7) | cooldown | first hit (s) | live (s) | value/s | 1v3 value/s | mirror win | dmg share | z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| matrix-expansion/thunderhead-parasite | storm | measured | 0 | 0 | 7 | 0 | 7.03 | 0 | 0 | 0 | 0 | -1.65 |
| matrix-expansion/pulse-covenant | blood | measured | 0 | 0 | 7 | 0 | 8.63 | 0 | 0 | 0 | 0 | -1.65 |
| matrix-expansion/paradox-audience | illusion | measured | 0 | 0 | 5.5 | 0 | 4.77 | 0 | 0 | 0 | 0 | -1.65 |
| matrix-expansion/nightshade-inheritance | shadow | measured | 0 | 0 | 9 | 0 | 9.63 | 0 | 0 | 0.12 | 0 | -1.65 |
| matrix-expansion/lagrange-trap | gravity | measured | 0 | 0 | 5.5 | 0 | 4.57 | 0 | 0 | 0 | 0 | -1.65 |
| matrix-expansion/inertia-verdict | force | measured | 0 | 0 | 5.5 | 0 | 4.73 | 0 | 0 | 0 | 0 | -1.65 |
| matrix-expansion/antiphase | sound | measured | 0 | 0 | 5.5 | 0 | 4.4 | 0 | 0 | 0 | 0 | -1.65 |
| matrix-expansion/absolution | holy | measured | 0 | 0 | 5.5 | 0 | 3.97 | 0 | 0 | 0 | 0 | -1.65 |
| linear-ext/magic | arcane | measured | 0 | 0 | 1.5 | 0 | 14 | 0 | 0 | 0 | 0 | -1.65 |
| linear-ext/fire | fire | measured | 0 | 0 | 1.5 | 0 | 13.5 | 0 | 0 | 0 | 0 | -1.65 |
| linear-ext/boost | storm | measured | 0 | 0 | 1.5 | 0 | 13.7 | 0 | 0 | 0 | 0 | -1.65 |
| atlas/sanctuary | holy | measured | 0 | 0 | 1.5 | 0 | 7.9 | 0 | 0 | 0 | 0 | -1.65 |
| matrix-expansion/hollow-meridian | void | measured | 10 | 1 | 7 | 1.9 | 4.2 | 1.66 | 5.41 | 0.17 | 0.16 | -1.31 |
| matrix-expansion/synaptic-override | storm | measured | 10 | 6 | 6.5 | 1.67 | 3.1 | 1.69 | 5.37 | 0.17 | 0.23 | -1.3 |
| matrix-expansion/vigil-of-embers | holy | measured | 10 | 7 | 8 | 3.17 | 5.8 | 1.74 | 5.29 | 0.17 | 0.19 | -1.29 |

Across the roster 90 abilities are flagged overtuned and 83 undertuned (|z| > 2, or a mirror win rate significantly more than 0.3 from 0.5 with a damage share more than 0.1 off even).

## Degenerate and dead

No ability is degenerate: no measured cast holds a lock with ≥ 0.9 control uptime, and every cooldown is at least the duel floor of 1.5 s.

Never cast by the AI in the mirror (5):
- **matrix-expansion/antiphase** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Twin forks cancel up to two incoming drill or duel line attacks that enter their field.")
- **matrix-expansion/lagrange-trap** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Incoming drill or duel line attacks enter orbit, then return to the source position.")
- **matrix-expansion/paradox-audience** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "Three masked witnesses trade places. Inside the ring, a mask draws the opposing wizard or drill attacker’s aim.")
- **matrix-expansion/thunderhead-parasite** (measured; lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast — "A storm attaches to a target and shocks it when it attacks.")
- **linear-ext/boost** (measured; self buff (visual aura): lands no blow on any body; reports its element status on the caster to UCSM)

## Combos (within each pack)

13573 pairs simulated; 0 flagged combo-overtuned (best order > 1.75 × the two solos); 0 fusions over budget.

| pack | A | B | reaction A→B | solo A | solo B | best | synergy |
|---|---|---|---|---|---|---|---|
| codex | codex/balllightning | codex/brine | Storm Conduction (authored) | 52.1 | 12.1 | 108.6 | 1.69 |
| codex | codex/balllightning | codex/railgun | Overload (rule) | 52.1 | 11.6 | 105.5 | 1.66 |
| codex | codex/avalanche | codex/maelstrom | Glacial Bloom (authored) | 34.6 | 100.7 | 223.2 | 1.65 |
| expansion | matrix-expansion/overtone-spiral | matrix-expansion/refraction-tribunal | Resonance Fracture (authored) | 22.9 | 12.8 | 58.8 | 1.65 |
| casting | casting/gyro | casting/shark | Storm Conduction (authored) | 116.7 | 11.2 | 209.6 | 1.64 |
| codex | codex/mindlattice | codex/penumbra | Phantom Theatre (authored) | 66.9 | 11.5 | 128.1 | 1.63 |
| codex | codex/hoarfrost | codex/maelstrom | Glacial Bloom (authored) | 25.6 | 100.7 | 206.2 | 1.63 |
| linear | linear/ice | linear/meteor | Thermal Shock (authored) | 133.1 | 119.8 | 411.4 | 1.63 |
| codex | codex/calving | codex/maelstrom | Glacial Bloom (authored) | 34.6 | 100.7 | 219.4 | 1.62 |
| codex | codex/maelstrom | codex/rimehalo | Glacial Bloom (authored) | 100.7 | 26.9 | 205.1 | 1.61 |
| expansion | matrix-expansion/nightshade-inheritance | matrix-expansion/spellwrights-gambit | Arcane Amplification (rule) | 0 | 11 | 17.6 | 1.6 |
| codex | codex/calving | codex/pearltempest | Glacial Bloom (authored) | 34.6 | 12.2 | 74.6 | 1.6 |
| linear-ext | linear-ext/aether | linear-ext/electrical | Storm Conduction (authored) | 409.9 | 108.2 | 825.5 | 1.59 |
| codex | codex/penumbra | codex/prismlie | Phantom Theatre (authored) | 11.5 | 78.5 | 143.1 | 1.59 |
| codex | codex/avalanche | codex/glasstide | Glacial Bloom (authored) | 34.6 | 12.5 | 74.3 | 1.58 |

## Measured extremes

Most HP-equivalent damage per cast, summed over all 7 bodies:

- linear-ext/aether: 1290 (129 blows on 3 bodies, live 20 s; still live at the 20 s cap)
- linear-ext/firePortal: 1290 (129 blows on 3 bodies, live 20 s; still live at the 20 s cap)
- linear-ext/portal: 1290 (129 blows on 3 bodies, live 20 s; still live at the 20 s cap)
- linear-ext/kraken: 1120 (112 blows on 7 bodies, live 7.43 s)
- linear-extended/acid: 1120 (112 blows on 7 bodies, live 7.33 s)
- linear-ext/pyre: 980 (98 blows on 7 bodies, live 6.77 s)
- linear-extended/ink: 980 (98 blows on 7 bodies, live 7.63 s)
- linear-extended/rend: 980 (98 blows on 7 bodies, live 8.87 s)
- linear-extended/ward: 980 (98 blows on 7 bodies, live 6.73 s)
- linear/glacier: 980 (98 blows on 7 bodies, live 6.6 s)

Slowest to land (time from cast to first blow):

- casting/dragon: 7.93 s
- matrix-new/emberveil: 5.67 s
- codex/pollen: 5.07 s
- codex/plague: 4.53 s
- casting/tome: 4.17 s
- codex/hourglass: 3.77 s
- atlas/stillpoint: 3.73 s
- vfx-shots/aurora: 3.57 s

Single-blow casts (10 HP to one target): 199; casts that hit all 7 bodies: 140.
