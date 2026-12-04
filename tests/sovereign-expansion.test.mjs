import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { STANCE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/stance-presets.js';

function practice(element) {
  const m = new CombatStateManager(), systems = new MechanicSystems(m);
  for (const [id,teamId,x,z] of [['caster','players',0,0],['ally','players',0,1],['foe','foes',3,0],['foe2','foes',0,3]])
    m.upsertEntity({id,teamId,position:[x,0,z],health:10});
  const p = STANCE_VARIANTS.find(p => p.element === element);
  const advance = (n = 1) => { for(let i=0;i<n;i++) m.advance(); };
  systems.command({family:'stance',uid:p.uid}); advance(systems.t(p.anticipation)+1);
  const active = systems.stance.active.get('caster');
  const hit = (owner,targets,castId,el='arcane') => {
    m.submit({type:'hit',ownerId:owner,teamId:m.entities.get(owner).teamId,abilityUid:'fixture/'+el,
      castId,element:el,targetIds:targets,damage:0.2}); advance();
  };
  return {m,systems,active,p,advance,hit,owner:m.entities.get('caster')};
}

test('diamond facets unfold on blocks and preserve a pre-existing stronger shield', () => {
  const {hit,owner,active}=practice('crystal');
  hit('foe',['caster'],'one'); assert.equal(active.facetStage,1); assert.equal(owner.shields,0);
  hit('foe',['caster'],'two'); assert.ok(owner.shields>0);
  owner.shields=5; hit('foe',['caster'],'three'); hit('foe',['caster'],'four');
  assert.equal(active.facetStage,3); assert.ok(owner.shields>4);
});

test('skybreaker air step needs travelled ground, a jump contact juggles, and interruption grounds the caster', () => {
  const {m,systems,active,owner,advance,hit}=practice('wind');
  advance(); owner.position=[30,0,0]; advance(); assert.equal(active.bank,0);
  for(let i=0;i<4;i++){owner.position[0]++; advance();}
  assert.ok(active.bank>0); advance(3); assert.ok(systems.stance.airStepHeight('caster')>0);
  hit('caster',['foe'],'juggle'); advance();
  const juggle=m.recentEvents.find(e=>e.tags.includes('cyclone-juggle'));
  assert.deepEqual(juggle.targetIds,['foe']); assert.equal(juggle.hitForce.lift,8);
  systems.cancel('caster'); assert.equal(systems.stance.airStepHeight('caster'),0);
});

test('maestro requires three individually timed cast contacts and filters repeated contacts', () => {
  const {hit,advance,active}=practice('sound');
  hit('caster',['foe'],'first'); advance(14); hit('caster',['foe'],'first');
  hit('caster',['foe'],'second'); advance(14); hit('caster',['foe'],'third');
  assert.equal(active.bank,.85);
  advance(48); hit('caster',['foe'],'late'); assert.equal(active.beats,1);
});

test('elderwild block plants bounded rooted terrain once per growth interval', () => {
  const {hit,m,advance}=practice('nature');
  hit('foe',['caster'],'first'); hit('foe',['caster'],'second'); advance();
  const roots=[...m.regions.values()].filter(r=>r.element==='nature');
  assert.equal(roots.length,1); assert.equal(roots[0].shape.r,2.2);
  advance(65); assert.equal([...m.regions.values()].filter(r=>r.element==='nature').length,0);
});

test('venom mutation matures on the third cast and resets across an expired combo', () => {
  const {hit,m,active,advance}=practice('poison');
  hit('caster',['foe'],'first','poison'); hit('caster',['foe'],'second');
  hit('caster',['foe'],'third'); advance();
  assert.equal(active.mutation,3); assert.ok(active.bank>.5);
  assert.ok(m.recentEvents.some(e=>e.abilityUid===active.uid && e.damage===.33));
  advance(61); hit('caster',['foe'],'late'); assert.equal(active.mutation,1);
});

test('solar trails strike their crossing, ignore shared endpoints and dissipate before a late crossing', () => {
  const {hit,m,active,owner,advance}=practice('light');
  const first=m.entities.get('foe'), second=m.entities.get('foe2');
  first.position=[4,0,4]; second.position=[0,0,4];
  m.upsertEntity({id:'crossing',teamId:'foes',position:[2,0,2],health:10});
  hit('caster',['foe'],'first'); hit('caster',['foe'],'parallel');
  assert.equal(active.bank,0); owner.position=[4,0,0]; hit('caster',['foe2'],'cross'); advance();
  assert.equal(active.bank,.45); assert.equal(m.entities.get('crossing').health,9.35);
  assert.equal(m.cues.filter(e=>e.phase==='sun-trail').length,3);
  advance(80); owner.position=[0,0,0]; hit('caster',['foe'],'late'); assert.equal(active.bank,.45);
});

test('seraphic wards an injured visible ally and never a foe', () => {
  const {hit,m,active}=practice('holy');
  m.upsertEntity({id:'injured',teamId:'players',position:[2,0,1],health:5});
  const ally=m.entities.get('injured'); ally.health=2;
  hit('foe',['caster'],'strike'); assert.ok(active.bank>0); assert.ok(ally.shields>0);
  assert.equal(m.entities.get('ally').shields,0); assert.equal(m.entities.get('foe').shields,0);
});
