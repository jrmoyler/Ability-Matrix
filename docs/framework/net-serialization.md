# Net serialisation (UCSM wire format v1)

`packs/sandbox/src/framework/net.js` gives every Universal Combat State
Manager event one canonical wire form. On top of that it provides framed
batches, an append-only event log, deterministic lockstep and authority
checks. It is a plain ES module and runs in node. Tests:
`tests/framework/net.test.mjs`.

```js
import { encodeEvent, decodeEvent, encodeBatch, decodeBatch, EventLog,
         LockstepSession, sanitizeRemoteEvent, stateHash, WireError } from './framework/net.js';

const bytes = encodeEvent(event);                    // Uint8Array
const json  = encodeEvent(event, { format: 'json' }); // canonical JSON string
decodeEvent(bytes);                                  // the manager-normalised event, or throws WireError
```

## Canonical event

`normalizeEvent(e, { tick = 0, sequence = 0 })` mirrors
`CombatStateManager.submit` field for field. The keys come out in this
order: `eventId, tick, sequence, type, actorId, ownerId, teamId, abilityUid,
castId, element, mechanic, targetIds, position, [hitForce], [sourcePosition],
shape, tags, intensity, durationTicks, parentReactionId, depth, damage,
consumeRegions`. The defaults are the same as submit's:

- `eventId` defaults to `ev:<tick>:<sequence>`.
- `actorId` defaults to `ownerId`, and `teamId` defaults to `neutral`.
- `hitForce` is kept only on a `matrix-expansion/*` hit with a valid force.
- `damage` is clamped to 0..10, or `null`.

The wire adds a few rules of its own:

- **Positions and shapes are snapped to the millimetre** and travel as
  integer mm. Submit snaps positions but leaves shapes alone, so the wire
  snaps shape coordinates as well.
- **Times are integer ticks.** `tick`, `sequence`, `durationTicks` and
  `depth` must be non-negative safe integers.
- **No -0.** Every number must be finite.
- `position` must be `[x, y, z]`. The shape `kind` must be `disc` (x, z, r)
  or `capsule` (ax, az, bx, bz, r).
- `decodeEvent(encodeEvent(e))` deep-equals `normalizeEvent(e)`. For an event
  the manager has queued (already normalised, with mm shapes), that is the
  queued object itself. Re-encoding gives identical bytes.

Decoders accept only canonical input. They refuse these cases with
`WireError('non-canonical')`:

- an explicit default `eventId`
- an explicit `actorId` that equals `ownerId`
- a literal string for a value that has a dictionary code
- an overlong varint
- a float64 that could have been sent as millesimal
- a clamped or omitted field that was sent anyway

## Dictionary

Strings are sent as integer codes from these tables:

| table    | contents |
|----------|----------|
| type     | `EVENT_TYPES` (ontology order) |
| element  | `ELEMENT_IDS` (ontology order) |
| mechanic | `MECHANICS` (ontology order) |
| team     | `neutral, player, targets` + extras, sorted |
| tag      | every `STATUS_OF` status, capability tag, reaction status, region and purge tag, plus `sandbox-kill/freeze` and `phase-cut`, + extras, sorted |
| ability  | `reaction/<pair>` for all 276 pairs + extras, sorted |

A value that is not in its table falls back to a literal string, so unknown
ability uids, teams and tags still travel. `createDictionary({ abilityUids,
teamIds, tags })` adds shared extras, for example every catalog uid.
`dictionary.hash` is FNV-1a over the tables and `WIRE_VERSION`. It travels
in every frame header, and a mismatch is `WireError('dictionary')`. Any
change to the ontology changes the hash.

## Binary event

A standalone event is `version u8` followed by the body. Varints are
unsigned LEB128, at most 8 bytes and at most 2^53. `svar` is a zigzag
varint. `str` is `uvar len` followed by UTF-8 (at most 256 bytes).
`nstr` is `uvar 0` for null, otherwise `len+1` followed by the bytes.

A **sym** is a `uvar`:

- 0 means null
- 1 means a literal `str` follows
- k ≥ 2 means `table[k-2]`

A **num** is one tag byte followed by its value:

- tag 0 is followed by `svar` (value × 1000), used when that is exact
- tag 1 is followed by a big-endian float64

The body is written in this order:

```
flags uvar        bit0 default eventId · bit1 actorId == ownerId · bit2 hitForce
                  bit3 sourcePosition · bit4 shape · bit5 damage present
[eventId str]     unless bit0
tick uvar · sequence uvar · type sym
[actorId nstr]    unless bit1
ownerId nstr · teamId sym · abilityUid sym · castId nstr
element sym · mechanic sym
targetIds: uvar n, n × str
position: 3 × svar mm
[hitForce: 3 × num impulse, lift, spin]
[sourcePosition: 3 × svar mm]
[shape: u8 kind (1 disc, 2 capsule), then svar mm per field]
tags: uvar n, n × sym
intensity num · durationTicks uvar · parentReactionId nstr · depth uvar
[damage num]
consumeRegions: uvar n, n × str
```

A typical hit is 30 to 60 bytes.

## JSON-safe event

The JSON-safe form is a 24-slot array (`toWireJSON` / `fromWireJSON`).
`encodeEvent(e, { format: 'json' })` is that array passed through
`JSON.stringify`.

```
[v, eventId|0, tick, sequence, type, actorId|0, ownerId, teamId, abilityUid,
 castId, element, mechanic, targetIds[], position[mm×3], hitForce[3]|null,
 sourcePosition[mm×3]|null, shape[kindCode, mm…]|null, tags[], intensity,
 durationTicks, parentReactionId, depth, damage|null, consumeRegions[]]
```

In `eventId` and `actorId`, the value `0` means the default. A sym slot holds
the integer code, a literal string, or `null`. Scalars are plain JSON
numbers, so round trips are exact.

## Batch frame

```
"CB" (0x43 0x42) · version u8 · dictHash u32 BE · peerId str · seq uvar ·
tick uvar · count uvar · count × (uvar len, event body) · crc32 u32 BE
```

The CRC-32 (IEEE) covers every byte before it. If an event has no
`tick`/`sequence`, `encodeBatch(events, { tick, peerId, seq })` uses the
batch tick and the event's index. Decoding checks these in order, each with
its own error code:

1. size (`oversized`)
2. magic (`malformed`)
3. version (`version`)
4. CRC (`checksum`, which also catches truncation and any single-bit flip)
5. dictionary (`dictionary`)
6. body (`truncated` / `malformed` / `non-canonical`)

The limits are in `LIMITS`:

- 1 MiB per frame
- 4096 events per frame
- 8 KiB per event
- 64 entries per list
- ±10⁶ m per coordinate

## EventLog

`new EventLog({ peerId, tick })` is the authoritative append-only log.
`append(e)` stamps:

- `tick = max(log.tick, e.tick ?? log.tick)`, so ticks never go back
- `sequence` = the log index
- `eventId` = `ev:<peerId>:<tick>:<sequence>` when `e` has none

It refuses a duplicate eventId. It returns the frozen normalised event.

`since(seq)` returns the events with a sequence greater than `seq`.
`since(-1)` returns all of them. `checksum()` is a rolling FNV-1a over each
`(len, canonical body)`. Two logs with equal content have equal checksums.
`toBytes()` writes the frame
`"CL" · version · dictHash · peerId nstr · tick uvar · count · (len, body)× · crc32`.
`EventLog.fromBytes()` reads it back and re-verifies sequence order and
canonical bodies.

## Lockstep

```js
const session = new LockstepSession({ peers: ['alice', 'bob'], inputDelayTicks: 2,
                                      owners: { alice: ['caster-a'], bob: ['caster-b'] } });
// each peer, every tick `now`:
//   send encodeBatch(myEventsFor(now + 2), { peerId, tick: now + 2, seq })  (may be empty)
session.receive(bytes);                      // any order; duplicates idempotent
if (session.ready(tick)) {
  const { hash } = session.commit(tick, manager);  // submits, then manager.advance() once
  broadcast({ tick, hash });
}
session.verify(remoteHash, tick);            // { ok: true | false | null, local, remote }
```

- Ticks `[start, start + inputDelayTicks)` are pre-filled with empty input.
- `commit` sorts all events for the tick by **(event tick, peerId,
  event sequence, eventId)** and calls `manager.submit` in that order. It
  then calls `manager.advance()` exactly once, rather than `step(dt)`, so no
  floating accumulator is involved. The manager must be at the session's
  tick.
- `receive` throws `WireError` in these cases:
  - `late`: the tick has already committed
  - `peer`: the sender is not in `peers`
  - `conflict`: a different batch arrives for the same (peer, tick)
  - `range`: the batch is more than `maxAheadTicks` ahead
- `stateHash(manager)` is `hash32(stableStringify(snapshot))` as hex. Maps
  in the snapshot are flattened to objects first, because `stableStringify`
  cannot see inside a Map.
- With `owners` set, each event passes through `sanitizeRemoteEvent` during
  commit. Commit runs in canonical order, so every peer refuses the same
  events. Refusals are listed in `session.rejected`.

## Authority

`sanitizeRemoteEvent(e, { peerId, ownedEntityIds, seen, tick, … })` returns
`{ ok: true, event }` or `{ ok: false, reason }`. It never throws. It refuses:

- non-wire values, including NaN positions
- NaN or out-of-range `damage`, `sourcePosition` or `hitForce` (the manager
  would silently drop or clamp these)
- unknown type, element or mechanic, and a missing uid or owner
- an owner or actor that the sending peer does not control, or the wrong
  team (`teamId` option)
- forged reaction products: `depth > 0`, a `parentReactionId`, or a
  `reaction/*` uid. Reactions are derived locally by every peer and never
  sent.
- positions beyond `maxCoord` (10 km), a shape radius over `maxRadius`, an
  intensity outside 0..3, a duration over 1800 ticks, more than 16 targets
  or tags
- a tick before `tick` or more than `maxFutureTicks` after it
- an eventId outside `ev:<peerId>:`, which stops one peer from burning
  another peer's ids
- a replayed eventId. The check uses the caller's `seen` Set, and an id is
  added to it only on acceptance.

## Notes for integrators

- Generate local input with `EventLog({ peerId })`. Its ids satisfy the
  namespace rule, and its sequences give the canonical order.
- Entity setup (`upsertEntity`, `setPosition`, `setAlive`, `settle`) is
  outside the event stream. It must be identical on every peer: run it as
  deterministic code at the same ticks, or as its own lockstep input.
  Otherwise `verify` will flag a desync, as the tests show.
- Bump `WIRE_VERSION` for any layout change. Dictionary changes need no
  bump, because the header hash catches them.
