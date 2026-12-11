# Sovereignty · Ground contact and combat cues

[Crossing sequence](crossing.webp) · [Cast comparison](archive-cast.jpg) · [Exit](exit.jpg) · [Return](return.jpg) · [Contested](contest.jpg) · [Captured](captured.jpg) · [Frame data](frames.json) · [Challenge data](challenge.json)

## Reading the arena

- The narrow teal seam is continuous for allies. The orange seam breaks into dashes for opponents. Neutral edges retain the element color. The crest still carries the owner, capture and integrity cues. A collapsing border is dimmed because the simulation has already withdrawn its rules.
- The ground samples the stage stone's occlusion map in world coordinates. Wetness, charge, contamination, heat and ice come from the live Genesis textures when enabled. This exposes existing surface conditions. It never registers a new deposit. Only the matching materials react to those channels.
- A band at the caster's feet expands for speed gain and contracts for slowing. The lower readout shows resolved rules at the caster for the selected element. Blocked actions take priority. It shows up to three entries on desktop and two on narrow screens. A listed permission does not guarantee that cooldown, line of sight or other checks will pass.
- Confirmed projectile corrections leave up to six prior position samples and the current point on the floor. Spacing reflects the simulated path. The effect is capped at eight live corrected shots, skips shadow casts and stops on the next unaffected step. Reduced motion removes this wake, moving fracture debris and the animated collapse front.
- The shader lowers foreground opacity along the camera-to-caster ray. Extra layers fade in busy scenes. The footprint stays registered to the original gameplay shape. Storm discharges move between three crossbars. Wind has a pair of low streamlines along the center.

## Evidence and limits

Each sheet uses a fixed isolated camera with one opposing overlap. The last row samples ticks 2, 6 and 10 of the original 12-tick collapse followed by disposal. Each arena still is a separate sandbox lab placement with 48 territory steps before rendering. The territory clock advances separately in this setup. These stills show framing and material response, not individual player victories or proof of every rule.

The crossing uses actual shell and keyboard controls at 15 controlled frames per simulated second. The initial ice cast and its effects remain in view. The recording is software WebGL, not a performance benchmark. No physical-device or independent art signoff. Near-camera perimeter clipping, bright overlapping attacks and untested counterplay combinations remain review risks.

## Gallery

| Element | Twelve phases | Arena placement |
|---|---|---|
| Arcane | [Sheet](arcane.webp) | [View](arena/arcane.jpg) |
| Blood | [Sheet](blood.webp) | [View](arena/blood.jpg) |
| Cosmic | [Sheet](cosmic.webp) | [View](arena/cosmic.jpg) |
| Crystal | [Sheet](crystal.webp) | [View](arena/crystal.jpg) |
| Earth | [Sheet](earth.webp) | [View](arena/earth.jpg) |
| Fire | [Sheet](fire.webp) | [View](arena/fire.jpg) |
| Force | [Sheet](force.webp) | [View](arena/force.jpg) |
| Frost | [Sheet](frost.webp) | [View](arena/frost.jpg) |
| Gravity | [Sheet](gravity.webp) | [View](arena/gravity.jpg) |
| Holy | [Sheet](holy.webp) | [View](arena/holy.jpg) |
| Illusion | [Sheet](illusion.webp) | [View](arena/illusion.jpg) |
| Light | [Sheet](light.webp) | [View](arena/light.jpg) |
| Motion | [Sheet](motion.webp) | [View](arena/motion.jpg) |
| Nature | [Sheet](nature.webp) | [View](arena/nature.jpg) |
| Poison | [Sheet](poison.webp) | [View](arena/poison.jpg) |
| Shadow | [Sheet](shadow.webp) | [View](arena/shadow.jpg) |
| Sound | [Sheet](sound.webp) | [View](arena/sound.jpg) |
| Storm | [Sheet](storm.webp) | [View](arena/storm.jpg) |
| Tech | [Sheet](tech.webp) | [View](arena/tech.jpg) |
| Time | [Sheet](time.webp) | [View](arena/time.jpg) |
| Void | [Sheet](void.webp) | [View](arena/void.jpg) |
| Water | [Sheet](water.webp) | [View](arena/water.jpg) |
| Wind | [Sheet](wind.webp) | [View](arena/wind.jpg) |

## Reproduction

Run the production build and serve site/ on localhost. Use the same environment as [the combat retest](../COMBAT-RETEST.md). Set MATRIX_URL to the root URL without a trailing slash and CHROMIUM_EXECUTABLE to Chromium. The isolated capture also uses PLAYWRIGHT_MODULE pointing at Playwright's JS module.

```sh
node tools/capture-sovereignty-relief.mjs /tmp/territories
python tools/capture-territory-arena.py
CAPTURE_STEPS=1 TERRITORY_OUTPUT=/tmp/movement python tools/verify-territory-play.py
ffmpeg -framerate 15 -pattern_type glob -i '/tmp/movement/walk*.jpg' -vcodec libwebp_anim -quality 86 -loop 0 /tmp/crossing.webp
```

In the recorded run, speed ×1.23 dropped out at territory tick 200 and returned at 268. All 31 movement frames agreed with the resolved movement modifier. Compare the [control shot](control.jpg) with the shot inside Chrysalis Archive. Ignition Front spent 100 and 75 stability units respectively. The four accepted challenges progressed through 25%, 50%, 75% and 100%. Both command logs replayed. The regression suite passed 2,164 tests including the WebGL readback, with no skips.
