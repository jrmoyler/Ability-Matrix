import {scene,sin,cos,tau,ease,ramp,arch,fringe} from './first-studio.js';
const earth=(...args)=>scene('earth',...args);
export const earthSpells=[
  earth('trilithon','Walking Trilithon','A lintel balances on two stone legs and strides forward. Each footfall pounds its own patch of ground.','line',17,1.27,3.1,(a,t,r,hit)=>{
    const u=ease(ramp(t,.055,.87)),z=r*u,cycles=u*4;
    a.mark('lintel',1,0,2.73+.17*Math.abs(sin(cycles*Math.PI)),z,3.09,.7,1.04,0,0,.08*sin(cycles*Math.PI));
    for(let j=0;j<3;j++)a.mark('slab',2,(j-1)*.54,2.73,z+.528,.16,.24,.03,0,0,-.32);
    for(const s of [-1,1]){
      const p=(cycles+(s>0?.5:0))%1,step=Math.max(0,sin(p*tau)),footZ=z+cos(p*tau)*.89,y=.23+.94*step;
      a.link(0,s*.92,2.57,z,s*1.04,y,footZ,.81,'menhir');
      a.mark('capstone',1,s*1.04,y,footZ,.99,.51,1.26,0,s*.16);
      if(t>.11&&t<.87&&p>.49&&p<.62){hit(Math.floor(cycles+(s>0?.5:0))*2+(s>0?1:0),s*1.04,footZ,1.27);fringe(a,(p-.49)/.13,s*1.04,.1,footZ,7,1.08,.52);}
    }
  }),
  earth('taluszipper','Talus Zipper','Two rows of interlocking shale teeth close behind a traveling wedge.','line',20,1.32,2.55,(a,t,r,hit)=>{
    const u=ease(ramp(t,.07,.84));
    for(let i=0;i<12;i++){
      const z=(i+.65)*r/12,s=i%2?1:-1,p=ease(ramp(u,(i-.65)/12,(i+.8)/12)),x=s*(2.15-1.92*p);
      a.mark('shale',i%3?1:0,x,.25+.16*p,z,1.7,.72,1.43,0,s*.45,s*.21);
      a.mark('slab',2,x,.53,z,.82,.07,.17,0,s*.45,s*.21);
      if(p>.32&&p<.97)hit(i,x,z,1.14);
    }
    a.mark('tooth',0,0,.75,u*r,1.43,1.72,1.26,Math.PI/2);
  }),
  earth('cairnfall','Cantilever Cairn','A leaning stack of stones topples out from the centre. The capstone lands last and farthest.','zone',20,3.7,2.5,(a,t,r,hit)=>{
    let x=-1.35,y=.07;
    for(let i=0;i<6;i++){
      const built=ease(ramp(t,.014*i,.17+.027*i));
      const p=ease(ramp(t,.3+i*.045,.62+i*.046)),angle=(Math.PI/2)*p;
      const cx=x+sin(angle)*.36,cy=y+cos(angle)*.36* built;
      a.mark('capstone',i%2,cx,cy,0,1.53-i*.13,.83*built,1.23-i*.071,0,i*.61,-angle);
      if(i===5)a.mark('lens',2,cx,cy+.045,.19,.85,.17,.61,0,0,-angle);
      if(p>.9)hit(i,cx,0,i===5?1.48:.92);
      x+=sin(angle)*.72;y+=cos(angle)*.72*built;
    }
  }),
  earth('mortarwheel','Quern and Runner','A millstone traps the centre. Its runner grinds a growing spiral into the surrounding ground.','zone',18,3.6,2.55,(a,t,r,hit)=>{
    const p=ease(ramp(t,.18,.83)),h=p*tau*1.72,d=.23+2.48*p,x=cos(h)*d,z=sin(h)*d;
    a.mark('rod',0,0,.18,0,3.12,.33,3.12);a.mark('quern',1,0,.58,0,2.62,.51,2.62);
    a.mark('ring',2,0,.86,0,1.85,1.85,.4,Math.PI/2);
    a.link(0,0,.88,0,x,1.13,z,.21);
    a.mark('quern',1,x,.75,z,1.24,1.16,1.24,Math.PI/2,h);
    for(let j=0;j<18;j++){
      const q=p*j/17,k=q*tau*1.72,reach=.23+2.48*q;
      a.mark('pebble',j%2,cos(k)*reach,.13,sin(k)*reach,.33,.21,.39,0,k);
    }
    if(t>.14&&t<.32)hit(0,0,0,1.4);
    if(t>.2&&t<.84)hit(1,x,z,1.02);
  }),
  earth('screeabacus','Scree Abacus','Three ranks of stone counters slide across their rails and slam into opposite stops.','zone',19,3.55,2.6,(a,t,r,hit)=>{
    for(let i=0;i<3;i++){
      const z=(i-1)*1.3,s=i%2?1:-1,p=ease(ramp(t,.19+i*.16,.44+i*.16));
      a.link(0,-2.86,.73,z,2.86,.73,z,.14);
      for(let j=0;j<4;j++){
        const k=j*.44,x=s*(2.29-k-(4.58-2*k)*p);
        a.mark('counter',j===3?2:1,x,.78,z,.91,.66,.92,0,j,Math.PI/2);
        if(p>.06&&p<.95)hit(i,x,z,.74);
      }
      for(const k of [-1,1])a.mark('slab',0,k*2.85,.64,z,.28,1.32,.71);
      if(p>.95)fringe(a,ramp(t,.42+i*.16,.64+i*.16),-s*2.63,.22,z,9,1,.97);
    }
  }),
];
