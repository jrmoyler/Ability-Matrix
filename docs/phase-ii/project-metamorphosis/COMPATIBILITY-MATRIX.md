# Compatibility matrix

Every shipped castable is checked against every signature modifier. There is no hand-kept table: `compatibilityMatrix(registry, castables)` runs the same `staticEligibility` the engine uses, over the live genome registry and the live graph. Three places call it:

- the Lab's **Compatibility** view, computed when the dialog opens;
- `tools/build-metamorphosis.mjs`, which writes [`data/compatibility.json`](data/compatibility.json);
- `tests/metamorphosis-model.test.mjs`, which asserts that the committed file equals the runtime result, so the file cannot drift.

## Statuses

| Code | Status | Meaning |
|---|---|---|
| S | supported | The modifier can fire on this castable with no outside condition: the right element, delivery and open channels, and a self or tick trigger. |
| C | conditional | It can fire, but needs a world condition, a reaction, a contact with another ability, or a delivery mutation first. The reason says which. |
| U | unsupported | The element does not match, the delivery is unreachable, or a needed channel is locked. The first reason is recorded. |
| N | not yet validated | Statically possible, but the castable is a cinematic shot whose presentation under mutation has not been validated. Never reported as supported. |

## Totals

| | Count |
|---|---:|
| Castables | 423 (0 excluded: every ability, buff and summon in the shipped preset sources has a genome; the catalog's 11 moves and 7 archived entries are not castables) |
| Castables with at least one S or C modifier | 400 |
| Cells | 19,458 |
| Supported | 185 |
| Conditional | 1,090 |
| Unsupported | 18,169 |
| Not yet validated | 14 |

Of the unsupported cells:

- 17,890 are element mismatches. This is expected: an intrinsic modifier rides only on its own element, and a reactive one on two to three related elements.
- 178 are locked channels.
- 101 are unreachable deliveries.

The 23 castables with no S or C cell are:

- 20 cinematic shots (`vfx-shots`, `vfx-shots-2`). Their delivery, spatial, kinetic, targeting and control channels are locked, so most modifiers are U, and the rest are N.
- 2 player-driven summons (`handcast/drone`, `handcast/monowheel`).
- 1 self buff (`linear-ext/fire`).

| By delivery | projectile 102 · field 205 · pulse 53 · beam 55 · construct 3 · aura 3 · summon 2 |
|---|---|
| By runtime | live 403 · cinematic 20 |

## Per modifier

Validation runs through a different path: every modifier is proven to fire on at least one shipped castable by its [probe](SIGNATURE-MUTATIONS.md). The matrix shows how widely each one applies.

| Modifier | Family | Kind | S | C | U | N |
|---|---|---|---:|---:|---:|---:|
| Rune Amplifier `arcane/rune-amplifier` | resonant-evolution | intrinsic | 0 | 19 | 404 | 0 |
| Spell Weave `arcane/spell-weave` | transmutation | reactive | 0 | 54 | 367 | 2 |
| Hemophage `blood/hemophage` | absorption | reactive | 49 | 0 | 373 | 1 |
| Sanguine Apotheosis `blood/sanguine-apotheosis` | ascension | intrinsic | 13 | 3 | 407 | 0 |
| Orbital Capture `cosmic/orbital-capture` | kinetic-adaptation | intrinsic | 6 | 2 | 415 | 0 |
| Stellar Ignition `cosmic/stellar-ignition` | ascension | reactive | 0 | 53 | 370 | 0 |
| Facet Split `crystal/facet-split` | bifurcation | intrinsic | 5 | 1 | 417 | 0 |
| Harmonic Lattice `crystal/harmonic-lattice` | resonant-evolution | reactive | 0 | 58 | 362 | 3 |
| Ballast Roll `earth/ballast-roll` | phase-shift | intrinsic | 8 | 2 | 413 | 0 |
| Mudslide `earth/mudslide` | kinetic-adaptation | reactive | 0 | 28 | 395 | 0 |
| Fuel Draft `fire/fuel-draft` | absorption | reactive | 0 | 53 | 370 | 0 |
| Ignition Front `fire/ignition-front` | delivery-metamorphosis | intrinsic | 0 | 4 | 419 | 0 |
| Kinetic Bulwark `force/kinetic-bulwark` | delivery-metamorphosis | intrinsic | 7 | 11 | 405 | 0 |
| Overpressure `force/overpressure` | ascension | reactive | 0 | 54 | 369 | 0 |
| Hygroscopic Bloom `frost/hygroscopic-bloom` | adaptive-persistence | reactive | 0 | 35 | 388 | 0 |
| Rime Dendrite `frost/rime-dendrite` | morphogenesis | intrinsic | 8 | 1 | 414 | 0 |
| Accretion Merge `gravity/accretion-merge` | fusion | reactive | 0 | 52 | 371 | 0 |
| Lensing Topology `gravity/lensing-topology` | morphogenesis | intrinsic | 11 | 7 | 405 | 0 |
| Absolution `holy/absolution` | reversal | reactive | 0 | 35 | 388 | 0 |
| Consecration Chorus `holy/consecration-chorus` | resonant-evolution | intrinsic | 0 | 16 | 406 | 1 |
| Mirror Decoys `illusion/mirror-decoys` | bifurcation | intrinsic | 5 | 2 | 416 | 0 |
| Misdirection `illusion/misdirection` | targeting-adaptation | reactive | 0 | 34 | 388 | 1 |
| Lens Focus `light/lens-focus` | morphogenesis | reactive | 0 | 25 | 398 | 0 |
| Sightline Lock `light/sightline-lock` | targeting-adaptation | intrinsic | 5 | 14 | 404 | 0 |
| Ricochet `motion/ricochet` | reversal | reactive | 0 | 31 | 392 | 0 |
| Terminal Velocity `motion/terminal-velocity` | ascension | intrinsic | 8 | 10 | 405 | 0 |
| Rootbound Anchor `nature/rootbound-anchor` | adaptive-persistence | intrinsic | 0 | 9 | 414 | 0 |
| Symbiosis `nature/symbiosis` | fusion | reactive | 0 | 70 | 353 | 0 |
| Corrosive Decay `poison/corrosive-decay` | degradation | intrinsic | 15 | 2 | 406 | 0 |
| Miasma `poison/miasma` | transmutation | reactive | 0 | 51 | 367 | 5 |
| Umbral Siphon `shadow/umbral-siphon` | absorption | reactive | 0 | 33 | 390 | 0 |
| Umbral Slip `shadow/umbral-slip` | phase-shift | intrinsic | 0 | 16 | 407 | 0 |
| Echo Choir `sound/echo-choir` | recursive-manifestation | reactive | 0 | 39 | 384 | 0 |
| Standing Wave `sound/standing-wave` | delivery-metamorphosis | intrinsic | 7 | 3 | 413 | 0 |
| Arc Relay `storm/arc-relay` | recursive-manifestation | intrinsic | 7 | 2 | 414 | 0 |
| Leader Fork `storm/leader-fork` | bifurcation | reactive | 0 | 18 | 405 | 0 |
| Drone Fabrication `tech/drone-fabrication` | recursive-manifestation | reactive | 0 | 32 | 391 | 0 |
| Smart Seeker `tech/smart-seeker` | targeting-adaptation | intrinsic | 5 | 11 | 407 | 0 |
| Rewind Loop `time/rewind-loop` | adaptive-persistence | intrinsic | 14 | 3 | 405 | 1 |
| Temporal Decay `time/temporal-decay` | degradation | reactive | 0 | 34 | 389 | 0 |
| Entropic Sink `void/entropic-sink` | degradation | reactive | 0 | 52 | 371 | 0 |
| Hollow Conversion `void/hollow-conversion` | transmutation | intrinsic | 0 | 17 | 406 | 0 |
| Confluence `water/confluence` | fusion | reactive | 0 | 52 | 371 | 0 |
| Undertow Recall `water/undertow-recall` | reversal | intrinsic | 5 | 4 | 414 | 0 |
| Carrier Current `wind/carrier-current` | transmutation | reactive | 0 | 35 | 388 | 0 |
| Shear Vortex `wind/shear-vortex` | kinetic-adaptation | intrinsic | 7 | 3 | 413 | 0 |

## What the static matrix does not prove

S and C are **static** results. A conditional cell becomes a mutation only if the condition actually occurs. Probes exercise one carrier per modifier, not all 1,275 S and C cells. In the Lab, choosing a cell and pressing **Load in the Lab** runs that exact pair.

![Compatibility view](evidence/lab-compatibility.jpg)
