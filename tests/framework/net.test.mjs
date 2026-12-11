// Ability Framework — multiplayer-safe UCSM event serialisation
// (packs/sandbox/src/framework/net.js). Spec: docs/framework/net-serialization.md
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const load = (p) => import(pathToFileURL(path.join(root, 'packs/sandbox/src', p)).href);
const net = await load('framework/net.js');
const { rng } = await load('framework/schema.js');
const { CombatStateManager } = await load('combat/ucsm/CombatStateManager.js');
const { EVENT_TYPES } = await load('combat/ucsm/ontology.js');
const {
  WIRE_VERSION, WireError, encodeEvent, decodeEvent, normalizeEvent, toWireJSON, fromWireJSON,
  encodeBatch, decodeBatch, EventLog, LockstepSession, sanitizeRemoteEvent, stateHash,
  createDictionary, DEFAULT_DICTIONARY, crc32
} = net;

const isWireError = (err) => err instanceof WireError;

function arena() {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0] });
  for (let i = 0; i < 4; i++) m.upsertEntity({ id: `d${i}`, teamId: 'targets', position: [5 + i * 0.8, 0, 0] });
  return m;
}

/** What the manager itself queues for a raw event. */
function managerNormalized(raw) {
  const m = arena();
  m.submit(raw);
  return m.queue.at(-1);
}

const base = { ownerId: 'caster', teamId: 'player', abilityUid: 'codex/maelstrom', element: 'water' };
const SAMPLES = {
  'cast-start': { ...base, type: 'cast-start', castId: 'cast:1', position: [1.25, 0, -3.5] },
  spawn: { ...base, type: 'spawn', shape: { kind: 'disc', x: 6, z: 0.125, r: 3 }, tags: ['wet', 'custom-tag'], durationTicks: 90 },
  hit: { ...base, type: 'hit', element: 'storm', abilityUid: 'linear/thunder', targetIds: ['d0', 'd1'], position: [5.0004, 0, 0], damage: 2.5, sourcePosition: [0, 1.5, 0], intensity: 1.37 },
  heal: { ...base, type: 'heal', targetIds: ['caster'], castId: 'cast:2', heal: 0.25 },
  status: { ...base, type: 'status', element: 'fire', targetIds: ['caster'], castId: 'cast:9', intensity: Math.PI / 3 },
  'terrain-impact': { ...base, type: 'terrain-impact', element: 'storm', shape: { kind: 'capsule', ax: 0, az: 0, bx: 10, bz: -0.5, r: 1.1 }, consumeRegions: ['rg:ev:0:0'] },
  expire: { ...base, type: 'expire', mechanic: 'worldshape', actorId: 'totem-7', teamId: 'custom-team' },
  interrupt: { ...base, type: 'interrupt', abilityUid: 'reaction/storm|water', mechanic: 'convergence', depth: 1, parentReactionId: 'rx:storm|water:a+b', tags: ['shocked'] }
};

/* ---- round trips ---- */

test('every UCSM event type round-trips (binary and JSON) to exactly the manager-normalised event', () => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), [...EVENT_TYPES].sort());
  for (const [type, raw] of Object.entries(SAMPLES)) {
    const q = managerNormalized(raw);
    assert.deepStrictEqual(normalizeEvent(q), q, `${type} normalised form is the manager's`);
    const bin = encodeEvent(q);
    assert.ok(bin instanceof Uint8Array && bin[0] === WIRE_VERSION);
    assert.deepStrictEqual(decodeEvent(bin), q, `${type} binary`);
    const json = encodeEvent(q, { format: 'json' });
    assert.equal(typeof json, 'string');
    assert.deepStrictEqual(decodeEvent(json), q, `${type} JSON string`);
    assert.deepStrictEqual(decodeEvent(JSON.parse(JSON.stringify(toWireJSON(q)))), q, `${type} JSON-safe value`);
    assert.deepStrictEqual(fromWireJSON(toWireJSON(q)), q);
    // The decoded event submits to the same normalised event.
    const m = arena();
    m.submit(decodeEvent(bin));
    assert.deepStrictEqual(m.queue.at(-1), q);
  }
});

test('hitForce (expansion hits only), sourcePosition, unknown uids and unknown tags survive', () => {
  const raw = { ...SAMPLES.hit, abilityUid: 'matrix-expansion/fulminant-relay', hitForce: { impulse: 6.3, lift: 3.4, spin: 1.4 }, tags: ['charged', 'never-heard-of-it'] };
  const q = managerNormalized(raw);
  assert.ok(q.hitForce && q.sourcePosition);
  assert.deepStrictEqual(decodeEvent(encodeEvent(q)), q);
  assert.deepStrictEqual(decodeEvent(encodeEvent(q, { format: 'json' })), q);
  // A non-expansion hit drops hitForce exactly like the manager.
  const plain = managerNormalized({ ...SAMPLES.hit, hitForce: { impulse: 6, lift: 3, spin: 1 } });
  assert.equal(plain.hitForce, undefined);
  assert.deepStrictEqual(decodeEvent(encodeEvent({ ...SAMPLES.hit, hitForce: { impulse: 6, lift: 3, spin: 1 } })), { ...plain, tick: 0, sequence: 0, eventId: 'ev:0:0' });
  // Unknown ability uid travels as a string literal; a known reaction uid as a code.
  const unknown = encodeEvent({ ...SAMPLES['cast-start'], abilityUid: 'brand/new-thing' });
  const known = encodeEvent({ ...SAMPLES['cast-start'], abilityUid: 'reaction/storm|water' });
  assert.ok(Buffer.from(unknown).includes(Buffer.from('brand/new-thing')));
  assert.ok(!Buffer.from(known).includes(Buffer.from('reaction/')));
});

test('reaction-emitted events (the manager\'s own region follow-ups) round-trip', () => {
  const m = arena();
  m.submit({ ...base, type: 'terrain-impact', element: 'water', shape: { kind: 'disc', x: 6, z: 0, r: 3 } });
  m.advance();
  m.submit({ ...base, type: 'terrain-impact', element: 'fire', abilityUid: 'linear/flame', shape: { kind: 'disc', x: 6, z: 0, r: 2 } });
  m.advance();
  const emitted = m.queue.filter((e) => e.parentReactionId);
  assert.ok(emitted.length >= 1, 'Vapor Dominion emits a steam region');
  for (const e of emitted) {
    assert.deepStrictEqual(decodeEvent(encodeEvent(e)), e);
    assert.deepStrictEqual(decodeEvent(encodeEvent(e, { format: 'json' })), e);
  }
});

test('binary is compact: enum strings travel as small codes', () => {
  const q = managerNormalized(SAMPLES.status);
  const bytes = encodeEvent(q);
  assert.ok(bytes.length < 72 && bytes.length * 4 < JSON.stringify(q).length, `${bytes.length} bytes vs ${JSON.stringify(q).length} of JSON`);
  assert.ok(!Buffer.from(bytes).includes(Buffer.from('fire')));
  assert.ok(!Buffer.from(bytes).includes(Buffer.from('status')));
  assert.ok(!Buffer.from(bytes).includes(Buffer.from('player')));
});

/* ---- canonical form ---- */

test('byte stability: the same event always gives the same bytes, whatever its key order or noise', () => {
  const a = { type: 'hit', element: 'frost', abilityUid: 'x/y', ownerId: 'caster', teamId: 'player', targetIds: ['d0'], position: [1.2344, 0, 2], tick: 7, sequence: 3 };
  const b = { sequence: 3, tick: 7, position: [1.23441, -0, 2.0000001], targetIds: ['d0'], teamId: 'player', ownerId: 'caster', abilityUid: 'x/y', element: 'frost', type: 'hit', actorId: 'caster', mechanic: 'standard', intensity: 1, eventId: 'ev:7:3' };
  assert.deepEqual([...encodeEvent(a)], [...encodeEvent(a)]);
  assert.deepEqual([...encodeEvent(a)], [...encodeEvent(b)]);
  assert.equal(encodeEvent(a, { format: 'json' }), encodeEvent(b, { format: 'json' }));
  // Re-encoding a decoded event is a fixed point.
  const once = encodeEvent(a);
  assert.deepEqual([...encodeEvent(decodeEvent(once))], [...once]);
});

test('quantisation: positions and shapes to the millimetre, times as integer ticks', () => {
  const e = decodeEvent(encodeEvent({ ...SAMPLES.spawn, position: [1.23449, 0.0004, -7.0006], shape: { kind: 'disc', x: 6.00049, z: -0.0001, r: 2.9996 } }));
  assert.deepEqual(e.position, [1.234, 0, -7.001]);
  assert.deepEqual(e.shape, { kind: 'disc', x: 6, z: 0, r: 3 });
  assert.ok(Object.is(e.shape.z, 0), 'no negative zero on the wire');
  assert.deepEqual([...encodeEvent({ ...SAMPLES.hit, position: [5.0001, 0, 0] })], [...encodeEvent({ ...SAMPLES.hit, position: [5.0004, 0, 0] })]);
  for (const bad of [{ durationTicks: 1.5 }, { tick: -1 }, { depth: 0.5 }, { sequence: NaN }]) {
    assert.throws(() => encodeEvent({ ...SAMPLES.spawn, ...bad }), isWireError, JSON.stringify(bad));
  }
  // Non-millimetre scalars (intensity) stay exact via float64.
  assert.equal(decodeEvent(encodeEvent(SAMPLES.status)).intensity, Math.PI / 3);
});

test('unrepresentable events are refused with WireError, never a TypeError', () => {
  const bad = [
    null, 42, 'x', [], {},
    { ...SAMPLES.hit, position: [NaN, 0, 0] },
    { ...SAMPLES.hit, position: [1e7, 0, 0] },
    { ...SAMPLES.hit, position: [0, 0] },
    { ...SAMPLES.hit, intensity: Infinity },
    { ...SAMPLES.hit, intensity: '1' },
    { ...SAMPLES.hit, targetIds: 'd0' },
    { ...SAMPLES.hit, targetIds: Array.from({ length: 65 }, (_, i) => `d${i}`) },
    { ...SAMPLES.hit, ownerId: 'x'.repeat(300) },
    { ...SAMPLES.hit, element: undefined },
    { ...SAMPLES.spawn, shape: { kind: 'hexagon', x: 0, z: 0, r: 1 } },
    { ...SAMPLES.spawn, shape: { kind: 'disc', x: 0, z: 0, r: -1 } },
    { ...SAMPLES.spawn, shape: { kind: 'disc', x: 0, z: 0 } }
  ];
  for (const e of bad) {
    assert.throws(() => encodeEvent(e), isWireError, JSON.stringify(e));
    assert.throws(() => encodeEvent(e, { format: 'json' }), isWireError);
  }
});

test('non-canonical inputs are refused on decode', () => {
  const v = toWireJSON(SAMPLES.status);
  const explicitDefaultId = [...v]; explicitDefaultId[1] = 'ev:0:0';
  const literalForCode = [...v]; literalForCode[10] = 'fire';
  const unknownCode = [...v]; unknownCode[10] = 999;
  const wrongVersion = [...v]; wrongVersion[0] = 99;
  const fraction = [...v]; fraction[13] = [0.5, 0, 0];
  const clampedDamage = [...v]; clampedDamage[22] = 11;
  for (const [name, x] of Object.entries({ explicitDefaultId, literalForCode, unknownCode, wrongVersion, fraction, clampedDamage })) {
    assert.throws(() => decodeEvent(JSON.stringify(x)), isWireError, name);
  }
  assert.throws(() => decodeEvent(JSON.stringify(wrongVersion)), (err) => err.code === 'version');
  assert.throws(() => decodeEvent(JSON.stringify(unknownCode)), (err) => err.code === 'dictionary');
  const bin = encodeEvent(SAMPLES.status);
  assert.throws(() => decodeEvent(Uint8Array.from([...bin, 0])), isWireError, 'trailing byte');
  assert.throws(() => decodeEvent(Uint8Array.from([2, ...bin.subarray(1)])), (err) => err.code === 'version');
  assert.throws(() => decodeEvent(new Uint8Array(LIMITS_OVERSIZE())), (err) => err.code === 'oversized');
});
const LIMITS_OVERSIZE = () => net.LIMITS.maxEventBytes + 1;

/* ---- batches ---- */

function sampleBatch() {
  const events = Object.values(SAMPLES).map((e) => ({ ...e, tick: 40 }));
  return encodeBatch(events, { tick: 40, peerId: 'alice', seq: 17 });
}

test('batches carry version, peer, seq, tick, count and a CRC-32', () => {
  const bytes = sampleBatch();
  const b = decodeBatch(bytes);
  assert.equal(b.version, WIRE_VERSION);
  assert.equal(b.peerId, 'alice');
  assert.equal(b.seq, 17);
  assert.equal(b.tick, 40);
  assert.equal(b.events.length, 8);
  assert.equal(b.dictHash, DEFAULT_DICTIONARY.hash);
  b.events.forEach((e, i) => assert.deepStrictEqual(e, normalizeEvent({ ...Object.values(SAMPLES)[i], tick: 40 }, { sequence: i })));
  assert.equal(b.checksum, crc32(bytes, 0, bytes.length - 4));
  assert.deepEqual([...sampleBatch()], [...bytes], 'byte-stable');
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926, 'standard CRC-32 check value');
});

test('every single-bit flip and every truncation of a batch is detected', () => {
  const bytes = sampleBatch();
  for (let i = 0; i < bytes.length; i++) {
    for (let bit = 0; bit < 8; bit++) {
      const copy = bytes.slice();
      copy[i] ^= 1 << bit;
      assert.throws(() => decodeBatch(copy), isWireError, `bit ${bit} of byte ${i}`);
    }
  }
  for (let n = 0; n < bytes.length; n++) assert.throws(() => decodeBatch(bytes.slice(0, n)), isWireError, `truncated to ${n}`);
  assert.throws(() => decodeBatch(Uint8Array.from([...bytes, 0])), isWireError, 'extended');
});

test('version and dictionary mismatches are named', () => {
  const bytes = sampleBatch();
  const v2 = bytes.slice(); v2[2] = WIRE_VERSION + 1;
  assert.throws(() => decodeBatch(v2), (err) => err instanceof WireError && err.code === 'version');
  const other = createDictionary({ abilityUids: ['codex/maelstrom'] });
  assert.notEqual(other.hash, DEFAULT_DICTIONARY.hash);
  assert.throws(() => decodeBatch(bytes, { dictionary: other }), (err) => err.code === 'dictionary');
  // A shared custom dictionary shrinks known uids to codes and still round-trips.
  const withDict = encodeBatch([SAMPLES.spawn], { tick: 0, peerId: 'p', dictionary: other });
  assert.ok(withDict.length < encodeBatch([SAMPLES.spawn], { tick: 0, peerId: 'p' }).length);
  assert.deepStrictEqual(decodeBatch(withDict, { dictionary: other }).events[0], normalizeEvent(SAMPLES.spawn));
});

/* ---- fuzz ---- */

test('fuzz: 2000 random byte arrays and strings only ever raise WireError', () => {
  const rand = rng(1234);
  const valid = [sampleBatch(), encodeEvent(SAMPLES.hit), new EventLog({ peerId: 'z' }).toBytes()];
  const decoders = [
    (x) => decodeEvent(x), (x) => decodeBatch(x), (x) => EventLog.fromBytes(x)
  ];
  let wireErrors = 0;
  const attempt = (fn, x) => {
    try { fn(x); } catch (err) {
      if (!(err instanceof WireError)) throw new Error(`non-WireError ${err?.name}: ${err?.message}`);
      wireErrors++;
    }
  };
  for (let n = 0; n < 2000; n++) {
    const len = Math.floor(rand() * 160);
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = Math.floor(rand() * 256);
    // Sometimes give it a plausible header so the fuzz gets past the magic.
    if (len > 3 && rand() < 0.5) { bytes[0] = 0x43; bytes[1] = rand() < 0.5 ? 0x42 : 0x4c; bytes[2] = WIRE_VERSION; }
    if (len > 0 && rand() < 0.3) bytes[0] = WIRE_VERSION;
    for (const d of decoders) attempt(d, bytes);
    // Mutations of real frames: flip a few bytes, cut, splice.
    const src = valid[n % valid.length].slice();
    for (let k = 0; k < 1 + Math.floor(rand() * 4); k++) src[Math.floor(rand() * src.length)] = Math.floor(rand() * 256);
    for (const d of decoders) attempt(d, src.subarray(0, Math.floor(rand() * (src.length + 1))));
    // Random text and JSON-ish values.
    const text = String.fromCharCode(...Array.from(bytes.subarray(0, 40)));
    attempt((x) => decodeEvent(x), text);
    attempt((x) => decodeEvent(x), `[1,${text.length},${JSON.stringify(text)}]`);
    attempt((x) => fromWireJSON(x), toWireJSON(SAMPLES.hit).map((v) => (rand() < 0.15 ? [null, -1, 'q', 1e300, {}, [1, 2]][Math.floor(rand() * 6)] : v)));
  }
  assert.ok(wireErrors > 2000 * 3, `${wireErrors} WireErrors`);
  for (const junk of [undefined, null, 5, {}, [], new ArrayBuffer(3), new Uint16Array(4)]) {
    for (const d of decoders) attempt(d, junk);
  }
});

/* ---- EventLog ---- */

test('EventLog assigns (tick, sequence) and deterministic eventIds, and is byte-reproducible', () => {
  const build = () => {
    const log = new EventLog({ peerId: 'alice' });
    log.append({ ...SAMPLES.hit });
    log.advanceTo(5);
    log.append({ ...SAMPLES.spawn, tick: 3 }); // never goes back in time
    log.append({ ...SAMPLES.status, eventId: 'mine' });
    log.append({ ...SAMPLES['cast-start'], tick: 9 });
    return log;
  };
  const a = build();
  const b = build();
  assert.deepEqual(a.events.map((e) => [e.tick, e.sequence, e.eventId]), [[0, 0, 'ev:alice:0:0'], [5, 1, 'ev:alice:5:1'], [5, 2, 'mine'], [9, 3, 'ev:alice:9:3']]);
  assert.equal(a.checksum(), b.checksum());
  assert.deepEqual([...a.toBytes()], [...b.toBytes()]);
  assert.ok(Object.isFrozen(a.events[0]) && Object.isFrozen(a.events[0].position));
  assert.deepEqual(a.since(1).map((e) => e.sequence), [2, 3]);
  assert.equal(a.since(-1).length, 4);
  assert.equal(a.since(3).length, 0);
  assert.throws(() => a.append({ ...SAMPLES.status, eventId: 'mine' }), (err) => err.code === 'replay');

  const restored = EventLog.fromBytes(a.toBytes());
  assert.equal(restored.checksum(), a.checksum());
  assert.deepStrictEqual(restored.events, a.events);
  assert.equal(restored.peerId, 'alice');
  assert.equal(restored.tick, 9);
  assert.equal(restored.append({ ...SAMPLES.hit }).eventId, 'ev:alice:9:4');

  // Any change in history changes the rolling checksum.
  const c = new EventLog({ peerId: 'alice' });
  c.append({ ...SAMPLES.hit, intensity: 1.38 });
  assert.notEqual(c.checksum(), new EventLog({ peerId: 'alice' }).checksum());
  const one = new EventLog({ peerId: 'alice' });
  one.append({ ...SAMPLES.hit });
  assert.notEqual(c.checksum(), one.checksum());

  const bytes = a.toBytes();
  bytes[bytes.length >> 1] ^= 4;
  assert.throws(() => EventLog.fromBytes(bytes), (err) => err.code === 'checksum');
});

/* ---- authority / anti-cheat ---- */

test('sanitizeRemoteEvent enforces ownership, sane values, namespaces and exactly-once', () => {
  const seen = new Set();
  const opts = { peerId: 'bob', ownedEntityIds: ['caster-b'], seen, tick: 10 };
  const good = { type: 'hit', element: 'storm', abilityUid: 'linear/thunder', ownerId: 'caster-b', teamId: 'beta', targetIds: ['d0'], position: [5, 0, 0], tick: 12, eventId: 'ev:bob:12:0' };
  const ok = sanitizeRemoteEvent(good, opts);
  assert.equal(ok.ok, true);
  assert.deepStrictEqual(ok.event, normalizeEvent(good));
  const cases = {
    'replayed eventId': good,
    'not controlled by bob': { ...good, eventId: 'ev:bob:12:1', ownerId: 'caster-a' },
    'actor caster-a': { ...good, eventId: 'ev:bob:12:2', actorId: 'caster-a' },
    'no owner': { ...good, eventId: 'ev:bob:12:3', ownerId: undefined },
    'finite number': { ...good, eventId: 'ev:bob:12:4', position: [NaN, 0, 0] },
    'position out of bounds': { ...good, eventId: 'ev:bob:12:5', position: [50_000, 0, 0] },
    'impossible damage': { ...good, eventId: 'ev:bob:12:6', damage: NaN },
    'impossible damage ': { ...good, eventId: 'ev:bob:12:7', damage: 9999 },
    'impossible intensity': { ...good, eventId: 'ev:bob:12:8', intensity: 40 },
    'forged reaction': { ...good, eventId: 'ev:bob:12:9', depth: 1, parentReactionId: 'rx:x' },
    'forged reaction product': { ...good, eventId: 'ev:bob:12:10', abilityUid: 'reaction/storm|water' },
    'namespace': { ...good, eventId: 'ev:alice:12:0' },
    'stale tick': { ...good, eventId: 'ev:bob:3:0', tick: 3 },
    'too far ahead': { ...good, eventId: 'ev:bob:9999:0', tick: 9999 },
    'unknown element': { ...good, eventId: 'ev:bob:12:11', element: 'plasma' },
    'unknown type': { ...good, eventId: 'ev:bob:12:12', type: 'boom' },
    'radius too large': { ...good, eventId: 'ev:bob:12:13', type: 'terrain-impact', shape: { kind: 'disc', x: 0, z: 0, r: 500 } },
    'too many targets': { ...good, eventId: 'ev:bob:12:14', targetIds: Array.from({ length: 20 }, (_, i) => `d${i}`) },
    'impossible sourcePosition': { ...good, eventId: 'ev:bob:12:15', sourcePosition: [Infinity, 0, 0] },
    'duration too long': { ...good, eventId: 'ev:bob:12:16', durationTicks: 1e6 }
  };
  for (const [want, event] of Object.entries(cases)) {
    const res = sanitizeRemoteEvent(event, opts);
    assert.equal(res.ok, false, want);
    assert.match(res.reason, new RegExp(want.trim().split(' ').pop()), `${want}: ${res.reason}`);
  }
  assert.equal(sanitizeRemoteEvent(null, opts).ok, false);
  assert.equal(sanitizeRemoteEvent(good, { ...opts, peerId: undefined }).ok, false);
  // Refused events never enter `seen`, so a legitimate event with that id still passes later.
  assert.equal(sanitizeRemoteEvent({ ...good, eventId: 'ev:bob:12:20' }, opts).ok, true);
  assert.equal(seen.size, 2);
});

/* ---- lockstep ---- */

const PEERS = ['alice', 'bob'];
const OWNERS = { alice: ['caster-a'], bob: ['caster-b'] };
function lockstepArena() {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster-a', teamId: 'alpha', position: [0, 0, -2] });
  m.upsertEntity({ id: 'caster-b', teamId: 'beta', position: [0, 0, 2] });
  for (let i = 0; i < 5; i++) m.upsertEntity({ id: `d${i}`, teamId: 'targets', position: [5 + i * 0.7, 0, (i % 2) * 0.6] });
  return m;
}

/**
 * Scripted input for both peers, as encoded batches. Alice lays water (a
 * floor region and a wet status on the dummies); Bob follows with storm
 * hits and a bolt across the water — Storm Conduction on both paths.
 */
function scriptBatches(ticks, { cheat = true } = {}) {
  const rand = rng(77);
  const logs = { alice: new EventLog({ peerId: 'alice' }), bob: new EventLog({ peerId: 'bob' }) };
  const out = [];
  const delay = 2;
  for (let now = 0; now < ticks; now++) {
    const target = now + delay;
    const phase = now % 30;
    const per = { alice: [], bob: [] };
    const jitter = () => Math.round((rand() - 0.5) * 400) / 1000;
    const a = { ownerId: 'caster-a', teamId: 'alpha', abilityUid: 'codex/maelstrom', element: 'water', castId: `a:${now}` };
    const b = { ownerId: 'caster-b', teamId: 'beta', abilityUid: 'linear/thunder', element: 'storm', castId: `b:${now}` };
    if (phase === 0) per.alice.push({ ...a, type: 'terrain-impact', position: [6, 0, 0], shape: { kind: 'disc', x: 6 + jitter(), z: jitter(), r: 3 } });
    if (phase === 2) per.alice.push({ ...a, type: 'hit', targetIds: ['d0', 'd1', 'd2'], position: [5.5, 0, 0], damage: 0 });
    if (phase === 6) per.bob.push({ ...b, type: 'hit', targetIds: ['d1'], position: [5.7, 0, 0], damage: 0 });
    if (phase === 12) per.bob.push({ ...b, type: 'terrain-impact', position: [5, 0, 0], shape: { kind: 'capsule', ax: 0, az: jitter(), bx: 10, bz: jitter(), r: 1 } });
    if (phase === 20) per.alice.push({ ...a, element: 'frost', abilityUid: 'linear/frost', type: 'hit', targetIds: ['d3', 'd4'], position: [7.5, 0, 0], damage: 0 });
    if (phase === 21) per.bob.push({ ...b, element: 'fire', abilityUid: 'linear/flame', type: 'status', targetIds: ['caster-b'], position: [0, 0, 2] });
    if (cheat && now === 45) per.bob.push({ ...b, ownerId: 'caster-a', type: 'hit', targetIds: ['d0'], position: [5, 0, 0] });
    for (const peer of PEERS) {
      const log = logs[peer];
      log.advanceTo(target);
      const appended = per[peer].map((e) => log.append(e));
      out.push({ peer, tick: target, bytes: encodeBatch(appended, { tick: target, peerId: peer, seq: now }) });
    }
  }
  return out;
}

function settleKills(m) {
  for (const fx of m.drain().effects) if (fx.kind === 'kill') m.settle(fx.effectId, fx.targetId);
}

test('two managers fed the same batches in different arrival orders stay hash-identical every tick', () => {
  const TICKS = 300;
  const batches = scriptBatches(TICKS);
  const A = { m: lockstepArena(), s: new LockstepSession({ peers: PEERS, inputDelayTicks: 2, owners: OWNERS }) };
  const B = { m: lockstepArena(), s: new LockstepSession({ peers: ['bob', 'alice'], inputDelayTicks: 2, owners: OWNERS }) };
  assert.equal(stateHash(A.m), stateHash(B.m));

  // A hears each batch just in time, alice first. B hears everything up
  // front, shuffled, bob first, with duplicates resent.
  const rand = rng(9);
  const shuffled = [...batches].reverse();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (const { bytes } of shuffled) B.s.receive(bytes);
  for (const { bytes } of shuffled.slice(0, 40)) assert.equal(B.s.receive(bytes).duplicate, true);

  const byTick = new Map();
  for (const x of batches) {
    if (!byTick.has(x.tick)) byTick.set(x.tick, []);
    byTick.get(x.tick).push(x);
  }
  for (let tick = 0; tick < TICKS; tick++) {
    for (const { bytes } of byTick.get(tick) ?? []) A.s.receive(bytes);
    assert.ok(A.s.ready(tick), `A ready at ${tick}`);
    assert.ok(B.s.ready(tick), `B ready at ${tick}`);
    const ra = A.s.commit(tick, A.m);
    const rb = B.s.commit(tick, B.m);
    settleKills(A.m);
    settleKills(B.m);
    assert.equal(ra.hash, rb.hash, `desync at tick ${tick}`);
    assert.equal(stateHash(A.m), stateHash(B.m));
    assert.deepEqual(A.s.verify(rb.hash, tick), { ok: true, tick, local: ra.hash, remote: rb.hash });
  }
  assert.equal(A.m.tick, TICKS);
  assert.ok(A.m.stats.reactions >= 10, `${A.m.stats.reactions} reactions committed`);
  assert.ok(A.m.stats.kills > 0, 'Storm Conduction felled something');
  assert.ok(A.m.log.some((r) => r.kind === 'Storm Conduction'));
  assert.deepEqual(A.m.stats, B.m.stats);
  assert.deepEqual(A.m.log.map((r) => r.reactionId), B.m.log.map((r) => r.reactionId));
  // The cheat (bob claiming alice's caster) was refused identically on both.
  assert.equal(A.s.rejected.length, 1);
  assert.deepEqual(A.s.rejected, B.s.rejected);
  assert.match(A.s.rejected[0].reason, /not controlled by bob/);
  assert.equal(A.s.desyncs.length, 0);
});

test('a peer that diverges is caught by verify', () => {
  const batches = scriptBatches(40, { cheat: false });
  const A = { m: lockstepArena(), s: new LockstepSession({ peers: PEERS }) };
  const C = { m: lockstepArena(), s: new LockstepSession({ peers: PEERS }) };
  for (const { bytes } of batches) { A.s.receive(bytes); C.s.receive(bytes); }
  let caught = null;
  for (let tick = 0; tick < 40; tick++) {
    if (tick === 20) C.m.setPosition('d2', 9, 0, 9); // local state tampering, outside the event stream
    const ra = A.s.commit(tick, A.m);
    const rc = C.s.commit(tick, C.m);
    const v = A.s.verify(rc.hash, tick);
    if (!v.ok && caught === null) caught = tick;
    if (tick < 20) assert.equal(v.ok, true);
    assert.equal(ra.tick, tick);
  }
  assert.equal(caught, 20);
  assert.ok(A.s.desyncs.length > 0);
  assert.equal(A.s.verify('deadbeef', 9999).ok, null, 'unknown tick is pending, not a desync');
});

test('lockstep refuses out-of-order commits, late, unknown-peer and conflicting batches', () => {
  const s = new LockstepSession({ peers: PEERS, inputDelayTicks: 2 });
  const m = lockstepArena();
  assert.ok(s.ready(0) && s.ready(1), 'the input-delay window is pre-filled with empty input');
  assert.equal(s.ready(2), false);
  assert.deepEqual(s.missing(2), ['alice', 'bob']);
  assert.throws(() => s.commit(1, m), (err) => err.code === 'order');
  s.commit(0, m);
  s.commit(1, m);
  assert.throws(() => s.commit(2, m), (err) => err.code === 'not-ready');
  const empty = (peer, tick) => encodeBatch([], { peerId: peer, tick, seq: tick });
  s.receive(empty('alice', 2));
  assert.throws(() => s.receive(empty('mallory', 2)), (err) => err.code === 'peer');
  assert.throws(() => s.receive(empty('bob', 0)), (err) => err.code === 'late');
  assert.throws(() => s.receive(encodeBatch([{ ...SAMPLES.status, ownerId: 'caster-a' }], { peerId: 'alice', tick: 2 })), (err) => err.code === 'conflict');
  assert.equal(s.receive(empty('alice', 2)).duplicate, true);
  s.receive(empty('bob', 2));
  assert.throws(() => s.commit(2, lockstepArena()), (err) => err.code === 'order', 'manager must be at the session tick');
  const r = s.commit(2, m);
  assert.equal(r.submitted, 0);
  assert.equal(m.tick, 3);
  assert.equal(s.targetTick(), 5);
});
