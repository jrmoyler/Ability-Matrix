# Mourn Halo — `codex/mournhalo`
Shadow · zone · range 2–18 m · zone radius 4.2 m · ≈2.9 s on screen (≈0.4–0.55 s throw + 1.05 s impact + 1.25 s fade)

## Read in one line
A crown of dark wrought iron, a candle burning on every spike, is thrown spinning from the hand and opens over the heads of the targets. It walks round, tightens and comes down, the candles gutter and lean in, and then they are snuffed in a wave round the ring. The dead crown hangs a moment, drops into the ash with a clank, rocks still and sinks, thin smoke still rising off its wicks.

## Beats
| t (s) | Beat | On screen |
|---|---|---|
| 0.00–0.5 | Anticipation / travel | The crown leaves the hand at 0.45 m radius, tilted 1 rad toward the caster and spinning (7 rad/s), and rises late on a low 0.35 m arc. It opens to 0.92 × the circle as it arrives at 2.2 m over the heads. Its flames shed sparks behind it. The candle light starts to pool on the floor under it. |
| ≈0.5 | Impact | Template beat: hits, a light shake, a faint flash and the dark residue stain. No burst shell or shock ring. |
| 0.5–1.1 | Tighten | Over 0.6 s the crown walks round and tightens to 0.52 × the circle, coming down to 1.55 m. Soot is dragged in over the floor behind it and a shade gathers inside it. The candle light rides under the ring. |
| ≈1.0–1.3 | Snuff | The candles gutter and lean in, then go out in a wave both ways round the ring from the caster's side over 0.3 s. Each wick puffs smoke and its spike cools from ember to iron. The light drops to a fifth and a smoke ring rolls out along the floor, with a small shake. |
| 1.45–1.9 | Fall | The dead crown hangs 0.14 s, then drops (15 m/s²) and lands at the feet with a clank: a shake, a dust roll and ash chips. It bounces and rocks to rest, and a burned ring is left under it. |
| 1.9–2.9 | Linger / exit | Thin wisps of smoke rise off every wick and die away. From clock 1.5 the crown sinks 0.45 m into the ash. The ash pool fades over the last 0.4 s and the residue stain stays. |

## Layers
1. Crown (hero): `createMournHaloSegmentGeometry` (`MournHaloSignatureGeometry.js`): a wrought band block with top and bottom rails, a boss, a square candle spike with a wick cup, and two hanging thorns. 30 instances (max 48) on `LAYER.WORLD`, stretched along the ring's tangent. It casts the sun's shadow. Material: `createMournHaloLinkMaterial`, lit hammered iron. Deep #030204 / body #131116, key + sky lit, a neutral glint, a faint #4a3a78 mourning rim that dims as it cools, and a #ffa850 candle ember on the spike and rail per link that cools after the snuff.
2. Candles: `createMournHaloFlameGeometry`, a teardrop. Instanced and additive, small (0.4 m), root #fff0c8 → amber #ff962a → tip #4a1606. The flames lick in the vertex stage and lean in as they gutter.
3. Ash pool: `createMournHaloPoolMaterial`. A filled floor quad holding the warm candle light (#9a6230) in a band under the ring, a shade inside it, soot swept in, and a burned ring where the crown lies. Ash #2c2932 / soot #09080b, soft blotches with no speckle.
4. Smoke (the dust system, recoloured grey-black): sooty wisps off each guttering candle, a dense puff per wick at the snuff, wisps after, and a floor smoke ring at the snuff and on the landing.
5. Template residue stain and shake. Marks on the bodies it fells.

Turned off in the config: the ring-wall body, voice, lens, shared rig, detail pieces, template floor field, burst shell and shock ring (the old grid-faceted wall and speckled pool).

## Signature
A crown of candles that tightens over the heads and is snuffed, then falls dead into the ash.

## Palette
core #fff0c8 / #ffa850 ember · tint #ff962a flame · body #131116 iron, #4a3a78 mourning rim · deep #030204 / #09080b soot

## Gameplay
Unchanged. `handlesOwnHits`: everything in the circle is taken once on the beat and drawn inward through the fade. The crown, candles, snuff and fall are presentation only.
