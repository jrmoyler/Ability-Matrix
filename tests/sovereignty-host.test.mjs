import assert from 'node:assert/strict';
import test from 'node:test';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { TerritoryHost } from '../packs/sandbox/src/sovereignty/host.js';
import { DOMAINS } from '../packs/sandbox/src/sovereignty/catalog.js';

const origin=[0,0,0];
const kiln={...DOMAINS[0],formation:0};
const lane={...DOMAINS.find(d=>d.element==='water'),formation:0};
const receipt={type:'cast-start',element:'fire',ownerId:'caster',teamId:'player',
  abilityUid:'linear/meteor',castId:'same',position:origin};
function setup() {
  const manager=new CombatStateManager();
  const caster=manager.upsertEntity({id:'caster',teamId:'player',position:origin,health:2});
  const systems=new MechanicSystems(manager);
  const host=new TerritoryHost(manager);
  const tick=(n=1)=>{for(let j=0;j<n;j++) manager.advance();};
  const lookup=id=>host.engine.instances.find(d=>d.id===id);
  return {host,manager,caster,systems,tick,lookup};
}

test('Player challenge hits only closest hostile anchor, respects both clocks and breaks it',()=>{
  const {host,tick,lookup,manager}=setup();
  const ally=host.place(kiln).id;
  const near=host.place(kiln,true).id;
  manager.setPosition('caster',2,0,0);
  const far=host.place(kiln,true).id;
  manager.setPosition('caster',0,0,0);
  const first=host.challenge();
  assert.equal(first.type,'damageAnchor');
  assert.equal(first.id,near);
  assert.equal(first.remaining,kiln.integrity-35);
  assert.equal(first.nextTick,24);
  assert.equal(lookup(far).anchor.integrity,kiln.integrity);
  assert.equal(lookup(ally).anchor.integrity,kiln.integrity);
  assert.equal(host.challenge().reason,'challenge cooldown');
  host.paused=true;
  for(let i=0;i<24;i++) host.step();
  host.paused=false;
  assert.equal(host.challenge().reason,'challenge cooldown');
  tick(12);
  assert.equal(host.challenge().remaining,15);
  tick(12);
  assert.equal(host.challenge().remaining,0);
  assert.equal(lookup(near).state,'COLLAPSING');
  assert.equal(lookup(near).terminationReason,'anchor-destroyed');
  assert(host.replay().ok);
});

test('Challenge is grounded in authoritative position, sight line, readiness and opposing team',()=>{
  const {host,caster,systems,manager,lookup}=setup();
  const id=host.place(kiln,true).id;
  manager.setPosition('caster',0,0,-5);
  assert.equal(host.challenge({position:origin,amount:100}).ok,false);
  manager.setPosition('caster',0,0,-2);
  systems.counter.ridges.set('wall',{shape:{kind:'disc',x:0,z:-1,r:.4}});
  assert.equal(host.challenge().ok,false);
  systems.counter.ridges.clear();
  caster.statuses.push({tag:'stunned'});
  assert.equal(host.challenge().ok,false);
  caster.statuses.length=0;
  caster.pendingKill=true;
  assert.equal(host.challenge().ok,false);
  caster.pendingKill=false;
  host.paused=true;
  assert.equal(host.challenge().ok,false);
  host.paused=false;
  assert.equal(lookup(id).anchor.integrity,kiln.integrity);
  assert.equal(host.challenge().ok,true);
});

test('Sustained local challenges capture an unanchored territory once',()=>{
  const {host,tick,lookup}=setup();
  const id=host.place(lane,true).id;
  for(let i=1;i<=4;i++){
    const result=host.challenge();
    assert.equal(result.id,id);
    assert.equal(result.progress,25*i);
    tick(12);
  }
  assert.equal(lookup(id).ownerId,'caster');
  assert.equal(host.challenge().ok,false);
  assert.equal(host.engine.history.filter(x=>x.type==='ownership').length,1);
  assert(host.replay().ok);
});

test('Duplicate cast under a new event ID cannot spend the next arm or mint a second definition',()=>{
  const {host,manager,tick}=setup();
  host.arm(kiln);
  manager.submit(receipt);
  tick();
  host.arm(lane);
  manager.submit({...receipt,eventId:'altered'});
  tick();
  assert.equal(host.lastResult.reason,'duplicate cast');
  assert.equal(host.engine.balance('caster'),1000-kiln.cost);
  manager.submit({...receipt,eventId:'new',castId:'second'});
  tick();
  assert.equal(host.engine.balance('caster'),1000-kiln.cost-lane.cost);
  assert.equal(host.engine.instances.length,2);
  assert(host.replay().ok);
});

test('Cancelling a bound anticipation or losing an armed caster before activation costs nothing',()=>{
  const {host,tick,systems,manager}=setup();
  host.arm(kiln);
  systems.command({family:'stance'});
  tick();
  assert.equal(host.awaiting.size,1);
  host.disarm();
  tick(40);
  assert.equal(host.awaiting.size,0);
  assert.equal(host.engine.instances.length,0);
  host.arm(kiln);
  manager.setAlive('caster',false);
  tick();
  manager.setAlive('caster',true);
  manager.submit(receipt);
  tick();
  assert.equal(host.engine.balance('caster'),1000);
});

test('An owner that dies within a tick cannot leave a usable domain for later events',()=>{
  const {host,manager,tick,lookup}=setup();
  const id=host.place(kiln).id;
  manager.upsertEntity({id:'rival',teamId:'other',position:origin});
  manager.submit({...receipt,type:'hit',ownerId:'rival',teamId:'other',targetIds:['caster'],damage:4});
  tick();
  assert.equal(lookup(id).state,'COLLAPSING');
  assert.equal(host.values('caster','fire').elementalAmplification,undefined);
  assert(host.replay().ok);
});

test('Removing a registered controller or external anchor releases active rules',()=>{
  const {host,manager,tick,lookup}=setup();
  manager.upsertEntity({id:'ally',teamId:'player'});
  manager.upsertEntity({id:'mount',teamId:'player'});
  const a=host.record('create',kiln,{castId:'a',ownerId:'ally',teamId:'player',origin});
  const b=host.record('create',kiln,{castId:'b',ownerId:'caster',teamId:'player',origin,anchorId:'mount'});
  tick();
  assert.equal(lookup(b.id).state,'ACTIVE');
  manager.entities.delete('mount');
  manager.entities.delete('ally');
  tick();
  for(const id of [a.id,b.id]) assert.equal(lookup(id).state,'COLLAPSING');
  assert(host.replay().ok);
});

test('Replay checkpoints retain admission refusals, avoid callback execution and duplicate world deposits',()=>{
  const {host,tick}=setup();
  let count=0;
  host.world={enqueue(){count++;}};
  tick(901);
  assert(host.log.length<1800);
  const id=host.place(kiln).id;
  assert.equal(host.record('restore',{}).ok,false);
  assert.equal(host.action(id,{type:'damage',actorId:'rival',amount:()=>42}).ok,false);
  assert.equal(host.action(id,{type:'damage',actorId:'rival',amount:-1}).ok,false);
  tick();
  assert.equal(count,1);
  assert(host.replay().ok);
  assert.equal(count,1);
});

test('Host rejects executable properties before accessing them and retires registered rivals on removal',()=>{
  const {manager,host,tick,lookup}=setup();
  let called=false;
  const invalid={...kiln,get budget(){called=true;return 5;}};
  assert.equal(host.arm(invalid).ok,false);
  assert.equal(host.place(invalid).ok,false);
  assert.equal(called,false);
  manager.upsertEntity({id:'rival',teamId:'opponents'});
  const {id}=host.place(kiln,true);
  tick();
  manager.entities.delete('rival');
  tick();
  assert.equal(lookup(id).state,'COLLAPSING');
  assert(host.replay().ok);
});
