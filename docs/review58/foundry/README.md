# Foundry arena contact review

These are the original captures. [Compare all 69 retakes and revised findings](after/README.md).

Each image shows one live combat event, three 30 Hz ticks after the first positive damage or healing entry. The script uses the built sandbox picker and real combat manager. It resets the test targets, energy, Catalyst and world state between casts. A nearby dummy stands three meters forward. Some abilities select a more distant target or the deployed ally. From tile 7 onward the cyan halo and diamond indicate the ally, which stays on the field between casts.

The script stops the animation loop after initial setup, advances combat and the live Foundry presentation manually, and renders the postprocessed arena canvas. The surrounding scene stays fixed so differences between contacts are visible. The 512 × 320 frames are reduced to 416 × 260 per tile. [Capture metadata](hits.json) lists the UIDs and simulation ticks.

**Scope** — These are observations of impact readability and identity at one camera angle. They do not measure full-speed motion, multi-cast overlap, frame pacing or device performance. No numeric score or Ascendant approval follows from a single frame.

## Reproduction

Use a fresh sandbox production build with Playwright, Chromium and Python Pillow available. From the repository root run the following commands.

```sh
CHROMIUM_PATH=/path/to/chromium node tools/capture-foundry-69.mjs
python tools/sheet-foundry-69.py
```

Run in a disposable checkout to preserve the original evidence. The capture writes numbered WebP frames alongside the metadata. The sheet generator uses the DejaVu Sans font. The repository retains the compact sheets.

## Contacts 1–12

![Foundry contacts, sheet 1](contacts-1.webp)

| Tile | ID | Observation |
|---:|---|---|
| 1 | `foundry/apsis-needle` | The violet orbital bands frame the torso cleanly, but the floor orbits nearly merge. |
| 2 | `foundry/bell-of-storms` | Lightning forks identify the remote target. The connecting line appears to pass through the nearer dummy. |
| 3 | `foundry/bellwether-seam` | The tilted rose bands show the receiver, though the silhouette is close to Apsis Needle. |
| 4 | `foundry/bitter-needle` | The acid-green plume reads clearly. Its small footprint hides the bottom of the legs. |
| 5 | `foundry/blue-caliper` | The blue ice forks separate around a white hub. Their tips are hard to distinguish from the dummy. |
| 6 | `foundry/borrowed-angle` | The asymmetric pink loops break up nicely on one side, but stay close to the floor. |
| 7 | `foundry/brine-stitch` | The blue healing arc sits behind the caster. The ally marker is clearer than the water effect. |
| 8 | `foundry/buried-assembly` | The large ochre slab wall covers most of the dummy. Cracks at its base remain visible. |
| 9 | `foundry/canopy-slip` | The violet slash stands off the green pool. The combination weakens the shadow cue. |
| 10 | `foundry/censer-convocation` | Broad pale ribbons hide the receiver and overlap the caster. The thin boundary stays visible. |
| 11 | `foundry/choir-of-ledges` | The rose disc is easy to follow along its tether but shares the oval language of Bellwether Seam. |
| 12 | `foundry/cinder-tack` | The red line is visible across the arena. The distant flame is too small for interior detail. |

## Contacts 13–24

![Foundry contacts, sheet 2](contacts-2.webp)

| Tile | ID | Observation |
|---:|---|---|
| 13 | `foundry/collapsed-exchange` | The gradient fan dominates the target. Gravity is difficult to infer from its feathered edge. |
| 14 | `foundry/confluence-house` | Blue curved sheets leave the upper body clear, and a thin ring defines reach. |
| 15 | `foundry/copper-tap` | The branching line reaches the right target. Both strands look white at this scale. |
| 16 | `foundry/counterweight-court` | Overlapping translucent strips compete with the target at the center and extend across the caster. |
| 17 | `foundry/court-of-eaves` | Two purple lobes preserve a dark silhouette against the bright center. The floor motif is legible. |
| 18 | `foundry/crown-nursery` | The canopy and leaf-like floor motif read as nature, but green foliage hides the receiver. |
| 19 | `foundry/diadem-quarry` | Tall iridescent facets leave a narrow, useful gap around the target. The diamond floor mark is sharp. |
| 20 | `foundry/donor-knot` | The red lobes separate the blood effect from the ally halo, though the caster blocks the knot. |
| 21 | `foundry/dusk-transit` | The compact violet orbit is visible around the knees. It resembles a smaller Apsis Needle. |
| 22 | `foundry/feint-loom` | The repeated diamond outlines sit clear of the head. Warm ground light improves contrast. |
| 23 | `foundry/foundry-semaphore` | The cyan line shows direction clearly, but opaque panels mask most of the distant targets. |
| 24 | `foundry/glass-wedge` | The pastel shards are easy to locate but look much like a scaled-down Diadem Quarry. |

## Contacts 25–36

![Foundry contacts, sheet 3](contacts-3.webp)

| Tile | ID | Observation |
|---:|---|---|
| 25 | `foundry/hail-parliament` | The ice fan and snowflake clearly separate from the exposed receiver. Outer spikes extend beyond its feet. |
| 26 | `foundry/hollow-inflection` | The violet pool lights up the floor, though the rim texture breaks into noise at this size. |
| 27 | `foundry/impact-key` | The gold burst and outlined corners are readable below the knees. The force cue is compact. |
| 28 | `foundry/leap-calendar` | The clock ticks identify time. Tall spikes look similar to frost or force at first glance. |
| 29 | `foundry/lee-notch` | The slender mint connection reaches the dummy. The tiny floor swirl nearly disappears into the legs. |
| 30 | `foundry/lens-suture` | Pale rays rise beside the halo. The foreground caster obscures where they meet. |
| 31 | `foundry/lenticular-fault` | The white edges separate crystal points from the warm floor glow. Lower shards merge at the center. |
| 32 | `foundry/mantle-of-kilns` | The flame silhouette is immediate, but its orange core washes over the torso. |
| 33 | `foundry/march-of-pylons` | The angular floor ticks aid orientation. Tall wedges resemble Leap Calendar more than separate pylons. |
| 34 | `foundry/marrow-meter` | The paired red forms sit low at the legs. Their pale tips blend with the bright floor lines. |
| 35 | `foundry/marsh-binding` | Leaf flecks stand out above the red glow, but opposing hues compete around the target. |
| 36 | `foundry/masque-of-doors` | Crossing rose ribbons leave a dark opening for the body. The geometric floor petals stay legible. |

## Contacts 37–48

![Foundry contacts, sheet 4](contacts-4.webp)

| Tile | ID | Observation |
|---:|---|---|
| 37 | `foundry/mass-pin` | A low lavender shell encloses the legs and leaves the torso free. The thin anchor ring fades into the floor. |
| 38 | `foundry/mercy-seat` | The golden swirl frames the ally. The adjacent caster overlaps the near edge but the perimeter remains clear. |
| 39 | `foundry/missing-meridian` | A large purple loop surrounds both distant dummies. The beam crossing a third body makes the exact hit ambiguous. |
| 40 | `foundry/mnemonic-array` | The luminous lattice spreads clearly under the feet. Blue slabs at the caster compete with its pattern. |
| 41 | `foundry/noon-orrery` | A tall yellow burst anchors the far end of the beam. Similar smaller sparks make secondary hits hard to count. |
| 42 | `foundry/null-pupil` | The dark purple knot has low contrast at the base. A brighter tether preserves direction. |
| 43 | `foundry/orchard-kiln` | Orange fire curls stand out against the green floor but could be misread as a nature reaction. |
| 44 | `foundry/pilgrim-loom` | The arch directs attention to the middle. Dense white loops obscure the lower body and adjacent ally. |
| 45 | `foundry/pressure-door` | Separated blocks keep the body visible. The violet floor cracks give the impact a clear center. |
| 46 | `foundry/prism-compass` | Small pale fragments and blue rays intersect at the feet. Fine details merge at this scale. |
| 47 | `foundry/proof-mark` | The four-point seal sits squarely around the head. The secondary floor glyph is less distinct. |
| 48 | `foundry/quarter-rest` | The bright angled ellipse surrounds the legs. It is very close to Bellwether Seam in shape and color. |

## Contacts 49–60

![Foundry contacts, sheet 5](contacts-5.webp)

| Tile | ID | Observation |
|---:|---|---|
| 49 | `foundry/rattle-moraine` | The low stone row gives the impact a clear horizontal extent. Pale fragments blend into the pool. |
| 50 | `foundry/red-survey` | The ochre barrier leaves the silhouette visible. It resembles a small Buried Assembly. |
| 51 | `foundry/relay-of-arches` | The large floor chevrons indicate motion. Lightning-like tendrils above the target suggest storm. |
| 52 | `foundry/sailing-cathedral` | The open helix clears the receiver. The white lower arc is easier to see than its green upper edge. |
| 53 | `foundry/satellite-choir` | The tilted violet arch frames the target cleanly, though the outer stroke extends beyond the ring. |
| 54 | `foundry/scarlet-consort` | Scarlet petals and a pointed floor burst mark the receiver. The nearest points cross the caster. |
| 55 | `foundry/second-lien` | Tiny dial ticks remain visible at the base. From this distance the mint line resembles Lee Notch. |
| 56 | `foundry/service-swarm` | Cyan panels make the support area easy to find. They obscure the ally marker and read as a wall. |
| 57 | `foundry/shade-staple` | The lavender hook is clear against the ground, but the shadow curl hardly rises above the shin. |
| 58 | `foundry/sluice-return` | The broad white wave spans the torso, concealing the hit and most of the ally icon. |
| 59 | `foundry/spindle-rime` | The ice fan separates around the silhouette. The snowflake arms remain clear in the violet pool. |
| 60 | `foundry/spindle-rush` | The peach path continues visibly through the target. Fine coils blend into the parallel ground lines. |

## Contacts 61–69

![Foundry contacts, sheet 6](contacts-6.webp)

| Tile | ID | Observation |
|---:|---|---|
| 61 | `foundry/sunken-clock` | The gold dial is distinct, though the hands become difficult to separate from the raised spiral. |
| 62 | `foundry/switchback-bus` | The pale panels leave the body readable in their center. They resemble a smaller Foundry Semaphore. |
| 63 | `foundry/switchyard-rain` | Vertical bolts stand out clearly. The ground forks cross one another beneath the receiver. |
| 64 | `foundry/triage-moss` | The broad green fronds cluster around the halo. The caster hides the base of the foliage. |
| 65 | `foundry/twelvefold-blight` | The yellow-green crest is easy to locate. Dense central layers mute the entire target silhouette. |
| 66 | `foundry/unfinished-canon` | The violet fan has an open center. A sharp geometric star helps distinguish it from Court of Eaves. |
| 67 | `foundry/vane-ladder` | White streamlines convey wind direction, but their overlap makes a solid band at waist height. |
| 68 | `foundry/vapor-tithe` | The blue-green plume preserves the upper body. Small green clumps trail off to the left. |
| 69 | `foundry/vector-slip` | Bright chevrons clearly mark the path between the two bodies. Narrow rails fade at the far end. |
