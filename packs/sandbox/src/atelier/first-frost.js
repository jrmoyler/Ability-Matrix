import {scene, sin, cos, tau, ease, ramp, arch, fringe} from './first-studio.js';
const frost=(...args)=>scene('frost',...args);
export const frostSpells=[
  frost('rimedial','Rime Sundial','A frozen gnomon casts a solid ice shadow that sweeps half the dial.','zone',19,3.6,2.25,(a,t,r,hit)=>{
    const angle=-1.5+ease(ramp(t,.23,.81))*3.15;
    a.mark('ring',0,0,.12,0,6.4,6.4,.65,Math.PI/2);
    a.mark('gnomon',1,0,1.24,0,.72,2.55,.92,0,0,-.25);
    for(let i=0;i<12;i++){
      const h=tau*i/12;
      a.mark('slab',i%3?1:2,sin(h)*2.95,.13,cos(h)*2.95,.09,.2,i%3?.29:.57,0,h);
    }
    for(let j=0;j<6;j++){
      const d=.48+j*.47,x=sin(angle)*d,z=cos(angle)*d;
      a.mark('tooth',j%2+1,x,.28+j*.05,z,.25+j*.08,.55+j*.11,.57,0,angle,-.16);
      if(t>.24&&t<.82)hit(0,x,z,.72);
    }
  }),
  frost('snowshoeprints','Snowshoe Stride','Giant woven snowshoes stamp alternating sides of the lane.','line',19,1.55,2.7,(a,t,r,hit)=>{
    for(let i=0;i<5;i++){
      const p=ramp(t,.035+i*.145,.34+i*.145),s=i%2?1:-1,z=(i+1)*r/5,x=s*.8;
      const size=ease(p/.23),y=.11+2.3*(1-ease(ramp(p,.2,.65)));
      a.mark('sled',1,x,y,z,1.36*size,size,1.23*size,0,s*.14);
      a.mark('fanrib',0,x,y+.11,z+.35*size,.59*size,.17*size,.58*size,0,s*.14);
      a.link(2,x-.29*size,y+.1,z+.25*size,x,y+.46*size,z+.44*size,.09*size);
      a.link(1,x,y+.46*size,z+.44*size,x+.29*size,y+.1,z+.25*size,.09*size);
      for(let j=-2;j<=2;j++){
        const d=j*.28, half=(.55-Math.abs(j)*.09)*size;
        a.link(0,x-half,y,z+d-.22*size,x+half,y,z+d+.22*size,.096*size);
        a.link(1,x-half,y,z+d+.22*size,x+half,y,z+d-.22*size,.066*size);
      }
      if(p>.63){hit(i,x,z,1.55);fringe(a,ramp(p,.63,1),x,.1,z,8,1.35,.6);}
    }
  }),
  frost('iceauger','Glacial Auger','A screw of blue ice bores upward, striking first at the point and then at the cutting lip.','zone',18,2.25,2.35,(a,t,r,hit)=>{
    const rise=ease(ramp(t,.14,.62)),drop=ease(ramp(t,.78,.98)),height=3.85*rise*(1-drop);
    a.mark('rod',0,0,height*.48,0,.35,height,.35);
    a.mark('icehead',2,0,height+.25,0,.61,.61,.61);
    for(let i=0;i<26;i++){
      const v=i/26,h=v*tau*2.45-t*8.9,d=(.25+(1-v)*.95)*rise;
      const h2=h+tau*2.45/26;
      a.link(i%4?1:2,sin(h)*d,height*v,cos(h)*d,sin(h2)*d,height*(v+1/26),cos(h2)*d,.22);
      if(i%3===0)a.link(1,0,height*v,0,sin(h)*d,height*v,cos(h)*d,.09);
    }
    if(t>.17&&t<.34)hit(0,0,0,.73);
    if(t>.48&&t<.76)hit(1,0,0,2);
    if(t>.45)fringe(a,ramp(t,.45,.93),0,.12,0,19,2.1,1.6,'tooth');
  }),
  frost('coldpleat','Concertina Glacier','A pleated ice fan unfolds across the mark, each rib landing farther from its hinge.','zone',21,3.7,2.2,(a,t,r,hit)=>{
    const p=ease(ramp(t,.15,.68)),hinge=-1.42;
    for(let i=0;i<11;i++){
      const angle=-1.12+i*.224*p,reach=3.25,dx=sin(angle),dz=cos(angle);
      const x=dx*reach,z=hinge+dz*reach,y=.25+1.28*(1-p)+.17*(i%2);
      a.link(i%2?1:2,0,.24,hinge,x,y,z,.11);
      a.mark('fanrib',i%2?0:1,x*.55,y*.92,hinge+dz*reach*.55,.14+.3*p,.13,reach*.84,0,angle,0);
      a.mark('pebble',2,x,y,z,.22,.51,.23);
      if(t>.18&&t<.7){hit(i,x*.67,hinge+dz*reach*.67,.83);hit(i,x,z,.7);}
    }
  }),
  frost('brinicles','Brinicle Buoy','Three hanging brine tubes grow down from a drifting ice shelf. Their tips freeze separate pools on contact.','zone',18,3.1,2.55,(a,t,r,hit)=>{
    for(let i=0;i<3;i++){
      const h=i*tau/3+.22,x=cos(h)*1.42,z=sin(h)*1.42,p=ease(ramp(t,.08+i*.11,.52+i*.1));
      a.mark('floe',1,x,3.05,z,2.4,.48,1.42,.08,i,.12);
      a.mark('brinepipe',1,x,3.01-1.40*p,z,.96,2.80*p,.98,0,i,.042);
      for(let j=0;j<6;j++){
        const q=(j+.5)/6,d=.46-j*.045;
        a.mark('ring',j%2+1,x+.19*sin(q*5)*p,2.99-q*2.78*p,z+.14*q,d*1.23,d*1.23,.54,Math.PI/2);
        a.mark('lens',1,x+.19*sin(q*5)*p,2.99-q*2.78*p,z+.14*q,d,.12+.57*p,d);
      }
      if(p>.94){const u=ramp(t,.5+i*.1,.78+i*.07);a.mark('lens',2,x,.085,z,2.68*u,.13,2.68*u);hit(i,x,z,1.42);}
    }
  }),
];
