# Lens Well — `codex/lensewell`
Crystal · zone · range 2–18 m · circle 4.45 m · ≈3.0 s on screen (≈0.6 s travel at 22 m/s for a 12 m cast + 1.15 impact + 1.25 fade)

## Read in one line
A dark crystal tumbles on an arc from the hand into the circle; a faceted crystal lens surfaces in a dark well and a bezel of crystals breaks the floor round it, leaning in while the lens fills with light from its rim and the circle is drawn in; then the lens fires a tall twisting column of violet glare, the bezel is thrown back, and the column thins to a thread and lifts off while the crystal cools and sinks.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.60 | Anticipation / travel | Hand flare. A 1.1 m lit dark-violet crystal tumbles (9 rad/s) on a 1.6 m arc from the hand to the circle, shedding sparks. The dark well opens to 35 % under the circle; the bezel tips (15 %) break the floor. |
| ≈0.60 | Impact — the drink | The lens (0.6 R, 0.5 m dome, twelve facets) surfaces in 0.25 s; eleven crystals (1.7 m ± 35 %) break the floor at 0.84 R (0.03 s stagger), each throwing chips, and lean in 0.4 rad over the lens as it fills. The lens fills with violet light from its rim to its apex; streaks and motes (150/s) are drawn in across the near-black well. Shake 0.5, small flash, scorch residue, dust ring. Bodies struck and dragged in (unchanged). |
| ≈1.18 | The column | At impact clock 0.5 the column fires: 5.2 m, sheath 1.0 m (punching to 1.45× and settling), core 0.3 m, shooting up in 0.14 s (outExpo); twisting and rippling, glare streaming up it. The bezel is thrown back 0.55 rad (outBack 0.25 s), 34 chips blow up the column, the floor cracks under the lens and a caustic net crawls over the well. Shake 0.4, light punch 16. |
| 1.2–2.4 | Linger | The column thins by 60 %; the lens cools to dark crystal with lit seams; the caustics cool. |
| 2.3–3.0 | Exit | By fade 1.55 the column lifts off the lens and burns out upward; from 1.55 the lens and bezel sink into the floor; the well breaks up from the rim from 1.5; the scorch and crack stay 4.5 s. |

## Layers
1. Lens — `createLensWellLensGeometry` (`assets/codex/LensWellSignatureGeometry.js`: faceted convex lens in a bezel lip), `createLensWellCrystalMaterial(true)` (MeshStandard dark violet crystal #1c0b44, rough 0.12, patched: light fills from the rim to the apex along deep violet → violet → lilac → white at tips only, caustic flecks, fresnel), `LAYER.WORLD`, shadows.
2. Bezel — `createLensWellShardGeometry` (six-sided crystal with a twin), InstancedMesh ≤16, same crystal material filling from the foot.
3. Seed — the shard geometry thrown in travel, same material.
4. Column — `createLensWellColumnGeometry` carrier reshaped in `createLensWellColumnMaterial`'s vertex shader (flared foot, taper, twist, travelling ripple); sheath mode falls to the deep stop at its silhouette, core mode pale lilac to white on the axis; additive, `LAYER.VFX`.
5. Well — `createLensWellWellMaterial`: filled near-black violet disc, inward streaks while drinking, caustic net after the fire, hot lip, erodes.
6. Decals — dark SCORCH residue (was a pale frost disc), dust-ring telegraph and shock, CRACK under the lens when it fires.
7. Particles — inward motes and dust, sparks off the seed, glare streaks up the column, crystal chips.
8. World — shake on the beat and on the fire, light punches, aftershock.
Off by default (sliders kept): template body, lens-warp, voice, field, pieces, obelisk rig.

## Signature
The inhale and the exhale: crystals lean in over a lens that visibly fills from its rim while the floor is drawn into it, then the stored light leaves as one tall column and throws the crystals back.

## Palette
core #f2eaff, pale #b896ff, body #6a36e6, deep #1e0758 / crystal #1c0b44 / void #07040f

## Gameplay
Unchanged: `handlesOwnHits`, commit hit on the beat within max(zoneRadius, hitRadius), blow `in`, carry `in`, glassed mark. The column's firing time (`columnAt`) is presentation only.
