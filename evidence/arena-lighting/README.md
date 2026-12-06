# Arena lighting recovery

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
