// Compare deterministic inputs against two real runtime checkouts.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
registerHooks({load(url,context,next) {
  return url.endsWith('.css') ? {format:'module', source:'', shortCircuit:true} : next(url,context);
}});
const checkout=resolve(process.argv[2] ?? '.');
const runtime=(file)=>import(pathToFileURL(resolve(checkout,'packs/sandbox/src/combat/ucsm',file)));
const {CombatStateManager}=await runtime('CombatStateManager.js');
const {MechanicSystems}=await runtime('mechanics/MechanicSystems.js');
const {PackAdapter}=await runtime('PackAdapter.js');
function arena(slug) {
  const m=new CombatStateManager();
  for(const [id,teamId,position] of [
    ['caster','player',[4,0,2]],['shooter','enemy',[-2,0,-1]],['runner','enemy',[0,0,0]],['charging','enemy',[0,0,2]],
  ]) m.upsertEntity({id,teamId,position,health:10});
  const s=new MechanicSystems(m),uid='mechanics/weave/'+slug;
  const anchor=(id,x,z)=>s.weave.activate({id,ownerId:'caster',family:'weave',uid,position:[x,0,z],direction:[0,0,1]});
  return {m,s,anchor};
}
const results={};
{
  const {m,s,anchor}=arena('cryostasis-mesh');
  anchor('a',-2,0);anchor('b',2,0);m.advance();
  const firstCrossing=s.speed('runner');
  for(let i=0;i<s.t(1);i++)m.advance();
  results.frost={firstCrossing,laterSpeed:s.speed('runner'),statuses:m.entities.get('runner').statuses.map(t=>t.tag)};
}
{
  const {m,s,anchor}=arena('neural-thunder-grid');
  const command=s.command({family:'worldshape',ownerId:'charging',position:[0,0,5]});
  m.advance();anchor('a',-2,0);anchor('b',2,0);m.advance();
  results.arc={pending:s.pending.some(c=>c.id===command.id),refusal:s.results.find(c=>c.id===command.id)?.reason??null};
}
for(const slug of ['hydrostatic-labyrinth','prismatic-cathedral']) {
  const {m,s,anchor}=arena(slug);
  anchor('a',-2,0);anchor('b',2,0);m.advance();
  m.submit({type:'hit',ownerId:'shooter',teamId:'enemy',targetIds:['caster'],abilityUid:'drill/shot',tags:['projectile'],
    element:'force',damage:.2,position:[4,0,2],sourcePosition:[-2,0,-1]});
  m.advance();
  const hit=m.recentEvents.find(e=>e.abilityUid==='drill/shot');
  const result={originalAim:[4,0,2],casterHealth:m.entities.get('caster').health,redirectedEndpoint:hit.weaveRoutes?.[0].endpoint??null};
  if(slug==='hydrostatic-labyrinth') {
    m.setPosition('charging',0,0,1);anchor('c',0,4);m.advance();
    result.floodDisplacement={from:[0,0,1],to:m.entities.get('charging').position};
  }
  results[slug]=result;
}
{
  const {m,s,anchor}=arena('tectonic-triangulation');
  anchor('a',0,0);anchor('b',6,0);anchor('c',0,6);
  for(let i=0;i<30;i++)m.advance();
  results.tectonic={inside:s.worldshape.heightAt([2,0,2]),outside:s.worldshape.heightAt([4,0,4])};
}
{
  const {m,s,anchor}=arena('jetstream-loom');
  anchor('a',-2,0);anchor('b',2,0);m.advance();
  const adapter=Object.create(PackAdapter.prototype);
  adapter.mechanics={systems:s};adapter._meta=new WeakMap();adapter._wrapped=new WeakSet();
  const front=(z)=>{
    const shot={position:{x:0,z},distance:0,update(){},advance(dt){this.distance+=dt;}};
    adapter._meta.set(shot,{isLine:true});adapter._wrapUpdate(shot);shot.advance(1);
    return shot.distance;
  };
  results.wind={onLane:front(0),offLane:front(7)};
}
console.log(JSON.stringify(results,null,2));
