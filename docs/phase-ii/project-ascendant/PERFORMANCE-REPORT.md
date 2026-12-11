# Performance Report

Historical (PR #53, not reproduced here): 192-instance grid 11.34 ms max
sampled simulation step; 192-instance coincident cluster 28.81 ms;
software WebGL long frame-time outliers. Ascendant targets: desktop 60
FPS on documented reference hardware with stable pacing; mobile 30 FPS
on Galaxy A15-class physical hardware with sustainable thermals; sim
within tick budget with no unbounded processing. Required measurements:
frame-time p50/p95/p99/max, sim tick, CPU/GPU time where measurable,
draw calls, triangles, particles, geometry/material/texture/shader
counts, memory indicators, allocation rates, input latency, cleanup —
under equivalent baseline/post scenarios; average FPS alone is never
reported as proof. This environment has no GPU/physical device: no
physical-device claim is made. Software-renderer numbers, where
reproduced, are labeled as such. Resource lifecycle stress classes
(100/500/1000 sequential activations, scene resets, lab transitions,
tier changes, long encounters) are required evidence per APPROVED entry.
Status: methodology + targets established; optimization and hardware
verification remain open blockers.
