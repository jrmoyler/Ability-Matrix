# Visual scorecard

**Decision: the 9/10 visual quality floor is not met. The PR stays in draft.**

## Method

The reviewer is the same agent that wrote the code; no independent reviewer took part. The evidence is from Lab stage screenshots captured in headless Chromium with SwiftShader (software WebGL) at 1280 × 900. The simulation was advanced one fixed tick at a time with the same seed as the tests: probes paused at tick 4 and then stepped 5 more ticks, and scenarios were shown at their end. Software rendering at this size is not a representative look at the effect on a real GPU, but it shows form, scale and readability.

The columns:

| Column | Judges |
|---|---|
| ID | elemental identity |
| Form | silhouette |
| Mat | material and shader |
| Cont | transformation continuity |
| Read | gameplay readability at arena scale |
| Env | environmental integration |
| Overall | |

The scale follows the Catalyst scorecard:

- 5: the form appears but its action is ambiguous.
- 6: the shape is legible, with a limited payoff.
- 7: the identity and the transition are clear.
- 9: a convincing staged cause, transformation and payoff at gameplay scale.

| Capture | ID | Form | Mat | Cont | Read | Env | Overall | What is seen, and what is missing |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [Ignition Front](evidence/ignition-front.jpg) | 6 | 6 | 5 | 5 | 5 | 4 | 5 | The bolt has become an elongated orange ribbon crossing the dummy line. The front reads as a shape, but there are no flame tongues and no visible scorched trail; the Genesis temperature deposit is not drawn on this stage. |
| [Leader Fork](evidence/leader-fork.jpg) | 5 | 4 | 4 | 4 | 4 | 5 | 4 | Two small bodies on lit conductive tiles. The branching is in the simulation (3 instances), but the parent-to-child filaments are not visible and nothing reads as lightning. |
| [Rime Dendrite](evidence/rime-dendrite.jpg) | 5 | 4 | 5 | 4 | 4 | 3 | 4 | A pale leaf-shaped body. The six-branch lattice the modifier promises is not visible at this scale. |
| [Facet Split](evidence/facet-split.jpg) | 6 | 5 | 5 | 5 | 5 | 4 | 5 | Four shards fan from the impact point. Readable as a split, but the shards are tiny and look the same as any other body. |
| [Hollow Conversion](evidence/hollow-conversion.jpg) | 6 | 6 | 6 | 5 | 6 | 4 | 6 | The void field is the clearest form: a violet ring with a rim and veins. The converted bolt inside it is small and its shift toward void is hard to see. |
| [Confluence (fusion)](evidence/confluence-fusion.jpg) | 6 | 5 | 6 | 4 | 5 | 4 | 5 | A pale disc-shaped fused field at a dummy. The convergence of the two parent bolts happened before this frame; nothing in the frame shows that two casts merged. |

**Overall 4–6 for the captured cases. 0 of 46 signatures pass the 9/10 gate.** The other 40 signatures were not captured individually. Their probes run in the Lab with the same renderer, so there is no reason to expect them to score higher.

## What does hold

| Requirement | Status |
|---|---|
| Three.js / GLSL only | Yes. `presentation.js` uses one shared icosphere and a custom ShaderMaterial per body. The vertex shader blends point, disc, line and lattice shapes and adds instability noise and a morph wave. The fragment shader draws fresnel, composition veins, cracks, a morph sweep, an ethereal rim and a noise dissolve. Trails, filaments, ground residues and a three-light pool complete it. |
| Continuous transitions, no pops | Yes, with full motion. Shape weights ease toward the phenotype exponentially each frame (rates 5/s and 11/s). Retiring bodies dissolve, and fused parents converge into the child. With reduced motion the new form is applied in one frame instead, which is deliberate. |
| No new SVG assets | Yes. The change adds no SVG files. |
| Reduced motion | Yes. `prefers-reduced-motion` sets `uStill`, which stops wobble, instability noise and the morph wave in the shader. The Lab CSS drops transitions. |
| Presentation never authoritative | Yes. The presentation layer only receives events and reads instances. Simulation hashes do not depend on it: the same hashes come from Node, where it does not exist. |

## Next visual proof needed

1. Scale and staging: bodies are too small relative to the arena. Each motif needs a distinct silhouette (front tongues, dendrite branches, a lightning fork with visible arcs, shard facets).
2. Cause and payoff in frame: show the two parents converging for fusion, and the bolt changing colour as it crosses the void field.
3. Environmental integration: draw Genesis deposits (scorch, frost, contamination) under the stage, as the arena's world overlay does.
4. Live arena: mutated vendored casts need to be checked on screen, with the hand-off from the vendored group to the phenotype body. This has not been seen.
5. Review on a real GPU and on mobile, by someone other than the author.
