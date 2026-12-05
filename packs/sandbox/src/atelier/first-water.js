import {scene,sin,cos,tau,ease,ramp,arch,fringe} from './first-studio.js';
const water=(...args)=>scene('water',...args);
export const waterSpells=[
  water('scooptide','Tide Dippers','Paired water scoops counterbalance on a pivot and spill onto opposite banks.','zone',19,3.5,2.75,(a,t,r,hit)=>{
    const tilt=sin(ramp(t,.07,.89)*tau)*.72;
    a.mark('shale',0,0,.22,0,1.62,.5,1.07);
    a.mark('gnomon',3,0,.93,0,.92,1.46,.73);
    a.mark('ring',1,0,1.58,-.22,.54,.54,.76);
    for(const s of [-1,1]){
      const x=s*2.26*cos(tilt),y=1.68+s*1.55*sin(tilt);
      a.link(3,0,1.57,0,x,y,0,.22);
      a.mark('dipper',1,x,y,0,1.56,.98,1.23,0,0,tilt);
      a.mark('ring',3,x,y+.34,0,1.52,1.23,.8,Math.PI/2,tilt);
      const spill=Math.max(0,-s*sin(tilt));
      for(let i=0;i<9;i++){
        const p=(t*2.35+i/9)%1,k=(.09+.26*spill);
        a.mark('lens',i%3?1:2,x+s*p*.83,y*(1-p*p),.18*sin(i*2.4)*p,k,k*(1+p),k);
      }
      if(spill>.18){
        for(let j=0;j<6;j++){
          const q=j/6,w=(j+1)/6;
          a.link(j%2?1:2,x+s*q*.83,y*(1-q*q),0,x+s*w*.83,y*(1-w*w),0,.08+.27*spill);
        }
      }
      if(spill>.41){a.mark('ring',2,x+s*.83,.08,0,2*spill,1.4*spill,.4,Math.PI/2);hit(s,x+s*.83,0,1.3);}
    }
  }),
  water('nautiluswake','Nautilus Wake','A chambered shell rolls down the lane. Its siphon sends alternating jets to either side.','line',20,1.45,2.5,(a,t,r,hit)=>{
    const u=ease(ramp(t,.07,.86)),z=u*r,roll=-u*9;
    a.mark('nautilus',1,0,1.24,z,1.23,1.23,1.23,.21,.32,roll);
    for(let j=0;j<19;j++){
      const v=j/18,h=roll+v*9.65,d=.073*Math.exp(2.37*v);
      a.mark('pebble',2,cos(h)*d*1.23,1.24+sin(h)*d*1.23,z-.08-.53*v*v,.08+.08*v,.075+.1*v,.12);
    }
    const beat=Math.min(5,Math.floor(u*6)),p=u*6-beat,s=beat%2?1:-1;
    for(let j=0;j<8;j++){
      const k=j/7,x=s*k*2.65*arch(p),y=.65+arch(k)*.52;
      a.mark('lens',j%2+1,x,y,z-k*.42,.17+.28*(1-k),.19,.26);
      if(p>.14&&p<.84&&t<.86)hit(beat,x,z-k*.42,.79);
    }
  }),
  water('upwellingsteps','Upwelling Steps','Four suspended pools climb like steps. Water cascades back down the staircase toward the caster.','line',19,1.65,2.65,(a,t,r,hit)=>{
    for(let i=0;i<4;i++){
      const z=r*(i+1)/4,y=.51+i*.65,x=(i%2?1:-1)*.69;
      const lift=ease(ramp(t,.025+i*.048,.29+i*.052)),fall=ease(ramp(t,.45+(3-i)*.087,.61+(3-i)*.087));
      const top=.09+y*lift*(1-fall);
      a.mark('poolstep',0,x,top,z,3.08,.38,2.13);
      a.mark('lens',1,x,top+.15,z,2.96,.21,2.09);
      const lap=(t*1.85+i*.37)%1;
      a.mark('ring',2,x,top+.25,z,(.33+lap)*1.59,(.33+lap)*1.1,.24,Math.PI/2);
      for(let j=0;j<5;j++){
        const q=(j-2)*.52,w=(1-fall)*lift*(.6+.4*cos(j*2+t*6));
        a.mark('lens',j%2?1:2,x+q,top-.31*w,z-.82,.14,.13+.72*w,.17);
      }
      if(fall>0){
        const zz=z-(i===0?0:fall*r/4),h=(y+.08)*(1-fall)+arch(fall)*.6;
        for(let j=-2;j<=2;j++)a.mark('lens',j%2?1:2,x*(1-fall)+j*.35,h+.08*cos(j),zz,.38,.32,.8+.85*arch(fall));
        hit(i,x*(1-fall),zz,1.5);
      }
    }
  }),
  water('raincomb','Rain Comb','A long comb pulls hanging streams of rain from the back of the mark to the front.','zone',20,3.7,2.1,(a,t,r,hit)=>{
    const sweep=ease(ramp(t,.22,.78)),z=-2.05+4.1*sweep,lower=ease(ramp(t,.07,.29));
    a.mark('slab',0,0,2.94,z,4.5,.23,.28);
    a.mark('slab',1,0,3.18,z,2.3,.25,.26);
    for(let i=0;i<9;i++){
      const x=(i-4)*.49,y=.16+1.84*(1-lower)+.12*cos(i*2+t*10);
      a.link(i%3?1:2,x,2.88,z,x,y,z-.25,.09+.06*(i%2));
      const p=(t*3+i*.27)%1;
      a.mark('lens',2,x,y+p*.8,z-.22,.16,.26,.16);
      a.mark('ring',1,x,.08,z-.24,.58+.37*p,.5+.31*p,.28,Math.PI/2);
      if(t>.23&&t<.8)hit(0,x,z-.24,.68);
    }
  }),
  water('beadchain','Capillary Chain','Water beads bridge a line of glass cups. The last cup overflows into a broad pool.','line',22,2.15,2.7,(a,t,r,hit)=>{
    const u=ramp(t,.13,.8)*4;
    for(let i=1;i<=4;i++){
      const z=i*r/4,x=.78*sin(i*2.1),p=Math.min(1,Math.max(0,u-i+1));
      a.mark('ring',1,x,.85,z,1.27,1.27,.65,Math.PI/2);
      a.mark('basin',0,x,.48,z,1.35,.81,1.35);
      if(p<=0)continue;
      const startX=.78*sin((i-1)*2.1);
      for(let j=0;j<9;j++){
        const q=p*j/8,h=.77+1.26*arch(q),xx=startX+(x-startX)*q,zz=(i-1+q)*r/4;
        a.mark('lens',j%4?1:2,xx,h,zz,.18,.24,.23);
        if(j===8&&p<1)hit(i,xx,zz,.84);
      }
      a.mark('lens',2,x,.59+p*.17,z,1.03*p,.24,1.03*p);
      if(i===4&&p>=1){
        const flood=ease(ramp(t,.8,.96));a.mark('lens',1,x,.1,z,4.15*flood,.21,4.15*flood);
        hit(5,x,z,.72+1.43*flood);
      }
    }
  }),
];
