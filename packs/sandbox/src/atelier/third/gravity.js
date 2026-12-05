import { spell, phase, pulse, TAU, sin, cos } from './brush.js';
const iron=['#dfbb99','#fff0b9','#a16fff','#7aa9b3'];
function gravity(id,label,hint,cast,range,radius,duration,paint) {
  return spell({id,label,hint,element:'gravity',cast,range,radius,duration},iron,paint);
}
export const gravities=[
  gravity('rochelimit','Roche Limit','A layered moon stretches and splits under tidal stress. The broken hemispheres shear into two debris lanes with a safe gap between them.','line',23,1.75,2.65,(b,t,d,hit)=>{
    const transit=phase(t,.025,.68),tear=phase(t,.24,.70),run=phase(t,.49,.89);
    const center=d*(.07+.51*transit),height=1.56+.22*sin(Math.PI*transit);
    const sideGap=2.05*run,advance=d*.39*run;
    const spin=.58*phase(t,.01,.58),radius=.96;
    for(let row=0;row<4;row++){
      const latitude=-Math.PI/2+(row+.5)*Math.PI/4;
      for(let i=0;i<8;i++){
        const angle=i*TAU/8+spin+.19,dx=cos(latitude)*sin(angle),dy=sin(latitude),dz=cos(latitude)*cos(angle);
        const side=dx>0?1:-1, k=row*8+i, jitter=sin(k*12.17),echo=cos(k*5.27);
        const phaseGap=.16*tear+.53*run;
        const x=dx*(radius+tear*.36)+side*(sideGap+phaseGap*(.5+.5*jitter));
        const y=height+dy*radius*(1-.37*tear)+.46*run*echo-.48*run*run;
        const Z=center+dz*radius*(1+.97*tear)+advance+jitter*run*1.18;
        const shard=radius*(1-.30*run);
        b.put('crust'+row,x,y,Z,shard,shard,shard,i%4?0:3,run*jitter,angle+run*echo,run*jitter*.63);
        if((row===1||row===2)&&tear>.12){
          b.put('gem',x-dx*.18,y-dy*.18,Z-dz*.18,.07,.14,.13,1,0,angle);
          const tail=.22+.76*run; b.put('veil',x,y,Z-tail*.5,.15,.13,tail,2);
        }
      }
    }
    if(t<.67){
      const core=radius*.77*(1-tear);
      b.put('orb',0,height,center,core,core,core*(1+.7*tear),2);
    }
    for(const s of [-1,1]){
      const x=s*(sideGap+.86*tear),Z=center+advance;
      if(t>.10&&t<.48)hit('moon',0,center,1.03);
      if(t>.46&&t<.89)hit('hemisphere',x,Z,.88);
    }
  }),
  gravity('tidalterrace','Tidal Terrace','Floating survey plates climb in a staircase, then descend in reverse order and crush their marked landings.','line',18,1.65,2.75,(b,t,d,hit)=>{
    for(let i=0;i<5;i++){
      const z=d*(i+1)/5,lift=phase(t,.03+i*.038,.23+i*.045),k=.48+(4-i)*.073,fall=phase(t,k,k+.09);
      const y=.17+(.92+i*.54)*lift*(1-fall);
      b.put('slab',0,y,z,2.45,.35,d*.135,0,0,(1-fall)*.035*sin(i+t*9));
      for(const x of [-1,1])b.stick(x,.06,z,x,y,z,.032,2);
      b.ring(0,.055,z,.74+.55*fall,3);
      b.put('veil',0,.18,z,1.13,.23+(.27*fall),.74,2);
      for(let k=0;k<3;k++){
        const theta=k*TAU/3+i;
        const debris=pulse(t,k*.015+.10+i*.03,k*.015+.72);
        b.put('seed',cos(theta)*1.25,.12+(y+.34)*debris,z+sin(theta)*.64,.14,.11,.21,3,theta,t*3);
      }
      if(t>k+.071&&t<k+.19)hit(i,0,z,1.65);
    }
  }),
  gravity('inversionrain','Inversion Rain','Weight reverses under a ring of stones. They hang overhead, then fall back onto their separate footprints.','zone',19,3.2,2.6,(b,t,d,hit)=>{
    for(let i=0;i<9;i++){
      const a=i*2.4,r=.7+1.76*(i%4)/3,x=r*cos(a),z=r*sin(a);
      const k=.49+.025*(i%5),rise=phase(t,.06+i*.009,.34+i*.008),fall=phase(t,k,k+.21);
      const y=.28+rise*(1-fall)*(2.5+(i%3)*.82),s=.3+i%3*.105;
      b.put('seed',x,y,z,s*1.2,s*.69,s*1.06,i%2?0:3,rise*2,a+fall);
      b.put('slab',x,.09,z,s*1.15,.075,s*1.21,2,0,a);
      b.put('veil',x,.24+y*.22,z,s*1.16,y*.34+.1,s*.98,2);
      for(let n=0;n<3;n++){
        const A=a+n*2.4,rr=s*.92;
        b.put('seed',x+rr*cos(A),y+.28*rise*(1-fall)*sin(A),z+rr*sin(A),s*.26,s*.29,s*.37,0,A,t*6);
      }
      for(let k=1;k<=3;k++){
        const v=k*.28;
        b.put('gem',x+.18*cos(i+k),.18+(y-.18)*v,z+.18*sin(i+k),.038,.12,.038,2);
      }
      b.ring(x,.05,z,s+.35,2);
      b.put('gem',x,y+.44,z,.053,.25+fall*.11,.053,1);
      if(t>k+.16&&t<k+.29)hit(i,x,z,.95);
    }
  }),
  gravity('masscalipers','Mass Calipers','Two articulated jaws converge from either side. Aim between targets to catch them in the moving tips.','zone',17,3.4,2.15,(b,t,d,hit)=>{
    const close=phase(t,.35,.61),spread=3.02*(1-close)+.27;
    b.stick(-2.15,3.7,0,2.15,3.7,0,.115,3);
    for(const s of [-1,1]){
      const x=spread*s,joint=(1.65+spread*.43)*s,y=1.46+close*.27;
      b.stick(s*1.56,3.7,0,joint,y,0,.18,0);
      b.stick(joint,y,0,x,.66,0,.145,0);
      b.put('orb',joint,y,0,.28,.28,.28,2);
      b.ring(joint,y,.28,.22,1,0);
      b.stick(s*1.41,3.6,.21,joint-s*.19,y+.12,.21,.065,3);
      b.ring(s*1.56,3.69,0,.28,0,0);
      b.put('veil',x,.54,0,.61,.72,.55,2);
      b.put('gem',x,.61,0,.28,.58,.36,1);
      b.ring(x,.06,0,.78,2);
      if(t>.36&&t<.65)hit('jaw',x,0,.95);
    }
    b.star(0,.71,0,1.34*pulse(t,.55,.81),1);
  }),
  gravity('monolithcascade','Monolith Cascade','Seven weighted slabs topple in sequence. The far edge of each slab drives the next into the ground.','line',19,1.25,2.55,(b,t,d,hit)=>{
    const spacing=d/8,h=spacing*1.21;
    for(let i=0;i<7;i++){
      const z=(i+.65)*spacing,k=.12+i*.095,f=phase(t,k,k+.19),a=1.46*f;
      b.put('slab',0,.19+h*.5*cos(a),z+h*.5*sin(a),1.52,h,.32,i%2?3:0,a);
      for(const x of [-.64,.64])b.stick(x,.2,z,x,.2+h*cos(a),z+h*sin(a),.047,1);
      for(let j=0;j<=i;j++){
        const along=h*(.20+.14*(j%4)),xx=(j<4?-1:1)*.30;
        b.put('gem',xx,.21+along*cos(a)-.18*sin(a),z+along*sin(a)-.18*cos(a),.115,.13,.075,1,a);
      }
      const Z=z+h*sin(a);
      if(f>.65){
        b.ring(0,.055,Z,.45+.66*f,2);
        if(t<k+.25)hit(i,0,Z,1.25);
      }
    }
  })
];
