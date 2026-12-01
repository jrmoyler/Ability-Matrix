# Magnetar Volley — `codex/magnetar`
Cosmic · line · range 2–18 m · ≈2.75 s on screen at 8 m (≈0.25 s travel + 1.25 s impact + 1.25 s fade)

## Read in one line
Dense seeds leave the hand in braided pairs on high arcs. Each pair splits to its two strike points either side of the line and lands as its parts are struck, staggered down the line. Each seed bursts into a magnetar: a near-black crusted core with magenta fractures and a hot limb, twin polar flares with a hot spine and dark plum gas, dipole field lines with light running pole to pole, and its field pattern burned into the floor. The flare axes sweep like lighthouses, then the flares gutter out and the cores collapse.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.25 | Anticipation / travel | A flare at the hand. Pairs of seed cores (0.14 m) leave together, braiding ±0.28 m twice per flight, on arcs 2.2 m high to their strike points. Each leaves a trail, hot at the head and magenta behind, cooling to plum. Sparks come off the seeds. |
| per pair | Impact (landing) | A seed lands on the frame its part is struck (the hit path decides; the visual follows). There is a small magenta and plum burst, sparks fired both ways along the flare axis, a small punch and light. The core swells in 0.12 s with an overshoot, flares and field grow, and the floor burn spreads in 0.25 s. The near pair is 0.7× the size of the far pair. |
| 0.25–1.5 | Linger | Each flare axis leans 0.45 rad outward from the line and sweeps ±1.1 rad round that lean at 1.8 rad/s. The flares flicker in length, light runs along the field lines and the crust turns. The dipole filings on the floor turn with the axis and cool from magenta to plum. Arc trails fade over 0.4 s. |
| 1.5–2.1 | Collapse | From fade 1.2 the flares gutter out, the field draws in and fades, and the cores flash and shrink to nothing by fade 1.7. |
| 2.1–2.75 | Exit | The floor burns fade out from fade 1.5 to 2. A faint residue stain stays at the end. |

## Layers
1. Cores and seed heads: `assets/codex/MagnetarVolleySignatureGeometry.js` (`createMagnetarCoreGeometry`) is an icosphere carrier pushed into crust plates and pressed into fracture valleys (`aCrack`). Material: `createMagnetarCoreMaterial` (opaque, sun-lit, glossy crust #12030d / #3a0f2c, magenta #f155b7 only in the fractures, hot limb #ffe3f4). Instanced on LAYER.SHAPED with shadows.
2. Paired flares: `createMagnetarJetGeometry` is two flared lathes back to back. `createMagnetarJetMaterial` uses normal blending, so the plum #3a0429 gas edges darken the scene. Magenta and hot colour sit only on the axis spine, with streaks scrolling outward. Normals use the inverse transpose because the flares are scaled unevenly.
3. Field: `createMagnetarFieldGeometry` draws r = L sin²θ dipole loops (two shells × six azimuths) as thin tubes. `createMagnetarFieldMaterial` is additive and mostly plum, with packets of magenta running pole to pole.
4. Floor: `createMagnetarFloorMaterial`, one instanced disc per magnetar. It is a filled dark burn (#07020a / #1e0a1c) with the dipole's own filings pattern (r³/y² constant) along the flare axis, turning as the axis sweeps.
5. Arcs: `createMagnetarArcGeometry` is a ribbon strip bent onto each seed's braided ballistic arc in the vertex shader (`createMagnetarArcMaterial`).
6. Particles and world: seed sparks, axis sparks on landing, landing bursts, punches and light, a 0.05 flash tint, and the residue stain.

Turned down in the config: body (the curtains that stood round the caster and hid him), voice, lens, template field, detail pieces, rig, template ribbon and scar, wake discs, burst shell, arc decal, shock ring, aftershock dust ring and shed rates. No layer starts at the caster; the near pair leans away from the line.

## Signature
Paired neutron stars with twin polar flares that sweep like lighthouses over their own field lines burned into the floor.

## Palette
core #ffe3f4 (flare spine and limb only) · body #f155b7 (fractures, spine, field packets) · deep #3a0429 plum gas · crust #12030d / #3a0f2c · burn #07020a

## Gameplay
Unchanged. Parts strike in pairs either side of the line as the head passes (`part`), and the rest strike on the beat. Bodies are thrown by the bolt (`bolt`).
