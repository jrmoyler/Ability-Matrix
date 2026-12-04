import assert from 'node:assert/strict';
import test from 'node:test';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';

function arena(slug) {
  const m = new CombatStateManager(),
    s = new MechanicSystems(m);
  for (const [id, team, x] of [
    ['caster', 'blue', 0],
    ['ally', 'blue', 2],
    ['foe', 'red', 4]
  ]) {
    m.upsertEntity({ id, teamId: team, position: [x, 0, 0], health: 20 });
  }
  const uid = 'mechanics/counter/' + slug;
  assert.ok(s.command({ family: 'counter', uid }).ok);
  for (let i = 0; i < 12 && !s.counter.windows.has('caster'); i++) m.advance();
  assert.ok(s.counter.windows.has('caster'));
  function hit({ owner = 'foe', target = 'caster', element = 'fire', damage = 1, tags = [], intensity = 1 } = {}) {
    m.submit({
      type: 'hit',
      ownerId: owner,
      teamId: m.entities.get(owner).teamId,
      targetIds: [target],
      abilityUid: 'practice/test',
      element,
      damage,
      tags,
      intensity
    });
    m.advance();
  }
  return { m, s, uid, hit, entity: (id) => m.entities.get(id) };
}

test('vacuum pressure rejects a projectile and preserves the guard for melee', () => {
  const { m, s, hit, entity } = arena('vacuum-riposte');
  hit({ tags: ['projectile'] });
  assert.equal(entity('caster').health, 19);
  assert.ok(s.counter.windows.has('caster'));
  hit({ tags: ['melee'] });
  m.advance();
  assert.equal(entity('foe').health, 18.85);
});

test('dissonance disrupts the actual attacker’s mechanic recovery', () => {
  const { m, s, hit } = arena('dissonance-break');
  const start = m.tick;
  hit({ tags: ['pulse'] });
  assert.equal(s.actor('foe').recoveryUntil, start + s.t(0.65));
  assert.equal(s.actor('ally').recoveryUntil, 0);
});

for (const [slug, element, followUp, after] of [
  ['briar-retribution', 'nature', { target: 'ally' }, 19.5],
  ['flashpoint-riposte', 'light', { owner: 'ally', target: 'foe' }, 17.9]
]) {
  test(slug + ' grants exactly one empowered contact even with an existing elemental status', () => {
    const { m, hit, entity } = arena(slug);
    m.submit({
      type: 'status',
      ownerId: 'ally',
      teamId: 'blue',
      targetIds: ['foe'],
      element,
      abilityUid: 'practice/older'
    });
    hit();
    m.advance();
    const target = entity(followUp.target);
    hit({ ...followUp, element });
    assert.ok(Math.abs(target.health - after) < 1e-8);
    hit({ ...followUp, element });
    assert.ok(Math.abs(target.health - after + 1) < 1e-8);
  });
}

test('antivenom returns a dose with a ceiling and purges only poison', () => {
  const { m, s, hit, entity } = arena('antivenom-paradox');
  hit({ element: 'water' });
  assert.ok(s.counter.windows.has('caster'));
  m.submit({ type: 'status', ownerId: 'foe', teamId: 'red', targetIds: ['caster'], element: 'poison' });
  hit({ element: 'poison', intensity: 8 });
  m.advance();
  assert.ok(!entity('caster').statuses.some((x) => x.tag === 'poisoned'));
  assert.ok(entity('caster').statuses.some((x) => x.tag === 'wet'));
  assert.ok(Math.abs(entity('foe').health - (20 - 0.55 - 0.32 * 3)) < 1e-6);
});

test('intercession intercepts a nearby ally’s hit and shields that ally', () => {
  const { m, s, hit, entity } = arena('divine-intercession');
  m.setPosition('ally', 9, 0, 0);
  hit({ target: 'ally' });
  assert.equal(entity('ally').health, 19);
  m.setPosition('ally', 2, 0, 0);
  hit({ target: 'ally' });
  m.advance();
  assert.equal(entity('ally').health, 19);
  assert.equal(entity('ally').shields, 0.32);
  assert.equal(entity('caster').shields, 0);
  assert.equal(s.counter.windows.size, 0);
});

test('stellar return clamps compressed energy and declines close melee', () => {
  const { m, s, hit, entity } = arena('stellar-return');
  hit({ tags: ['melee'] });
  assert.ok(s.counter.windows.has('caster'));
  hit({ tags: ['projectile'], damage: 9 });
  m.advance();
  assert.equal(entity('caster').health, 19);
  assert.equal(entity('foe').health, 18.3);
});

test('both player practice controls supply a reversible hit for every counter', async () => {
  const { counterPracticeHit } = await import('../packs/sandbox/src/combat/ucsm/mechanics/CounterWave.js');
  const { MECHANIC_PRESETS, COUNTER_VARIANTS } = await import('../packs/sandbox/src/combat/ucsm/mechanics/presets.js');
  for (const preset of [MECHANIC_PRESETS.counter, ...COUNTER_VARIANTS]) {
    for (const drill of [true, false]) {
      const { m, s, hit, entity } = arena(preset.uid.split('/').at(-1));
      hit(counterPracticeHit(preset, drill));
      m.advance();
      assert.equal(s.counter.windows.size, 0, preset.name);
      assert.equal(entity('caster').health, 20, preset.name);
      assert.ok(entity('foe').health < 20, preset.name);
    }
  }
});

test('Feedback interrupts the attacker’s charge while an unrelated hostile still completes its own cast',()=>{
  const {m,s,hit}=arena('feedback-execution');
  m.upsertEntity({id:'other',teamId:'red',position:[5,0,0],health:20});
  const charge=s.command({family:'worldshape',ownerId:'foe',position:[-6,0,-4]});
  const other=s.command({family:'worldshape',ownerId:'other',position:[6,0,-4]});
  m.advance();
  hit({tags:['pulse']});
  for(let i=0;i<32;i++)m.advance();
  assert.equal(s.results.find(r=>r.id===charge.id)?.reason,'Interrupted by Feedback Execution');
  assert.ok(s.results.find(r=>r.id===other.id)?.ok);
  assert.deepEqual([...s.worldshape.regions.values()].map(r=>r.ownerId),['other']);
});

test('Undertow diverts a rush perpendicular to contact; an ordinary shot still leaves its water imprint',()=>{
  for(const tags of [['rush'],['projectile']]){
    const {m,hit,entity}=arena('undertow-reversal');
    const before=[...entity('foe').position];
    hit({tags}); m.advance();
    assert.equal(entity('foe').position[0],before[0]);
    assert.equal(entity('foe').position[2]!==before[2],tags.includes('rush'));
    assert.ok([...m.regions.values()].some(r=>r.element==='water'));
  }
});
