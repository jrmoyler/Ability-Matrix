# Touch casting

On a phone or tablet (a coarse primary pointer, `(pointer: coarse)`), the sandbox's
**Cast** button aims as well as fires. Desktop mouse and keyboard play is unchanged,
and a touch laptop driven by its trackpad keeps the plain tap-to-cast button.

Code: `packs/sandbox/src/input/TouchCasting.js`, mounted by `TouchControls` (the
stick, look pad, Run, Dash and Cast it already had). Tests: `tests/touch-casting.test.mjs`.

## Gestures

| Gesture on Cast | Result |
|---|---|
| Tap (movement stays inside the 18 px dead zone) | Quick cast in front of the caster, the same cast the old button made |
| Press, drag, release | Drag-to-aim: release casts where the indicator points |
| Drag back onto the button (within 30 px of where the press began), release | Cancel |
| Drag onto **Release here to cancel** (shown at the upper right while you aim, beyond the 120 px an aim drag needs, so aiming straight up never lands on it), release | Cancel |
| Hold still for 450 ms | Held: a short haptic pulse; release recasts at the last aimed point (or quick casts if nothing was aimed yet) |
| Press on a hold-to-fire cast (a summon on station) | Fires for as long as the finger stays down |
| Enter / Space on the focused Cast button | Quick cast |

The drag works like a MOBA aim stick. Screen up is the camera's forward on the ground
and screen right is the camera's right. A **line** cast takes only the direction and
always reaches its full `range`. A **zone** cast moves its circle out with the drag
length, from `minRange` (or 0.2 m) at the edge of the dead zone to `range` at 120 px,
and no further. Self casts (stance, counter, `aimStyle: 'self'`) stay on the caster.
The aim point is projected back onto the screen and given to the aim controller already
in the slot, so the arrow or circle you see while dragging is the same indicator the
desktop uses. A selected combat mechanic is previewed through its own pointer and cast
through `MechanicHost#castAt`.

The Cast button holds its own pointer with pointer capture, and each gesture only
responds to its own pointer id. You can steer with the stick under one thumb and aim
with the other. A second finger on Cast is ignored while one is already aiming.

## Quick slots

A bar above Run, Dash and Cast holds `‹` / `›` (the `[` / `]` cycle through every
ability) and the four most recent abilities. It starts with the first four keyed slots.
A newly selected ability goes in front, and one that is already in the bar keeps its
place, so buttons do not move under your thumb. The selected slot is marked with a
leading `•` and `aria-pressed`, not by colour alone.

## UI rules (DESIGN.md)

- Every target is at least 44 px (Cast is 56–64 px). Focus shows a 2 px `#e9b75b` outline.
- Dark `#101923` surfaces, `#e8edf5` text and `#435268` borders. Bottom, left and right
  offsets use `env(safe-area-inset-*)`, and the sandbox page sets `viewport-fit=cover`.
- A text status line (`role="status"`) at the top of the view reports what is happening,
  for example "Tempest: aiming, 7.3 m — release to cast", "release to cancel" or "cancelled".
- `touch-action: none` on Cast and the bar, with no long-press callout or text
  selection. Double-tap zoom stays off through the viewport meta.
- With reduced motion, the Cancel target's only transition is removed. Haptics go
  through `navigator.vibrate` and are skipped where it is missing or blocked.

## Tuning

`TOUCH_CAST` in `TouchCasting.js` sets these values: `deadZone` (18 px), `maxDrag`
(120 px), `longPressMs` (450), `cancelRadius` (30 px), the haptic pulse lengths, and
`recentSlots` (4).
