# Tick Cage — `codex/tickcage` (time identity pass)
Time · zone. Presentation only; hit timing, radii and damage are unchanged.

## Read in one line
A brass clock face lies under the circle (dark dial, rolled bezel, twelve cream hour blocks, minute ticks, a toothed escapement wheel and two hands). Brass teeth hinge up around it and close like bars while the hands tick; the cage locks when both hands meet at twelve.

## Added layer
`assets/codex/signatures/TimeKit.js` `createTimeDial` (lit brass, `LAYER.WORLD`), posed each frame by `TickCageAbility._poseDial`: hands tick on the way in, converge to twelve on the lock beat, the wheel stops, the dial scales out with the fade.
