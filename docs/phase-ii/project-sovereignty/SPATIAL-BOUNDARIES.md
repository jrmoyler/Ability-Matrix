# Boundary geometry and continuous membership

The authority evaluates world points in `[x,y,z]` order. Coordinates are finite within ±1,000,000. The local origin is the center unless specified. Positive yaw rotates local +Z toward +X, in radians. Lengths use world units. `validateBoundary` checks a data-only descriptor before admission. Each shape requires `kind` and `r` (0.1–20). Horizontal reach from the origin is capped at 40. Default full height, width and length are 2r. Explicit dimensions range from 0.01 to 80.

| Kind | Local membership |
|---|---|
| sphere, hemisphere | Euclidean radius. The hemisphere includes the equator and upper half. |
| cylinder, ring | Radial disc and inclusive height caps. A ring excludes radii below inner, default r/2. |
| box, corridor | Full width and length. Corridor runs from z=0 to z=length. |
| capsule | Three-dimensional distance to the local Z segment from −length/2 to length/2. |
| cone | Planar sector about +Z with vertical caps. Full angle through π, default π/2. |
| polygon | Simple XZ loop with 3–16 vertices, no self-intersection or redundant collinear corners. Concavity is supported. |
| terrain | Height caps relative to a local tangent plane y = slope[0] x + slope[1] z. Supply the local slope from the host. Defaults to flat. No live heightfield tessellation. |
| composite | Union of 1–6 bounded, static non-composite parts. Each can have its own yaw and local offset. Gaps between disconnected components stay outside. |

`contains` includes surfaces within 1e-9. `classify` distinguishes interior, exterior, surface and the optional thickness band on either side. This band is informational and cannot enlarge gameplay influence. Nested and overlapping membership preserve every matching instance ID. The presentation helper `outline` returns non-repeating footprint loops with local yaw already applied. It never decides gameplay membership.

## Motion and sampling

`advanceBoundary` evaluates absolute age in 60 Hz ticks against immutable authored parameters. Expansion and contraction scale all dimensions together at the absolute rate in radius units per second, clamped to schema limits and 0.05–8 times original size. Rotation uses signed radians per second. A follower consumes positions keyed by followId or owner. The geometry helper supports 2–6 followIds for a centroid when a host supplies all positions. Missing input preserves the previous pose. A host must separately enforce removal and anchor lifetime. A projectile or target must be registered as a trusted position source before following it.

A point query tests only current membership. Supplying a distinct previous point enables an inclusive sweep, even if neither endpoint is in the domain. Static solids use analytic segment intersections against cap, face and quadric candidates. Translation subtracts the previous and current origins. Positive linear scale maps the relative segment to the same path under reparameterization. Rotating volumes use conservative subdivision with a Lipschitz motion bound and a 128-visit budget. Unresolved near-grazes count as contact. The sweep reports contact, without ordering simultaneous crossings by exact time of impact or accumulating exposure duration.

## Broad phase and limits

DomainIndex reuses Metamorphosis SpatialHash at cell size 8. This fits the largest supported diameter within the existing 12-cell insertion clamp. A second hash indexes swept extents. Very large origin jumps enter an overflow set. A query spanning over 128 horizontal units checks the bounded active list to avoid pathological cell iteration. Results are sorted by ID. Overlap admission uses conservative horizontal enclosing discs, so two nearby disjoint footprints can consume density or rejection capacity. Exact point membership still controls applicable rules. Structural conflict operations have additional shape restrictions in the engine.

Run `node --test tests/sovereignty-spatial.test.mjs` for outline agreement, vertical exclusions, tangencies, moving regions, randomized swept witnesses, index cleanup and schema limits.
