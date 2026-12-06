# Balance before / after

Before: `HEAD:presets/balance.json` (2026-12-05T21:23:53.822Z), 423 castables. That file stores the raw stationary measurement as `effects[damage]` (10 HP × blows on the most-hit body, target never leaves the volume).
After: working tree `presets/balance.json` (2026-12-06T05:10:27.938Z), 423 castables, governance `role-budgets@1`.

Three numbers, not one:

- **Raw** — blows × 10 if the target stands in the volume until the cast ends or the 20 s cap. An upper bound, not a duel.
- **Stationary** — the same cast after the role's damage window. This is what one unmoving Archmage loses. It does not reach 150.
- **Competitive** — stationary × the role's movement factor. A moving target steps out, so this is lower. It is an expectation, not a second sandbox measurement.

## What changed for the one-casts

These are the casts whose *before* damage reached a full-health Archmage (150) against a stationary target.

| ability | role | before | raw now | stationary | competitive | cooldown before | cooldown after | blows before | blows after |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| linear-ext/aether | persistent | 430 | 430 | 48 | 17 | 2.8 | 4.5 | 43 | 43 |
| linear-ext/firePortal | persistent | 430 | 430 | 48 | 17 | 3 | 4.5 | 43 | 43 |
| linear-ext/portal | persistent | 430 | 430 | 48 | 17 | 2.6 | 4.5 | 43 | 43 |
| handcast/drone | summon | 190 | 190 | 58 | 26 | 2.5 | 7 | 19 | 19 |
| handcast/monowheel | summon | 170 | 170 | 58 | 26 | 2.5 | 7 | 17 | 17 |
| linear-extended/quake | persistent | 170 | 170 | 48 | 17 | 1.5 | 4.5 | 17 | 17 |
| linear-ext/kraken | persistent | 160 | 160 | 53 | 19 | 2.2 | 4.5 | 16 | 16 |
| linear-extended/acid | persistent | 160 | 160 | 52 | 19 | 2.2 | 4.5 | 16 | 16 |

Casts at or above 150 before: 8. Casts at or above 150 stationary after: 0.

## Pack medians

Before is the old effects damage (raw stationary). After columns are the governed numbers.

| pack | n | median before | median raw | median stationary | median competitive | median cd before | median cd after |
|---|---:|---:|---:|---:|---:|---:|---:|
| atlas | 10 | 10 | 10 | 29.5 | 18.5 | 1.5 | 1.5 |
| casting | 9 | 10 | 10 | 26 | 16 | 7 | 7 |
| codex | 152 | 10 | 10 | 35 | 21 | 1.5 | 1.5 |
| collective | 12 | 50 | 50 | 41 | 20 | 1.5 | 2 |
| handcast | 9 | 90 | 90 | 49 | 20 | 2.5 | 5 |
| linear | 6 | 85 | 85 | 46.5 | 19.5 | 1.5 | 3.3 |
| linear-ext | 10 | 125 | 125 | 48 | 17 | 1.8 | 4.5 |
| linear-extended | 10 | 135 | 135 | 50 | 19 | 2.6 | 4.5 |
| matrix-atelier | 115 | 10 | 10 | 30 | 19 | 3.4 | 3.4 |
| matrix-expansion | 58 | 10 | 10 | 31.5 | 19.5 | 5.5 | 5.5 |
| matrix-new | 12 | 10 | 10 | 34.5 | 21 | 1.5 | 1.5 |
| vfx-shots | 10 | 10 | 10 | 36 | 22 | 1.5 | 1.5 |
| vfx-shots-2 | 10 | 10 | 10 | 36 | 22 | 1.5 | 1.5 |

## Roles

- strike: 356
- persistent: 32
- zone: 20
- conditional: 7
- support: 5
- summon: 2
- defense: 1

## Remeasure

5 casts changed their most-hit blow count versus HEAD. The governance pass was applied on top of the new measurement. Largest shifts:

| ability | blows before | blows after | raw before | raw after |
|---|---:|---:|---:|---:|
| atlas/parallax | 1 | — | 10 | 0 |
| codex/dustmarch | 5 | 6 | 50 | 60 |
| codex/nightfall | 2 | 1 | 20 | 10 |
| codex/seraph | 2 | 1 | 20 | 10 |
| matrix-new/ionstorm | 3 | 2 | 30 | 20 |

## How to read a duel

A portal that is still on screen at 20 s does not deal 430. The mesh keeps its lifetime. After the persistent window (3.6 s) further blows on that target add 0 until the caster leaves the volume long enough for the ledger to reset (0.8 s). The wizard steps out of player volumes unless it is winding up. Conditionals are not chosen until primed. Defense and support do not chip the wizard.

## Visual identities

Public ids, meshes, shaders and preset settings were not rewritten. The three Linear packs stay the quality bar. The Elemental Atelier remaster and the linear lighting pass stay as they shipped. Restyling casts in this change would have moved the hit volumes the remeasure just recorded.
