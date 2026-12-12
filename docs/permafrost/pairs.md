# Element combinations

The sandbox uses the combat resolver to select a reaction. The two orders share a visual recipe. For authored reactions, casting the driving element second increases intensity. The 23 same-element repeats stack without an extra fusion.

The six sheets show isolated WebGL effects without the player, scene lighting, postprocessing or gameplay camera. Run `node tools/render-pair-atlas.mjs` with Playwright and Chromium installed to regenerate them.

| Mixed pairs | Combat behavior |
| --- | --- |
| 15 authored | Order affects intensity |
| 70 rule-based | Capability tags determine the result |
| 165 independent | Both effects remain active. Wind lifts earth as dust without adding damage |
| 3 refused | No fusion. The preview shows the materials separating |

These are the base combat rules. Conditional Catalyst signatures in Reaction Lab depend on additional factors such as catalysts and environmental parameters.

## Pairs 1–45

![Isolated combination previews](pairs-1.jpg)

| Elements | Outcome | Visual layers | Driving element |
|---|---|---|---|
| arcane + void | Null Sigil | implosion | void |
| blood + holy | Sacrificial Sanctuary | ward | holy |
| cosmic + gravity | Celestial Orbit | orbit | gravity |
| crystal + light | Prism Cathedral | pulse + bloom | light |
| crystal + sound | Resonance Fracture | fracture + bloom | sound |
| earth + nature | Living Bastion | ward + bloom | nature |
| fire + frost | Thermal Shock | plume + bloom | frost |
| fire + nature | Wildfire | plume + bloom | fire |
| fire + water | Vapor Dominion | plume | fire |
| force + tech | Autonomous Bastion | ward | tech |
| frost + water | Glacial Bloom | pool + bloom | frost |
| illusion + shadow | Phantom Theatre | echo | illusion |
| motion + time | Paradox Velocity | echo | time |
| poison + wind | Miasma Corridor | sweep + plume | wind |
| storm + water | Storm Conduction | arcs + pool | storm |
| arcane + blood | Arcane Amplification | amplify + plume | — |
| arcane + cosmic | Arcane Amplification | amplify | — |
| arcane + crystal | Arcane Amplification | amplify + bloom | — |
| arcane + earth | Arcane Amplification | amplify + bloom | — |
| arcane + fire | Arcane Amplification | amplify + plume | — |
| arcane + force | Arcane Amplification | amplify | — |
| arcane + frost | Arcane Amplification | amplify + bloom | — |
| arcane + gravity | Arcane Amplification | amplify | — |
| arcane + holy | Arcane Amplification | amplify | — |
| arcane + illusion | Arcane Amplification | amplify | — |
| arcane + light | Arcane Amplification | amplify | — |
| arcane + motion | Arcane Amplification | amplify | — |
| arcane + nature | Arcane Amplification | amplify + bloom | — |
| arcane + poison | Arcane Amplification | amplify + plume | — |
| arcane + shadow | Arcane Amplification | amplify + plume | — |
| arcane + sound | Arcane Amplification | amplify | — |
| arcane + storm | Arcane Amplification | amplify + arcs | — |
| arcane + tech | Arcane Amplification | amplify + arcs | — |
| arcane + time | Arcane Amplification | amplify | — |
| arcane + water | Arcane Amplification | amplify + plume | — |
| arcane + wind | Arcane Amplification | amplify | — |
| blood + fire | Cauterise | bind | — |
| blood + nature | Thornblood | bind + bloom | — |
| blood + poison | Septic Wound | bind | — |
| blood + storm | Arrest | bind + arcs | — |
| blood + time | Borrowed Pulse | orbit + pool | — |
| cosmic + time | Starfall Delay | orbit | — |
| cosmic + void | Starless | implosion | — |
| crystal + fire | Heat Lens | pulse + bloom | — |
| crystal + force | Splinter Break | fracture + bloom | — |

## Pairs 46–90

![Isolated combination previews](pairs-2.jpg)

| Elements | Outcome | Visual layers | Driving element |
|---|---|---|---|
| crystal + gravity | Crush Shatter | implosion + bloom | — |
| crystal + motion | Shatter Rush | sweep | — |
| crystal + storm | Arc Prism | arcs + bloom | — |
| earth + fire | Magma Seam | pool + plume | — |
| earth + frost | Permafrost | bloom | — |
| earth + sound | Tremor | pulse + bloom | — |
| earth + water | Mire | pool | — |
| fire + light | Searing Light | pulse | — |
| fire + poison | Toxic Fumes | plume | — |
| fire + storm | Plasma Arc | arcs + plume | — |
| fire + wind | Firestorm | vortex | — |
| force + frost | Splinter Break | fracture + bloom | — |
| force + gravity | Crushing Momentum | implosion | — |
| force + holy | Aegis | ward | — |
| force + void | Unmaking | implosion | — |
| force + wind | Concussive Gust | sweep | — |
| frost + gravity | Crush Shatter | implosion + bloom | — |
| frost + motion | Shatter Rush | sweep | — |
| frost + poison | Cryo Venom | bind + bloom | — |
| frost + sound | Fracture Chorus | fracture + bloom | — |
| frost + storm | Superconduct | arcs + bloom | — |
| frost + wind | Blizzard Front | sweep + bloom | — |
| gravity + motion | Gravity Slingshot | orbit | — |
| gravity + water | Undertow | implosion + pool | — |
| holy + poison | Purge | pulse | — |
| holy + shadow | Dispel Shade | pulse | — |
| holy + void | Unmaking | implosion | — |
| illusion + light | Mirage | echo | — |
| light + nature | Bloomlight | pulse + bloom | — |
| motion + tech | Railspark | sweep + arcs | — |
| nature + poison | Blight | bind + bloom | — |
| nature + water | Overgrowth | pool + bloom | — |
| poison + water | Contaminated Tide | pool | — |
| shadow + void | Abyss | implosion | — |
| sound + wind | Thunderclap | pulse | — |
| storm + tech | Overload | arcs | — |
| storm + wind | Static Squall | sweep + arcs | — |
| tech + void | Unmaking | implosion | — |
| time + wind | Stalled Gale | bind | — |
| water + wind | Squall | sweep + pool | — |
| blood + cosmic | Independent | parallel | — |
| blood + crystal | Independent | parallel | — |
| blood + earth | Independent | parallel | — |
| blood + force | Independent | parallel | — |
| blood + frost | Independent | parallel | — |

## Pairs 91–135

![Isolated combination previews](pairs-3.jpg)

| Elements | Outcome | Visual layers | Driving element |
|---|---|---|---|
| blood + gravity | Independent | parallel | — |
| blood + illusion | Independent | parallel | — |
| blood + light | Independent | parallel | — |
| blood + motion | Independent | parallel | — |
| blood + shadow | Independent | parallel | — |
| blood + sound | Independent | parallel | — |
| blood + tech | Independent | parallel | — |
| blood + void | Independent | parallel | — |
| blood + water | Independent | parallel | — |
| blood + wind | Independent | parallel | — |
| cosmic + crystal | Independent | parallel | — |
| cosmic + earth | Independent | parallel | — |
| cosmic + fire | Independent | parallel | — |
| cosmic + force | Independent | parallel | — |
| cosmic + frost | Independent | parallel | — |
| cosmic + holy | Independent | parallel | — |
| cosmic + illusion | Independent | parallel | — |
| cosmic + light | Independent | parallel | — |
| cosmic + motion | Independent | parallel | — |
| cosmic + nature | Independent | parallel | — |
| cosmic + poison | Independent | parallel | — |
| cosmic + shadow | Independent | parallel | — |
| cosmic + sound | Independent | parallel | — |
| cosmic + storm | Independent | parallel | — |
| cosmic + tech | Independent | parallel | — |
| cosmic + water | Independent | parallel | — |
| cosmic + wind | Independent | parallel | — |
| crystal + earth | Independent | parallel | — |
| crystal + frost | Independent | parallel | — |
| crystal + holy | Independent | parallel | — |
| crystal + illusion | Independent | parallel | — |
| crystal + nature | Independent | parallel | — |
| crystal + poison | Independent | parallel | — |
| crystal + shadow | Independent | parallel | — |
| crystal + tech | Independent | parallel | — |
| crystal + time | Independent | parallel | — |
| crystal + void | Independent | parallel | — |
| crystal + water | Independent | parallel | — |
| crystal + wind | Independent | parallel | — |
| earth + force | Independent | parallel | — |
| earth + gravity | Independent | parallel | — |
| earth + holy | Independent | parallel | — |
| earth + illusion | Independent | parallel | — |
| earth + light | Independent | parallel | — |
| earth + motion | Independent | parallel | — |

## Pairs 136–180

![Isolated combination previews](pairs-4.jpg)

| Elements | Outcome | Visual layers | Driving element |
|---|---|---|---|
| earth + poison | Independent | parallel | — |
| earth + shadow | Independent | parallel | — |
| earth + tech | Independent | parallel | — |
| earth + time | Independent | parallel | — |
| earth + void | Independent | parallel | — |
| earth + wind | Independent | vortex | — |
| fire + force | Independent | parallel | — |
| fire + gravity | Independent | parallel | — |
| fire + holy | Independent | parallel | — |
| fire + illusion | Independent | parallel | — |
| fire + motion | Independent | parallel | — |
| fire + shadow | Independent | parallel | — |
| fire + sound | Independent | parallel | — |
| fire + tech | Independent | parallel | — |
| fire + time | Independent | parallel | — |
| fire + void | Independent | parallel | — |
| force + illusion | Independent | parallel | — |
| force + light | Independent | parallel | — |
| force + motion | Independent | parallel | — |
| force + nature | Independent | parallel | — |
| force + poison | Independent | parallel | — |
| force + shadow | Independent | parallel | — |
| force + sound | Independent | parallel | — |
| force + storm | Independent | parallel | — |
| force + time | Independent | parallel | — |
| force + water | Independent | parallel | — |
| frost + holy | Independent | parallel | — |
| frost + illusion | Independent | parallel | — |
| frost + light | Independent | parallel | — |
| frost + nature | Independent | parallel | — |
| frost + shadow | Independent | parallel | — |
| frost + tech | Independent | parallel | — |
| frost + time | Independent | parallel | — |
| frost + void | Independent | parallel | — |
| gravity + holy | Independent | parallel | — |
| gravity + illusion | Independent | parallel | — |
| gravity + light | Independent | parallel | — |
| gravity + nature | Independent | parallel | — |
| gravity + poison | Independent | parallel | — |
| gravity + shadow | Independent | parallel | — |
| gravity + sound | Independent | parallel | — |
| gravity + storm | Independent | parallel | — |
| gravity + tech | Independent | parallel | — |
| gravity + time | Independent | parallel | — |
| gravity + void | Independent | parallel | — |

## Pairs 181–225

![Isolated combination previews](pairs-5.jpg)

| Elements | Outcome | Visual layers | Driving element |
|---|---|---|---|
| gravity + wind | Independent | parallel | — |
| holy + illusion | Independent | parallel | — |
| holy + light | Independent | parallel | — |
| holy + motion | Independent | parallel | — |
| holy + nature | Independent | parallel | — |
| holy + sound | Independent | parallel | — |
| holy + storm | Independent | parallel | — |
| holy + tech | Independent | parallel | — |
| holy + time | Independent | parallel | — |
| holy + water | Independent | parallel | — |
| holy + wind | Independent | parallel | — |
| illusion + motion | Independent | parallel | — |
| illusion + nature | Independent | parallel | — |
| illusion + poison | Independent | parallel | — |
| illusion + sound | Independent | parallel | — |
| illusion + storm | Independent | parallel | — |
| illusion + tech | Independent | parallel | — |
| illusion + time | Independent | parallel | — |
| illusion + water | Independent | parallel | — |
| illusion + wind | Independent | parallel | — |
| light + motion | Independent | parallel | — |
| light + poison | Independent | parallel | — |
| light + sound | Independent | parallel | — |
| light + storm | Independent | parallel | — |
| light + tech | Independent | parallel | — |
| light + time | Independent | parallel | — |
| light + void | Independent | parallel | — |
| light + water | Independent | parallel | — |
| light + wind | Independent | parallel | — |
| motion + nature | Independent | parallel | — |
| motion + poison | Independent | parallel | — |
| motion + shadow | Independent | parallel | — |
| motion + sound | Independent | parallel | — |
| motion + storm | Independent | parallel | — |
| motion + void | Independent | parallel | — |
| motion + water | Independent | parallel | — |
| motion + wind | Independent | parallel | — |
| nature + shadow | Independent | parallel | — |
| nature + sound | Independent | parallel | — |
| nature + storm | Independent | parallel | — |
| nature + tech | Independent | parallel | — |
| nature + time | Independent | parallel | — |
| nature + void | Independent | parallel | — |
| nature + wind | Independent | parallel | — |
| poison + shadow | Independent | parallel | — |

## Pairs 226–253

![Isolated combination previews](pairs-6.jpg)

| Elements | Outcome | Visual layers | Driving element |
|---|---|---|---|
| poison + sound | Independent | parallel | — |
| poison + storm | Independent | parallel | — |
| poison + tech | Independent | parallel | — |
| poison + time | Independent | parallel | — |
| poison + void | Independent | parallel | — |
| shadow + sound | Independent | parallel | — |
| shadow + storm | Independent | parallel | — |
| shadow + tech | Independent | parallel | — |
| shadow + time | Independent | parallel | — |
| shadow + water | Independent | parallel | — |
| shadow + wind | Independent | parallel | — |
| sound + storm | Independent | parallel | — |
| sound + tech | Independent | parallel | — |
| sound + time | Independent | parallel | — |
| sound + void | Independent | parallel | — |
| sound + water | Independent | parallel | — |
| storm + time | Independent | parallel | — |
| storm + void | Independent | parallel | — |
| tech + time | Independent | parallel | — |
| tech + water | Independent | parallel | — |
| tech + wind | Independent | parallel | — |
| time + void | Independent | parallel | — |
| time + water | Independent | parallel | — |
| void + water | Independent | parallel | — |
| void + wind | Independent | parallel | — |
| earth + storm | Refused – Grounded | refusal | — |
| illusion + void | Refused – Nothing to fool | refusal | — |
| light + shadow | Refused – Cancellation | refusal | — |
