import test from 'node:test';
import assert from 'node:assert/strict';
import { syntheticGenome, validateGenome } from '../packs/sandbox/src/metamorphosis/genome.js';
import { combatPorts, createSimulation } from '../packs/sandbox/src/metamorphosis/simulation.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { sanitizeRemoteEvent } from '../packs/sandbox/src/framework/net.js';

const event = { type:'heal', eventId:'restore', castId:'cast:1', ownerId:'mage', teamId:'home',
  abilityUid:'foundry/spring', element:'water', targetIds:['friend'], heal:0.4 };

function arena(tags = []) {
  const manager = new CombatStateManager();
  manager.upsertEntity({id:'mage', teamId:'home'});
  manager.upsertEntity({id:'friend', teamId:'home', tags});
  manager.upsertEntity({id:'rival', teamId:'away'});
  return manager;
}

test('Metamorphosis healing resolves after earlier damage, only once, with attribution and effective amount', () => {
  const m = arena();
  m.submit({ ...event, type:'hit', eventId:'damage', ownerId:'rival', teamId:'away', damage:0.25 });
  const port = combatPorts(m, new Map());
  for (let i = 0; i < 2; i++) port.hit({ ...event, targetId:'friend', heal:400000 });
  assert.equal(m.entities.get('friend').health, 1);
  assert.equal(m.queue.length, 3);
  m.advance();
  assert.deepEqual(m.effects.map(f => [f.kind, f.amount]), [['damage', 0.25], ['heal', 0.25]]);
  const fx = m.effects[1];
  for (const field of ['castId', 'eventId', 'abilityUid', 'teamId', 'ownerId', 'element']) assert.equal(fx[field], event[field]);
  assert.equal(m.entities.get('friend').health, 1);
  assert.equal(m.rejected.at(-1).reason, 'replayed eventId');
  assert.equal(sanitizeRemoteEvent(event, {peerId:'mage', ownedEntityIds:['mage']}).ok, false);
});

test('healing rejects spoofing, hostile or protected patients, invalid amounts and posthumous restoration', () => {
  for (const variant of [{ ownerId:'rival' }, { teamId:'away' }, { targetIds:['rival'] }, { targetIds:['mage','friend'] },
    {castId:null}, {damage:0.5}, ...[0, -1, NaN, Infinity, 11].map(heal => ({heal})),
    ...['immune:water','immune:heal','invulnerable'].map(tag => ({tag})), {fatal:true}]) {
    const m = arena(variant.tag ? [variant.tag] : []);
    m.submit({ ...event, type:'hit', eventId:'damage', ownerId:'rival', teamId:'away', damage:variant.fatal ? 1 : 0.25 });
    m.submit({ ...event, ...variant });
    m.advance();
    assert.equal(m.entities.get('friend').health, variant.fatal ? 0 : 0.75);
    assert.equal(m.rejected.at(-1)?.type, 'heal');
  }
});

test('authored damage and cooldown are independent, with UCSM and micro-unit caps', () => {
  assert.equal(syntheticGenome({cooldown:1}).base.damage, syntheticGenome({cooldown:8}).base.damage);
  assert.equal(syntheticGenome({damage:0}).base.damage, 0);
  assert.equal(syntheticGenome({damage:1.25}).base.damage, 1250000);
  for (const damage of [-1, NaN, Infinity, 3.01, '0.5', null]) assert.throws(() => syntheticGenome({damage}));
  const g = structuredClone(syntheticGenome());
  g.base.damage = 3000001;
  assert.throws(() => validateGenome(g));
});

test('persistent lattice survives projectile contact, pulses under the root ledger, then expires', () => {
  const g = syntheticGenome({element:'frost'});
  const sim = createSimulation({genomes:new Map([[g.uid,g]])});
  const id = sim.cast(g.uid, {castId:'launch', modifiers:['frost/rime-dendrite']});
  sim.run(55);
  const lattice = sim.engine.live().find(i => i.id === id);
  assert.equal(lattice.phenotype.delivery, 'field');
  assert.equal(lattice.phenotype.spatial.topology, 'lattice');
  assert.ok(lattice.accounting.hits >= 3);
  assert.ok(lattice.accounting.damageDealt <= sim.engine.ledger.root(id).damageCap);
  sim.run(30);
  assert.equal(sim.engine.live().length, 0);
  assert.equal(sim.engine.stats.terminated.expired, 1);
});

test('authored status windows respect the 180 tick upper bound', () => {
  for (const durationTicks of [10, 181]) {
    const m = arena();
    m.submit({...event, type:'status', durationTicks});
    m.advance();
    assert.equal(m.entities.get('friend').statuses[0].expiresTick, Math.min(180, durationTicks));
  }
});

test('authored damaging hits apply one bounded exposure through the combat port', () => {
  const m = arena();
  combatPorts(m, new Map()).hit({ ...event, damage:250000, heal:0, targetId:'rival', durationTicks:38, intensity:0.5 });
  m.advance();
  const [exposure] = m.entities.get('rival').statuses;
  assert.equal(exposure.expiresTick, 38);
  assert.equal(exposure.intensity, 0.5);
  assert.equal(exposure.stacks, 1);
});
