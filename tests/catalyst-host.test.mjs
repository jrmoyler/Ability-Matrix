import { MECHANIC_PRESETS, MECHANIC_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { ElementalWorldEngine, CastableWorldBridge, ReplayRecorder, verifyReplay } from '../packs/sandbox/src/world/genesis/index.js';
import { CombatWorldBridge } from '../packs/sandbox/src/catalyst/CombatWorldBridge.js';
import { CONTRACTS, readContract, sampleWorld, applyCharacterObservation, collisionInput, equipmentInputs, encounterProduct } from '../packs/sandbox/src/catalyst/contracts.js';

function arena() {
  const manager = new CombatStateManager();
  manager.upsertEntity({id:'caster',teamId:'player',position:[-4,0,1],health:5});
  const victim = manager.upsertEntity({id:'subject',teamId:'opponents',position:[1,0,1],health:5});
  const world = new ElementalWorldEngine();
  const genesis = new CastableWorldBridge({manager,engine:world,emitFeedback:false});
  const bridge = new CombatWorldBridge({manager,world,genesisBridge:genesis});
  function hit(element, extra={}) {
    manager.submit({type:'hit',abilityUid:'specimen/'+element,element,ownerId:'caster',teamId:'player',
      targetIds:['subject'],position:[1,0,1],...extra});
    manager.advance();
  }
  return {manager,world,genesis,bridge,hit,victim};
}

test('live cast ownership survives a protected secondary impact and a Genesis mutation replay',()=>{
  const {manager,world,bridge,hit,victim}=arena();
  const recorder = new ReplayRecorder(world);
  recorder.start();
  hit('arcane');
  hit('tech',{castId:'relay-cast',eventId:'relay-direct',tags:['projectile']});
  manager.advance();
  const damage=manager.effects.filter(e=>e.kind==='damage'&&e.reaction);
  assert.equal(damage.length,1);
  assert.ok(victim.health < 5);
  const [e]=damage;
  assert.equal(e.castId,'relay-cast');
  assert.equal(e.reaction.originEventId,'relay-direct');
  assert.equal(e.reaction.ownerId,'caster');
  assert.equal(e.reaction.abilityUid,'specimen/tech');
  assert.equal(e.reaction.scope,'secondary');
  assert.equal(bridge.engine.products()[0].id,'relay-script');
  const log=recorder.stop();
  assert.ok(log.inputs.some(i=>i.payload.adjustment?.channel==='charge'));
  assert.equal(verifyReplay(log).ok,true);
});

for (const guard of ['same-team','resistance','absorption','immunity','invulnerable','retired-life','cancelled','shield']) {
  test('reaction impact obeys '+guard+' on its actual commit tick',()=>{
    const {manager,bridge,hit,victim}=arena();
    hit('arcane');hit('tech',{castId:'original'});
    if(guard==='same-team') victim.teamId='player';
    if(guard==='resistance') victim.resistances.arcane=.5;
    if(guard==='absorption') victim.absorption={arcane:1};
    if(guard==='invulnerable') victim.invulnerable=true;
    if(guard==='immunity') victim.tags.push('immune:arcane');
    if(guard==='retired-life') bridge.generation=()=>2;
    if(guard==='cancelled') manager.cancelEvents(e=>e.castId==='original');
    if(guard==='shield') victim.shields=1;
    manager.advance();
    const damage=manager.effects.filter(e=>e.reaction&&e.kind==='damage');
    if (guard==='resistance') {
      assert.equal(damage.length,1);
      assert.equal(damage[0].amount,damage[0].rawAmount*.5);
    } else assert.equal(victim.health,5);
    if(guard==='shield') assert.ok(victim.shields<1);
  });
}

test('adjacent inhabited cells carry a delayed front from one actual terrain impact',()=>{
  const {manager,world,bridge}=arena();
  const cast = element => {
    manager.submit({type:'terrain-impact',ownerId:'caster',teamId:'player',abilityUid:'cast/'+element,
      element,position:[1,0,1],shape:{kind:'disc',x:1,z:1,r:.5}});
    manager.advance();
  };
  cast('fire');
  world.enqueue({element:'nature',position:[3,0,1],radius:.4,intensity:3});world.advance();
  cast('nature');
  for(let n=0;n<7;n++) manager.advance();
  const wick=bridge.engine.trace().filter(r=>r.reactionId==='catalyst:fire:wick-bridge');
  assert.deepEqual(wick.map(r=>r.depth),[0,1]);
  assert.equal(wick[1].tick-wick[0].tick,3);
  assert.equal(wick[1].regionId,'cell/1,0');
  bridge.reset();
  assert.deepEqual(bridge.engine.products(),[]);
  bridge.dispose();
  assert.equal(manager.catalyst,undefined);
});

for (const family of ['weave','stance','counter','worldshape','convergence']) {
  test(family+' command resolves in the same manager as Catalyst',()=>{
    const {manager,bridge,hit}=arena();
    const systems=new MechanicSystems(manager);
    const admission=systems.command({family,position:[-2,0,1]});
    assert.equal(admission.ok,true);
    for(let i=0;i<22;i++) manager.advance();
    assert.ok(manager.recentEvents.some(e=>e.mechanic===family&&e.type==='cast-start'));
    hit('arcane');hit('tech');manager.advance();
    assert.ok(bridge.engine.trace().some(e=>e.reactionId==='catalyst:arcane:relay-script'));
    assert.ok(manager.recentEvents.some(e=>e.reaction?.scope==='secondary'));
  });
}

test('five versioned contract projections, hostile wire inputs and immutable samples',()=>{
  const {world,manager,victim}=arena();
  const surface=sampleWorld(world,1,1);
  assert.equal(surface.surface.schema,CONTRACTS.biome);
  assert.ok(surface.parameters.temperature>=0&&surface.parameters.temperature<=1);
  assert.equal(world.grid.cells.size,0);
  const body={schema:CONTRACTS.character,entityId:victim.id,anatomy:'arm',alive:true,exposure:.2,resistance:.4,invulnerable:false,absorption:.3};
  assert.ok(applyCharacterObservation(manager,'tech',body));assert.equal(victim.resistances.tech,.4);
  assert.throws(()=>applyCharacterObservation(manager,'tech',{...body,resistance:NaN}));
  const eq=equipmentInputs({schema:CONTRACTS.equipment,entityId:'gauntlet',material:'copper',coating:'storm',exposure:.8,resonance:.5},'water');
  assert.equal(eq.context.targetKind,'equipment');assert.equal(eq.elements[0].element,'storm');
  const hit={schema:CONTRACTS.collision,eventId:'impact',ownerId:'actor',castId:'cast',targetId:'shield',position:[0,0,1],tick:3,allowed:true};
  const input=collisionInput(hit,['storm','water']); hit.position[0]=9;assert.deepEqual(input.position,[0,0,1]);
  assert.equal(collisionInput({...hit,allowed:false},['storm','water']),null);
  assert.equal(encounterProduct('battle-1',{regionId:'city',tick:12},'wick-bridge').schema,CONTRACTS.encounter);
  for(const kind of Object.keys(CONTRACTS)) assert.throws(()=>readContract(kind,{schema:'future@2'}));
});

test('simultaneous authored convergence claims three distinct live contacts exactly once',()=>{
  for (const order of [['force','sound','water'],['water','force','sound']]) {
    const {manager,bridge,world}=arena();
    world.enqueue({element:'water',position:[1,0,1],intensity:3});world.advance();
    for (const element of order) manager.submit({eventId:'arrive-'+element,type:'terrain-impact',element,
      ownerId:'caster',teamId:'player',abilityUid:'cast/'+element,castId:'cast-'+element,
      shape:{kind:'disc',x:1,z:1,r:.5},position:[1,0,1]});
    manager.advance();
    const [p]=bridge.engine.products();
    assert.equal(bridge.engine.products().length,1);
    assert.equal(p.id,'pressure-curtain');
    assert.equal(p.attribution.ownerId,'caster');
    assert.deepEqual(p.attribution.contributors.map(c=>c.castId),['cast-force','cast-sound','cast-water']);
    assert.equal(bridge.engine.metrics().resolved,1);
  }
});

test('duplicate landing callbacks from one identifiable cast retain its prior substrate',()=>{
  const {manager,bridge}=arena();
  function landing(element,castId,report) {
    manager.submit({eventId:report,type:'terrain-impact',element,castId,ownerId:'caster',teamId:'player',
      abilityUid:'cast/'+element,shape:{kind:'disc',x:1,z:1,r:.5},position:[1,0,1]});
  }
  landing('fire','torch','spark');manager.advance();
  landing('nature','pollen','pollen-a');landing('nature','pollen','pollen-b');manager.advance();
  assert.equal(bridge.engine.metrics().resolved,1);
  assert.equal(bridge.engine.products()[0].id,'wick-bridge');
  assert.equal(bridge.engine.products()[0].castId,'pollen');
});

test('two queued transformations debit one live product in event order and replay exactly',async()=>{
  const {ReactionEngine}=await import('../packs/sandbox/src/catalyst/engine.js');
  const engine=new ReactionEngine();
  engine.submit({elements:['fire','earth'],regionId:'forge'});engine.step();
  const [rib]=engine.products('forge');
  assert.equal(rib.id,'kiln-rib');
  const spend={regionId:'forge',elements:[{element:'earth',productId:rib.id,productKey:rib.productKey},'sound']};
  engine.submit({...spend,eventId:'second'});engine.submit({...spend,eventId:'first'});
  const resumed=new ReactionEngine().restore(engine.snapshot());
  const settlements=engine.step();
  assert.deepEqual(resumed.step(),settlements);
  assert.deepEqual(settlements.map(r=>r.eventId),['first','second']);
  const original=engine.products().find(p=>p.productKey===rib.productKey);
  const spent=settlements.reduce((sum,r)=>sum+(r.resolution.consequence?.consumed??0),0);
  assert.ok(spent>0&&spent<=rib.quantity+.000001);
  assert.ok(Math.abs(rib.quantity-(original?.quantity??0)-spent)<.000002);
  assert.ok(settlements[1].elements[0].intensity<settlements[0].elements[0].intensity);
  assert.equal(ReactionEngine.replay(engine.exportReplay()).stateHash(),engine.stateHash());
  assert.equal(resumed.stateHash(),engine.stateHash());
});

test('failed capacity admission, duplicate keys and missing or expired product cannot spend inventory',async()=>{
  const {ReactionEngine}=await import('../packs/sandbox/src/catalyst/engine.js');
  const e=new ReactionEngine({budgets:{maxProducts:1}});
  e.submit({elements:['fire','earth']});e.step();
  const [rib]=e.products();
  const keyed={element:'earth',productId:rib.id,productKey:rib.productKey};
  e.submit({elements:[keyed,'sound']});
  assert.equal(e.step()[0].resolution.classification,'rejection');
  assert.equal(e.products()[0].quantity,rib.quantity);
  e.submit({elements:[keyed,keyed]});
  assert.equal(e.step()[0].resolution.classification,'rejection');
  e.submit({regionId:'elsewhere',elements:[keyed,'sound']});
  assert.equal(e.step()[0].resolution.classification,'rejection');
  while(e.tick<rib.expiresTick)e.step();
  e.submit({elements:[keyed,'sound']});
  assert.equal(e.step()[0].resolution.classification,'rejection');
  assert.deepEqual(e.products(),[]);
});

test('simultaneous pair arbitration retains the third, unclaimed material',async()=>{
  const {ReactionEngine}=await import('../packs/sandbox/src/catalyst/engine.js');
  const e=new ReactionEngine();
  e.submit({elements:['illusion','time']}); e.step();
  const [loom]=e.products();
  const spectator={productKey:loom.productKey,productId:loom.id,element:loom.element};
  e.submit({elements:[spectator,'fire','earth'],context:{mode:'simultaneous'}});
  const [event]=e.step();
  assert.equal(event.resolution.products[0].id,'kiln-rib');
  assert.equal(e.products().find(p=>p.productKey===loom.productKey).quantity,loom.quantity);
});

test('all weave triangles survive their own live Genesis surface feedback', () => {
  let tested = 0;
  for (const {uid, family} of [MECHANIC_PRESETS.weave, ...Object.values(MECHANIC_VARIANTS)]) {
    if (family !== 'weave') continue;
    const {manager, genesis} = arena();
    genesis.emitFeedback = true;
    const systems = new MechanicSystems(manager);
    systems.weave.yieldsOwn = () => true;
    manager.setPosition('caster', 0, 0, 0);
    // Offset to a tick where the second anchor emits a pulse both before
    // and after closure. This reproduces the Prismatic Cathedral failure.
    const advance = n => { for (let i = 0; i < n; i++) { manager.advance(); manager.drain(); } };
    advance(84);
    for (const [x, z, ticks] of [[-1.5, -2.8, 35], [1.4, -3, 34], [0, -5.2, 31]]) {
      assert.ok(systems.command({uid, family, position: [x, 0, z]}).ok, uid);
      advance(ticks);
    }
    if (uid.endsWith('/prismatic-cathedral')) assert.ok(genesis.stats.feedbackEmitted > 0);
    assert.equal(systems.weave.links.length, 3, uid);
    for (const a of manager.anchors.values()) assert.equal(a.health, systems.preset(a).anchorHealth, uid);
    tested++;
  }
  assert.equal(tested, 23);
});

test('friendly Genesis feedback spares anchors while enemy and ambient events still damage them', () => {
  const {manager} = arena();
  const systems = new MechanicSystems(manager);
  manager.upsertEntity({id:'ally', teamId:'player', position:[-4,0,0]});
  assert.ok(systems.command({family:'weave', position:[0,0,0]}).ok);
  for (let i = 0; i < 20; i++) manager.advance();
  const [anchor] = manager.anchors.values();
  const initial = anchor.health;
  for (const [ownerId, damage] of [['ally',0], ['subject',.5], ['environment',1]]) {
    manager.submit({type:'terrain-impact', actorId:'environment', ownerId, teamId:'neutral',
      abilityUid:'environment/surface-reaction', element:'crystal', position:[0,0,0],
      tags:['world-state','biome-surface'], shape:{kind:'disc', x:0, z:0, r:1}, intensity:.5});
    manager.advance();
    assert.equal(anchor.health, initial - damage, ownerId);
  }
});
