# Permafrost

[Browse all 253 mixed pairs with rendered previews](pairs.md)

Wind and fire create a vortex. At the same location, frost and earth open a seam in the ground. Stone rises on both sides, followed by a travelling line of ice. The nearer bank stays low so the player can see across it.

![Wind and fire followed by Permafrost in the same spot](transition.jpg)

## Reproduce the transition

With Playwright, Chromium and the sandbox dependencies installed, run from the repository root.

```sh
node tools/capture-combo.mjs /tmp/permafrost wind+fire frost+earth@1 --times=0.95,1.33,2.2 --debug --distance=11 --seed=78
```

This exercises the sandbox preview API. The lifecycle tests separately drive landing and reaction cues, reverse the cast order, and check that the old scorch and funnel disappear. Single-element preview calls still extend a scene. Explicit multi-element recipes replace it.

## Tune readability

In the editor, open **Combat — unified state** and adjust **combo accents**. The default is 0.45. It controls secondary particles, reaction volume density, camera shake and selected flash and funnel opacities. The cast, hit timing and status effects stay the same.
