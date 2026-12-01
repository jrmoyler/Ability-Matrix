# Late Bolt — `codex/latebolt`
Time · line · range 2–18 m · ≈3.0 s on screen at 13 m (≈0.46 s travel + 1.25 s impact + 1.25 s fade)

## Read in one line
Eight heavy bronze quarrels open behind the caster like the hands of a half clock face. They leave one at a time, each late, on its own arc, and each lands in the floor exactly where and when its part strikes. A filled clock face opens under every bolt. While the cast lingers the bolts tick round like second hands and the faces' hands sweep the time away. Then each bolt rewinds back up its arc and thins into amber motes.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.14 | Anticipation | The fan opens with outBack. `count` (8) bolts, 1.3 m each (×0.55 of 2.4 m), radiate over 2.5 rad round a hub 3.0 m up, 0.5 m ahead of the caster and 0.55 m out to his casting shoulder, so the fan frames him from above instead of covering him. Points face outward, trembling. A filled near-black dial (0.5 m) sits at the hub, and its hand counts the bolts away as they go. |
| 0.05–0.46 | Travel | The template strikes its parts from the caster outward (part *i* at `u = (n−1−i+0.98)/n`). Each bolt leaves the fan only `boltFlight` (0.34 of the line) before its own strike, on a parabola (apex ≤1.5 m above the fan, lower for short throws), growing to 2.4 m and turning point-first over the first 30 %. Amber sparks stream off the tails. |
| on each strike | Impact (×8) | The bolt lands on the frame its part strikes, at the part's point and lane, white-hot at its seams, buried 26 %, leaning 0.72 rad with its tail out to alternate sides. It shudders (0.16 rad, dying in 0.35 s). Under it: a dark bed (#140802 / #6a300a, 1.25 m), a crack, 12 chips, 16 sparks back up the arc, dust, shake 0.13 and light +2.6. A floor dial (0.95 m) opens in 0.16 s. |
| ≈0.46 | Impact (end) | The template end beat: shake, a light punch and the residue. There is no burst dome, the flash is 0.05 and the shock ring is only a trace. |
| 0.5–2.2 | Linger: the clock runs | Every 0.32 s each lodged bolt's vanes snap round 30° (outBack, 0.09 s), and a band of light crawls tail to point. The seams cool from white through tint toward deep (63 % in 0.55 s). The hand on each face sweeps clockwise, filling the elapsed wedge in dark amber, to finish with the cast. |
| 2.2–2.9 | Exit: rewind | From fade 1.5 each bolt draws back 22 % up its own arc, re-glowing, then narrows and shortens to nothing in 14 amber motes. The faces close; the beds and the residue stay. |

## Layers
1. Bolts (hero): `createLateBoltBoltGeometry` (`assets/codex/LateBoltSignatureGeometry.js`): a square bodkin, a socket collar, a shaft with four graduation bands, and three vanes cut like clock hands; `aHeat` marks the seams. An InstancedMesh of ≤12 with a per-instance `aFresh`.
2. Bronze material: `createLateBoltBoltMaterial`, a MeshStandard of near-black bronze (#120a05, metal 0.7, rough 0.42), on `LAYER.WORLD`, casting shadows, patched so the seams glow on the four-stop amber ramp by freshness, with a crawling band and a thin warm fresnel.
3. Dials: `createLateBoltDialMaterial` is a ShaderMaterial on an instanced unit disc (`createLateBoltDialGeometry`). Each face is filled near-black (#0e0804) with noise grain, a dim bezel, 12 thin warm ticks, a dark elapsed wedge, a warm hand and a hub, all kept below the bolts in brightness. Per instance it carries `aDial` (elapsed, strength, heat, seed). The fan dial stands vertical behind the caster; the strike dials lie on the floor.
4. Floor: a SCORCH bed and a CRACK at each strike, the template residue at the end, and the dials.
5. Particles: tail sparks (RING streaks), strike chips and dust, sparks back up the arc, and rewind motes.
6. World: shake and light per strike, plus the end beat and the aftershock.

Off by default (sliders kept): the template fan sheets (body), lens, voice, glyph rig, cream pieces, strip field, ribbon, scar, wake and burst dome.

## Signature
A clock that empties: you watch the fan of bolts tick away one by one, and each lands on its own clock face, which then runs out.

## Palette
core #fff1c8 · tint #ffc65a · body #d0661a · deep #140602 / bronze #120a05 · face #0e0804 · bed #140802

## Gameplay
Unchanged: `handlesOwnHits`, `WHEN = 'part'`. Part *i* strikes its point (`(n−1−i+0.5)/n` along the line, lane ±`sweep`) once `u ≥ (n−1−i+0.98)/n`. Each bolt's touchdown is timed to that strike. The blow is `bolt` and the mark is aged to sepia.
