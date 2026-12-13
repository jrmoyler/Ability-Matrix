# Arena motion and effect review

The camera now translates the orbit pivot and eye together. Impact displacement is removed after both render layers. The tracking limit depends on zoom, aspect ratio and field of view. Reduced motion retains manual controls.

## Gameplay checks

Use right drag or touch to set a low angle. Cast Rune Meteor, then Chrono Recall and Crosscut Gust. Watch the caster during the reversal, check the pitch after impact and repeat at close zoom in portrait. Enable reduced motion and repeat to check that automatic framing and shake stop. The automated checks in [visibility guards](../../../tests/arena-visibility-guards.test.mjs) and [camera restoration](../../../tests/upgrade-camera-restore.test.mjs) exercise orbit stability, portrait framing, rapid returns and impact recovery.

## Isolated WebGL checks

These are diagnostic renders of effect components. They omit arena lighting, action timing and other simultaneous casts. A faint or missing sample needs a gameplay retake before scoring.

- [Foundry contacts](fr-grid.jpg)
- [Catalyst reactions](reactions-smoke.png)
- [Mutation probes](mutations-smoke.png)
- Territory lifecycle samples for [Cosmic](cosmic.webp), [Shadow](shadow.webp) and [Void](void.webp)

The existing [catalog review](../README.md) predates these changes. No release grades have been assigned from the isolated checks.

## Production arena samples

Chromium software rendering, 480 × 300, 512 px shadows and a fixed 30 Hz simulation. The two columns are separated by 30 simulation ticks. These samples check framing at selected moments.

| Cast | Earlier | Later |
| --- | --- | --- |
| Rune Meteor | ![Meteor](runemeteor18.png) | ![Meteor follow-through](runemeteor30.png) |
| Chrono Recall | ![Recall outbound](recall18.png) | ![Recall return](recall30.png) |
| Crosscut Gust | ![Crossing](crosscut18.png) | ![Wake](crosscut30.png) |
