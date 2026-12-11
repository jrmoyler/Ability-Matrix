# Mutation families

`families.js` defines 15 families. Each family declares:

- the **channels** it may write; validation rejects a definition that needs any other channel;
- **defaults** for cooldown and maximum applications;
- `validate(params)`: required parameters, with any unread key accepted only if the family's optional-parameter table lists it with a type (scale, ticks, metres, milli, flag, count, topology, delivery, element, channel, source, status mode, deposit); anything else throws *family X has no parameter Y*;
- `apply(subject, params, api)`: the transformation. It goes through `api` for every structural effect: spawning children, fusing, the lineage ceiling, world deposits. The result is `success`, `partial` or a refusal code.

| Family | What it does | Required parameters |
|---|---|---|
| absorption | Takes in energy from a reaction, a struck body or another ability, optionally shifting composition toward the source element; bounded by the root's energy ceiling | `source`, `amount` |
| transmutation | Shifts element composition by a share and re-derives statuses | `to`, `share` |
| bifurcation | Splits one instance into children; damage and energy are divided, not copied | `mode`, `count`, `keep` |
| fusion | Merges two contacting instances into one child with two parents; energy = min(total × (1 − loss), lineage ceiling) | `resultDelivery`, `loss` |
| morphogenesis | Changes spatial form (topology, radius, branches) | `topology`, `radiusScale` |
| delivery-metamorphosis | Changes delivery mechanism along an allowed transition | `to` |
| kinetic-adaptation | Changes speed, curve or acceleration from a world or ability source | `from`, `speedScale`, `curve` (`allowStationary` optional) |
| targeting-adaptation | Homing, retargeting, lure or deflect | `mode` |
| resonant-evolution | Stacking potency gains from allied resonance, capped | `potencyStep` (default 0.15) |
| phase-shift | Changes interaction state: material, ethereal, grounded | `to` |
| recursive-manifestation | Spawns bounded echoes or relays carrying a share of the parent | `childDelivery`, `share` |
| reversal | Reverses direction, effect sign or ownership | `mode` |
| adaptive-persistence | Renews lifetime against an energy cost, up to `maxLifeTicks` | `renewTicks`, `energyCost` |
| degradation | Loses energy and effect over time or to a sink; may terminate below a threshold | `energyLoss` |
| ascension | One charged, once-per-root step change (potency, radius, delivery) | `chargeTicks`, `energyCost` |

## Channels and signatures per family

Generated from the live graph (`FAMILY_DEFINITIONS`, `MUTATION_GRAPH`). Every family has at least two shipped signatures, and every signature's probe passes (see [Signature mutations](SIGNATURE-MUTATIONS.md)).

### absorption

- Channels it may write: elemental, energetic, spatial, effect, presentation
- Defaults: cooldown 10 ticks, max applications 3
- Signatures: Hemophage (`blood/hemophage`), Fuel Draft (`fire/fuel-draft`), Umbral Siphon (`shadow/umbral-siphon`)

### transmutation

- Channels it may write: elemental, effect, presentation
- Defaults: cooldown 30 ticks, max applications 2
- Signatures: Spell Weave (`arcane/spell-weave`), Miasma (`poison/miasma`), Hollow Conversion (`void/hollow-conversion`), Carrier Current (`wind/carrier-current`)

### bifurcation

- Channels it may write: delivery, kinetic, spatial, energetic, effect, targeting, temporal, presentation
- Defaults: cooldown 999 ticks, max applications 1
- Signatures: Facet Split (`crystal/facet-split`), Mirror Decoys (`illusion/mirror-decoys`), Leader Fork (`storm/leader-fork`)

### fusion

- Channels it may write: elemental, delivery, spatial, energetic, effect, presentation
- Defaults: cooldown 999 ticks, max applications 1
- Needs a second (contacted) ability
- Signatures: Accretion Merge (`gravity/accretion-merge`), Symbiosis (`nature/symbiosis`), Confluence (`water/confluence`)

### morphogenesis

- Channels it may write: spatial, effect, kinetic, temporal, presentation
- Defaults: cooldown 30 ticks, max applications 1
- Signatures: Rime Dendrite (`frost/rime-dendrite`), Lensing Topology (`gravity/lensing-topology`), Lens Focus (`light/lens-focus`)

### delivery-metamorphosis

- Channels it may write: delivery, spatial, kinetic, temporal, effect, presentation
- Defaults: cooldown 30 ticks, max applications 1
- Signatures: Ignition Front (`fire/ignition-front`), Kinetic Bulwark (`force/kinetic-bulwark`), Standing Wave (`sound/standing-wave`)

### kinetic-adaptation

- Channels it may write: kinetic, effect, temporal, presentation
- Defaults: cooldown 20 ticks, max applications 2
- Signatures: Orbital Capture (`cosmic/orbital-capture`), Mudslide (`earth/mudslide`), Shear Vortex (`wind/shear-vortex`)

### targeting-adaptation

- Channels it may write: targeting, kinetic, presentation
- Defaults: cooldown 15 ticks, max applications 2
- Signatures: Misdirection (`illusion/misdirection`), Sightline Lock (`light/sightline-lock`), Smart Seeker (`tech/smart-seeker`)

### resonant-evolution

- Channels it may write: effect, energetic, presentation
- Defaults: cooldown 15 ticks, max applications 3
- Signatures: Rune Amplifier (`arcane/rune-amplifier`), Harmonic Lattice (`crystal/harmonic-lattice`), Consecration Chorus (`holy/consecration-chorus`)

### phase-shift

- Channels it may write: control, kinetic, effect, presentation
- Defaults: cooldown 30 ticks, max applications 2
- Signatures: Ballast Roll (`earth/ballast-roll`), Umbral Slip (`shadow/umbral-slip`)

### recursive-manifestation

- Channels it may write: energetic, delivery, spatial, effect, presentation
- Defaults: cooldown 12 ticks, max applications 3
- Signatures: Echo Choir (`sound/echo-choir`), Arc Relay (`storm/arc-relay`), Drone Fabrication (`tech/drone-fabrication`)

### reversal

- Channels it may write: kinetic, effect, control, targeting, presentation
- Defaults: cooldown 30 ticks, max applications 1
- Signatures: Absolution (`holy/absolution`), Ricochet (`motion/ricochet`), Undertow Recall (`water/undertow-recall`)

### adaptive-persistence

- Channels it may write: temporal, energetic, kinetic, spatial, presentation
- Defaults: cooldown 20 ticks, max applications 4
- Signatures: Hygroscopic Bloom (`frost/hygroscopic-bloom`), Rootbound Anchor (`nature/rootbound-anchor`), Rewind Loop (`time/rewind-loop`)

### degradation

- Channels it may write: energetic, effect, spatial, temporal, presentation
- Defaults: cooldown 10 ticks, max applications 4
- Signatures: Corrosive Decay (`poison/corrosive-decay`), Temporal Decay (`time/temporal-decay`), Entropic Sink (`void/entropic-sink`)

### ascension

- Channels it may write: energetic, spatial, effect, delivery, temporal, presentation
- Defaults: cooldown 999 ticks, max applications 1
- Signatures: Sanguine Apotheosis (`blood/sanguine-apotheosis`), Stellar Ignition (`cosmic/stellar-ignition`), Overpressure (`force/overpressure`), Terminal Velocity (`motion/terminal-velocity`)

## Conservation tests

`tests/metamorphosis-signatures.test.mjs` runs one conservation test per family, using that family's probe. Each test checks three things:

- total lineage damage never exceeds `damageAmplification × authored damage`;
- a root's live energy never exceeds `energyCap`;
- lineage depth never exceeds `maxDepth`.

All 15 pass.
