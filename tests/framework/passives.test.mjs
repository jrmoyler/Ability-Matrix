import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PASSIVE_TRIGGERS, CONDITIONS, PASSIVE_LIBRARY, PassiveEngine, validatePassive, evaluateCondition, registerCondition, MAX_DEPTH
} from '../../packs/sandbox/src/framework/passives.js';
import { CASTER_KINDS, stableStringify } from '../../packs/sandbox/src/framework/schema.js';

/** Small mutable world for tests. */
function makeWorld(entities) {
  const world = { ...entities };
  const engine = new PassiveEngine({ seed: 7 });
  engine.setWorld((id) => world[id], { ids: () => Object.keys(world) });
  return { world, engine };
}
const unit = (o = {}) => ({ health: 100, maxHealth: 100, resources: {}, statuses: [], position: [0, 0, 0], team: 'a', ...o });

test('exports the trigger list and condition registry', () => {
  assert.deepEqual(PASSIVE_TRIGGERS, ['always', 'on-cast', 'on-hit', 'on-damaged', 'on-kill', 'on-status',
    'on-turn-start', 'on-turn-end', 'interval', 'threshold', 'aura']);
  for (const k of ['resource-above', 'resource-below', 'health-below', 'has-status', 'target-has-status', 'element-is',
    'ability-tag', 'caster-kind', 'ally-count', 'enemy-count', 'stack-count', 'chance', 'turn-mod']) {
    assert.equal(typeof CONDITIONS[k], 'function', k);
  }
});

test('every library passive validates and covers every caster kind', () => {
  const kinds = new Set();
  const triggers = new Set();
  for (const [key, p] of Object.entries(PASSIVE_LIBRARY)) {
    assert.equal(p.id, key);
    assert.deepEqual(validatePassive(p), [], key);
    for (const k of p.casters ?? CASTER_KINDS) kinds.add(k);
    triggers.add(p.trigger);
  }
  assert.ok(Object.keys(PASSIVE_LIBRARY).length >= 15);
  for (const k of CASTER_KINDS) assert.ok(kinds.has(k), k);
  assert.ok(triggers.size >= 9);
});

test('validatePassive reports problems', () => {
  assert.ok(validatePassive({}).length > 0);
  const errs = validatePassive({ id: 'x', trigger: 'nope', effects: [{ op: 'zap', target: 'moon' }], stats: { a: -1 },
    maxStacks: 0, condition: { type: 'mystery' }, casters: ['toaster'] });
  for (const frag of ['trigger', 'op', 'target', 'stats', 'maxStacks', 'mystery', 'toaster']) {
    assert.ok(errs.some((e) => e.includes(frag)), frag);
  }
  assert.ok(validatePassive({ id: 'i', trigger: 'interval' }).some((e) => e.includes('interval')));
  assert.ok(validatePassive({ id: 'a', trigger: 'aura' }).some((e) => e.includes('radius')));
  assert.ok(validatePassive({ id: 't', trigger: 'threshold' }).some((e) => e.includes('condition')));
});

test('attach rejects invalid passives and disallowed caster kinds', () => {
  const e = new PassiveEngine();
  assert.throws(() => e.attach('u', { id: 'bad', trigger: 'x' }));
  assert.throws(() => e.attach('u', PASSIVE_LIBRARY.overclock, { ownerKind: 'card' }));
  const id = e.attach('u', PASSIVE_LIBRARY.overclock, { ownerKind: 'vehicle' });
  assert.ok(e.inspect(id));
  assert.equal(e.detach(id), true);
  assert.equal(e.inspect(id), null);
  e.attach('u', PASSIVE_LIBRARY.thorns); e.attach('u', PASSIVE_LIBRARY.kindling); e.attach('v', PASSIVE_LIBRARY.thorns);
  assert.equal(e.detachAll('u'), 2);
  assert.equal(e.instances().length, 1);
});

test('on-cast / on-hit / on-damaged / on-kill / on-status triggers route by subject', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  const mk = (id, trigger, extra = {}) => ({ id, trigger, effects: [{ op: 'heal', amount: 1, target: 'self' }], ...extra });
  engine.attach('a', mk('c', 'on-cast'));
  engine.attach('a', mk('h', 'on-hit'));
  engine.attach('a', mk('d', 'on-damaged'));
  engine.attach('a', mk('k', 'on-kill'));
  engine.attach('a', mk('s', 'on-status'));
  engine.attach('a', mk('dr', 'on-kill', { subject: 'target' }));
  const ids = (apps) => apps.map((x) => x.passiveId);
  assert.deepEqual(ids(engine.emit({ type: 'cast-start', sourceId: 'a' })), ['c']);
  assert.deepEqual(ids(engine.emit({ type: 'cast-start', sourceId: 'b' })), []);
  assert.deepEqual(ids(engine.emit({ type: 'hit', sourceId: 'a', targetId: 'b', amount: 5 })), ['h']);
  assert.deepEqual(ids(engine.emit({ type: 'hit', sourceId: 'b', targetId: 'a', amount: 5 })), ['d']);
  assert.deepEqual(ids(engine.emit({ type: 'kill', sourceId: 'a', targetId: 'b' })), ['k']);
  assert.deepEqual(ids(engine.emit({ type: 'death', sourceId: 'b', targetId: 'a' })), ['dr']);
  assert.deepEqual(ids(engine.emit({ type: 'status', sourceId: 'b', targetId: 'a', status: 'wet' })), ['s']);
  assert.deepEqual(ids(engine.emit({ type: 'expire', sourceId: 'a' })), []);
});

test('application shape: effects resolved onto concrete target ids', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  engine.attach('a', PASSIVE_LIBRARY.thorns);
  const [app] = engine.emit({ type: 'hit', sourceId: 'b', targetId: 'a', amount: 40, time: 1 });
  assert.equal(app.passiveId, 'thorns');
  assert.equal(app.ownerId, 'a');
  assert.match(app.instanceId, /^a\/thorns#/);
  assert.deepEqual(app.effects, [{ op: 'damage', amount: 12, targetId: 'b' }]);
});

test('condition combinators all / any / not', () => {
  const ctx = { event: { element: 'fire', abilityTags: ['spell'] }, inst: { stacks: 2, ownerKind: 'card' }, self: {} };
  const fire = { type: 'element-is', element: 'fire' };
  const frost = { type: 'element-is', element: 'frost' };
  assert.equal(evaluateCondition({ all: [fire, { type: 'ability-tag', tag: 'spell' }] }, ctx), true);
  assert.equal(evaluateCondition({ all: [fire, frost] }, ctx), false);
  assert.equal(evaluateCondition({ any: [frost, fire] }, ctx), true);
  assert.equal(evaluateCondition({ not: frost }, ctx), true);
  assert.equal(evaluateCondition({ not: { any: [frost, { not: fire }] } }, ctx), true);
  assert.equal(evaluateCondition({ type: 'stack-count', min: 2, max: 3 }, ctx), true);
  assert.equal(evaluateCondition({ type: 'caster-kind', kinds: ['vehicle', 'card'] }, ctx), true);
  assert.equal(evaluateCondition(undefined, ctx), true);
  assert.throws(() => evaluateCondition({ type: 'nope' }, ctx));
});

test('resource / health / status conditions accept fractions and absolutes', () => {
  const self = { health: 25, maxHealth: 100, resources: { heat: 85, mana: { current: 10, max: 40 } }, maxResources: { heat: 100 }, statuses: ['wet'] };
  const ctx = { self, inst: {}, event: { targetId: 't' }, world: () => ({ statuses: { burning: true } }) };
  assert.equal(evaluateCondition({ type: 'resource-above', resource: 'heat', fraction: 0.8 }, ctx), true);
  assert.equal(evaluateCondition({ type: 'resource-above', resource: 'heat', amount: 90 }, ctx), false);
  assert.equal(evaluateCondition({ type: 'resource-below', resource: 'mana', fraction: 0.3 }, ctx), true);
  assert.equal(evaluateCondition({ type: 'resource-below', resource: 'mana', amount: 5 }, ctx), false);
  assert.equal(evaluateCondition({ type: 'resource-above', resource: 'ammo', amount: 0 }, ctx), false);
  assert.equal(evaluateCondition({ type: 'health-below', fraction: 0.3 }, ctx), true);
  assert.equal(evaluateCondition({ type: 'health-below', amount: 20 }, ctx), false);
  assert.equal(evaluateCondition({ type: 'has-status', status: 'wet' }, ctx), true);
  assert.equal(evaluateCondition({ type: 'target-has-status', status: 'burning' }, ctx), true);
  assert.equal(evaluateCondition({ type: 'target-has-status', status: 'wet' }, ctx), false);
});

test('ally-count / enemy-count respect radius and team; registerCondition extends', () => {
  const { engine } = makeWorld({
    w: unit({ kind: 'creature' }), x: unit({ position: [3, 0, 0] }), y: unit({ position: [0, 0, 5] }),
    far: unit({ position: [50, 0, 0] }), e: unit({ team: 'b', position: [1, 0, 1] })
  });
  const id = engine.attach('w', PASSIVE_LIBRARY['pack-tactics'], { ownerKind: 'creature' });
  assert.deepEqual(engine.nearby('w', 6, 'allies'), ['x', 'y']);
  assert.deepEqual(engine.nearby('w', 6, 'enemies'), ['e']);
  assert.equal(engine.statsFor('w')['potency.scale'], 1.15);
  engine.detach(id);
  engine.attach('w', { id: 'lonely', trigger: 'always', condition: { type: 'enemy-count', radius: 1, max: 0 }, stats: { 'range.scale': 2 } });
  assert.equal(engine.statsFor('w')['range.scale'], 2);
  registerCondition('always-false', () => false);
  engine.attach('w', { id: 'never', trigger: 'always', condition: { type: 'always-false' }, stats: { 'range.scale': 9 } });
  assert.equal(engine.statsFor('w')['range.scale'], 2);
});

test('kindling: burst stacks fire at 3 fire hits, ignore other elements, decay over time', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  const id = engine.attach('a', PASSIVE_LIBRARY.kindling);
  const hit = (element, time) => engine.emit({ type: 'hit', sourceId: 'a', targetId: 'b', element, amount: 5, time });
  assert.deepEqual(hit('fire', 0), []);
  assert.deepEqual(hit('frost', 0.5), []);
  assert.deepEqual(hit('fire', 1), []);
  assert.equal(engine.inspect(id).stacks, 2);
  const apps = hit('fire', 2);
  assert.equal(apps[0].passiveId, 'kindling');
  assert.deepEqual(apps[0].effects.map((e) => e.op), ['damage', 'status']);
  assert.equal(engine.inspect(id).stacks, 0);
  hit('fire', 3); hit('fire', 4);
  assert.equal(engine.inspect(id).stacks, 2);
  engine.step(0, 8.5); // 4.5s after last gain: one stack decays
  assert.equal(engine.inspect(id).stacks, 1);
  engine.step(0, 20);
  assert.equal(engine.inspect(id).stacks, 0);
});

test('accumulating stacks scale stats and decay', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  engine.attach('a', PASSIVE_LIBRARY.bloodlust, { ownerKind: 'creature' });
  assert.equal(engine.statsFor('a')['potency.scale'], undefined);
  for (let i = 0; i < 7; i++) engine.emit({ type: 'kill', sourceId: 'a', targetId: 'b', time: i * 0.1 });
  assert.equal(engine.statsFor('a')['potency.scale'], 1.4); // 5 stacks (capped) × 0.08
  engine.step(0, 10.6);
  assert.equal(engine.statsFor('a')['potency.scale'], 1.32);
});

test('cooldowns block re-triggering until elapsed; cooldownTurns gate by turn', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  engine.attach('a', { id: 'cd', trigger: 'on-hit', cooldown: 2, effects: [{ op: 'heal', amount: 1 }] });
  const n = (t) => engine.emit({ type: 'hit', sourceId: 'a', targetId: 'b', time: t }).length;
  assert.equal(n(0), 1);
  assert.equal(n(1), 0);
  assert.equal(n(1.99), 0);
  assert.equal(n(2), 1);

  const e2 = new PassiveEngine();
  e2.attach('c', PASSIVE_LIBRARY.quickdraw, { ownerKind: 'card' });
  const cast = () => e2.emit({ type: 'cast-start', sourceId: 'c', abilityTags: ['spell'] }).length;
  e2.turnStart('c');
  assert.equal(cast(), 1);
  assert.equal(cast(), 0);
  e2.turnStart('c');
  assert.equal(cast(), 1);
  assert.equal(e2.emit({ type: 'cast-start', sourceId: 'c', abilityTags: ['minion'] }).length, 0);
});

test('threshold is edge-triggered: fires once on crossing, re-arms after recovery', () => {
  const { world, engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  const id = engine.attach('a', { ...PASSIVE_LIBRARY['last-stand'], cooldown: 0 });
  const hit = (t) => engine.emit({ type: 'hit', sourceId: 'b', targetId: 'a', amount: 10, time: t });
  assert.deepEqual(hit(0), []);
  world.a = unit({ health: 25 });
  const apps = hit(1);
  assert.equal(apps.length, 1);
  assert.equal(apps[0].trigger, 'threshold');
  assert.equal(engine.statsFor('a')['damageTaken.scale'], 0.6);
  assert.deepEqual(hit(2), []);               // still below — no re-fire
  world.a = unit({ health: 10 });
  assert.deepEqual(engine.step(0, 3), []);    // deeper below — still no re-fire
  engine.step(0, 6.5);
  assert.equal(engine.statsFor('a')['damageTaken.scale'], undefined); // 5s buff over
  world.a = unit({ health: 80 });
  engine.step(0, 7);                          // recovered: re-arms
  assert.equal(engine.inspect(id).armed, true);
  world.a = unit({ health: 20 });
  assert.equal(engine.step(0, 8).length, 1);  // crosses again
});

test('threshold respects cooldown (crossing during cooldown is consumed)', () => {
  const { world, engine } = makeWorld({ a: unit({ health: 10 }) });
  engine.attach('a', PASSIVE_LIBRARY['last-stand']);
  assert.equal(engine.step(0, 1).length, 1);
  world.a = unit({ health: 90 }); engine.step(0, 2);
  world.a = unit({ health: 10 });
  assert.equal(engine.step(0, 3).length, 0);
});

test('interval passives pulse on schedule with seeded chance', () => {
  const { engine } = makeWorld({
    env: unit({ team: 'env', kind: 'environment' }), p: unit({ team: 'a', position: [5, 0, 0] }), q: unit({ team: 'a', position: [30, 0, 0] })
  });
  engine.attach('env', { id: 'tick', trigger: 'interval', interval: 1, radius: 12, effects: [{ op: 'damage', amount: 2, target: 'enemies' }] });
  assert.equal(engine.step(0.5).length, 0);
  const apps = engine.step(0.5);
  assert.equal(apps.length, 1);
  assert.deepEqual(apps[0].effects.map((e) => e.targetId), ['p']);
  // catching up multiple intervals fires one pulse per interval but an instance only once per step
  assert.equal(engine.step(3).length, 1);
  const runs = () => {
    const e = new PassiveEngine({ seed: 99, cascade: false });
    e.attach('env', PASSIVE_LIBRARY.monsoon, { ownerKind: 'environment' });
    return Array.from({ length: 20 }, () => e.step(3).length);
  };
  const a = runs();
  assert.deepEqual(a, runs());
  assert.ok(a.includes(0) && a.includes(1), 'chance yields a mix');
});

test('timed passives expire and may fire onExpire', () => {
  const { engine } = makeWorld({ a: unit() });
  const id = engine.attach('a', { id: 'blessing', trigger: 'always', duration: 5, stats: { 'potency.scale': 1.5 },
    onExpire: [{ op: 'status', status: 'exhausted', duration: 2, target: 'self' }] });
  assert.equal(engine.statsFor('a')['potency.scale'], 1.5);
  assert.deepEqual(engine.step(4.9), []);
  const apps = engine.step(0.2);
  assert.equal(apps[0].trigger, 'expire');
  assert.equal(apps[0].effects[0].status, 'exhausted');
  assert.equal(engine.inspect(id), null);
  assert.deepEqual(engine.statsFor('a'), {});
});

test('aura stats cover allies within radius only; enemy auras hit enemies', () => {
  const { world, engine } = makeWorld({
    fort: unit({ kind: 'building' }), near: unit({ position: [5, 0, 5] }), far: unit({ position: [9, 0, 0] }),
    foe: unit({ team: 'b', position: [1, 0, 0] }),
    storm: unit({ team: 'env', position: [0, 0, 0] })
  });
  engine.attach('fort', PASSIVE_LIBRARY.garrison, { ownerKind: 'building' });
  assert.equal(engine.statsFor('fort')['damageTaken.scale'], 0.85);
  assert.equal(engine.statsFor('near')['damageTaken.scale'], 0.85);   // ~7.07m
  assert.equal(engine.statsFor('far')['damageTaken.scale'], undefined); // 9m
  assert.equal(engine.statsFor('foe')['damageTaken.scale'], undefined);
  world.far = unit({ position: [8, 0, 0] });                          // edge inclusive
  assert.equal(engine.statsFor('far')['damageTaken.scale'], 0.85);
  engine.attach('storm', PASSIVE_LIBRARY['gale-ward'], { ownerKind: 'environment' });
  assert.equal(engine.statsFor('foe')['range.scale'], 0.8);
  assert.equal(engine.statsFor('storm')['range.scale'], undefined);
  // two garrisons stack multiplicatively
  world.fort2 = unit({ kind: 'building', position: [2, 0, 0] });
  engine.attach('fort2', PASSIVE_LIBRARY.garrison, { ownerKind: 'building' });
  assert.equal(engine.statsFor('near')['damageTaken.scale'], 0.7225);
});

test('aura with effects pulses heals to allies in radius', () => {
  const { engine } = makeWorld({ t: unit({ kind: 'building' }), a1: unit({ position: [3, 0, 0] }), a2: unit({ position: [30, 0, 0] }) });
  engine.attach('t', PASSIVE_LIBRARY.sanctuary, { ownerKind: 'building' });
  const apps = engine.step(2);
  assert.equal(apps.length, 1);
  assert.deepEqual(apps[0].effects, [{ op: 'heal', amount: 5, targetId: 'a1' }]);
});

test('turn triggers: tithe scales by ally count, tidal-memory every 3rd turn, on-turn-end', () => {
  const { engine } = makeWorld({ civ: unit({ kind: 'civilization' }), c1: unit(), c2: unit(), rival: unit({ team: 'b' }) });
  engine.attach('civ', PASSIVE_LIBRARY.tithe, { ownerKind: 'civilization' });
  engine.attach('civ', PASSIVE_LIBRARY['tidal-memory']);
  engine.attach('civ', PASSIVE_LIBRARY['war-economy'], { ownerKind: 'civilization' });
  const fired = [];
  for (let i = 1; i <= 6; i++) fired.push(engine.turnStart('civ').map((a) => a.passiveId));
  assert.deepEqual(fired.map((f) => f.includes('tidal-memory')), [false, false, true, false, false, true]);
  const tithe = engine.turnStart('civ').find((a) => a.passiveId === 'tithe');
  assert.deepEqual(tithe.effects, [{ op: 'resource', resource: 'influence', amount: 4, targetId: 'civ' }]);
  assert.equal(engine.turnOf('civ'), 7);
  const end = engine.turnEnd('civ');
  assert.deepEqual(end.map((a) => a.passiveId), ['war-economy']);
  assert.equal(end[0].effects[0].amount, 1);
  assert.equal(engine.turnStart('rival').length, 0);
});

test('stat aggregation multiplies across passives and gates on conditions', () => {
  const { world, engine } = makeWorld({ v: unit({ kind: 'vehicle', resources: { heat: { value: 50, max: 100 }, mana: { value: 9, max: 10 } } }) });
  engine.attach('v', PASSIVE_LIBRARY.overclock, { ownerKind: 'vehicle' });
  engine.attach('v', PASSIVE_LIBRARY['arcane-focus']);
  engine.attach('v', { id: 'tuned', trigger: 'always', stats: { 'potency.scale': 1.1 } });
  assert.deepEqual(engine.statsFor('v'), { 'potency.scale': 1.1, 'range.scale': 1.2 });
  world.v.resources.heat.value = 90;
  assert.deepEqual(engine.statsFor('v'), { 'potency.scale': 1.375, 'cooldown.scale': 0.85, 'range.scale': 1.2 });
});

test('applyToAbility scales a copy and never mutates the input', () => {
  const { engine } = makeWorld({ v: unit({ resources: { heat: 95 }, maxResources: { heat: 100 } }) });
  engine.attach('v', PASSIVE_LIBRARY.overclock, { ownerKind: 'vehicle' });
  engine.attach('v', { id: 'long', trigger: 'always', stats: { 'range.scale': 1.5, 'radius.scale': 2, 'duration.scale': 1.2, 'damage.scale': 2 } });
  const ability = Object.freeze({
    id: 'bolt', range: 20, radius: 3, duration: 5, cooldown: 4, castTime: 1, cost: Object.freeze({ resource: 'heat', amount: 10 }),
    effects: Object.freeze([Object.freeze({ op: 'damage', amount: 10 }), Object.freeze({ op: 'heal', amount: 4, duration: 2 })]),
    turn: Object.freeze({ cooldownTurns: 4, durationTurns: 5, castTurns: 1 })
  });
  const before = stableStringify(ability);
  const out = engine.applyToAbility('v', ability);
  assert.equal(stableStringify(ability), before);
  assert.notEqual(out, ability);
  assert.equal(out.range, 30);
  assert.equal(out.radius, 6);
  assert.equal(out.duration, 6);
  assert.equal(out.cooldown, 3.4);
  assert.equal(out.castTime, 1);
  assert.equal(out.cost.amount, 10);
  assert.equal(out.effects[0].amount, 25);   // 10 × potency 1.25 × damage 2
  assert.equal(out.effects[1].amount, 5);    // 4 × 1.25
  assert.equal(out.effects[1].duration, 2.4);
  assert.equal(out.turn.cooldownTurns, 4);   // ceil(3.4)
  assert.equal(out.turn.durationTurns, 6);
  out.effects[0].amount = 0;
  assert.equal(ability.effects[0].amount, 10);
  assert.deepEqual(engine.applyToAbility('nobody', { id: 'x', range: 5 }), { id: 'x', range: 5 });
});

test('re-entrancy: thorns vs thorns ping-pong stops; each instance fires once per emit', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  engine.attach('a', PASSIVE_LIBRARY.thorns);
  engine.attach('b', PASSIVE_LIBRARY.thorns);
  const apps = engine.emit({ type: 'hit', sourceId: 'a', targetId: 'b', amount: 100 });
  assert.deepEqual(apps.map((x) => [x.ownerId, x.effects[0].amount]), [['b', 30], ['a', 9]]);
});

test('re-entrancy: cascade depth is capped at MAX_DEPTH', () => {
  // A chain of distinct units each echoing damage onward never revisits an instance,
  // so only the depth cap stops it.
  const ids = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6'];
  const world = Object.fromEntries(ids.map((id) => [id, unit()]));
  const engine = new PassiveEngine();
  engine.setWorld((id) => world[id], { ids: () => ids });
  ids.forEach((id, i) => {
    if (!ids[i + 1]) return;
    engine.attach(id, { id: `echo-${i}`, trigger: 'on-damaged', effects: [{ op: 'damage', amount: 1, target: 'self' }] });
  });
  // self-damage from an on-damaged passive would loop; the per-emit guard stops the same instance re-firing.
  const apps = engine.emit({ type: 'hit', sourceId: 'x', targetId: 'u0', amount: 1 });
  assert.equal(apps.length, 1);

  const chain = new PassiveEngine();
  chain.setWorld((id) => world[id], { ids: () => ids });
  ids.forEach((id, i) => {
    if (!ids[i + 1]) return;
    chain.attach(id, { id: 'relay', trigger: 'on-damaged', effects: [{ op: 'damage', amount: 1, target: 'allies', radius: 0 }] });
  });
  // custom nearby: each relay passes to the next unit only
  chain.setWorld((id) => world[id], { nearby: (id) => [ids[ids.indexOf(id) + 1]].filter(Boolean) });
  const out = chain.emit({ type: 'hit', sourceId: 'x', targetId: 'u0', amount: 1 });
  assert.equal(out.length, 1 + MAX_DEPTH);
  assert.deepEqual(out.map((a) => a.ownerId), ['u0', 'u1', 'u2', 'u3']);
  // hosts that re-feed effects can pass chain ids to keep the guard
  const again = chain.emit({ type: 'hit', sourceId: 'x', targetId: 'u0', amount: 1, chain: [out[0].instanceId] });
  assert.equal(again.length, 0);
});

test('deterministic ordering: priority desc, then attach order', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  const mk = (id, priority) => ({ id, trigger: 'on-hit', priority, effects: [{ op: 'heal', amount: 1 }] });
  engine.attach('a', mk('low', 0));
  engine.attach('a', mk('high', 5));
  engine.attach('a', mk('low2', 0));
  engine.attach('a', mk('mid', 2));
  assert.deepEqual(engine.emit({ type: 'hit', sourceId: 'a', targetId: 'b' }).map((x) => x.passiveId), ['high', 'mid', 'low', 'low2']);
});

function scenario(seed) {
  const world = {
    a: unit(), b: unit({ team: 'b', position: [4, 0, 0] }), env: unit({ team: 'env' }),
    v: unit({ kind: 'vehicle', position: [2, 0, 0], resources: { heat: 90 }, maxResources: { heat: 100 } })
  };
  const e = new PassiveEngine({ seed });
  e.setWorld((id) => world[id], { ids: () => Object.keys(world) });
  e.attach('a', PASSIVE_LIBRARY.kindling);
  e.attach('a', PASSIVE_LIBRARY.thorns);
  e.attach('b', PASSIVE_LIBRARY['static-buildup']);
  e.attach('b', PASSIVE_LIBRARY['storm-conduit']);
  e.attach('v', PASSIVE_LIBRARY['reactive-plating'], { ownerKind: 'vehicle' });
  e.attach('env', PASSIVE_LIBRARY.monsoon, { ownerKind: 'environment' });
  const log = [];
  for (let i = 0; i < 30; i++) {
    const t = i * 0.5;
    log.push(e.emit({ type: 'hit', sourceId: i % 2 ? 'b' : 'a', targetId: i % 3 ? 'v' : 'b', element: i % 4 ? 'fire' : 'storm', amount: 10, time: t }));
    log.push(e.step(0, t + 0.25));
  }
  return { log, e };
}

test('determinism: same seed and events give identical applications', () => {
  const a = scenario(42), b = scenario(42), c = scenario(43);
  assert.equal(stableStringify(a.log), stableStringify(b.log));
  assert.notEqual(stableStringify(a.log), stableStringify(c.log));
});

test('snapshot / restore reproduces the future exactly (JSON round-trip)', () => {
  const { e } = scenario(5);
  const snap = JSON.parse(JSON.stringify(e.snapshot()));
  const drive = (eng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      out.push(eng.emit({ type: 'hit', sourceId: 'b', targetId: 'v', amount: 7, element: 'fire', time: 20 + i }));
      out.push(eng.step(0, 20.5 + i));
    }
    return stableStringify(out);
  };
  const expected = drive(e);
  const world = {
    a: unit(), b: unit({ team: 'b', position: [4, 0, 0] }), env: unit({ team: 'env' }),
    v: unit({ kind: 'vehicle', position: [2, 0, 0], resources: { heat: 90 }, maxResources: { heat: 100 } })
  };
  const fresh = new PassiveEngine({ seed: 1 }).setWorld((id) => world[id], { ids: () => Object.keys(world) }).restore(snap);
  assert.equal(drive(fresh), expected);
  assert.equal(stableStringify(fresh.snapshot().instances.length), stableStringify(e.snapshot().instances.length));
});

test('deathrattle and scorched-earth from the library', () => {
  const { world, engine } = makeWorld({ card: unit({ kind: 'card' }), killer: unit({ team: 'b' }) });
  engine.attach('card', PASSIVE_LIBRARY.deathrattle, { ownerKind: 'card' });
  engine.attach('killer', PASSIVE_LIBRARY['scorched-earth']);
  const apps = engine.emit({ type: 'death', sourceId: 'killer', targetId: 'card', element: 'fire' });
  const ids = apps.map((a) => a.passiveId);
  assert.ok(ids.includes('deathrattle') && ids.includes('scorched-earth'));
  const dr = apps.find((a) => a.passiveId === 'deathrattle');
  assert.deepEqual(dr.effects, [{ op: 'spawn', amount: 1, unit: 'ember-whelp', targetId: 'card' }, { op: 'damage', amount: 10, targetId: 'killer' }]);
  world.card.statuses = ['wet'];
  const wet = engine.emit({ type: 'death', sourceId: 'killer', targetId: 'card', element: 'fire' });
  assert.ok(!wet.some((a) => a.passiveId === 'scorched-earth'));
});

test('storm-conduit triggers on charged status, including when cascaded from static-buildup', () => {
  const { engine } = makeWorld({ a: unit(), b: unit({ team: 'b' }) });
  engine.attach('a', PASSIVE_LIBRARY['static-buildup']);
  engine.attach('b', PASSIVE_LIBRARY['storm-conduit']);
  const apps = engine.emit({ type: 'hit', sourceId: 'a', targetId: 'b', element: 'storm', amount: 3, time: 0 });
  assert.deepEqual(apps.map((x) => x.passiveId), ['static-buildup', 'storm-conduit']);
  assert.equal(engine.emit({ type: 'status', sourceId: 'a', targetId: 'b', status: 'wet', time: 5 }).length, 0);
  const noCascade = new PassiveEngine({ cascade: false });
  noCascade.attach('a', PASSIVE_LIBRARY['static-buildup']);
  noCascade.attach('b', PASSIVE_LIBRARY['storm-conduit']);
  assert.equal(noCascade.emit({ type: 'hit', sourceId: 'a', targetId: 'b', element: 'storm' }).length, 1);
});
