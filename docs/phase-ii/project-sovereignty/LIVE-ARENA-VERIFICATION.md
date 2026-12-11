# Arena verification

Tested the regular sandbox in Chromium headless shell on Linux with software WebGL (SwiftShader). A local staging directory served the real root shell and presets alongside a Vite production build of the sandbox. Domain gameplay remains opt-in. These are browser checks with automated player input. Neither the browser viewport nor the touch emulation is physical hardware evidence.

## Reproduction

1. Open `index.html?sovereignty=1&metamorphosis=0#linear_ice`. Wait for the root shell's automatic first cast to end. The automatic cast does not count as a test input.
2. Open **Labs → Domains**. Pick Whitewater Lock, then **Bind to next arena cast**. Click **Cast** in the parent shell. Inspect **Last result** and **Transitions** from the domain inspector. Verify a new cast ID, activation, caster ownership, finite expiry and falling budget.
3. Repeat with The Return Circuit. Use **More → Arm**, close the actions panel if still open, move the pointer over the arena and click. For keyboard selection, bind Tide Exchange, focus the stage and press Q before aiming and clicking. Avoid clicking on the HUD.
4. Repeat with `metamorphosis=1`. An enabled mutation port proves coexistence only. A nonzero count and lineage would be needed to claim a transformation.

At 1380 × 900, the [Cast trace](evidence/arena/desktop-cast.json) shows the real `linear/ice` cast creating `domain/frost` on tick 194, activating on tick 209 and retaining a reserve of 464 on tick 224. The disabled mutation bridge reported that opt-in was required. The desktop screenshot request timed out during SwiftShader rendering. Use the trace for the authoritative state.

The [second trace](evidence/arena/game-0.json) used an 880 × 578 shell with browser scale factor 0.65. **More → Arm** and a physical-coordinate pointer release in the iframe produced storm on `linear/ice` cast 2. The domain was active on tick 416 with 662 in reserve. **Cast** then created frost on cast 3, observed active on tick 1296. A Q key sent immediately after the intervening dialog close left the water binding pending and produced no cast. Do not count that attempt as a keyboard pass. The command was superseded by the next binding.

## Additional interface checks

In an isolated Chromium page using the real DomainEngine with an in-memory host fixture, all 23 signatures placed successfully. The matrix produced results for all 529 ordered selections. The Foundry drawer loaded, exported, imported and placed Kiln of the Second Sun with 26 nodes, four rules and matching hash `60d95393`. These checks exercise controls and compilation, separate from the real arena inputs above.

## Touch layout and reduced motion

In the direct sandbox with `?sovereignty=1&metamorphosis=1&warm=0`, Playwright simulated touch and a reduced-motion preference. The laboratory opened from the actual dock and closed via its Arena button at all seven viewport sizes below. The Arena button received initial focus. The dialog and its scroll container each had zero measured horizontal overflow. These checks include the prior 840 × 530 editor collision. The existing VFX editor and mobile controls remain outside the modal focus order.

* Desktop 1440 × 900
* Tablets 768 × 1024 and 1024 × 768
* Phones 428 × 926, 320 × 568 and 667 × 375
* [840 × 530 toolbar](evidence/arena/hud.jpg), [open panel](evidence/arena/panel-840.jpg), [small phone](evidence/arena/panel-320.jpg), [measurements](evidence/arena/layouts.json)

For layout capture, the browser used device scale 0.6 and stopped the simulation render loop after startup. Changing the viewport clears the WebGL drawing buffer. The resulting dark stage in these images is for inspecting UI geometry only. The desktop and mobile GPU performance, physical touch, screen reader, all control combinations, and full HUD collision audit remain open.

## Live opt-in and overlap

The [enabled trace](evidence/arena/game-1.json) used the root shell at 880 × 578 and device scale 0.65. The test runner appended `warm=0` to the iframe URL to disable background asset preparation. It stopped continuous rendering and manually advanced game frames around real button and pointer actions. The screen captures show the live scene at observation time. This mode does not establish real-time performance or frame-rate invariance.

| Control | Committed ability | Observation |
|---|---|---|
| [Cast](evidence/arena/cast-small-1.jpg) | linear/ice, cast 2 | Frost active at tick 240 with 304 reserve |
| [More → Arm and click](evidence/arena/arm-small-1.jpg) | linear/ice, cast 3 | Storm active at tick 420 with 430 reserve alongside frost at the same origin with 124 reserve |

Metamorphosis was enabled and reported zero mutations in both observations. These captures show two successful creation paths and shared occupancy. They do not establish cast-by-cast coverage, mutation takeover or a visual approval.

## Keyboard observations

In the 600 × 380 direct sandbox, Q selected and armed `collective/tempest`. The first [pointer test](evidence/arena/key.jpg) at (280, 180) hit the open VFX editor. The [trace](evidence/arena/keyboard.json) recorded no territory and preserved the pending binding. This also illustrates why the narrow editor still needs work. It can cover substantial targeting space even with the lab dock accessible.

With a mouse and keyboard at 600 × 380, pressing G to hide the editor and Q to arm `collective/tempest`, then clicking the verified canvas at (236, 119), produced [Tide Exchange](evidence/arena/q-cast.jpg). The [keyboard trace](evidence/arena/q-cast.json) shows activation at tick 63 and 362 reserve at tick 240. The mutation port was enabled with zero transformations. This controlled render used the same stepped approach as the overlap check.

These captures precede the final host changes to preview suspension, directional alignment and disarming. Recheck those paths against the final build before release.

## Landscape correction

The initial 600 × 380 capture also showed the stick covering Genesis and part of Targets. In short standalone landscape layouts with Sovereignty loaded, the editor now starts collapsed and the three side panels form a row at widths 540–900. In a fresh [600 × 380 touch-emulated capture](evidence/arena/landscape-fixed.jpg) the collapsed row ends at y=158 and the stick begins at y=250. Opening the editor can still cover the aim point. Use G to collapse it. Verify device safe areas and expanded panels on hardware.
