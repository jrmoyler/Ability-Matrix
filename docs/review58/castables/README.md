# Arena highlights and contact detail

The shared WebGL pre-bloom pass keeps all RGB values unchanged up to a peak channel of 2 in linear HDR. Above that point, a smooth shoulder limits peak radiance to below 5 before the bloom pyramid spreads it. Scaling the three channels together preserves hue. Disabling scene effects bypasses this adjustment. Separate WebGPU overlays do not pass through this shader.

The [GPU test](../../../tests/arena-hdr.test.mjs) verifies readback at the shoulder, above it and at half-float extremes. It also checks the ungraded path with refraction on and off.

## Glacial Prison

[Earlier arena strip](frost-before.jpg) · [Revised arena strip](frost-after.jpg)

The lower front pane admits a clearer view through the ice. Frozen bodies use a darker sapphire interior against bright rim light. Mist is lighter and the floor is darker between fractures.

| Frame at 30 Hz | Earlier near-white area | Revised near-white area |
|---|---:|---:|
| 19 | 2.45% | 0.63% |
| 46 | 1.21% | 0.37% |

For each 480 × 300 gameplay panel, the measurement counts pixels with every RGB channel above 220 in the lower ice field (125 ≤ x < 300, 95 ≤ y < 185). The earlier strip includes extra frames 7 and 32. The runs differ in particle samples and target positions. The lower wall is less washed out but the nearer target still partially blends into the rim. These samples cannot establish tracking, frame pacing or an independent visual grade.

Reproduce with Chromium and Playwright configured as described in [the capture script](../../../tools/capture-standard-catalog.mjs).

```sh
node tools/capture-standard-catalog.mjs /tmp/arena-review handcast/frost codex/crosscut codex/hollowvolley codex/slingvolley --frames=19,46
```

## Codex

[Crosscut Gust](crosscut.jpg) uses the projected width of the blade to preserve its shadow bevel and mint cutting edge at combat distance. At frame 19 the split tips remain visible above the leaves. At frame 46 the blades have dissolved and the wind and leaves remain.

[Hollow Volley](hollowvolley.jpg) uses a perspective-adjusted inner lip to mark each well. The foreground spirals remain distinct at frame 46. The far end still clusters in perspective.

[Sling Volley](slingvolley.jpg) now calculates light direction around each landing instead of using the arena origin. A minimum radius avoids coincident smoothing thresholds at touchdown. The revised crater shader compiled on WebGL 2. The browser crashed on earlier attempts. A fresh run captured both frames.
