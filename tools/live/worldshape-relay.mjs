// Run with a repository root argument to compare the same live manager inputs.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const from = file => import(pathToFileURL(resolve(process.argv[2] || '.', 'packs/sandbox/src/combat/ucsm', file)));
const { CombatStateManager } = await from('CombatStateManager.js');
const { MechanicSystems } = await from('mechanics/MechanicSystems.js');
const { WORLD_DOMAINS } = await from('mechanics/WorldDomains.js');
const p = WORLD_DOMAINS.find(p=>p.element==='arcane'), m=new CombatStateManager();
m.upsertEntity({id:'caster',teamId:'players',position:[0,0,-7],health:10});
const s=new MechanicSystems(m);
s.command({family:'worldshape',uid:p.uid,position:[0,0,0],direction:[0,0,1]});
for(let i=0;i<s.t(p.anticipation)+2;i++)m.advance();
const foe=m.upsertEntity({id:'foe',teamId:'targets',position:[0,0,1],health:8});
const trace=[];
for(const [type,castId] of [['cast-start','A'],['cast-start','B'],['terrain-impact','A']]) {
  const before=foe.health;
  m.submit({type,castId,ownerId:'caster',teamId:'players',abilityUid:'practice/charge',element:'crystal',
    position:[0,0,1],shape:{kind:'disc',x:0,z:1,r:1}});
  m.advance();m.advance();
  trace.push({castId,type,before,after:foe.health,hits:m.recentEvents.filter(e=>e.abilityUid===p.uid && e.tags.includes('conducted-spell')).length});
}
console.log(JSON.stringify({fixture:'Two overlapping player casts followed by delayed impact A on the same conductor', expectedHits:2,trace},null,2));
