# Foundry live arena experiment

Open `/packs/sandbox/?foundryLive=1` on the staged site. The seven buttons target the nearest eligible opponent. Press **Cancel casts** to stop the current windup and all active Foundry casts. The live flag enables Sovereignty and takes precedence over `foundryTraining=1`. Without either flag the arena stays unchanged. Live Foundry is disabled in the Arch-Wizard duel.

## Authority and timing

* The sandbox host installs one adapter on the 30 Hz combat manager. After territory and mechanic updates, the adapter rechecks release eligibility, charges the mechanics actor and steps one shared Foundry MutationEngine. The existing manager commits the resulting events and advances Catalyst and Genesis. Rendering reads positions and committed contacts only.
* The hotbar accepts shipped UIDs. One windup may coexist with earlier released casts. Charge time is automatic. Energy and recovery are shared with mechanics. The adapter tracks per-ability charge deadlines and one 100-point Foundry stamina pool with eight points per second of base regeneration. Territory rules scale consumption and regeneration. Cancel before release to avoid the cost. Cancelling later preserves costs, cooldowns and committed world changes.
* The engine handles motion, contact, authored modifiers and lineage. Scheduled children share the parent's target, repeat and output limits. The host checks cover, allegiance, target generation and protection. UCSM handles counter windows, shields, damage, healing and death. An event bearing a catalog UID alone cannot claim a direct hit. The in-process adapter assumes trusted host code.
* Authored release deposits and contact imprints are distinct. A committed cast-start sends its authored deposit and eligible reagent pair once. Ordinary impacts use the existing Genesis and Catalyst bridges. Catalyst records feed the next mutation tick. The optional pack shadow engine stays separate, so pack and Foundry projectiles do not fuse through direct mutual mutation contacts. They share the arena entities, world and reaction graph.

## Reproduction

Run `node --test tests/foundry-live.test.mjs`. The first test checks the seven slots first and then loads each remaining blueprint in a test slot. Each must produce a positive UCSM damage or healing effect. Support fixtures use a wounded ally. The tests also exercise simultaneous contacts, a real counter, a domain discount, release and cancellation, pending target replacement and replay.

For replay, capture `app.foundryLive.commands()`. In a fresh equivalent host, pass each entry to the adapter's `replay(command)` before the corresponding manager tick, preserving order. Restore the same seed, starting state, positions, generations and other arena inputs separately. Replay verifies the clock and blueprint hash. The regression compares effects, event traces, Catalyst counts and Genesis state hashes. The trace retains the last 512 observations.

With root and sandbox dependencies installed, make Playwright available to Node and run `CHROMIUM_PATH=/path/to/chromium node tools/capture-foundry-live.mjs`. The harness stops animation scheduling, clears boot-time catch-up and advances one application frame per fixed tick. It clicks Proof Mark and then Copper Tap 43 ticks later. [Arena samples and event log](arena.json) record the tick, caster energy and target health in each sample.

| Telegraph | Approach | Contact | After contact |
| --- | --- | --- | --- |
| ![Telegraph](arena-0.webp) | ![Approach](arena-1.webp) | ![Contact](arena-2.webp) | ![After contact](arena-3.webp) |

## Release gates

Keep the experiment off by default. The remaining 62 blueprints have headless coverage only. Broader rollout requires browser and device checks, performance and balance review, and further coverage of independent pack interactions. The test roster does not admit arbitrary editor drafts. Ascendant artwork review and release approval remain separate. No visual grades or blueprint hashes change here.
