# Visual scorecard

**Decision: the 9/10 visual quality floor is not met. The PR stays in draft.**

## Method

The reviewer is the same agent that wrote the code; no independent reviewer took part. The evidence is from Lab stage screenshots captured in headless Chromium with SwiftShader (software WebGL) at 1280 × 900. The simulation was advanced one fixed tick at a time with the same seed as the tests: each probe was loaded one tick before its first mutation and stepped through it. Scenarios were replayed tick by tick through the Lab's new frame playback. The strips show 5 frames per case. Software rendering at this size is not a representative look at the effect on a real GPU, but it shows form, scale and readability.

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
| [Ignition Front](evidence/ignition-front.jpg) ([strip](evidence/ignition-front-strip.jpg)) | 8 | 8 | 7 | 7 | 8 | 8 | 8 | The bolt flattens into a line of flame tongues that grows over 8 ticks and runs across the dummy line. Genesis heat is drawn on the floor as an ember bed with charred blotches and glowing cracks, and it spreads behind the front. Missing for 9: the tongues are camera-facing blades rather than volumetric flame, and the deposit edge still shows the 2 m cell grid. |
| [Leader Fork](evidence/leader-fork.jpg) ([strip](evidence/leader-fork-strip.jpg)) | 8 | 8 | 7 | 8 | 8 | 7 | 8 | The cause is in frame: the wet, charged ground is drawn as crackle under the stage. Jagged, branching leaders run from the birth point to each child, and a dashed ring marks the environmental trigger. This is the closest to 9. Missing: the crackle decal is busy, and the children are small next to the arcs. |
| [Rime Dendrite](evidence/rime-dendrite.jpg) ([strip](evidence/rime-dendrite-strip.jpg)) | 7 | 7 | 6 | 6 | 6 | 4 | 6 | A six-branch crystal star grows over 12 ticks, with sub-branches, tip shards and a frost ring. It still reads as a glowing snowflake glyph more than as rime crawling over the target. The probe world leaves no frost cells, so the floor shows nothing. |
| [Facet Split](evidence/facet-split.jpg) ([strip](evidence/facet-split-strip.jpg)) | 7 | 8 | 6 | 7 | 8 | 4 | 7 | Crack lines run from the impact flash, and long faceted shards fan out with crack filaments back to the split point. The split is unmistakable. The shards are lit octahedra with no refraction, and nothing is drawn on the ground. |
| [Hollow Conversion](evidence/hollow-conversion.jpg) ([strip](evidence/hollow-conversion-strip.jpg)) | 7 | 6 | 6 | 5 | 5 | 4 | 6 | The void field reads as a dark violet bowl with a dashed rim. The converted bolt shows the transmute payoff: new-element motes, and its old colour bleeding off over 36 ticks. At arena scale the bolt is still small, so the ownership flip needs the reader to look for it. |
| [Confluence (fusion)](evidence/confluence-fusion.jpg) ([strip](evidence/confluence-strip.jpg)) | 6 | 6 | 5 | 6 | 5 | 4 | 6 | The Lab now replays the scenario tick by tick, so the fusion is staged: two parent orbs spiral into the child, seam rings run out, and a two-colour braid wraps the result. Water and frost are both pale in the palette, so the two parents barely differ in colour, and the fused body is bright enough to hide the braid. |
| [Accretion Merge](evidence/accretion-merge-strip.jpg) | 6 | 6 | 5 | 7 | 6 | 4 | 6 | Parent-to-child filaments and approach paths show the two bodies drawn together. The gravity bodies are over-bright, and the infall reads as glow rather than mass. |
| [Echo Choir](evidence/echo-choir-strip.jpg) | 7 | 7 | 6 | 7 | 7 | 4 | 7 | Concentric re-emitted rings and a dashed echo that re-delivers to a second point. Clear, and distinct from the other motifs. |
| [Umbral Slip](evidence/umbral-slip-strip.jpg) | 6 | 6 | 6 | 6 | 6 | 4 | 6 | A dark wisp trail and grounded dust show the phase change, but the slipping body is small and the rival's fire cast takes the eye. |
| [Rewind Loop](evidence/rewind-loop-strip.jpg) | 7 | 7 | 6 | 7 | 7 | 4 | 7 | A clock ring with a backward hand and a light path that flows back to the origin. The renew motif is legible. |
| [All 46 probes, mid-flight](evidence/motifs-contact-sheet.jpg) | 5–8 | 5–8 | 5–7 | — | 5–8 | 3–8 | 5–8 | Every probe now has an element-specific silhouette and a motif-specific payoff, and the sheet no longer looks like 46 similar blobs. The weakest are the wide fields: fuel-draft, stellar-ignition, lensing-topology, sanguine-apotheosis, absolution and especially overpressure fill the frame and wash out pale. A few bodies are still small (shear-vortex, smart-seeker, orbital-capture). |

**Overall 6–8 for the captured cases, up from 4–6. 0 of 46 signatures pass the 9/10 gate.** Leader Fork and Ignition Front are at 8. None has the full staged cause, transformation and payoff with production-grade material that 9 requires.

### What changed in this pass

- **Scale and framing.** Bodies have a minimum radius. Every body has a lit ground footprint, and the Lab camera frames the bodies and nearby entities from an elevated diagonal, easing to follow them.
- **Silhouettes.** There are 23 element dressings: flame tongues, frost spikes, crackle bolts, ripples, orbiting rock, shards, wind helix, sound rings, leaves, bubbles, rays, halo, orbit motes, accretion ring, shadow wisps, void core, droplets, rune rings, ghost copies, clock ring, speed lines, a wireframe cube and shock rings. There is also a payoff for each of the 19 motifs. All of it is procedural geometry in six instanced pools: glow, smoke, ribbon segments, blades, lit shards and oriented rings.
- **Cause, transformation and payoff.** These are staged in simulation ticks, so they line up with the sim:
  - a cause bolt runs from the carrier;
  - vapour streams run from a nearby reaction when one triggered the mutation;
  - a dashed world ring marks environmental triggers;
  - fusion shows parents spiralling into the child;
  - charge shows converging rings;
  - block, fizzle, suppress and revert each have a staging.
- **Parent-to-child filaments.** Arcs with a travelling glow run while both parent and child are drawn.
- **Genesis deposits on the Lab floor.** One instanced decal draw covers up to 320 cells, with a procedural shader for scorch, embers, frost rime, wetness, growth, charge crackle and contamination.
- **Tick-by-tick replay (bonus).** `lab.loadScenario` captures a read-only frame after every scenario tick and replays the frames through the Lab's tick loop, so the stage and the Before/after view see the intermediate frames. Infinite-tick probes do the same. All 24 scenario hashes are unchanged with capture on, checked in Node.
- **Cost.** In the captured frames the Lab stage uses 7–22 draw calls (mean 18) and 0.6k–6.2k triangles. The baseline was 16 calls and about 4.9k triangles. Presentation adds at most six instanced draws, plus one mesh per live body.

## What does hold

| Requirement | Status |
|---|---|
| Three.js / GLSL only | Yes. `presentation.js` uses one shared icosphere and a custom ShaderMaterial per body. The vertex shader blends point, disc, line and lattice shapes and adds instability noise and a morph wave. The fragment shader draws fresnel, composition veins, cracks, a morph sweep, an ethereal rim and a noise dissolve. Trails, filaments, ground residues and a three-light pool complete it. |
| Continuous transitions, no pops | Yes, with full motion. Shape weights ease toward the phenotype exponentially each frame (rates 5/s and 11/s). Retiring bodies dissolve, and fused parents converge into the child. With reduced motion the new form is applied in one frame instead, which is deliberate. |
| No new SVG assets | Yes. The change adds no SVG files. |
| Reduced motion | Yes. `prefers-reduced-motion` sets `uStill`, which stops wobble, instability noise and the morph wave in the shader. The Lab CSS drops transitions. |
| Presentation never authoritative | Yes. The presentation layer only receives events and reads instances. Simulation hashes do not depend on it: the same hashes come from Node, where it does not exist. |

## Next visual proof needed

1. Wide fields: tone-map or limit the large field bodies and their rings, so overpressure, stellar-ignition and fuel-draft stop washing out the frame.
2. Material: replace the camera-facing flame and frost blades with volumetric or raymarched shapes, and give crystal shards refraction.
3. Fusion and conversion: make the parents' colours clearly different (water and frost are both pale), and make the converted bolt larger while it changes owner.
4. Deposits: probes that leave no Genesis cells (rime dendrite) need a local residue, and the edge of the deposit decals still shows the 2 m grid.
5. Live arena: mutated vendored casts need to be checked on screen, with the hand-off from the vendored group to the phenotype body. This has not been seen.
6. Review on a real GPU and on mobile, by someone other than the author.
