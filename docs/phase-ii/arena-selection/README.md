# Arena selection

Use the main Matrix page or open the standalone sandbox. Inside the arena, open **Spellbook** (on small screens, **Labs** → **Spellbook**). Search all 722 shipped entries and five movement actions by name or ID. Select a Foundry entry to prepare its live cast, or open a reaction or mutation to load its exact scenario. The outer Matrix sidebar remains available for loadout browsing.

| Selection | Where to find it | What happens |
|---|---|---|
| 423 castables and 115 mechanics | Spellbook | Search by name, element or ID. Filter mechanics by family. On the main page, **Select without casting** stops automatic casting. |
| 69 Foundry abilities | **Live casts** | Choose a blueprint and cast. For healing, deploy an injured ally first. [Combat rules and replay](../foundry-live/README.md) |
| 69 reactions | **Reaction Lab** → **Signature reaction** → **Run on nearest arena target** | A practice exercise supplies the selected ingredients and conditions to the shared reaction engine. The live target and territory can affect the outcome. |
| 46 mutations | **Mutation Lab** → **Scenario** → a Mutation entry → **Equip carrier and modifiers in arena** | Equip the shipped carrier and arm its modifier. Cast in the arena. The probe's terrain, second cast and other trigger conditions still need to occur in play. |
| Territories | **Domains** | Inspect rules and deploy domains from the arena dock. |

Use practice mode for exercises. Authored Foundry drafts remain in the editor until compiled and admitted to the shipped registry. The optional training mode retains its separate encounter.

## Evidence

- [69 reaction samples](catalyst-peaks.jpg) and [46 mutation samples](mutation-probes.jpg) show isolated lab renders.
- [Live castable captures](../../review58/castables/README.md) cover selected readability changes.
- [Current visual audit](../project-ascendant/ARENA-REVIEW.md) tracks the independent review required for release.

Run the repository build first. With Playwright available and CHROMIUM_PATH pointing to Chromium, run `node tools/check-unified-book.mjs`, `node tools/check-foundry-picker.mjs` and `node tools/check-arena-labs.mjs`. These checks exercise UI and simulation paths with controlled ticks. They do not measure real-time performance or grant a visual grade.

## Cinder Tack in live combat

The beam points toward the aim before confirmation and brightens on contact. The Chromium capture recorded release at tick 105 and 0.255309 damage on tick 119, leaving the target with 0.744691 health.

| Approach | Contact | Follow-through |
|---|---|---|
| ![Approach](0.webp) | ![Contact](1.webp) | ![Follow-through](2.webp) |

The picker check recorded 69 distinct positive damage or healing outcomes with no page errors at 640 × 440. Each trial used a fresh target state, reset environmental conditions and 140 controlled ticks.

The browser lab check found all 69 reaction options, queued Kiln Rib and confirmed its product. All 46 mutation presets selected an eligible modifier. Equipping Overpressure changed the arena slot to `codex/impulse` and armed `force/overpressure`.
