# Null Well — `codex/nullwell`
Void · zone · range 2–18 m · zone radius 4.45 m · ≈3.0 s on screen (≈0.4–0.55 s throw + 1.15 s impact + 1.25 s fade)

## Read in one line
A black bead, pulling motes in behind it, is lobbed over the circle and opens into a null point: a sphere 2 m across that returns no light, with only a thin lensed rim where light is wound in and swallowed. Under it the floor is drunk: a black disc spreads out to the circle's edge behind a band of light being lifted off the floor, threads crawl in across it, and a dark siphon winds up off the floor into the core. Then the null point pinches shut with a knock. The floor stays black. It is not given back.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.5 | Anticipation / travel | A 0.26 m black bead with a violet rim arcs 1.1 m high from the hand to 2.1 m over the eye, dragging motes into itself. A small dark patch starts on the floor under it. |
| ≈0.5 | Impact | Template beat: hits, a shake, a faint flash and a dark residue stain. No burst or shock ring. |
| 0.5–0.85 | Open | The bead swells (outBack, 0.35 s) to a 1.05 m null point. The camera-facing halo of swallowed light (out to 2.3 × the core) crawls inward and dies at the black edge. The cast's light dims while it is open. |
| 0.5–1.75 | Drink | Over 0.6 s the drained disc spreads to 1.05 × the circle. It is black inside, with spiral threads crawling in, and a band of #6d5df0 light runs along the front over a dark skirt. Motes rise off the floor, wind round and climb into the core. The siphon climbs in 0.4 s: a smoky dark column, 1.6 m at the floor and thin at the core, with violet threads spiralling up. The core breathes ±15%. |
| ≈1.75–2.0 | Shut | At 1.25 s after the beat it collapses (inQuad, 0.22 s) to a point. Its rim pinches bright as it goes and the siphon is sucked away. A knock follows (shake, a small light punch) and dust is drawn in across the floor. |
| 2.0–3.0 | Linger / exit | The floor stays drained black, its front cooling to a quarter and its threads slowing. It fades over the last 0.3 s and the residue stain stays. |

## Layers
1. Null point (hero): a sphere with `createNullWellCoreMaterial` on `LAYER.WORLD`, shadow-casting. #020106 everywhere, with a pow-5 rim of #6d5df0 bands that wind inward and a #d9d2ff hairline edge.
2. Swallowed light: `createNullWellHaloMaterial`, a billboard disc set in the vertex stage. Additive log-spiral streaks crawl inward and fall off with distance from the core.
3. Siphon: an open cylinder shaped in the vertex stage (`createNullWellSiphonMaterial`). Dark smoke with violet threads, normal blend.
4. Drained floor: `createNullWellDrainMaterial`. A filled black disc with threads, the lifted-light front and a #0b0918 skirt.
5. Motes: dragged into the bead in flight, and lifted off the floor into the core. Template dust is pulled in along the floor, dark. Residue stain. Marks on the bodies it fells.

Turned off in the config: the funnel body, voice, lens, shared rig, detail pieces, template floor field, burst shell and shock ring (the old grid-faceted funnel and the bright speckled pool). The beat decals are recoloured dark.

## Signature
A hole in the light hanging over the circle, drinking the floor black and shutting without giving it back.

## Palette
core #d9d2ff rim edge · tint #6d5df0 · body #0b0918 skirt · deep #020106 null

## Gameplay
Unchanged. `handlesOwnHits`: everything in the circle is taken once on the beat and drawn inward through the fade. The null point, siphon and drained floor are presentation only.
