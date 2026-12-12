# Mutation Lab review

Each frame comes from the live Mutation Laboratory simulation with its default seed. The capture script pauses two ticks after the first successful or partial mutation, backing up to the last live frame when the effect ends sooner. The simulation can succeed while its effect remains hard to see. These frames document one moment per probe and leave the Ascendant approvals unchanged.

Run `node tools/capture-mutation-probes.mjs` with Playwright and Chromium installed. Set `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` for external installations. The default output folder is `evidence/mutation-probes`.

| Element | First mutation | Second mutation |
| --- | --- | --- |
| Fire | ![ignition-front](fire-ignition-front.jpg) ignition-front · tick 7 | ![fuel-draft](fire-fuel-draft.jpg) fuel-draft · tick 6 |
| Frost | ![rime-dendrite](frost-rime-dendrite.jpg) rime-dendrite · tick 21 | ![hygroscopic-bloom](frost-hygroscopic-bloom.jpg) hygroscopic-bloom · tick 3 |
| Storm | ![arc-relay](storm-arc-relay.jpg) arc-relay · tick 4 | ![leader-fork](storm-leader-fork.jpg) leader-fork · tick 3 |
| Water | ![undertow-recall](water-undertow-recall.jpg) undertow-recall · tick 17 | ![confluence](water-confluence.jpg) confluence · tick 3 |
| Earth | ![ballast-roll](earth-ballast-roll.jpg) ballast-roll · tick 8 | ![mudslide](earth-mudslide.jpg) mudslide · tick 3 |
| Crystal | ![facet-split](crystal-facet-split.jpg) facet-split · tick 11 | ![harmonic-lattice](crystal-harmonic-lattice.jpg) harmonic-lattice · tick 3 |
| Wind | ![shear-vortex](wind-shear-vortex.jpg) shear-vortex · tick 5 | ![carrier-current](wind-carrier-current.jpg) carrier-current · tick 3 |
| Sound | ![standing-wave](sound-standing-wave.jpg) standing-wave · tick 10 | ![echo-choir](sound-echo-choir.jpg) echo-choir · tick 3 |
| Nature | ![rootbound-anchor](nature-rootbound-anchor.jpg) rootbound-anchor · tick 3 | ![symbiosis](nature-symbiosis.jpg) symbiosis · tick 3 |
| Poison | ![corrosive-decay](poison-corrosive-decay.jpg) corrosive-decay · tick 22 | ![miasma](poison-miasma.jpg) miasma · tick 6 |
| Light | ![sightline-lock](light-sightline-lock.jpg) sightline-lock · tick 5 | ![lens-focus](light-lens-focus.jpg) lens-focus · tick 6 |
| Holy | ![consecration-chorus](holy-consecration-chorus.jpg) consecration-chorus · tick 3 | ![absolution](holy-absolution.jpg) absolution · tick 4 |
| Cosmic | ![orbital-capture](cosmic-orbital-capture.jpg) orbital-capture · tick 20 | ![stellar-ignition](cosmic-stellar-ignition.jpg) stellar-ignition · tick 24 |
| Gravity | ![lensing-topology](gravity-lensing-topology.jpg) lensing-topology · tick 12 | ![accretion-merge](gravity-accretion-merge.jpg) accretion-merge · tick 3 |
| Shadow | ![umbral-slip](shadow-umbral-slip.jpg) umbral-slip · tick 8 | ![umbral-siphon](shadow-umbral-siphon.jpg) umbral-siphon · tick 6 |
| Void | ![hollow-conversion](void-hollow-conversion.jpg) hollow-conversion · tick 3 | ![entropic-sink](void-entropic-sink.jpg) entropic-sink · tick 3 |
| Blood | ![sanguine-apotheosis](blood-sanguine-apotheosis.jpg) sanguine-apotheosis · tick 44 | ![hemophage](blood-hemophage.jpg) hemophage · tick 10 |
| Arcane | ![rune-amplifier](arcane-rune-amplifier.jpg) rune-amplifier · tick 3 | ![spell-weave](arcane-spell-weave.jpg) spell-weave · tick 6 |
| Illusion | ![mirror-decoys](illusion-mirror-decoys.jpg) mirror-decoys · tick 7 | ![misdirection](illusion-misdirection.jpg) misdirection · tick 4 |
| Time | ![rewind-loop](time-rewind-loop.jpg) rewind-loop · tick 10 | ![temporal-decay](time-temporal-decay.jpg) temporal-decay · tick 3 |
| Motion | ![terminal-velocity](motion-terminal-velocity.jpg) terminal-velocity · tick 7 | ![ricochet](motion-ricochet.jpg) ricochet · tick 3 |
| Tech | ![smart-seeker](tech-smart-seeker.jpg) smart-seeker · tick 4 | ![drone-fabrication](tech-drone-fabrication.jpg) drone-fabrication · tick 3 |
| Force | ![kinetic-bulwark](force-kinetic-bulwark.jpg) kinetic-bulwark · tick 21 | ![overpressure](force-overpressure.jpg) overpressure · tick 13 |

## Promethean Ignition

Production sandbox at impact with the water ingredient. The first capture includes the steam particle changes. The second adds local volume attenuation and applies intensity after highlight compression.

| Before volume correction | After volume correction |
| --- | --- |
| ![Steam obscures the player](before.jpg) | ![Flame arches and player visible](after.jpg) |
