# Lattice Flare — `codex/latticeflare`
Light · zone · range 2–18 m · circle 4.2 m · ≈2.9 s on screen (≈0.5 s travel at 28 m/s for a 12 m cast + 1.05 impact + 1.25 fade)

## Read in one line
Two files of small gilt posts spring out of the floor from the hand to the circle; on the beat a ring of eight gilt posts stands up round the circle, cross-braced bars lock between them into a lattice, and every post's crown of flare petals bursts open; the lattice leans outward as it blooms, the light drains down the posts and the pool of light under it cools to deep amber; then the lattice folds its petals and sinks.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.50 | Anticipation / travel | Hand flare and sparks. Seven 1.3 m gilt stakes spring up (outBack 0.12 s) in two staggered files 1.3 m either side of the aim, from 2.6 m past the hand to the circle, each throwing sparks, standing 0.3 s and sinking. In the circle the post tips (22 %) break the floor and a faint pool of light opens to 35 %. |
| ≈0.50 | Impact | Eight faceted gilt posts (3.3 m ± 16 %, 0.38 m thick) stand at 0.74 R in 0.2 s (0.025 s stagger). Bay by bay, two cross-braces and a top bar (0.15 m) lock between neighbouring posts (0.16 s each). At +0.12 s the six-petal crowns burst open to 1.2 rad in 0.3 s (outBack), 26 sparks off each; a filled band of light rolls out across the pool in 0.55 s. Shake 0.39, light punch, flash 0.08, scorch residue. Bodies thrown outward (unchanged). |
| 0.5–2.0 | Linger — the bloom | The lattice leans 0.3 rad outward; crowns turn (0.6 rad/s) and shed motes (70/s); the light drains down the posts from the tip over 1.9 s (a brighter fill line moving down), the bars keep a little more and the petals keep the most. The pool cools from gold to deep amber. |
| 2.1–2.9 | Exit | From fade 1.5 the petals fold and the lattice sinks into the floor (inCubic); the pool breaks up from the rim from fade 1.7; the scorch stays 4.5 s. |

## Layers
1. Posts — `createLatticeFlareColumnGeometry` (`assets/codex/LatticeFlareSignatureGeometry.js`: six-sided gilt post with three raised collars, flared foot, finial, `aHeat` at the joints), InstancedMesh ≤12, `createLatticeFlareGiltMaterial` (MeshStandard dark gilt #3a2608, metal 0.65, patched: light inside below a draining fill level along deep amber → gold → pale gold → white at joints only, gold fresnel), `LAYER.WORLD`, shadows.
2. Bars — `createLatticeFlareStrutGeometry` (knuckled four-sided bar), InstancedMesh ≤36, posed each frame between the posed posts (so they lean with them).
3. Crowns — `createLatticeFlareBladeGeometry` (faceted kite-section petal with a spine), InstancedMesh ≤96, hinged at each post top and opened on the CPU.
4. Travel stakes — post geometry, InstancedMesh ≤12.
5. Pool — `createLatticeFlareFloorMaterial`: filled disc, warm gold centre → deep amber → near-black rim, faint etched lattice, hot spot under each post, the bloom wave, cools and erodes.
6. Decals — template SCORCH residue, faint shock ring, dust-ring telegraph and aftershock.
7. Particles — additive spark streaks (stakes, crowns), motes off the crowns and marked bodies, dark amber dust, chips.
8. World — shake, light punch, aftershock thud.
Off by default (sliders kept): template body, lens, voice, field, pieces, wire-tower rig.

## Signature
The bloom: a closed gilt lattice whose crowns burst open together and whose whole frame then leans outward like a flower opening, while its light drains down into the floor.

## Palette
core #fff1c4, pale #ffc23a, body #e08c10, deep #4a1e02 / gilt #3a2608 / burnt #120a03

## Gameplay
Unchanged: `handlesOwnHits`, commit hit on the beat within max(zoneRadius, hitRadius), blow `out`, no carry, seared mark.
