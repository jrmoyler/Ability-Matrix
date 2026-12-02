# Katabatic Sheet — `codex/katabatic`
Wind · line · range 2–18 m · no zone · ≈ 2.8 s on screen (≈0.36 s travel at 36.45 m/s for a 13 m cast + 1.15 impact + 1.25 fade)

## Read in one line
Cold fog pours from the fist in a thin tongue. Its 6 m front splits into low, staggered fingers, with billows rolling back over it, driven snow streaking along it and spindrift thrown off its crest, and it bends sideways the further it runs. It piles into the group, throws snow out to both sides, spreads into a low cold pool that keeps creeping on, and leaves the strip it crossed frosted with wind-combed rime.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.16 | Anticipation | A spray of sparks and motes leaves the hand. The slab rises off the fist (`slabGrow`). |
| 0.00–0.36 | Travel | The slab's head rides the hit front. It is a low transverse roll 1.2 m tall and 6 m wide, its 2.4 m nose curling forward and down, standing above a long body 0.6× its height; billows roll back over its top that thins to a 0.14× tail starting 1.4 m ahead of the caster. The leading fingers reach different distances. Gaps open through the core and loose fog thins out where each finger touches the ground. The mass is deep slate (#061318) in the folds and at the base, cold teal (#2f5f6c) in the puffs and pale ice (#b4d2da) on the sunlit tops, with a soft frost band along the crest. Fine driven-snow streaks race back along it. The sheet bends sideways by up to 1.7 m at the far end. Snow streamers trail back and out off the crest, and pale cold mist rolls off the nose along the floor. Rime lands behind the head as it passes. |
| ≈0.36 | Impact | The head piles into the group: shake, a small flash and a light punch. 220 snow streaks are sprayed out to both sides, a dark residue decal is laid and a dust ring rolls out. The burst shell is almost off. |
| 0.36–1.9 | Linger | Over 0.75 s the head spreads to about 1.65× its width and slumps into a rolling cold pool about 0.8 m tall with lumpy billows. Its lobes slide apart sideways, a shallow cleft opens between them, and its billows keep rolling and slowly come to a stop. The pool creeps 2.4 m past the group while the tail drains forward into it. Mist rolls out of the pool to both sides. The rime crystals keep growing, and the frost pool spreads round the group. |
| 1.9–2.8 | Exit | From 1.3 of fade progress the slab tears apart on noise with pale edges. The rime erodes from 1.5. The aftershock gives a small thud and a dust ring. |

## Layers
1. Slab: `createKatabaticSlabGeometry` (`assets/codex/KatabaticSheetSignatureGeometry.js`, a parametric grid) with `createKatabaticSlabMaterial`. The vertex stage builds the gravity current (tail, rolled head, overhanging nose, billows, lumps, cleft, shear, spread, slump) and works out normals by finite differences. The fragment stage draws billowing fog puffs lit through noise-bent normals, snow streaks, a crest frost band, a soft limb and a dissolve. Normal blending, `LAYER.VFX`.
1b. Detached fog billows use 33 feathered camera-facing quads in one pooled mesh. Two staggered rows ride the nose and shoulders. A third row samples the wake between the tail and head. Each billow rolls through its own noise phase. Width follows the wind front, height follows the slump and the underlying core recedes before the flanks, leaving gaps in the silhouette.
2. Rime: `createKatabaticRimeGeometry` with `createKatabaticRimeMaterial`. It covers the crossed strip (bent with the shear) and a cold pool round the group, in line-local coordinates. It is drawn as rime feathers scattered irregularly: one per jittered cell of about 1 × 1.5 m, each 0.4–1.6 m long and turned up to ±25° off the wind, gathered in clumps with bare gaps and thinning toward the strip edges, kept dim: a frost spine (#dff6fa) along the wind with barbs swept back off it and a rime halo (#5fa3b0), over a faint dark glaze (#06171b). The ground shows through between crystal spines. They are combed sideways toward the far end, more feathers sprout through the linger, glints sit on the spines, a pale fresh band runs behind the head, and the field erodes at the end.
3. Particles: spindrift STREAKs off the crest and in the beat spray (white to ice), SMOKE cold mist off the nose and out of the pool, the template dust, streak, chip and mote shed recoloured to ice and slate, and the hand flare.
4. Engine: a SCORCH residue (#0c2328), DUSTRING, the aftershock, shake, flash, light punch and lens distortion.

The template shear placement, voice, rig, pieces, ribbon, scar, wake rings, floor field and shock ring are off by default through their own keys.

## Signature
A gravity current: a heavy, dark, lumpy roll of cold air that slides down the line, bends sideways as it goes, then slumps and spreads into a creeping pool, leaving wind-combed rime behind it.

## Palette
core #f2fdff, tint #b4d2da, body #2f5f6c, deep #061318 · rime: frost #dff6fa, rime #5fa3b0, frozen ground #06171b

## Gameplay
Unchanged. `handlesOwnHits`, `WHEN = 'travel'`: the hit front strikes what lies within `hitRadius` as it passes, with a sideways blow (`side`, slice). The slab, rime and spindrift are presentation only and keep their own clock.
