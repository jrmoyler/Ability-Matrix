import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { issueMechanicCast } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicCommand.js';
import { CRYOSTASIS_MESH, MECHANIC_PRESETS, MECHANIC_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';

function host() {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player' });
  return { systems: new MechanicSystems(m), adapter: { enabled: true }, selected: null, selectedUid: null,
    app: { paused: false, _throwBody() {}, hud: { showToast() {} } } };
}

test('bridge can select every variant explicitly without depending on UI selection', () => {
  for (const p of Object.values(MECHANIC_VARIANTS)) {
    const h = host();
    h.selected = 'weave'; h.selectedUid = CRYOSTASIS_MESH.uid;
    const result = issueMechanicCast(h, p.family, [1, 0, 0], [1, 0, 0], 'cast', p.uid);
    assert.equal(result.ok, true, p.uid);
    assert.equal(h.systems.commands[0].uid, p.uid);
  }
});

test('old four-argument casts use defaults when stale selection belongs to another family', () => {
  const h = host();
  h.selected = null; h.selectedUid = CRYOSTASIS_MESH.uid;
  assert.equal(issueMechanicCast(h, 'counter', [0, 0, 0], [0, 0, 1], 'cast').ok, true);
  assert.equal(h.systems.commands[0].uid, MECHANIC_PRESETS.counter.uid);
  assert.equal(h.selectedUid, null);
});

test('interactive selection is respected, and mismatched explicit UID is rejected', () => {
  const h = host(); h.selected = 'weave'; h.selectedUid = CRYOSTASIS_MESH.uid;
  assert.equal(issueMechanicCast(h, 'weave', [1, 0, 0]).ok, true);
  assert.equal(h.systems.commands[0].uid, CRYOSTASIS_MESH.uid);
  assert.equal(issueMechanicCast(h, 'counter', [0, 0, 0], [0, 0, 1], 'cast', CRYOSTASIS_MESH.uid).ok, false);
});

test('concurrent owners share the actor budget before the first tick', () => {
  const h = host(), systems = h.systems;
  systems.b.maxActors = 1;
  systems.m.upsertEntity({ id: 'partner', teamId: 'player' });
  assert.equal(systems.command({ family: 'counter' }).ok, true);
  assert.equal(systems.command({ family: 'worldshape', ownerId: 'partner' }).reason, 'actor budget');
  assert.equal(systems.actors.size, 1);
  systems.m.advance();
  for (let i = 0; i < systems.t(MECHANIC_PRESETS.counter.anticipation); i++) systems.m.advance();
  assert.equal(systems.results.at(-1).ownerId, 'caster');
  assert.equal(systems.results.at(-1).uid, MECHANIC_PRESETS.counter.uid);
  systems.reset();
  assert.equal(systems.results.length, 0);
  assert.equal(systems.command({ family: 'worldshape', ownerId: 'partner' }).ok, true);
});

test('a one-click counter preserves unrelated live terrain and cooldowns', async () => {
  const { MechanicAutoCast } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  const { Vector3 } = await import('three');
  const h = host(), s = h.systems, m = s.m;
  h.app.character = { position: new Vector3(), facing: 0 };
  h.app.combat = { manager: m, mechanics: h };
  h.clear = () => s.reset();
  h.cast = (family, position, direction, action, uid) => s.command({family,position,direction,action,uid});
  h.prepareCounterThreat = () => {};
  const auto = new MechanicAutoCast(h);
  auto.ahead = (x,z) => [x,0,z];
  auto._frames = async count => { for (let i=0;i<count;i++) m.advance(); };
  auto._seconds = t => auto._frames(s.t(t));
  const terrain = s.command({family:'worldshape',position:[2,0,-3]});
  await auto._frames(s.t(1));
  assert.ok(s.results.find(r=>r.id===terrain.id)?.ok);
  const region = [...s.worldshape.regions.keys()][0];
  const cooldown = s.actor('caster').cooldowns.worldshape;
  m.upsertEntity({id:'opponent',teamId:'targets',position:[0,0,-2],health:10});
  assert.ok((await auto.cast(MECHANIC_PRESETS.counter.uid)).ok);
  assert.ok(s.worldshape.regions.has(region));
  assert.equal(s.actor('caster').cooldowns.worldshape,cooldown);
});

test('duel Cast leaves death, energy, recovery and cooldown under combat control', async () => {
  const { MechanicAutoCast } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  const h = host(), actor = h.systems.actor('caster');
  h.app.duel = { mode: 'duel' };
  actor.energy = 2;
  actor.cooldowns.counter = 73;
  actor.recoveryUntil = 52;
  h.systems.m.setAlive('caster',false);
  new MechanicAutoCast(h)._refresh('counter');
  assert.equal(actor.energy,2);
  assert.equal(actor.cooldowns.counter,73);
  assert.equal(actor.recoveryUntil,52);
  assert.equal(h.systems.m.entities.get('caster').alive,false);
});

test('duel one-click fusion requires a real ingredient and a guard needs a real attack', async () => {
  const {MechanicAutoCast} = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  const {Vector3} = await import('three');
  const h=host(), s=h.systems, m=s.m;
  h.app.duel={mode:'duel'};
  h.app.character={position:new Vector3(),facing:0};
  h.app.combat={manager:m,mechanics:h};
  h.cast=(family,position,direction,action,uid)=>s.command({family,position,direction,action,uid});
  const auto=new MechanicAutoCast(h);
  auto.ahead=(x,z)=>[x,0,z];
  auto._frames=async n=>{for(let i=0;i<n;i++)m.advance();};
  const dry=await auto.cast(MECHANIC_PRESETS.convergence.uid);
  assert.equal(dry.ok,false);
  assert.match(dry.reason,/compatible/);
  await auto._frames(s.t(3));
  const guard=await auto.cast(MECHANIC_PRESETS.counter.uid);
  assert.ok(guard.ok,guard.reason);
  assert.ok(s.counter.windows.has('caster'));
  await auto._frames(s.t(1));
  assert.equal(s.counter.windows.size,0);
  assert.equal(m.entities.has('practice-attacker'),false);
  assert.equal(m.recentEvents.some(e=>e.abilityUid==='sandbox/strike'),false);
});

test('arena Clear removes a practice ingredient and a queued secondary footprint', () => {
  const {systems:s}=host(), m=s.m;
  const imprint={type:'terrain-impact',ownerId:'caster',teamId:'player',abilityUid:'sandbox/imprint',element:'water',position:[0,0,0],shape:{kind:'disc',x:0,z:0,r:1}};
  m.submit({...imprint,eventId:'first'});
  m.advance();
  assert.ok(m.regions.size);
  m.submit({...imprint,eventId:'delayed'});
  m.clearTerrainEffects();
  m.advance();
  assert.equal(m.regions.size,0);
  assert.ok(m.entities.get('caster').alive);
});

test('free Cast practice selects a hostile body when the nearest visible body is allied', async () => {
  const { MechanicAutoCast } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  const h=host();
  h.app.character={position:{x:0,z:0}};
  const slots=['player','targets'].map((teamId,i)=>{
    const id='dummy:'+i;
    h.systems.m.upsertEntity({id,teamId,position:[i+1,0,0]});
    return {dummy:{id,root:{visible:true},position:{x:i+1,z:0}}};
  });
  h.app.combat={_dummyId:dummy=>dummy.id};
  h.app.dummies={ownSlots:slots};
  assert.equal(new MechanicAutoCast(h)._attacker(),'dummy:1');
});
