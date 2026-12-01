# Needle Glass — `codex/needleglass`
Crystal · line · range 2–18 m · ≈2.9 s on screen at 13 m (≈0.54 s travel + 1.05 s impact + 1.25 s fade)

## Read in one line
A needle of dark amethyst glass runs out of a hinge at the hand, its point on the head of the line, and crazes the floor to glass beneath it. At the end it drives its point into the ground and swings across on the hinge like a pendulum. At the far stop it shatters: every section hops free and stands up as a shard, and a cluster bursts out where the point was. The shards cool, lean and sink, then crumble.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.54 | Travel | The needle grows out of a back-pointing hinge stone (0.7 m) at the hand in 0.12 s. It has 9 tapering hexagonal sections (0.36 m radius at the hinge down to a point), joined by lit seams, running from the hand (1.35 m) to the head (0.45 m). The point swings ±0.6 m across the line at 9 rad/s. Beneath it a 1.8 m strip of crazed glass is laid (#1a0b33 panes, #8a5af0 seams). Bodies at the head are cut as it passes. |
| ≈0.54 | Impact | The point plunges 0.35 m into the floor in 0.08 s. The template end beat follows (shake 0.5, light punch, 44 chips); the flash is 0.05 and there is no dome. |
| 0.66–1.0 | Swing | Hinged at the hand, the whole needle swings 0.6 rad (`swingShare` × `sweep`) across to the side the blow sweeps, in 0.34 s with a 12 % overshoot. The floor glass follows it as a filled sector. The arrises heat up. |
| ≈1.06 | Shatter | At the far stop it breaks. Each section hops up to 0.9 m and lands standing in 0.24 s as a shard (up to 2.1 m tall, pointed, leaning up to 0.32 rad), and 5 big shards (2.3 m) burst out where the point stopped. 46 glass chips and 30 pale sparks fly, with a crack and frost at the stop, shake 0.32 and light +9. |
| 1.1–2.3 | Linger | The shards cool from white-edged to violet (63 % in 0.6 s). Refracted bands slide across their facets, and they sink 0.28 m while leaning 0.18 rad further. The sheet's seams cool and a cold glint slides across the panes. |
| 2.3–2.9 | Exit | From fade 1.55 every shard crumbles into the floor in chips, and the sheet breaks up pane by pane. The crack and the residue stay. |

## Layers
1. Glass (hero): `createNeedleGlassPrismGeometry` (`assets/codex/NeedleGlassSignatureGeometry.js`), a unit hexagonal prism with `aBary` edge distances. One InstancedMesh of ≤20 (sections, hinge stone, cluster) with per-instance `aTaper` (top radius ÷ root) and `aFresh`.
2. Glass material: `createNeedleGlassGlassMaterial`, a MeshStandard of dark smoky amethyst (#1c0e36, rough 0.08, metal 0.3), opaque, on `LAYER.WORLD`, with shadows through a patched depth material that shares the taper. Its arrises glow on the four-stop violet ramp, refracted bands slide with the view, and there is a pale fresnel.
3. Swept sheet: `createNeedleGlassSheetMaterial`, a ShaderMaterial on a hinge-centred quad. It cuts the strip and then the swept sector, fills it with crazed (Voronoi) dark glass panes with lit seams, and handles cooling and pane-by-pane erosion.
4. Floor: the sheet, the crack and frost at the far stop, and the template residue (toned down).
5. Particles: glass chips (lit CHIP), pale sparks, dust and crumble chips.
6. World: the end beat, plus the shatter shake and light.

Off by default (sliders kept): the template body, lens, voice, rig (the stray white arc), pieces, lavender strip field, ribbon, scar, wake, burst dome and shock ring.

## Signature
A glass pendulum: the needle you watched run the line swings across on its hinge and breaks into the shards that are left standing.

## Palette
core #f4eaff · tint #c9a8ff · body #7a4ae0 · deep #160630 / glass #1c0e36 · sheet #1a0b33 · seams #8a5af0

## Gameplay
Unchanged: `handlesOwnHits`, `WHEN = 'travel'`. Bodies within `hitRadius` of the head are cut as it passes (blow `swing`, sweeping −`sweep`…+`sweep`), and the mark is glassed over. The swing and shatter are presentation after the hits.
