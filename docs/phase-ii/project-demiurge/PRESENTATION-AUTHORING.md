# Authoring the preview

The Foundry replay observes a completed encounter. It cannot submit events to the combat manager. A tick selects a snapshot of actual positions, teams, health and active lineages. The teal and coral sentinels stand for the two teams. They are lab proxies. Shipped arena models and animations remain outside this isolated preview.

## Controls

1. Start with an element. Select its **crest** to grow a radial surface or its **wake** to sweep a trailing volume. Select any of the 46 profiles independently of the gameplay element. The primary pigment comes from the color control. The second pigment follows the secondary element or the main phenotype if it changes element.
2. Choose a shape for the inner mesh. Change **scale** for the decorative body, **glow** for its emitter and **trail** for the length of its position history. The radius outline continues to use the gameplay value.
3. Select **veins**, **bands** or **facets** for a procedural texture. The reviewed shader supports glass, ember and metal finishes. Glass approximates dispersion with a refracted ray and a procedural environment. It does not sample the scene behind the surface. Graphs cannot supply shader source.
4. Select a linear, eased or pulsing opening. The opening curve runs over seven simulation ticks. A release activates a mesh only while a corresponding instance is present. An impact or transformation can leave an eleven-tick contact accent. Scrubbing back reconstructs the earlier frame, without a second combat commit.
5. Enable audio explicitly to hear the selected chime, rumble or strike on sequential release and contact ticks. Silent suppresses all synthesized tones. Skipping ticks does not queue old sounds.
6. Low quality halves mesh subdivisions and caps particles at 48. High caps particles at 256. Both honor the authored lower limit. The renderer displays at most eight secondary meshes in addition to the lead manifestation. Concurrent unrelated casts do not inherit this skin. Reduced motion suppresses moving motes, trails, bursts and time-based shader movement. The camera stays at combat distance: it frames the caster and the live effect, widens for beams, and does not pull back across an entire long trajectory. Area fields open a transparent core so the actor stays visible. Each element carries its own readable core (flame, clock, spindle, door, pupil, glyph, and the rest) so a small strip can still name the spell. Glass, ember and metal keep interior color instead of blowing out to white. Beams, tethers and wakes have a minimum thickness.

## Validation and evidence

Run from the repository root with Playwright available through NODE_PATH and a matching browser binary in CHROMIUM_PATH.

```sh
node --test tests/demiurge-presentation.test.mjs
node tools/capture-demiurge.mjs
node tools/capture-catalyst.mjs docs/phase-ii/project-demiurge/evidence/catalyst
```

Each folder has a captures.json index. The [Foundry](evidence/foundry/captures.json) run uses stationary targets, seed 7, 30 Hz, compiled definitions and the same preview module as the editor. It records observed damage and healing, hash, sampled ticks, draw calls and particle counts. The [mutation](evidence/mutation/captures.json) run uses real Lab probes and the mutation WebGL stage. It requires the logged mutation to succeed or partially succeed at the same tick in both runs. It follows the transformation for 28 ticks. The [reaction](evidence/catalyst/captures.json) run drives the existing Reaction Laboratory. It includes linked regions for secondary products. Chromium used SwiftShader. None of these strips measures physical device performance or establishes a quality score.

## Inherited presentation changes and limits

Catalyst now keeps a secondary reagent pigment on its trailing surface, splits transmitted light in polished minerals, lifts frost spines, broadens fire plumes and increases base scale. Mutation fields keep deeper pigment between ridges. Moving cores get a readability floor. Opposed parent colors remain visible along a fusion seam. Pooled fire blades, solid frost spines and larger crystal shards emphasize depth. Shards sample procedural interior strata. The slot pools and simulation event sources are unchanged.

The first Foundry capture exposed cropped large manifestations and understated contact frames. The next pass limited decorative growth and added contact accents. A later pass fixed the camera over the whole trajectory, which made long casts and small projectiles read as specks in the 340×210 strips. The current pass puts the camera back at combat distance, thickens beams, tethers and wakes, and gives every element a distinct core so lookalike pellets (clock versus spindle, mote versus bolt, pellet versus door) separate at thumbnail size. Area mantles open in the middle. Highlights no longer wash the interior to white. Full lifecycle review, scene refraction, authored skeletal animation, arbitrary editable keyframes, asset selection, true volumetric scattering and per-entry art direction remain open. The replay does not reconstruct every Genesis decal or the full Catalyst and Metamorphosis stage effects. Catalyst signatures draw larger, and the mutation lab frames closer with a higher body-size floor. The baseline Linear reference quality is still unproven until the strips are recaptured.
