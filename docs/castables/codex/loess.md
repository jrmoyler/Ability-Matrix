# Loess Curtain — `codex/loess`
Earth · line · range 2–18 m · no zone · ≈ 2.9 s on screen (≈0.64 s travel at 20.4 m/s for a 13 m cast + 1.05 impact + 1.25 fade)

## Read in one line
A wall of windblown silt 5.6 m wide and 3.3 m tall rises a couple of metres in front of the caster. It runs down the line with a heavy dark hem and a top boiling into billows, and lays a lit dune of silt behind it. On the beat it snaps round one end and slams down over the group, a heap of silt piles up where it lands, and dust smokes off the buried line until the drift sinks back into the floor.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.25 | Anticipation | A flare of sparks leaves the hand. Once the front is past 1.1 m, the curtain rises over 0.24 s at 2.2 m in front of the caster. It never stands over them. |
| 0.00–0.64 | Travel | The curtain rides the hit front, turned 0.35 rad off square and swinging across as it runs. It is shallowly pleated and bellied forward 0.6 m, with silt boiling up through it. The hem is dark (#1b120a), the body ochre (#6a4a2d) and the sunlit billows pale (#b0916c to #e2d0b2), with a top of two rows of rounded billows and ragged ends. A second, looser wall stands 1.1 m behind it, giving the haboob depth. The hem rolls forward and frays into dust that hugs the floor. From 3.4 m out (never under the caster) a field of small dunes is laid behind it: lit and shadow-casting, 0.3–0.8 m tall, of varied size and spacing, set off left and right of the line with bare floor between, each with its own slip face, ripples turned its own way and clumped, grainy silt colour. |
| ≈0.64 | Impact | The template beat: shake, a small flash, a light punch, 51 lit fragments and a 34-puff dust roll, with an earth residue decal. The dust-ring decal is off (`shockRadius` 0). |
| 0.64–1.2 | Snap and slam | The curtain whips 1.15 rad round its hinge end (outBack, 0.2 s) as a crack ripple runs across it. It then tips over over 0.5 s and turns to settling dust. A heap of silt piles up under it (outBack, 0.3 s): about 3 m across and 1.5 m tall at the defaults, lopsided, rippled and lit. On the slam there is a second shake, a light punch and 70 dust puffs rolled out from the group. |
| 1.2–2.2 | Linger | The drift and heap settle (slump to 0.78). A dust pall smokes up off both, grains slip down the heap's flanks, and the silt stain of the template field stays under it all. |
| 2.2–2.9 | Exit | From 1.5 of fade progress the drift and heap sink into the floor, and the aftershock thuds. |

## Layers
1. Curtain (front wall and a second wall `curtainDepth` behind it): `createLoessCurtainGeometry` (`assets/codex/LoessCurtainSignatureGeometry.js`) with `createLoessCurtainSheetMaterial`. The vertex stage handles the hem-standing wall, pleats, belly, billowed top, crack ripple, tip-over and yaw about the hinge, with finite-difference normals. The fragment stage draws silt rolls lit through noise-bent normals, a dark hem to pale billow ramp, grain speckle, a ragged top and ends, and a fade as it falls. Normal blending, `LAYER.VFX`.
2. Drift: `createLoessRidgeGeometry` with `createLoessDriftMaterial`, a MeshStandardMaterial patched to lay it down progressively, settle and sink, and to resolve its ramp-coded colour attribute against live colours with clump and grain noise. It has its own depth material for shadows and sits on `LAYER.SHAPED`, cast and received.
3. Heap: `createLoessMoundGeometry`, using the same material, piled up by scale at the target.
4. Particles: SMOKE hem dust, slam dust and pall, lit CHIP grains trickling down the heap, and the template shed recoloured to silt.
5. Engine: the template ground field (silt stain, opacity 0.45), an earth residue decal, the dust ring and the aftershock, plus shake, flash and light.

The template shear placement, voice, rig, pieces, ribbon, scar, wake cracks and shock ring are off by default through their own keys.

## Signature
A curtain of silt that runs down the line laying a dune behind it, then snaps round one end and slams down, burying the group under a heap.

## Palette
curtain core #e2d0b2, tint #b0916c, body #6a4a2d, deep #1b120a · drift crest #c4a273, body #7d5532, trough #2a190c

## Gameplay
Unchanged. `handlesOwnHits` and its hit timing are untouched. The curtain, drift, heap and slam are presentation only; the slam is only a shake and dust.
