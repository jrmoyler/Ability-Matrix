# Arena lighting recovery

## Missing Carriage at the tablet camera distance

![Missing Carriage at the point where unguarded bloom blacked out the stage](missing-carriage-impact.jpg)

Tapping the Missing Carriage card in the staged production shell reproduced an entirely black stage at 1.00 seconds on the default tablet camera. The camera and WebGL context remained valid. Reading the half-float render targets showed how a small patch of invalid RGB reached the whole image. The comparison froze the simulation and camera in a single run, then switched only the pre-bloom fragment shader. It used the older spell geometry, a 613 × 525 drawing buffer, touch emulation, the normal camera and enabled bloom.

| Stage | Non-finite pixels before | Non-finite pixels with guarded HDR |
| --- | ---: | ---: |
| Raw scene | 11 | 11 |
| Input to bloom | 23 | 0 |
| Brightness extraction | 10 | 0 |
| Vertical blur levels 1–3 | 238, 756, 1,722 | 0, 0, 0 |
| Vertical blur levels 4–5 | 1,287, 340 (both full) | 0, 0 |
| Composited scene | 321,825 of 321,825 | 0 of 321,825 |

Both draws contained the same eleven invalid raw pixels and the same peak finite channel value of 52.625. Sanitizing the samples kept the bloom chain finite. The unguarded final image had zero pixels above display level 30. The fixed image had 204,740. A dedicated WebGL2 test injects NaN and Infinity into actual floating-point textures and checks the shader output, including a finite neighboring highlight and disabled distortion.

## Caster lighting and recovery

![Frozen camera captures of the caster under lighting faults and after recovery](comparison.jpg)

An unmodified baseline run showed a normally lit soldier through Missing Carriage and 150 recovery frames. The specific preceding cast or GPU event on the reported iPad remains unknown.

The diagnostic used the native sandbox renderer, Vanguard model, stage, post-processing and camera in Chromium with software WebGL. It used a 480 × 300 framebuffer and 512-pixel shadows, with unrelated pack preloading skipped. The insets magnify the same part of the original image. RGB means were measured before JPEG encoding in the eight-by-eleven-pixel chest rectangle starting at (236, 155).

| Controlled condition | Observed result |
| --- | --- |
| Stage lights and HDR probe disabled, armor protection disabled | The sampled chest was black at RGB (0, 0, 0). |
| Same lights, pose and camera, armor protection enabled | The chest measured (31, 19, 9), and the painted armor panels remained distinguishable. |
| A released point light contained a non-finite intensity | The previous pool update left the invalid value in the shared uniforms. The caster and floor rendered black. |
| The repaired pool updated the same frozen scene | Every channel of every pixel matched the healthy idle frame. The chest returned to (56, 44, 32). |
| A real WebGL context loss was triggered and the renderer restored it | The caster, lights, environment and floor rendered again. The chest measured (59, 49, 37) after two simulation steps. |

Five lighting regression tests cover the shared light pool, its reset and reuse, the source HDR and the caster's textured shadow floor. A simulation of all 115 Atelier casts at 30 and 60 Hz produced finite point-light parameters across 24,190 frames with the shipped presets.

To repeat the scenarios against two already-served sandbox builds, run the capture tool with each build URL and a separate output directory. The tool checks the public preset interface rejects a malformed intensity, separately injects a non-finite value into the shared light pool, and exercises an actual WebGL context-loss event. It writes lossless frames, projected chest coordinates and light validity for each condition.

```sh
node --test tests/arena-lighting.test.mjs
node tools/capture-arena-lighting.mjs http://localhost:5173/ /tmp/lighting-main
node tools/capture-arena-lighting.mjs http://localhost:5174/ /tmp/lighting-pr
```
