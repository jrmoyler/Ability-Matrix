# Earlier casts at gameplay distance

The historical capture manifest contains **308** live castables released before the Elemental Atelier pack. I screened all 308 using their existing gameplay strips. For each row I compared the peak visible footprint and frame-to-frame change, then enlarged the weaker candidates and the original Linear reference frames side by side. Small bright areas and little visible movement helped locate candidates for review. A compact effect can still communicate an excellent hit.

I used Cinder Fall to judge whether the player can see an object arrive, strike, and leave a physical change on the floor. Glacial Crown supplied the reference for a changing silhouette during the hold. Nova Beam supplied the reference for a line that keeps its core, direction, and termination readable through impact. The prior catalog scores informed the shortlist. They do not supply new grades for the other **295** casts. [Historical capture manifest](../standard-review/captures.json) · [Prior per-cast observations](../catalog-nine/README.md) · [Linear reference frames](linear.webp)

| Historical evidence screened | Castables |
| --- | ---: |
| Codex | 152 |
| Matrix Expansion | 58 |
| Collective and Matrix New | 24 |
| Linear, Linear Ext and Linear Extended | 26 |
| VFX Shots and VFX Shots 2 | 20 |
| Atlas, Casting and Handcast | 28 |
| **Total** | **308** |

## Fresh gameplay review

All 13 casts below received source changes and new production sandbox captures through Arm and ground confirmation. Four samples at frames 8, 24, 48 and 75 used a fixed 30 Hz simulation and the 8 m review camera. The two review plates contain every changed cast. [Earlier casts, plate one](legacy/group-1-1.webp) · [Earlier casts, plate two](legacy/group-1-2.webp)

The strips allow direct inspection of form and motion. The assessments below are visual judgments from one camera. They do not measure mobile GPU performance.

| Cast | Change and result at play distance | Remaining qualification |
| --- | --- | --- |
| Lithic Momentum | Irregular banks of basalt lift behind the advancing wheel. Their heights peak near the wheel and settle behind it. Separate stone plates peel away from the axle at impact. | The front-facing view compresses the separate banks near the axle. |
| Diamond Remembrance | Seven bent rays fan out beneath the opening crystal and draw back toward the gem. The leaning outer facets remain distinct as the central diamond descends. | The bright jewel reads immediately. The narrow returning rays need closer inspection. |
| Antiphase | Two opposed foils rise on either side of the tuning forks. An intercepted drill front snaps the tines together and collapses the foils onto the cancellation node. Exhausting the field damps the remaining fronts. | The event-specific beat needs an incoming shot. |
| Daybreak Exposure | The iris lifts from a narrow stem at frame 8 to a wide, splayed cone at frame 48. When precision resolves, a short shaft connects the aperture to the selected enemy and six rays print its position onto the floor. | The star remains the brightest shape. The target print lasts 0.72 seconds. |
| Absolution | Six streams connect the lip of the chalice to its engraved floor. The streams widen and bend where they turn from the rim toward the ground. The bowl remains visible through the centre. | The light strands are clearer from a slight side angle. |
| Lagrange Trap | The compact meridian opens into a double-lobed track. A captured shot has its own bright head and tapered trail, visibly leaves orbit and returns to its attacker's actual coordinates. | The ordinary open field shows orbit deployment. The return requires an intercepted line. |
| Spatial Excision | The torn lips now open away from each other. Their illuminated edges follow their respective halves from the floor fracture upward. The targets remain visible through the central cut. | The profile reads clearest looking down the cast direction. |
| Paradox Audience | A pleated canopy opens behind whichever mask holds the decoy role. It projects to the left at frame 24 and to the right by frame 75 as the turn passes. Gaps between the seats keep the figures distinct. | Between handoffs the three mask silhouettes dominate. |
| Inertia Verdict | Segmented chevrons flex in sequence toward the constraint rails, exposing the open corridor between the jaws. The side teeth stay clear of the targets. | The floor wedges carry more of the direction cue than the smaller central crossbars. |
| Mass Lance | Raised shaft collars and four forged stays give the guard a pierced silhouette. At impact it projects above the trench and emits a separate copper floor response as it sinks. | The far point remains thin at this camera distance. |
| Needle Glass | Twisted scissor-cut facets give the needle several reflecting planes. As the shards separate, each projects a split-spectrum caustic in the stage light. The bright floor marks spread beyond the dark glass at frame 48 and survive its main collapse at frame 75. | The narrowest pieces remain small, but their individual floor marks make the landing positions visible. |
| Glyph Barrage | The obsidian stamp has a pierced, faceted handle. Light shows through the grip above the printing surface as the seals stamp, lift and leave their marks. | The thin handle is clearest in the first two samples. |
| Dawn Sanctuary | The brass plates cup more sharply and the gaps between them survive the wave. Lower orb and floor exposure separate the unfolding petals from the healing perimeter. | The pulse centre remains near-white at its brightest. |

**Quality assessment.** I scored the three borderline casts at **9/10** after a second corrective pass and fresh capture. Needle Glass now leaves separated light prints after its dark shards fall. The opening and closing cone gives Daybreak Exposure a stronger silhouette change, and Paradox Audience shows the decoy changing seats at play distance. The other ten meet the same 9/10 bar in the reviewed framing, including the two defensive fields in their triggered states below. The 295 earlier casts screened from historical footage retain their prior assessments.

## Reproducing the field interactions

Start at the repository root with the sandbox production build available. The incoming-drill run uses the real first dummy as the attacker, positions it beyond the field, and enables the normal drill after the ward deploys. The recording checks for a cancellation pulse or for both a visible captured dart and a completed return before accepting a strip.

| Real drill contact | Observed payoff |
| --- | --- |
| Antiphase | The first line was intercepted by frame 20. The foils pinched together at frame 28 and reopened by frame 36. [Gameplay](field-contacts/antiphase.webp) · [Frame states](field-contacts/antiphase.json) |
| Lagrange Trap | A captured attack was in orbit at frame 28. Its head and five trail samples remained visible at frame 36. By frame 54 the shot had returned and the trail had cleared. [Gameplay](field-contacts/lagrange-trap.webp) · [Frame states](field-contacts/lagrange-trap.json) |

```sh
node tools/capture-standard-catalog.mjs /tmp/field-contact-review \
  matrix-expansion/antiphase matrix-expansion/lagrange-trap --dist --field-contact
```
