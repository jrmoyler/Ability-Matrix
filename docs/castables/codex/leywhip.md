# Ley Whip — `codex/leywhip`
Arcane · line · range 2–18 m · hit radius 1.15 m · ≈2.75 s on screen at 8 m (≈0.25 s travel + 1.25 s impact + 1.25 s fade)

## Read in one line
A whip made of a ley line: a braided indigo cord with glowing blue seams leaves the hand and lashes down the line in an overhead arc. The floor splits open behind its tip, and every metre a crack runs out sideways, heaving up plates of dark stone. At the end the cord slams flat and its tip cracks sideways. It lies writhing in the split while ley pulses run out along the cracks, then sinks, the slabs settle back and the fissure seals.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.25 | Anticipation / travel | A flare at the hand. The cord (radius 0.17 m tapering to 0.05 m) arcs 1.35 m over the line with a ripple running to the tip, which rides 0.45 m off the floor at the head and throws sparks back. Behind the tip the ley path cracks open along a snaking line (±0.75 m, 4.2 m wavelength). Each time the head passes a 1.05 m mark a crack runs out sideways (up to 2.8 m, slanted 0.2–0.7 rad away from the caster) in 0.22 s. Dust is thrown along it and two dark slabs heave up beside it (0.28 m, tipped 0.42 rad). Hits land as the head passes, as before. |
| ≈0.25 | Impact (the crack) | The cord slams flat into the split in 0.1 s and its braid flashes pale. The tip cracks sideways (±1.2 m, dying over 0.22 s) in a fan of sideways sparks, with a small dark-blue burst, a camera punch and a light punch. Three more cracks fan out from the tip. |
| 0.25–1.5 | Linger | The cord lies in the split and writhes (0.09 m crawl). Ley pulses run down the braid and out along every crack. Seams cool from white-hot through pale and body blue to deep indigo over about 1.1 s. Slabs wobble, then settle back by 35 %. Motes rise off the open seams. |
| 1.5–2.0 | Sink | From fade 1.1 the cord is eaten into the crack behind a hot edge and is gone by fade 1.55. Slabs sink back from fade 1.25. |
| 2.0–2.75 | Exit | From fade 1.55 the fissure seals: the seams go out and the darkened bed fades. A faint residue stain stays at the end. |

## Layers
1. Cord: `assets/codex/LeyWhipSignatureGeometry.js` (`createLeyWhipCordGeometry`) is a 72 × 10 tapered tube rebuilt each frame along the whip curve. Material: `createLeyWhipCordMaterial` (opaque, sun-lit, deep indigo sheath #05082a / #1a2370, braided seams #5f70f2, pulses and tip #d5dbff). It sits on LAYER.SHAPED and casts a shadow. `createLeyWhipHaloMaterial` adds a soft additive shell 0.1 m out.
2. Fissure: `createLeyWhipFissureMaterial`, a floor plane over the strip. It draws a filled dark heaved bed (#03040e / #121733), the main crack along the snaking path, and up to 20 jagged sideways cracks (uniform arrays filled from per-crack dice). Seams follow a four-stop ramp: deep #05082a → body #5f70f2 → pale #d5dbff → hot white (HDR only at the fresh tip). Pulses run out along the cracks.
3. Slabs: `createLeyWhipSlabGeometry` is an irregular chipped plate. Up to 40 are instanced, lit dark stone (#07080f / #252a40) that casts and receives shadows. Broken edges are lit from below by the ley light and cool with the seams.
4. Particles: tip sparks in flight, the sideways crack-spark fan, dust and chips as each crack runs out, and motes off the seams.
5. World: crack punch and light, beat punch, a 0.05 flash tint, the residue stain at the end and the aftershock thud.

Turned down in the config: body, voice, lens, template field, detail pieces, rig, template ribbon and scar, wake discs, burst shell, arc decal (`shockRadius` 0), shock ring, aftershock dust ring (`aftershockRadius` 0) and shed rates.

## Signature
A ley-line whip that cracks the floor sideways and heaves it up as it lashes.

## Palette
core #ffffff (crack tip only) · tint #d5dbff · body #5f70f2 · deep #05082a cord / #03040e bed · stone #252a40 / #07080f

## Gameplay
Unchanged. Hits land as the head passes (`travel`), within hitRadius, and bodies are thrown sideways (`side`, slice).
