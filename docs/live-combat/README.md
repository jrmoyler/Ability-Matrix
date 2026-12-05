# Live combat validation

[Independent scorecard for 115 mechanics](review.md) · [Interaction matrix](matrix.md) · [Gameplay captures and traces](evidence/)

PR #33 merged at `a8237db`. Its five families each contain 23 playable mechanics. The clean base passes 1,228 tests and builds the production site. The integration uses the existing public IDs and authored catalog.

## Reviewed result

All 115 mechanics have separate Cast and manual Arm traces with four reviewed frames per move. The independent scorecard gives each move at least 9/10 for gameplay correctness, visual readability and player control. All ten family pairings have successful and contested outcomes. The matrix also documents the cases where input order changes the result.

The five family replays used runtime commit `b0022a7` and the same production JavaScript bundle, SHA-256 `6b948ae8a83b9db65fd78c5f41599204694069d07443564c9f6ef42e6faa5fd8`. Every family completed 23 Cast and 23 Arm runs. Each report identifies the observed outcomes. [Weaving](evidence/weave/final-replay.json) · [Stances](evidence/stance/final-replay.json) · [Counters](evidence/counter/final-replay.json) · [Worldshaping](evidence/worldshape/final-replay.json) · [Convergence](evidence/convergence/final-replay.json).

Maestro of Ruin exposed a timing error during the production replay. Separate pulses from a lingering spell could count as additional casts and pay out the same three-beat cadence twice. The expansion combat adapter now keeps the identity of each spell instance across its pulses. A regression exercises overlapping instances of the same spell, and the [stance validation](validated-stance.md) links the before-and-after gameplay.

## Play the encounters

On a running preview, open one of the paths below. Each encounter puts its two Arm controls beside the arena. Every action still goes through the usual player input and combat managers.

| Path | What to look for |
| --- | --- |
| `/?encounter=aegis-backdraft` | A timed counter returns the incoming drill strike. An early counter expires and allows the held stance to bank damage. |
| `/?encounter=floodplain-catalyst` | A dry charge fails. A water imprint from the field supplies the ingredient for the next charge. |
| `/?encounter=ridge-circuit` | Raise a ridge across an existing link to break it. Try the ridge first, then retry placement after expiry. A link can form if both anchors are still alive. |

## Repeat the checks

Run from the repository root with Node ≥22 and npm. The production build installs the individual pack dependencies. Capture uses Playwright and a Chromium executable. To use a local Playwright installation, point `PLAYWRIGHT_MODULE` to its absolute `index.mjs` and `CHROMIUM_EXECUTABLE` to the browser binary.

```sh
npm ci
npm run build
npm test
for family in weave stance counter worldshape convergence; do
  node tools/live-combat.mjs "$family"
  node tools/live-combat.mjs "$family" pairs
done
```

To replay a single move, append its public slug, for example `node tools/live-combat.mjs counter facet-reprisal`. Set `MECHANICS_EVIDENCE_DIR` to a temporary directory for verification without replacing reviewed files. For a clean, isolated replay of one family, run `node tools/live-suite.mjs weave`. It records the checked-out commit and the SHA-256 digest of the JavaScript bundle served during the run. Each replay writes fresh evidence to a temporary directory. Audit the traces and their independent review fingerprints with `node tools/audit-live-routes.mjs --reviewed`. Check the ten interaction pairs with `node tools/audit-live-pairs.mjs`. Each successful two-route trace has a matching four-panel JPEG. Read the tick and outcome in each JSON alongside the image. A missing sheet or a missing passing review keeps the gate open.

```sh
python -m http.server 8193 --bind 127.0.0.1 --directory site
# In another shell
node tools/live-controls.mjs http://127.0.0.1:8193
# With a staged base site at port 8194
BENCH_SOFTWARE=1 node tools/live-benchmark.mjs http://127.0.0.1:8194 http://127.0.0.1:8193 /tmp/frame-times.json
```

## Measurement conditions

Route captures fix the simulation at 30 Hz, place three visible training opponents, reset encounter vitals and replace the recipe's frame waits. The driver clicks the spellbook, Cast, Arm and the arena. Family fixtures can stage incoming threats, movement and target formations. Read each fixture beside its traces to distinguish player actions from the opponent's scenario inputs. The capture renderer draws the trigger and payoff frames on demand with reduced shadows and a 0.75 device pixel ratio. The separate frame-time benchmark uses native animation frames and the production renderer. Mobile coverage uses emulated touch.

## Frame times on the production build

Both revisions ran the same three inputs in a single browser session per revision. The Living Floodplain raised terrain, Storm Catalyst consumed a water imprint, and Infernal Circuit linked three anchors and left a fire footprint. The benchmark sampled native animation frames during the encounter and then inspected the arena four simulation seconds after Clear.

| Trial and revision | Frames | Whole encounter median / p95 | Busiest 12 frames median / p95 |
| --- | ---: | ---: | ---: |
| Four CPU cores, base | 109 | 466.6 / 1,933.2 ms | 383.3 / 899.9 ms |
| Four CPU cores, PR | 106 | 383.3 / 1,899.9 ms | 83.3 / 899.9 ms |
| Three CPU cores, base | 97 | 649.9 / 3,649.9 ms | 250.0 / 4,333.2 ms |
| Three CPU cores, PR | 101 | 633.3 / 3,299.9 ms | 500.0 / 5,266.5 ms |

Chromium 158 used SwiftShader on a shared Linux host with a 900 × 660 viewport, a 441 × 109 arena framebuffer, a 512 × 512 sun shadow map and background catalog warm-up disabled. The four-core trial used CPUs 5–8. The three-core trial used CPUs 2–4 and shared more capacity with other gameplay replays. The earlier default-quality attempt reached the three encounter outcomes on the base and timed out during the post-Clear wait. These measurements cover software rendering. Physical desktop and handset frame rates remain unmeasured.

Each busiest window is the consecutive 12-frame span with the largest mean rendered triangle count on that revision. The base had already discarded the Floodplain in that window. The PR kept it active while anchors were placed. Peak draw calls rose from 338 to 438 in both trials. Whole-encounter p95 fell in both, while busiest-window p95 was unchanged in the four-core run and rose in the three-core run. The traces include individual frames, input receipts, geometry and texture counters, and state after Clear. [Four-core trace](evidence/performance/software-four-cores.json) · [Three-core trace](evidence/performance/software-three-cores.json).

Both timing trials ended with zero active mechanics, imprints and extra combatants after Clear. The production renderer retained 51 geometries and 32 textures on both revisions. A separate four-cycle replay used the capture renderer to check for growth after warm-up. With the same browser and the same three spells, each cycle ended with exactly 43 geometries, 29 textures and zero live fields, anchors, links, imprints, visuals, responses or queued commands. Reproduce it with `node tools/live-combat.mjs worldshape reset-cycles`. [Four-cycle resource trace](evidence/worldshape/reset-cycles.json).

## Duel and reset regressions

On the base, native and hosted wizard spells called the shader warmup function without its build callback. The duel could fail before its round started. The regression starts a native and hosted loadout through the production duel initializer. The live CPU scenario opens an apprentice duel, tries fusion on bare ground, opens a guard, then tries it again before recovery. The trace distinguishes a missing ingredient from a cooldown refusal and records the round and resource ledger. [Actual duel](evidence/counter/duel-cooldown.json)

An additional base/candidate replay arms Continental Uprising and starts a one-click guard while the ridge's expiry tick is still in the future. The base destroys the ridge. The corrected command leaves its original ID and expiry intact. [Base](evidence/regression/worldshape/retention-base.json) · [Candidate](evidence/regression/worldshape/retention-fixed.json)

```sh
node tools/live-combat.mjs counter duel
MECHANICS_EVIDENCE_DIR=/tmp/retention CAPTURE_DIST_DIR=/absolute/path/to/base/packs/sandbox/dist node tools/live-combat.mjs worldshape retention-base
MECHANICS_EVIDENCE_DIR=/tmp/retention node tools/live-combat.mjs worldshape retention-fixed
node --test tests/duel-arch-wizard.test.mjs tests/mechanic-command.test.mjs
```
