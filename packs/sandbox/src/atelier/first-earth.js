import {scene,sin,cos,tau,ease,ramp,arch,fringe} from './first-studio.js';
const earth=(...args)=>scene('earth',...args);
export const earthSpells=[
  earth('trilithon','Walking Trilithon','A lintel balances on two stone legs and strides forward. Each footfall pounds its own patch of ground.','line',17,1.27,3.1,(a,t,r,hit)=>{
    const u=ease(ramp(t,.055,.87)),z=r*u,cycles=u*4;
    a.mark('bedBlock',1,0,2.73+.17*Math.abs(sin(cycles*Math.PI)),z,3.09,.7,1.04,0,0,.08*sin(cycles*Math.PI));
    const crown=2.73+.17*Math.abs(sin(cycles*Math.PI));
    for(let j=0;j<4;j++){
      const xx=(j-1.5)*.58;
      a.mark('splitShale',3,xx,crown+.24,z-.27,.55,.22,.52,.03,j*.55);
      a.link(j%2?5:4,xx-.14,crown-.15,z-.51,xx,crown+.12,z-.51,.067);
      a.link(j%2?5:4,xx,crown+.12,z-.51,xx+.14,crown-.1,z-.51,.067);
    }
    for(const s of [-1,1]){
      const p=(cycles+(s>0?.5:0))%1,step=Math.max(0,sin(p*tau)),footZ=z+cos(p*tau)*.89,y=.23+.94*step;
      a.link(0,s*.92,2.57,z,s*1.04,y,footZ,.81,'standingStone');
      a.mark('bedBlock',1,s*1.20,y,footZ,1.07,.59,1.31,0,s*.16);
      const buttress=1.2+.15*sin(p*tau);
      a.mark('splitShale',3,s*1.04,buttress,footZ*.44+z*.56,.74,.3,.68,0,s*.54,s*.2);
      for(let j=0;j<4;j++){
        const q=(p-.48)*2.7;
        if(q<=0||q>=1)continue;
        const h=(j-1.5)*.49,d=(.4+1.09*q);
        a.mark('splitShale',j%3?0:2,s*(1.2+cos(h)*d),.09+.28*arch(q),footZ+sin(h)*d,.27,.15+.19*arch(q),.49,0,h,s*q);
      }
      if(t>.11&&t<.87&&p>.49&&p<.62){hit(Math.floor(cycles+(s>0?.5:0))*2+(s>0?1:0),s*1.04,footZ,1.27);fringe(a,(p-.49)/.13,s*1.04,.1,footZ,7,1.08,.52);}
    }
  }),
  earth('taluszipper','Talus Zipper','Two rows of interlocking shale teeth close behind a traveling wedge.','line',20,1.32,2.55,(a,t,r,hit)=>{
    const u=ease(ramp(t,.07,.84));
    const count=9;
    for(let i=0;i<count;i++){
      const z=(i+.65)*r/count,s=i%2?1:-1,p=ease(ramp(u,(i-.65)/count,(i+.8)/count));
      const middle=1.20*sin((i+.65)*.59-.7),x=middle+s*(2.35-1.32*p),angle=s*(.61-.32*p);
      const next=1.20*sin((i+1.65)*.59-.7);
      if(p>.06){
        const toothX=middle+s*.38,mz=z+.49;
        a.link(0,middle,.13,z-.49,toothX,.13,mz,.27*p);
        a.link(5,middle,.19,z-.49,toothX,.19,mz,.072*p);
        a.link(0,toothX,.13,mz,next,.13,z+r/count-.49,.24*p);
      }
      a.mark('splitShale',s>0?0:1,x,.27+.14*p,z,1.39,.74,Math.min(1.10,r/count*.72),0,angle,s*.21);
      // An iron-rich red stratum crosses the cut face, and the opposite
      // graphite tooth seats into the dark seam behind it.
      a.mark('splitShale',s>0?3:2,x-.05*s,.4+.14*p,z-.05,.92,.11,.74,0,angle,s*.21);
      a.mark('splitShale',s>0?4:3,x-s*.73,.27+.15*p,z+.32,.68,.42,.61,0,angle+s*.17,s*.26);
      if(p>.32&&p<.97)hit(i,x,z,1.14);
    }
    const carrier=1.20*sin(u*count*.59-.7);
    a.mark('gnomon',0,carrier,.61,u*r,1.10,1.38,1.79,.51,0,.04);
    a.mark('splitShale',2,carrier,1.03,u*r-.16,.41,.26,.72,.53);
  }),
  earth('cairnfall','Cantilever Cairn','A leaning stack of stones topples out from the centre. The capstone lands last and farthest.','zone',20,3.7,2.5,(a,t,r,hit)=>{
    let x=-1.35,y=.38;
    for(let i=0;i<6;i++){
      const built=ease(ramp(t,.014*i,.17+.027*i));
      const p=ease(ramp(t,.3+i*.045,.62+i*.046)),angle=(Math.PI/2)*p;
      const jolt=ramp(t,.66+i*.041,.83+i*.031),bounce=arch(jolt)*(.22+.055*i);
      const tumble=ease(ramp(t,.63+i*.038,.80+i*.031));
      const cx=x+sin(angle)*.36+(i%2?.21:-.12)*tumble,cy=y+cos(angle)*.26*built+bounce;
      const zz=sin(i*2.13)*1.07*p;
      if(tumble>.03&&tumble<.98){
        const dirt=.78*tumble;
        a.mark('splitShale',3,cx+.35*dirt,.16+.31*arch(tumble),zz-.56*dirt,.28,.24,.34,i,tumble*3);
        a.mark('splitShale',5,cx-.65*dirt,.13+.33*arch(tumble),zz+.25*dirt,.20,.21,.24,0,-tumble*2,i);
      }

      a.mark('bedBlock',i===3?3:i%2,cx,cy,zz,1.70-i*.085,.82*built,1.43-i*.06,0,i*.61,-angle);
      a.mark('splitShale',i%2?4:5,cx+.07,cy+.12,zz-.35,.83,.17*built,.58,.08,i*.61,-angle);
      if(i===5){
        a.mark('bedBlock',3,cx,cy+.13,zz,1.43,.95,1.19,.16,i*.61,-angle);
        if(p>.87)fringe(a,jolt,cx,.21,zz,11,1.69,1.22,'splitShale');
      }
      if(p>.9 && jolt<.94)hit(i,cx,zz,i===5?1.48:.92);
      x+=sin(angle)*.72;y+=cos(angle)*.53*built;
    }
  }),
  earth('mortarwheel','Quern and Runner','A millstone traps the centre. Its runner grinds a growing spiral into the surrounding ground.','zone',18,3.6,2.55,(a,t,r,hit)=>{
    const p=ease(ramp(t,.18,.83)),h=p*tau*1.72,d=1.58+1.18*p,x=cos(h)*d,z=sin(h)*d;
    a.mark('rod',0,0,.18,0,2.12,.33,2.12);a.mark('quern',3,0,.52,0,1.96,.51,1.96);
    a.mark('ring',2,0,.86,0,1.41,1.41,.35,Math.PI/2);
    a.link(0,0,.88,0,x,1.13,z,.21);
    a.mark('quern',1,x,.87,z,1.69,.78,1.69,Math.PI/2,h);
    for(let j=0;j<8;j++){
      const k=j*tau/8-h*1.81,xx=x+cos(k)*.55,yy=.88+sin(k)*.55;
      a.link(j%2?4:0,xx,yy,z-.37,x+cos(k+.23)*.76,.88+sin(k+.23)*.76,z-.37,.084);
    }
    for(let j=0;j<18;j++){
      const q=p*j/17,k=q*tau*1.72,reach=1.58+1.18*q;
      a.mark('pebble',j%2,cos(k)*reach,.13,sin(k)*reach,.33,.21,.39,0,k);
    }
    if(t>.14&&t<.32)hit(0,0,0,1.4);
    if(t>.2&&t<.84)hit(1,x,z,1.02);
  }),
  earth('screeabacus','Scree Abacus','Three ranks of stone counters slide across their rails and slam into opposite stops.','zone',19,3.55,2.6,(a,t,r,hit)=>{
    for(let i=0;i<3;i++){
      const z=(i-1)*1.52,s=i%2?1:-1,p=ease(ramp(t,.19+i*.16,.44+i*.16)),height=.61+i*.34;
      a.link(5,-2.86,height,z,2.86,height,z,.15);
      for(let j=0;j<4;j++){
        const k=j*.58,phase=ease(ramp(t,.17+i*.16+j*.014,.41+i*.16+j*.014)),x=s*(2.32-k-(4.64-2*k)*phase);
        a.mark('counter',j===3?4:j===0?3:1,x,height,z,.87,.5,.85,0,0,Math.PI/2);
        for(let n=0;n<=j;n++){
          const h=-.63+n*.37;
          a.mark('splitShale',j===0?2:0,x,height+sin(h)*.32,z-cos(h)*.38,.27,.074,.044,-h,0,.12);
        }
        if(p>.06&&p<.95)hit(i,x,z,.74);
      }
      for(const k of [-1,1])a.mark('standingStone',0,k*2.85,height*.72,z,.45,1.42*height,.73);
      const strike=ramp(t,.408+i*.16,.60+i*.16);
      if(strike>0&&strike<1){
        const stopX=-s*2.66;
        a.mark('splitShale',2,stopX,height+.1,z,.38,.52*(1-strike),.47);
        for(let n=0;n<8;n++){
          const dx=-s*(.34+.91*((n*5)%9)/9)*strike,zz=z+sin(n*2.4)*.96*strike;
          const heightNow=height*(1-strike)+(.65+.66*((n*3)%7)/7)*arch(strike);
          a.mark('splitShale',n%3===0?4:n%2?5:0,stopX+dx,heightNow,zz,.14+.09*(n%2),.13,.34,n,strike*5,-s*strike*4);
        }
      }
    }
  }),
];
