# Eteru in Ability Matrix

Search the spellbook for **#4767** to cast Heart of the Tide, **#1083** to fire Winter’s Point, or **#4926** for Angel Strike. Use **Ultimate moves** for the 18 finishers. A filter can combine the Matrix element with the source category or combat role. An exact number distinguishes variants that share a name. The in-arena book and the outer Matrix picker read the same data.

See [individual combat tuning](eteru-balance.md), [the three-pose review and retakes](eteru-review/README.md) and [the in-arena performance test](eteru-performance.md).

## Roster

The [source revision](https://github.com/SunneV/Eteru-ThreeJS-VFX/tree/3b8ed653adbe334631e3e8b8bbf98122016b8641) contains 4,930 procedural effects. The first 4,804 retain their original release identities. Each row in [the catalog](../presets/eteru/catalog.json) records its source key, renderer kind, text, school, category, scale, duration and stable Matrix UID from `eteru/1` through `eteru/4930`. Use that UID for saves, replays and imports. The arena accepts `?ability=eteru/4926&cast=1` and the outer book accepts `#eteru_4926`.

Eteru supplies the visuals. The Matrix supplies targeting, combat behavior, range, cooldowns, animation selection and role budgets. The [generator](../scripts/eteru-catalog.mjs) maps 14 schools into the existing 23 elements. For example, Ice maps to Frost, Air to Wind and Lightning to Storm. Raw ore, physical strikes and machinery from Metal split between Earth, Force and Tech. ID-specific rules handle effects such as time manipulation, holy magic, sound and glass. The original school is always available for search. A gameplay reassignment keeps the upstream role in `sourceRole`.

| Element | Casts | Element | Casts | Element | Casts |
| --- | ---: | --- | ---: | --- | ---: |
| Fire | 639 | Frost | 402 | Lightning | 360 |
| Water | 418 | Earth | 337 | Crystal | 33 |
| Wind | 261 | Sound | 18 | Nature | 341 |
| Poison | 142 | Light | 311 | Holy | 67 |
| Cosmic | 247 | Gravity | 24 | Shadow | 345 |
| Void | 25 | Blood | 199 | Arcane | 360 |
| Illusion | 33 | Time | 47 | Motion | 26 |
| Tech | 76 | Force | 219 | **Total** | **4,930** |

## Combat rules

There are 1,325 line casts, 2,423 ground circles and 1,182 self activations. The 18 ultimates remain in their home elements. The shared [gameplay rules](../presets/eteru/gameplay.js) drive the spellbook descriptions and live actions.

| Role | Count | Arena behavior |
| --- | ---: | --- |
| Attack | 2,868 | A line or landing disc uses normal field contact, cover, elemental exposure and duel damage. The CPU can equip these. |
| Debuff | 213 | A circle applies the Matrix element’s status to living targets and leaves a reactive footprint. |
| Defense | 248 | Refreshes a shield without stacking over a stronger ward. |
| Support | 449 | Healing, wards, sanctuary fields, haste, reach or cooldown recovery according to the effect. |
| Movement | 435 | Increases movement speed by 28–42% while active, depending on the cast. Portals and rifts also request a normal dash. |
| Feedback | 50 | Shortens eligible running cooldowns by the individual focus value. Enable cooldowns to see the change. |
| Environment | 482 | Seeds an elemental field at the chosen point. |
| Ambient | 185 | Places a reactive field without a direct hit. |

These are Matrix adaptations of effect presets. A weapon or wing summon can be a ward or strike. It does not automatically create a controllable companion. Status names use the existing combat vocabulary. Turn on combat mechanics for fields, wards, healing, debuffs and reactions. Practice retains free casting by default. Use `?cooldowns=1` to enforce cooldowns in practice. Duels enforce Eteru recovery on both sides and share recovery between related variants. The legacy measured balance table and the separate Mutation Lab study roster remain unchanged.

The native ability manager owns the lifetime and concurrent cast limit. Selection loads a shared renderer and the requested procedural components. Only active casts own live effect trees. A volley lands once at the first authored projectile contact. The remaining missiles finish their choreography. Ambient loops end with their configured lifetime. Reduced motion holds a representative authored pose and skips additional combo accents.

Seven existing reactions gain a short contact effect for earth/fire, earth/water, fire/water, fire/frost, frost/water, storm/water and crystal/force. Late loads and obsolete details are discarded. The original combo owns its gameplay and damage. On limited-memory devices the extra details stay off.

## Reproduce and verify

Use a clean source checkout at the pinned revision above. From the Matrix root, with dependencies installed in both projects, run the following commands. Omit `--check` to regenerate the JSON.

```sh
node scripts/eteru-catalog.mjs ../Eteru-ThreeJS-VFX --check
node tools/vendor-eteru.mjs ../Eteru-ThreeJS-VFX
npm run build
npm test
node tools/check-eteru-balance.mjs
node tools/check-eteru-combat.mjs
```

The optional browser checks use Playwright and Chromium. Set `CHROMIUM_PATH` and `CHROMIUM_EXECUTABLE` to the browser executable. Serve the staged `site/` directory on localhost for the arena checks.

```sh
node tools/check-unified-book.mjs
node tools/check-eteru-webgl.mjs --all
node tools/check-eteru-arena.mjs http://127.0.0.1:8058/ --all
node tools/check-eteru-arena.mjs http://127.0.0.1:8058/
```

The accelerated combat run checks all IDs through the bridge, native aim, cast manager, combat attribution, contact and disposal. The WebGL sweep looks for visible pixels in isolated tiles across sampled phases. The production arena sweep checks selection, firing, ownership and cancellation. The shorter arena run draws representative casts in the complete scene. These checks do not establish an individual visual score or a mobile frame rate.

The [license and notices](../packs/sandbox/public/licenses/eteru.txt) ship in the build. The integration uses the host Three.js renderer. It excludes the Eteru editor, Survival game, audio and fonts.
