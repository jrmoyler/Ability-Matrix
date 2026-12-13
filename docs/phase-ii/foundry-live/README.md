# Foundry live arena

In the sandbox choose **Live casts** (under **Labs** on smaller screens), select one of the 69 shipped blueprints, then press **Cast**. The picker shows delivery, allegiance, range and base energy. **Quick casts** keeps the original seven shortcuts. **Hide** leaves active casts running. **Cancel casts** interrupts windup and stops active Foundry casts. Reopening the panel preserves charges, stamina and selection.

For healing, select a support ability and use **Deploy ally** to place a wounded practice ally three metres ahead of the camera-facing caster. Redeploying replaces that target. The ally starts at 2/5 health, shares arena combat, and disappears on entering a duel. Reproduce ally deployment as an external input during replay. Offensive casts target the nearest eligible opponent.

The dock opens without flags. Use `?foundryLive=1` to open the panel at boot. This takes precedence over isolated `?foundryTraining=1`. Territory services start with the sandbox. Live Foundry casts are disabled in Arch-Wizard duels.

## Authority and timing

* The sandbox host installs one adapter on the 30 Hz combat manager. After territory and mechanic updates, the adapter rechecks release eligibility, charges the mechanics actor and steps one shared Foundry MutationEngine. The existing manager commits the resulting events and advances Catalyst and Genesis. Rendering reads positions and committed contacts only.
* The hotbar accepts shipped UIDs. One windup may coexist with earlier released casts. Charge time is automatic. Energy and recovery are shared with mechanics. The adapter tracks per-ability charge deadlines and one 100-point Foundry stamina pool with eight points per second of base regeneration. Territory rules scale consumption and regeneration. Cancel before release to avoid the cost. Cancelling later preserves costs, cooldowns and committed world changes.
* The engine handles motion, contact, authored modifiers and lineage. Scheduled children share the parent's target, repeat and output limits. The host checks cover, allegiance, target generation and protection. UCSM handles counter windows, shields, damage, healing and death. An event bearing a catalog UID alone cannot claim a direct hit. The in-process adapter assumes trusted host code.
* Authored release deposits and contact imprints are distinct. A committed cast-start sends its authored deposit and eligible reagent pair once. Ordinary impacts use the existing Genesis and Catalyst bridges. Catalyst records feed the next mutation tick. The optional pack shadow engine stays separate, so pack and Foundry projectiles do not fuse through direct mutual mutation contacts. They share the arena entities, world and reaction graph.

## Reproduction

Run `node --test tests/foundry-live.test.mjs`. The first test exercises every picker entry against the full shipped allowlist. Each must produce a positive UCSM damage or healing effect. Support fixtures use a wounded ally. The tests also exercise simultaneous contacts, a real counter, a domain discount, release and cancellation, pending target replacement and replay.

For replay, capture `app.foundryLive.commands()`. In a fresh equivalent host, pass each entry to the adapter's `replay(command)` before the corresponding manager tick, preserving order. Restore the same seed, starting state, positions, generations and other arena inputs separately. Replay verifies the clock and blueprint hash. The regression compares effects, event traces, Catalyst counts and Genesis state hashes. The trace retains the last 512 observations.

With root and sandbox dependencies installed, make Playwright available to Node and run `CHROMIUM_PATH=/path/to/chromium node tools/capture-foundry-live.mjs`. The harness stops animation scheduling, clears boot-time catch-up and advances one application frame per fixed tick. It clicks Proof Mark and then Copper Tap 43 ticks later. [Arena samples and event log](arena.json) record the tick, caster energy and target health in each sample.

| Telegraph | Approach | Contact | After contact |
| --- | --- | --- | --- |
| ![Telegraph](arena-0.webp) | ![Approach](arena-1.webp) | ![Contact](arena-2.webp) | ![After contact](arena-3.webp) |

## Release gates

After building the sandbox, use `CHROMIUM_PATH=/path/to/chromium node tools/check-foundry-picker.mjs` to exercise the default dock, all 69 picker inputs, ally deployment, live combat ticks and Three.js object updates. The harness restores health and energy and resets world and reaction state between trials. In the 640 × 440 production Chromium run, all 69 picker entries produced positive direct damage or healing with zero page exceptions over 140 combat ticks per trial. It does not grade frame quality or measure real-device performance. The four images above document the earlier two-cast interaction only.

Only shipped definitions are admitted. Arbitrary editor drafts, physical-device performance, balance review, independent pack interactions and Ascendant artwork approvals remain separate.
