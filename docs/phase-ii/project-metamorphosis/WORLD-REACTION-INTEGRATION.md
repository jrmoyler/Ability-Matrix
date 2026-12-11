# World and reaction integration (Genesis and Catalyst)

## Genesis

- **Reading:** `observeWorld(world, x, z)` samples a cell and returns `{ regionId, material, element, parameters }`, with the seven normalized parameters: temperature, moisture, conductivity, saturation, contamination, stability, volatility. The engine samples sparsely: when an instance enters a new cell, or every 10 ticks.
- **Writing:** only through `world.enqueue(deposit)`. A deposit is a `reaction-product` with one normalized adjustment on temperature, moisture, charge, integrity, contamination or saturation. It is clamped to ±1, tagged `metamorphosis` and `world-state`, and limited to 8 per tick. Genesis applies it on its own step.
- **Uses:** world conditions in `when.world` and `cellElement`; trails from `aftermath` (Ignition Front heats the ground behind it); residues from degradation and blooms (Corrosive Decay raises contamination, Hygroscopic Bloom draws moisture). Leader Fork picks its branch directions from the three most conductive neighbouring cells.

## Catalyst

- **Reading:** `tapCatalyst(bridge, sink)` wraps the reaction engine's `step` without changing it. Each committed record whose consequence activated is offered to `engine.observeReaction` on the next engine step. Records are deduplicated by `eventId` for 120 ticks, so a record offered twice counts once.
- **Writing:** `emitsReaction` modifiers submit one environmental contact through `app.catalyst.engine.submit`. The resident element of the cell meets the instance's dominant element, with full attribution. A submission error is caught and returned as `{ accepted: false }`, never thrown. At most 4 per tick.
- **Lab injection:** *Inject reaction through Catalyst* submits two terrain impacts to UCSM, which Catalyst resolves as it would any combat contact. Nothing is written into Catalyst directly.

## Loop safety

A mutation can cause a reaction, which can trigger a mutation, and so on. Three guards bound this chain:

1. **Causal depth.** Each submitted reaction records its depth (the triggering reaction's depth + 1). Reactions at depth ≥ 3 do not trigger mutations (`causal-depth`), and none deeper is emitted. The causal map is capped at 512 entries.
2. **Tags.** Metamorphosis hits carry `parentReactionId`, which Catalyst ignores for new contacts, and the `world-state` tag, which Genesis ignores for terrain impacts. Its own damage therefore never starts a second reaction or terrain chain.
3. **Budgets.** 24 mutation events, 4 reactions and 8 deposits per tick.

The `feedback-loop-guard` scenario seeds nature ground, places three Fuel Draft fire fields side by side and injects a fire + nature reaction among them, so each field's emissions can feed the next. It runs 90 ticks. It checks that reactions were emitted, that none exceeded the causal bound, and that emissions stayed within the per-tick budget.

## Tick order

Headless (`createSimulation`):

1. Catalyst records from the previous tick → `engine.observeReaction`
2. `engine.step()`, then `drain()`
3. `manager.advance()`, which resolves hits and runs Genesis and Catalyst through the existing combat-world bridge
4. kill confirmation

Live: `App` calls `metamorphosis.update(dt)` after the world-state update. `engine.advance(dt)` runs whole fixed steps, the outbox is drained, the presentation is synced, and kills are confirmed.
