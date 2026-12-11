import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2, Vector3 } from 'three';
import { outline } from './spatial.js';

const { sin, cos, PI } = Math;
const tau = 2 * PI;
const arch = t => sin(PI * t);
const tip = t => 1 - .996 * t;
const pod = t => Math.sqrt(Math.max(0, arch(t)));
const flat = () => 1;

// Each relief is written in the local frame of a perimeter station. Sweep
// samples return [tangent, altitude, normal]. The mould can tilt, bifurcate
// or close on itself. Adjacent strips share vertices inside the same batch.
function carve(element, i, sweep) {
  const side = i % 2 ? -1 : 1;
  const loop = (r, height, tilt, w, z = 0) =>
    sweep(24, 4, t => [r*cos(t*tau),height+r*sin(t*tau)*cos(tilt),z+r*sin(t*tau)*sin(tilt)], w, flat);
  const pearl = (x,y,z,r) => sweep(6, 7, t => [x,y+(2*t-1)*r,z], r, pod);
  switch (element) {
    case 'fire': // opposing tongues curl around a suspended clinker
      for (const j of [-1,0,1]) sweep(12,5,t => [
        j*.23*tip(t) + .22*sin(6*t+j)*t, t*(1.4-.58*Math.abs(j)), .2*arch(t+j*.2)
      ], j ? .115 : .18, t => tip(t)*(.8+.4*sin(5*t)));
      pearl(.08,1.49,.1,.055);
      break;
    case 'frost':
      for (const j of [-1,0,1]) {
        sweep(4,5,t => [j*.46*t, t*(1.36-.65*Math.abs(j)), -.22*t], .16, t => t < .7 ? 1-.36*t : tip(t)*2);
        for (const k of [-1,1]) sweep(2,4,t=>[j*.2+k*.17*t,.4+.28*t,-.1],.047,tip);
      }
      break;
    case 'storm':
      for (const j of [-1,1]) {
        sweep(5,5,t=>[j*.23,.73*t,.05],.047,flat);
        pearl(j*.23,.76,.05,.09);
        sweep(8,3,t=>[j*.23*tip(t)+.09*sin(38*t+j)*arch(t),.76+.7*t,.12*sin(15*t)*arch(t)],.04,tip);
      }
      break;
    case 'water':
      for (let j=0;j<4;j++) sweep(16,5,t=>[
        -.67+1.35*t+.12*sin(t*tau),(.25+.15*j)*arch(t)+.12,.14*j+.14*cos(t*tau)
      ],.095,t=>pod(t)*(.5+t));
      pearl(.38,.89,.11,.08);
      break;
    case 'earth':
      for(let j=-1;j<=1;j++) sweep(5,6,t=>[j*.32+.13*t,(1-.43*Math.abs(j))*t,.08*j],
        .22,t=>t<.9 ? 1 : .79);
      break;
    case 'crystal':
      for(const j of [-1,1]) {
        sweep(4,4,t=>[j*.38*arch(t),1.46*t,.22*side*t],.12,pod);
        sweep(2,4,t=>[j*.48,.65+.4*t,0],.105,pod);
      }
      sweep(2,5,t=>[0,.35+.81*t,.1],.19,pod);
      break;
    case 'wind':
      for(let j=0;j<3;j++) sweep(16,4,t=>[
        1.66*t-.83,.04+t*(.51+.27*j)+.21*arch(2*t),.42*sin(t*4+.52*j)
      ],.066,pod);
      break;
    case 'sound':
      for(let j=-4;j<=4;j++) sweep(3,5,t=>[j*.13,.1+t*(.6+.43*cos(j*1.7+i)),0],.048,flat);
      break;
    case 'nature':
      sweep(12,5,t=>[.16*sin(5*t),1.23*t,.11*sin(8*t)],.079,tip);
      for(let j=1;j<=6;j++) {
        const f=j*.13, s=j%2?1:-1;
        sweep(7,4,t=>[.16*sin(5*f)+s*t*.45,.16+f+.36*t+.11*arch(t),.11*sin(8*f)+.13*arch(t)],.138,arch,.28);
      }
      for(let j=0;j<5;j++) sweep(5,4,t=>[-.16+.21*t*cos(tau*j/5),1.23+.24*t,.11+.21*t*sin(tau*j/5)],.09,arch);
      break;
    case 'poison':
      for(let j=0;j<3;j++) {
        const x=(j-1)*.29,h=.46+.42*sin(i+j*1.8);
        sweep(7,6,t=>[x*t,h*t,0],.13,t=>.4+.68*t**3);
        pearl(x,h+.07,0,.182);
        pearl(x,h+.39,.05,.046);
      }
      break;
    case 'light':
      for(let j=-3;j<=3;j++) sweep(3,3,t=>[.16*j*t,(1.56-.26*Math.abs(j))*t,0],.05,pod);
      loop(.35,.6,0,.028);
      break;
    case 'holy':
      for(let j=1;j<=5;j++) for(const s of [-1,1])
        sweep(8,4,t=>[s*t*(.32+.075*j),.11*j+t*(.24+.11*j),.15*arch(t)],.087,arch,.45);
      loop(.24,1.3,1.18,.037);
      break;
    case 'cosmic':
      pearl(0,.73,0,.2);
      loop(.5,.73,1.26,.026);
      loop(.5,.73,-.53,.021);
      pearl(-.5,.73,0,.079);
      pearl(0,.73+.5*cos(-.53),.5*sin(-.53),.059);
      break;
    case 'gravity':
      for(let j=0;j<3;j++) for(const s of [-1,1])
        sweep(3,4,t=>[s*t*.36,.17+.34*j+t*.21,.09*j],.086,flat,.47);
      loop(.28,.09,PI/2,.043);
      break;
    case 'shadow':
      for(const s of [-1,1]) sweep(14,5,t=>[
        side*(.52*t*t-.31*arch(t))+.13*s, t*(1.11+.34*s), .26*sin(5*t)
      ],.21,t=>tip(t)*(.63+.44*arch(t)));
      break;
    case 'void':
      for (const s of [-1,1]) sweep(16,3,t=>[.4*s*cos(t*PI),.62+.57*s*sin(t*PI),.22*s],.121,pod);
      sweep(2,4,t=>[0,.15+.94*t,0],.07,pod);
      break;
    case 'blood':
      for (const s of [-1,1]) sweep(8,5,t=>[.35*s*arch(t),.64*t,.08*sin(6*t)],.071,tip);
      sweep(12,8,t=>[0,.49+.81*t,0],.206,t=>pod(t)*1.73*tip(t));
      pearl(.26,.97,0,.051);
      break;
    case 'arcane':
      for (const s of [-1,1]) {
        sweep(4,4,t=>[s*.47*cos(t*tau),.73+s*.67*sin(t*tau),s*.12],.046,flat);
        sweep(3,3,t=>[s*.44*cos(t*tau+PI/2),.73+s*.44*sin(t*tau+PI/2),0],.035,flat);
      }
      pearl(0,.73,0,.078);
      break;
    case 'illusion':
      for(let j=-1;j<=1;j++) sweep(18,4,t=>[
        .48*cos(t*tau)+j*.19,.65+.49*sin(2*t*tau),.32*sin(t*tau)+j*.11
      ],.052,flat);
      break;
    case 'time':
      for(const s of [-1,1]) {
        loop(.28,.7+.54*s,PI/2,.045);
        sweep(6,6,t=>[0,.7+s*.51*t,0],.23,t=>.14+.86*t*t);
        sweep(3,4,t=>[s*.29,.16+1.08*t,0],.029,flat);
      }
      break;
    case 'motion':
      for(let j=0;j<3;j++) for (const s of [-1,1])
        sweep(4,4,t=>[-.31+j*.39+.29*t,.56+s*.35*tip(t),-.2*t],.082,t=>.51+.49*t);
      break;
    case 'tech':
      for(let j=-2;j<=2;j++) {
        const h=.68+.39*cos(j*1.46);
        sweep(3,4,t=>[.19*j*(t>.4?1:.41),t*h,0],.037,flat);
        sweep(2,4,t=>[.19*j,h+.14*t,0],.085,flat);
      }
      break;
    case 'force':
      for(let j=-1;j<=1;j++) sweep(6,4,t=>[
        .45*cos(t*tau),.65+.52*sin(t*tau),.18*j
      ],j===0?.093:.039,flat);
      sweep(2,4,t=>[0,.66,.5*t-.25],.28,pod);
  }
}

export function reliefGeometry(boundary, element, anchor, detailed = true) {
  const positions=[], params=[], indices=[];
  const loops=outline({...boundary,yaw:0}, detailed ? 64 : 32);
  const vertex = (p, role, u, v, phase) => {
    positions.push(...p);
    params.push(role,u,v,phase);
    return positions.length/3-1;
  };
  // Disconnected components can each contain a hole.
  let next=0;
  for(const part of boundary.parts ?? [boundary]){
    const rings=loops.slice(next,next+(part.kind==='ring'?2:1));
    next+=rings.length;
    const [outer,...holes]=rings.map(r=>r.map(([x,,z])=>new Vector2(x,z)));
    const start=positions.length/3;
    for(const ring of rings) for(const p of ring) vertex(p,0,p[0],p[2],0);
    for(const tri of ShapeUtils.triangulateShape(outer,holes)) for(const i of tri) indices.push(start+i);
  }

  function station(center,tangent,size,phase,role) {
    const along=new Vector3(tangent.x,0,tangent.z).normalize();
    const outward=new Vector3(along.z,0,-along.x);
    return (steps,sides,sample,w,profile,flatness=1)=>{
      const base=positions.length/3;
      const stride=detailed? sides : Math.min(sides,4);
      const count=detailed || steps<7 ? steps : Math.ceil(steps*.6);
      const path=Array.from({length:count+1},(_,i)=>{
        const [x,y,z]=sample(i/count);
        return center.clone().addScaledVector(along,x*size).addScaledVector(outward,z*size).add(new Vector3(0,y*size,0));
      });
      for(let k=0;k<=count;k++){
        const t=k/count, width=size*w*profile(t);
        const dir=path[Math.min(k+1,count)].clone().sub(path[Math.max(k-1,0)]).normalize();
        const u=new Vector3().crossVectors(dir,Math.abs(dir.dot(outward))>.94 ? along : outward).normalize();
        const v=new Vector3().crossVectors(dir,u);
        for(let j=0;j<stride;j++){
          const a=j*tau/stride;
          const p=path[k].clone().addScaledVector(u,width*cos(a)).addScaledVector(v,width*sin(a)*flatness);
          const n=vertex(p.toArray(),role,t,j/stride,phase);
          if(k){
            const m=base+k*stride+(j+1)%stride;
            indices.push(n-stride,m-stride,n,m-stride,m,n);
          }
        }
      }
    };
  }

  // Paint short contact occlusion on the floor below each carving. The
  // stamp shares its draw call and never masks an actor's depth silhouette.
  function contact(center,radius,phase){
    const base=positions.length/3;
    for(const x of [-1,1]) for(const z of [-1,1])
      vertex([center.x+radius*x,center.y+.002,center.z+radius*z],4,x,z,phase);
    indices.push(base,base+1,base+2,base+2,base+1,base+3);
  }
  const holes=new Set();
  let cursor=0;
  for(const sub of boundary.parts??[boundary]){
    cursor++;
    if(sub.kind==='ring') holes.add(loops[cursor++]);
  }
  for(const ring of loops) {
    const path=ring.map(p=>new Vector3(...p));
    const lengths=[0];
    for(let i=0;i<path.length;i++){
      const a=path[i], b=path[(i+1)%path.length];
      const end=lengths[i]+a.distanceTo(b);
      lengths.push(end);
      const n=vertex(a.toArray(),1,lengths[i],0,0);
      vertex(b.toArray(),1,end,0,0);
      vertex([a.x,a.y+1.12,a.z],1,lengths[i],1,0);
      vertex([b.x,b.y+1.12,b.z],1,end,1,0);
      indices.push(n,n+1,n+2,n+2,n+1,n+3);
    }
    const winding=Math.sign(ShapeUtils.area(ring.map(([x,,z])=>new Vector2(x,z))));
    const inward=winding*(holes.has(ring)?1:-1);
    const total=lengths.at(-1);
    const stations=Math.min(detailed?14:6,Math.max(3,Math.round(total/(detailed?2.15:4))));
    let k=0;
    for(let j=0;j<stations;j++){
      const d=(j+.5)*total/stations;
      while(k+1<path.length && lengths[k+1]<d) k++;
      const a=path[k], b=path[(k+1)%path.length];
      const center=a.clone().lerp(b,(d-lengths[k])/Math.max(1e-6,lengths[k+1]-lengths[k]));
      const size=Math.min(1,total/stations*.59)*(.81+.17*cos(j*2.39));
      const tangent=b.clone().sub(a);
      contact(center,size*.91,j);
      if(detailed){
        // The feet transition into roots, striated fans, scree or mechanical
        // braces instead of ending abruptly above the surface.
        const base=station(center,tangent,size,j*2.39,5);
        const reach=Math.min(1,boundary.r*.35);
        if(['nature','poison','blood','shadow','void'].includes(element)){
          for(const k of [-1,0,1]) base(9,4,t=>[
            k*.63*t+.14*sin(8*t+k+j)*arch(t),.036+.14*arch(2*t)**2,
            inward*reach*t*(1.34+.36*cos(j+k))
          ],.104,tip);
        } else if(['frost','earth','crystal','fire'].includes(element)){
          for(let k=-2;k<=2;k++) {
            const dx=.27*k, dz=.18+.22*(1+sin(j+2*k));
            const height=(element==='earth'?.33:.19)*(.7+.38*cos(k+j));
            base(3,5,t=>[dx*(1+.3*t),height*t,inward*reach*(dz+.24*t)],
              .16,t=>t<.9?1-.32*t:.42);
          }
        } else if(['water','wind','cosmic','illusion','motion'].includes(element)){
          for(let k=0;k<2;k++) base(12,4,t=>[
            1.9*t-.95,.055+.069*arch(t),inward*reach*(.18+.14*k+.41*arch(t))
          ],.061,pod,.56);
        } else {
          for(const k of [-1,1]) base(4,4,t=>[
            k*(.17+.22*t),.045+.06*arch(t),inward*reach*t*.95
          ],.084,tip);
          base(6,6,t=>[0,.11*t,0],.32,t=>1-.18*t);
        }
      }
      carve(element,j,station(center,tangent,size,j*2.39,2));
    }
  }
  if(anchor){
    const sculpt=station(new Vector3(),new Vector3(1,0,0),1,0,3);
    sculpt(2,6,t=>[0,.17+.79*t,0],.245,pod);
    for(let i=0;i<4;i++) sculpt(6,4,t=>[.32*cos(t*2+i*PI/2),.1+.75*t,.32*sin(t*2+i*PI/2)],.055,tip);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setAttribute('aRelief',new Float32BufferAttribute(params,4));
  g.setIndex(indices);
  return g;
}
