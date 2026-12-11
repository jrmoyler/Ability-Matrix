# Player input and cast takeover

[Browser runner](../../../tools/verify-territory-play.py) · [Control](evidence/retest/control.jpg) · [Chrysalis Archive](evidence/retest/archive-cast.jpg)

Use the regular root shell and a Vite production build of the sandbox. The runner uses Chromium with SwiftShader, Python Playwright and the environment variable `CHROMIUM_EXECUTABLE`. Run from the repository root with `MATRIX_URL=http://127.0.0.1:5290 python tools/verify-territory-play.py` after serving the shell, presets and sandbox on the same origin. For a local staging tree, link the root index, icons and presets and build the sandbox into its packs/sandbox directory. The shell routes the opt-in flags to the iframe. The runner adds `warm=0` to disable background preparation.

The driver stops the continuous renderer, clears only the startup backlog in the combat accumulator and supplies elapsed time of 1/15 second per rendered frame. Player actions still pass through the actual shell, keyboard, casting bridge, UCSM, territory host and live mutation port. No teleport, injected hit, synthetic mutation or direct territory action is used. This mode tests simulation outcomes. It does not measure rendering throughput or input latency.

## Same ability, different cost

Select Solar Lash with the real spellbook and enable `fire/ignition-front` from the URL. The initial shell ice cast is excluded. The first Solar Lash flies without a territory. For the second shot, the player places Chrysalis Archive with the lab radius increased from 3.7 to 8 so the 4-unit ignition threshold lies inside. Bind the unedited Tide Exchange to the next cast, then click **Cast**. Tide Exchange starts forming on cast admission and contributes no stability rule.

The control projectile spends 100 of 1,000 stability units to become an authoritative Ignition Front pulse. Inside the archive the same mutation spends 75. The 1.34 stability modifier reduces cost to the nearest integer to 100 / 1.34. Both projectiles become pulses through the mutation port. This is evidence for one traveling mutation, not universal compatibility.

## Run through the boundary

[Recorded frames](evidence/retest/frames.json) · [Exit](evidence/retest/exit.jpg) · [Return](evidence/retest/return.jpg)

After clicking the canvas to give the stage keyboard focus, hold Shift+D to run out and Shift+A to return. The trace records a real 1.23× movement rule while inside, a top speed of 8.856 units per second, then loss of the rule at tick 216. Outside, the player turns and runs at 7.2 units per second. The modifier returns at tick 284. Movement samples reflect the preceding step, so the first outside frame can still show the previous speed. The rule change and the subsequent velocity change are separate observations.

These ticks identify frames in this run. The pre-test shell startup time can vary between runs. Traces preserve the exact sampled positions, owner and ability identifiers, mutation authority, balances and resolved rules. Replay checks cover the domain command stream only. The inherited initial Frost Lance remains visible during part of the test, which limits what the images alone establish about the mutation silhouette.

## Challenge input

The lab places a rival Tide Exchange around the stationary player after resetting the domain clock. Close the panel, click the canvas and press **L** to challenge it. The first keypress raises capture progress to 25%. A second press four domain ticks later is refused by the cooldown. The test then waits six more frames between attempts, allowing both the domain and combat clocks to clear their cooldowns. The [contest view](evidence/retest/contest.jpg) shows the first accepted intervention.

The [observed keypress receipts](evidence/retest/challenge-output.txt) show 25, 50, 75 and 100 percent capture. The fourth accepted L press at tick 100 transferred ownership to the player. The first post-capture frame at tick 104 resolved a 1.23 movement multiplier. The player remained stationary in this phase. The measured change is in the effective rule, independent of the earlier movement-speed test.

[Captured territory](evidence/retest/captured.jpg) · [Receipts, cooldown refusal, owner, rule snapshot and replay check](evidence/retest/challenge.json)

The movement and challenge command streams both replayed with matching hashes. Chromium reported zero page errors. No physical-device, human playtest or independent art approval follows from these observations.
