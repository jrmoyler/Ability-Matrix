# Performance report

Every figure here is measured. `tools/profile-metamorphosis.mjs` writes [`data/performance.json`](data/performance.json) from Node `performance.now()` timings of the headless simulation. The engine's per-step time is its own `metrics.lastStepMs`.

- **Machine:** Linux x64 container, 4 vCPUs (Intel Xeon @ 2.30 GHz), Node v22.23.5. This is a shared cloud container, not a gaming device; run-to-run variance between runs was large (see the 192-instance row).
- **Not measured:** browser frame time, GPU cost, mobile or any physical device. The only browser runs were headless Chromium with SwiftShader (software GL) for screenshots. Their timings say nothing about real GPUs and are not reported.

Re-run with `node tools/profile-metamorphosis.mjs`.

## The 24 scenarios (measured before the five three-generation scenarios were added)

Every scenario's engine cost is small. The worst per-tick mean was 0.044 ms (`leader-fork`) and the worst single step 0.51 ms.

## Stress: full simulation

Setup:

- every one of the 46 modifiers armed for both the caster and a rival;
- four seeded ground patches (water, fire, storm, nature);
- a Catalyst reaction injected every 15 ticks;
- shipped live castables cast in rotation, ⌈N/10⌉ casts every 6 ticks for 300 ticks (10 s), a third of them hostile.

A "full tick" includes UCSM, Genesis and Catalyst.

| Load | Peak live instances | Mutations | Peak generation | Engine step mean / p95 / max (ms) | Full tick mean / p95 / max (ms) | Heap Δ |
|---|---:|---:|---:|---|---|---:|
| N = 30 (150 casts) | 30 | 437 | 4 | 0.67 / 1.33 / 2.21 | 1.37 / 2.57 / 5.99 | +10.3 MB |
| N = 90 (450 casts) | 81 | 1,519 | 4 | 2.84 / 5.84 / 10.41 | 3.64 / 6.83 / 11.82 | −1.0 MB (GC ran) |

At 30 Hz a tick has 33.3 ms. N = 90 (81 live instances with every modifier armed) uses about 11% of that on average and 35% at its worst step, on this CPU.

## Engine only, dense layout

N instances spawned at once in a 16-wide grid one metre apart, so almost every instance overlaps several others. Every modifier is armed; 120 ticks.

| Instances | Mutations | Step mean / p50 / p95 / max (ms) |
|---:|---:|---|
| 64 | 86 | 0.55 / 0.39 / 1.89 / 9.68 |
| 192 (the `maxInstances` cap) | 286 | 3.47 / 1.73 / 12.11 / **46.20** |

The 192 case is pathological on purpose: about 1,800 truly overlapping pairs per tick. Its worst step (46 ms) is longer than a whole 33 ms tick. Profiling puts the cost in contact resolution (`_contacts`), even after two changes:

- the broad phase was reworked (AABB pre-test, one canonical cell per pair, cached footprints);
- narrow-phase checks are skipped for continuing contacts.

An earlier run of the same case measured mean 5.43 / p95 15.8 / max 53.6 ms. The improvement is real but not sufficient.

**Conclusion.** Normal and heavy combat loads fit the budget comfortably. A dense cluster at the instance cap does not. This is recorded in [Known limitations](KNOWN-LIMITATIONS.md). The options are a lower `maxInstances` for live play, contact resolution budgeted per tick, or caching pair state between ticks.

## Presentation (read from the renderer, not timed)

In the Lab stage the renderer reported 14–23 draw calls and 4,200–7,200 triangles per frame across the captured probes. That includes the dummies and the Genesis tile instancing. Each phenotype body adds one draw call (a shared IcosahedronGeometry(1, 5) with a per-body ShaderMaterial) plus a trail ribbon. At most three point lights are pooled. No frame times were measured on real hardware.
