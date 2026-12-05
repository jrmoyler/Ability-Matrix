# Covenant Weaving encounters

Each route goes through the spellbook and the sandbox arena. The Cast rows use the shipped one-click recipe. The Arm rows issue three pointer placements spaced 32 fixed simulation ticks apart. The traces record simulation ticks, link IDs and the observed contact. The corresponding JPEG puts Cast above Arm, with trigger on the left and payoff on the right.

## Opponents and setup

The replay starts at a fixed camera and 30 simulation frames per second, with the caster and three visible dummies reset for each route. The probe positions targets at the observed lane, junction or centroid after the graph closes. Defensive cases submit labeled enemy projectiles, and Prismatic Cathedral receives an enemy terrain strike at a facet. The root test injures the caster through a hostile hit before observing healing. The wind and shadow tests move the player onto a lane to exercise entry and inspect the resulting speed or displacement. Final-wave Cast uses the production practice sequence. Manual final-wave runs use the same labeled opposition and rider movement with all three anchors placed through arena input.

The Sanctum Concord interactions record successful stacking, the next hit after a shrine breaks in the same encounter, and reversed activation order in a fresh encounter. Each record includes both health ledgers, incoming attack identity, live link IDs, guard and bank state.

## Reproduce

Build the sandbox first and point the environment variables at the local Playwright module and Chromium executable.

```sh
npm ci
npm run build
node tools/live-combat.mjs weave
node tools/live-combat.mjs weave pairs
node --test --test-name-pattern='two rail riders' tests/weave-final.test.mjs
git worktree add --detach ../ability-main a8237db
ln -s "$(pwd)/node_modules" ../ability-main/node_modules
node tools/live/weave-regression.mjs ../ability-main
node tools/live/weave-regression.mjs .
```

The Vector Rail traces record six launches for two stationary riders on the base and two launches after the fix. [Before](regression/vector-rail-before.json) · [After](regression/vector-rail-after.json)

The first seven encounter probes check the October design's additional effects. The frost target receives a documented training shield to survive repeated exposure; the storm target begins an actual interruptible command. Hydrostatic Labyrinth and Prismatic Cathedral receive a projectile aimed through a connected facet, with the original aim and redirected endpoint recorded. Tectonic Triangulation samples the ground surface and the standing character's height. Jetstream Loom launches two identical Chain Arc shots simultaneously from inside and outside the lane, recording the distance each front travels over the same time. The independent scorecard tracks which of these outcomes the captured builds have demonstrated.

## Comparable runtime traces

Six first-wave regressions use identical positions, inputs and clocks on each checkout. The traces contain actual status, interrupt result, projectile recipient/endpoint, victim location, terrain height and travel-front measurements. [Base trace](regression/signatures-before.json) · [Candidate trace](regression/signatures-after.json)

```sh
node tools/live/weave-signatures.mjs ../ability-main
node tools/live/weave-signatures.mjs .
node --test tests/weave-expansion.test.mjs tests/weave-final.test.mjs
```

Projectile contacts use the first live facet crossed on the traveled segment. The October spec gives no precedence for two facets crossed at the very same point. A tie leaves the original trajectory intact. A single crystal facet uses the crystal shader’s existing 0.66 air/glass ratio for its bend. A water lane carries the remaining distance toward its forward endpoint. Breaking a facet removes it from subsequent contacts.
