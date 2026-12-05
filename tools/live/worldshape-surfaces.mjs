// Compare production body solvers with identical inputs on two repository trees.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Vector3, PerspectiveCamera } from 'three';

const source = resolve(process.argv[2] ?? '.', 'packs/sandbox/src');
const load = path => import(pathToFileURL(resolve(source,path)));
const {CombatStateManager} = await load('combat/ucsm/CombatStateManager.js');
const {MechanicSystems} = await load('combat/ucsm/mechanics/MechanicSystems.js');
const {WORLDSHAPE_VARIANTS} = await load('combat/ucsm/mechanics/worldshapeVariants.js');
const {Ragdoll} = await load('combat/Ragdoll.js');
const {Locomotion} = await load('sandbox/Locomotion.js');
const round = n => Number(n.toFixed(4));

function encounter(style) {
  const p = WORLDSHAPE_VARIANTS.find(p=>p.style===style);
  const m = new CombatStateManager();
  m.upsertEntity({id:'caster',teamId:'player',position:[0,0,-8]});
  const s = new MechanicSystems(m);
  const cmd = s.command({family:'worldshape',uid:p.uid,position:[0,0,0],direction:[0,0,1]});
  for(let i=0;i<s.t(p.anticipation)+1;i++)m.advance();
  if(!cmd.ok || !s.worldshape.regions.size)throw Error('Expected active '+p.uid);
  return s.worldshape;
}

const ice = encounter('glacier'), water = encounter('floodplain');
function stoppingDistance(x) {
  const actor={position:new Vector3(x,0,0),root:{visible:true},facing:0,
    gait:{dir:new Vector3()},turnToward(){}};
  const walker=new Locomotion({character:actor,camera:new PerspectiveCamera(),
    input:{keys:new Set()},particles:{get(){return {};}}});
  walker.velocity.set(0,0,-2);
  for(let i=0;i<15;i++){
    const traction=ice.tractionAt?.(actor.position.toArray());
    walker.update(1/30,traction===undefined?{}:{traction});
  }
  return round(-actor.position.z);
}
function acceleration(y) {
  // A free joint isolates vertical integration from contact and joint constraints.
  const joint=Object.assign(Object.create(Ragdoll.prototype),{
    px:[0],py:[y],pz:[0],vx:[0],vy:[0],vz:[0],prevX:[0],prevY:[0],prevZ:[0],
    grounded:[false],constraints:[],pins:[],buoyancy:0,_solveGround(){},_solveLimits(){}
  });
  joint._step(1/60,{gravity:-10,damping:0,radius:.1,iterations:1},water);
  return round(joint.vy[0]*60);
}
console.log(JSON.stringify({
  ice:{fixture:'2 m/s walker, release all inputs for 15 frames at 30 Hz',
    shelfStoppingDistanceM:stoppingDistance(0),dryStoppingDistanceM:stoppingDistance(7)},
  water:{fixture:'free 0.1 m radius joint; -10 m/s² gravity; one 60 Hz substep; 0.105 m waterline',
    submergedAccelerationMps2:acceleration(.005),halfSubmergedAccelerationMps2:acceleration(.105),
    dryAccelerationMps2:acceleration(.305)}
},null,2));
