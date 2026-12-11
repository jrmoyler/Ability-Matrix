# Project Genesis — Determinism Upgrade

Follow-up to PR #49 (Project Genesis World State). Fixes the three P2 replay
defects identified in post-merge review. PR #50 (Project Catalyst) did not
touch `SpatialStateGrid.js` or `ReplayRecorder.js`; no overlap.

## 1. Full-precision resumable snapshots

`SpatialStateGrid.snapshot()` previously rounded every channel with `snap3`
(1e-3), dropped `elementSaturation` entries ≤ 0.001, and rounded modifier
strengths — so a restored simulation diverged from the saved one, producing
false replay desyncs when recording/saving began during gameplay.

- Snapshot cells, `elementSaturation`, and modifier strengths are now stored
  at full double precision; the material `base` descriptor is stored so custom
  `materialAt` overrides survive a restore.
- `ElementalWorldEngine.snapshot()` now also stores the `pending` impact queue
  (impacts enqueued but not yet applied are simulation state), and
  `restore()` restores it. Old snapshots without `pending` restore with an
  empty queue, as before.
- `restore()` re-applies serialized channels after `derive()`: `derive()` is
  not idempotent (brittleness accumulates an ice term per call), so the
  snapshot — not a re-derivation — is authoritative for Genesis snapshots.
  `derive()` still fills derived channels for imported Biome Triad snapshots.
- The 1e-3 quantisation remains only in the read-only display view (`viewOf`)
  and in input canonicalisation (`enqueue`/`setWeather`), which is applied
  identically live and on replay.
- `importBiomeSurfaceSnapshot` no longer rounds imported channels.

Schema is unchanged (`genesis-world-state@1`): old snapshots still restore;
new snapshots are simply exact.

## 2. Comprehensive canonical checkpoint hashing

`SpatialStateGrid.stateHash()` previously hashed only the ambient
temperature/moisture/ice/snow and a rounded subset of cell channels — weather,
`purity`, `growth`, `friction`, `brittleness`, `flammability`, `obscurity`,
`luminance`, `elementSaturation`, modifiers, and sub-1e-3 differences were all
invisible to verification.

The hash is now `fnv1a32(canonicalStringify({ genesisHash: 2, tick, biomeId,
cellSize, maxCells, weather, ambient, cells }))` (see `canonicalStringify` /
`canonicalNumber` in `materials.js`: sorted keys, full-precision numbers).
`ElementalWorldEngine.stateHash()` additionally covers `seed`, `sequence`,
tick-rate/propagation/saturation configuration, and the pending queue.

Compatibility: hash *values* necessarily change. Recordings made before this
upgrade will report a checkpoint mismatch instead of silently passing with an
incomplete hash — re-record them. Snapshot restore is unaffected.

## 3. Final-tick input ordering

`verifyReplay` stopped advancing at `finalTick` and compared the final hash
without applying inputs recorded at that tick. Live, those inputs were already
applied before `ReplayRecorder.stop()` captured `finalHash` (weather/biome
mutate immediately; impacts queue into `pending`).

Replay now applies final-tick inputs in recorded order before the final-hash
comparison, and checks the `stop()`-appended final checkpoint after them.
Scrubbing to an intermediate tick (`replayToTick`) deliberately does **not**
apply that tick's inputs: an intermediate checkpoint describes the state
before them.

## Regression coverage

`tests/genesis-determinism.test.mjs` (11 tests): mid-combat recording
(including a still-queued impact at record start), weather manipulation
(recorded changes + per-field hash sensitivity), biome transitions (reset and
preserve-cells), environmental contamination, chained elemental reactions
(water→storm→fire→frost→poison→holy), checkpoint tampering (checkpoint hash,
final hash, injected weather input, snapshot cell field, snapshot weather),
canonical-hash sensitivity for every previously omitted field, final-tick
inputs (weather + biome + queued impact, then identical continued evolution),
save-and-resume bit-exactness, and replay scrubbing to every checkpoint.
6 of the 11 fail against the pre-fix sources; the rest are guards for
behaviour that already worked.

No castables, mechanics, visual assets, or public interfaces were changed:
all existing exports, schemas, and method signatures are preserved.
