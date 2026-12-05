# Live combat validation

[Independent scorecard for 115 mechanics](review.md) · [Interaction matrix](matrix.md) · [Gameplay captures and traces](evidence/)

PR #33 merged at `a8237db`. Its five families each contain 23 playable mechanics. The clean base passes 1,228 tests and builds the production site. The integration uses the existing public IDs and authored catalog.

## Play the encounters

On a running preview, open one of the paths below. Each encounter puts its two Arm controls beside the arena. Every action still goes through the usual player input and combat managers.

| Path | What to look for |
| --- | --- |
| `/?encounter=aegis-backdraft` | A timed counter returns the incoming drill strike. An early counter expires and allows the held stance to bank damage. |
| `/?encounter=floodplain-catalyst` | A dry charge fails. A water imprint from the field supplies the ingredient for the next charge. |
| `/?encounter=ridge-circuit` | A ridge across the path between two anchors obstructs their link. Its expiry restores line of sight. |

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
node tools/live-benchmark.mjs http://127.0.0.1:8194 http://127.0.0.1:8193 /tmp/frame-times.json
```

## Measurement conditions

Route captures fix the simulation at 30 Hz, place three visible training opponents, reset encounter vitals and replace the recipe's frame waits. The driver clicks the spellbook, Cast, Arm and the arena. Family fixtures can stage incoming threats, movement and target formations. Read each fixture beside its traces to distinguish player actions from the opponent's scenario inputs. The capture renderer draws the trigger and payoff frames on demand with reduced shadows and a 0.75 device pixel ratio. The separate frame-time benchmark uses native animation frames and the production renderer. Mobile coverage uses emulated touch.

## Duel and reset regressions

On the base, native and hosted wizard spells called the shader warmup function without its build callback. The duel could fail before its round started. The regression starts a native and hosted loadout through the production duel initializer. The live CPU scenario opens an apprentice duel, tries fusion on bare ground, opens a guard, then tries it again before recovery. The trace distinguishes a missing ingredient from a cooldown refusal and records the round and resource ledger. [Actual duel](evidence/counter/duel-cooldown.json)

An additional base/candidate replay arms Continental Uprising and starts a one-click guard while the ridge's expiry tick is still in the future. The base destroys the ridge. The corrected command leaves its original ID and expiry intact. [Base](evidence/regression/worldshape/retention-base.json) · [Candidate](evidence/regression/worldshape/retention-fixed.json)

```sh
node tools/live-combat.mjs counter duel
MECHANICS_EVIDENCE_DIR=/tmp/retention CAPTURE_DIST_DIR=/absolute/path/to/base/packs/sandbox/dist node tools/live-combat.mjs worldshape retention-base
MECHANICS_EVIDENCE_DIR=/tmp/retention node tools/live-combat.mjs worldshape retention-fixed
node --test tests/duel-arch-wizard.test.mjs tests/mechanic-command.test.mjs
```
