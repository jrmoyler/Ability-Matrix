# Elemental territories

The authoring source is `packs/sandbox/src/sovereignty/catalog.js`. Each entry uses its ontology ID with the prefix `domain/`. Formation takes half the cast price rounded up in 60 Hz ticks. Each reserve covers one full active duration unless spent on repair. The owner may lose control while the original cast attribution remains intact. Activation requires a valid host request and enough resources. All entries are contestable.

Values below are authored inputs before overlap. An asterisk marks an elemental affinity filter. A cost tuple lists activation, upkeep per tick and active ticks. Anchor integrity initially equals domain integrity.

| Element | Signature | Family | Boundary | Conflict | Cost | Integrity | Anchor |
|---|---|---|---|---|---|---|---|
| fire | Kiln of the Second Sun | elemental | cone · static | reinforce | 32 / 2 / 420 | 85 | Yes |
| frost | Whitewater Lock | environmental | terrain · expand | contest | 29 / 1 / 480 | 75 | Yes |
| storm | The Return Circuit | reaction | corridor · rotate | reinforce | 36 / 2 / 360 | 72 | Yes |
| water | Tide Exchange | kinetic | capsule · static | coexist | 26 / 1 / 540 | 92 | No |
| earth | Palisade of Strata | sanctuary | box · static | suppress | 40 / 2 / 480 | 155 | Yes |
| crystal | Prism Parliament | refraction | polygon · static | contest | 34 / 2 / 420 | 65 | Yes |
| wind | Leeward Passage | kinetic | corridor · static | reinforce | 24 / 1 / 330 | 66 | No |
| sound | Chamber of Unison | resonance | hemisphere · follow | reinforce | 28 / 2 / 360 | 77 | No |
| nature | Rainroot Covenant | environmental | terrain · static | reinforce | 37 / 2 / 570 | 116 | Yes |
| poison | The Narrowing Lung | entropy | cylinder · contract | contest | 31 / 2 / 450 | 73 | No |
| light | Dawn Aperture | amplification | cone · rotate | suppress | 33 / 2 / 420 | 80 | Yes |
| holy | House of Reprieve | sanctuary | ring · static | neutralize | 42 / 3 / 360 | 110 | Yes |
| cosmic | Twin Horizons | spatial-fold | composite · static | coexist | 45 / 3 / 330 | 82 | Yes |
| gravity | Oblique Meridian | gravitational | sphere · static | contest | 39 / 3 / 420 | 98 | Yes |
| shadow | Wandering Blind | suppression | capsule · follow | suppress | 32 / 2 / 360 | 71 | No |
| void | The Unwritten Interval | suppression | ring · static | suppress | 48 / 3 / 300 | 70 | Yes |
| blood | Vein Toll | entropy | polygon · static | contest | 30 / 2 / 390 | 96 | No |
| arcane | Chrysalis Archive | mutation | hemisphere · static | reinforce | 38 / 2 / 510 | 83 | Yes |
| illusion | Hall of the False Bearing | refraction | box · rotate | neutralize | 35 / 2 / 390 | 75 | No |
| time | Minute Escrow | temporal | cylinder · follow | contest | 43 / 3 / 330 | 81 | No |
| motion | Relay of Footfalls | amplification | capsule · expand | reinforce | 26 / 1 / 390 | 72 | No |
| tech | Interlock Bastion | sovereign | box · static | suppress | 46 / 3 / 360 | 123 | Yes |
| force | Pressure Senate | sovereign | polygon · rotate | contest | 47 / 3 / 390 | 135 | Yes |

## Kiln of the Second Sun

ally elementalAmplification\* 1.36 · all reactionThreshold 0.78 · all environmentalDeposition 0.22 · enemy movementSpeed 0.92

Flank the narrow end and break the kiln. Rival reactions can exploit the same heat.

## Whitewater Lock

enemy acceleration 0.59 · enemy movementSpeed 0.72 · all environmentalDeposition 0.19 · ally damageMitigation 0.1

Press the lock before the ice spreads. Keep acceleration in reserve.

## The Return Circuit

all reactionThreshold 0.55 · ally projectileVelocity 1.34 · ally elementalAmplification\* 1.25 · ally movementSpeed 1.12

Cut across the short axis after the conductor sweeps by.

## Tide Exchange

ally movementSpeed 1.23 · enemy projectileVelocity 0.72 · ally resourceConsumption 0.89

Approach across the current and contest on foot.

## Palisade of Strata

ally damageMitigation 0.31 · all movementSpeed 0.86 · ally elementalResistance 0.83

Withdraw to make defenders leave cover or attack the exposed central support.

## Prism Parliament

enemy projectileSteering 0.9 · ally damageMitigation 0.16 · ally visibility 1.2

Close to contact distance so incoming fire has less time to bend.

## Leeward Passage

all acceleration 1.4 · ally movementSpeed 1.34 · all projectileVelocity 1.24

Use the shared acceleration and fire down the passage.

## Chamber of Unison

ally resourceRegeneration 1.37 · ally elementalAmplification\* 1.31 · ally movementSpeed 1.11

Separate the chorus by drawing its moving center away.

## Rainroot Covenant

ally resourceRegeneration 1.24 · all environmentalDeposition 0.26 · ally damageMitigation 0.18 · enemy movementSpeed 0.88

Uproot the stationary well before support arrives.

## The Narrowing Lung

enemy resourceRegeneration 0.62 · enemy mutationStability 0.7 · enemy statusDuration 1.28 · enemy movementSpeed 0.86

Retreat with the shrinking edge and delay long transformations.

## Dawn Aperture

ally targetAcquisition 1.38 · ally visibility 1.5 · ally elementalAmplification\* 1.43 · ally movementSpeed 1.08

Shadow the moving blind side and strike the aperture.

## House of Reprieve

ally damageMitigation 0.27 · ally statusDuration 0.63 · ally healingEligibility true

Enter the unprotected central court to challenge the anchor.

## Twin Horizons

ally spatialTraversal true · ally movementSpeed 1.19 · all gravityVector [0,2,0]

Control the far shore or hold the gap between shores.

## Oblique Meridian

all gravityVector [3,-4,0] · enemy projectileVelocity 0.58 · enemy movementSpeed 0.78

Fight from the upfield edge and use the lateral drift to exit.

## Wandering Blind

enemy visibility 0.52 · enemy targetAcquisition 0.65 · ally damageMitigation 0.12 · ally movementSpeed 1.18

Disengage from the carrier before reacquiring targets.

## The Unwritten Interval

all reactionInhibition true · enemy mutationEligibility false · enemy movementSpeed 0.82 · enemy elementalSuppression 0.71

Cross the dead band with an unmodified cast and break the core.

## Vein Toll

enemy healingEligibility false · enemy resourceConsumption 1.28 · enemy movementSpeed 0.89

Exit through a side before spending recovery resources.

## Chrysalis Archive

ally mutationStability 1.34 · ally mutationEligibility true · ally resourceConsumption 0.83 · ally damageMitigation 0.14

Contest the archive before the next mutation window.

## Hall of the False Bearing

enemy projectileSteering -1.24 · enemy targetAcquisition 0.57 · ally movementSpeed 1.16

Attack along the short face to minimize bearing error.

## Minute Escrow

enemy localTime 0.68 · ally localTime 1.19 · enemy movementSpeed 0.77 · ally resourceConsumption 1.14

Force the carrier to pay the surcharge until the escrow ends.

## Relay of Footfalls

ally movementSpeed 1.29 · ally acceleration 1.45 · enemy elementalExposure 1.13

Cross perpendicular to the relay before the lanes widen.

## Interlock Bastion

enemy abilityEligibility\* false · ally damageMitigation 0.22 · ally resourceRegeneration 1.16 · enemy movementSpeed 0.81

Switch away from tech and assault the controller.

## Pressure Senate

enemy gravityVector [0,-3,-2] · ally damageMitigation 0.24 · enemy movementSpeed 0.85 · ally projectileVelocity 1.21

Enter between rotating corners and take control before firing.
