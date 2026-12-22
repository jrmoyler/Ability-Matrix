# Eteru in Ability Matrix

Search the spellbook for **#4767** to cast Heart of the Tide, **#1083** to fire Winter’s Point, or **#4926** for Angel Strike. Use **Ultimate moves** for the 18 finishers. A filter can combine the Matrix element with the source category or combat role. An exact number distinguishes variants that share a name. The in-arena book and the outer Matrix picker read the same data.

See [individual combat tuning](eteru-balance.md), [competitive bot results](eteru-duels.md), [the in-arena review and retakes](eteru-review/arena.md) and [the in-arena performance test](eteru-performance.md).

## Spellbook

Start with an element, search by spell name or ID, and narrow the results by role or source category. Stars save favorites across the two books on the same device. The main book pages through 36 cards at a time. Use **Select only** to explore without firing. The standalone drawer keeps **Arm** and **Cast** separate and uses a short list on narrow screens. Artwork loads from local thumbnail sheets.

[Compact casting dock](eteru-review/dock.png) · [Standalone phone drawer](eteru-review/book.png)

## Roster

The [source revision](https://github.com/SunneV/Eteru-ThreeJS-VFX/tree/3b8ed653adbe334631e3e8b8bbf98122016b8641) contains 4,930 procedural effects. The first 4,804 retain their original release identities. Each row in [the catalog](../presets/eteru/catalog.json) records its source key, renderer kind, text, school, category, scale, duration and stable Matrix UID from `eteru/1` through `eteru/4930`. Use that UID for saves, replays and imports. The arena accepts `?ability=eteru/4926&cast=1` and the outer book accepts `#eteru_4926`.

Eteru supplies the visuals. The Matrix supplies targeting, combat behavior, range, cooldowns, animation selection and role budgets. The [generator](../scripts/eteru-catalog.mjs) maps 14 schools into the existing 23 elements. For example, Ice maps to Frost, Air to Wind and Lightning to the internal key `storm`. The book displays Lightning. Raw ore, physical strikes and machinery from Metal split between Earth, Force and Tech. ID-specific rules handle effects such as time manipulation, holy magic, sound and glass. The original school is always available for search. A gameplay reassignment keeps the upstream role in `sourceRole`.

| Element | Casts | Element | Casts | Element | Casts |
| --- | ---: | --- | ---: | --- | ---: |
| Fire | 625 | Frost | 378 | Lightning | 366 |
| Water | 427 | Earth | 333 | Crystal | 54 |
| Wind | 239 | Sound | 29 | Nature | 335 |
| Poison | 142 | Light | 275 | Holy | 80 |
| Cosmic | 261 | Gravity | 52 | Shadow | 322 |
| Void | 30 | Blood | 184 | Arcane | 329 |
| Illusion | 45 | Time | 55 | Motion | 41 |
| Tech | 87 | Force | 241 | **Total** | **4,930** |

### How mixed spells are filed

Each spell has one Matrix element for browsing, combat and reactions. The element follows what the ability delivers. The source school and category remain searchable. A distinct elemental variant keeps its material, so the quartz and frost versions of Rock Splitter appear in Crystal and Frost respectively.

The review changed 293 assignments relative to `ec13f1a`, including 29 of the 40 Elemental Clashes. Each clash family starts with one school but its five outcomes can differ. For example, the Fire family starts with crossing blades. #4701 releases water, #4702 produces lightning, #4703 raises a fire vortex, #4704 cuts with wind and #4705 ends in a burst of light.

| Ability | Source school | Matrix element | Deciding detail |
| --- | --- | --- | --- |
| #200 Reverse Gravity | Water | Gravity | Water rises against gravity, matching the pull in #661. |
| #2973 Icicle Organ | Ice | Sound | A sound wave travels between the icicles. |
| #4650 Artillery Crown | Nature | Tech | Five cannons fire a coordinated shot. |
| #4846 Vesper Fire | Blood | Fire | Burning coals shed violet flames. |
| #4877 Orbit of Glass | Arcane | Gravity | A black hole bends light around an accretion disk. |
| #4896 Glass Orchard | Ice | Frost | The spires shatter into frost. |
| #4916 Oxblood Storm | Blood | Lightning | Red electrical forks discharge from a cloud. |

See the [per-ID element and tuning table](eteru-review/balance.csv) for all 4,930 placements.

## Combat rules

There are 1,325 line casts, 2,422 ground circles and 1,183 self activations. The 18 ultimates remain in their home elements. The shared [gameplay rules](../presets/eteru/gameplay.js) drive the spellbook descriptions and live actions.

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
