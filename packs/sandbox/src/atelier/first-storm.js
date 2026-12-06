import {scene,sin,cos,tau,ease,ramp,arch,fringe} from './first-studio.js';
const storm=(...args)=>scene('storm',...args);
function spark(a,x,y,z,xx,yy,zz,t,w=.085){
  let lx=x,ly=y,lz=z;
  for(let i=1;i<=7;i++){
    const u=i/7,k=arch(u),h=Math.floor(t*18)*1.4+i*3.1;
    const nx=x+(xx-x)*u+cos(h)*.21*k,ny=y+(yy-y)*u+sin(h*1.7)*.25*k,nz=z+(zz-z)*u+sin(h*.7)*.15*k;
    a.link(2,lx,ly,lz,nx,ny,nz,w);lx=nx;ly=ny;lz=nz;
  }
}
export const stormSpells=[
  storm('jacobslift','Jacob’s Lift','An electric arc climbs between two diverging rails, then jumps from their tips to the floor.','zone',19,3,2.15,(a,t,r,hit)=>{
    const p=ramp(t,.16,.68),h=.4+2.54*p,x=.45+1.1*p;
    a.mark('slab',0,0,.13,0,2.47,.25,1.32);
    for(let j=0;j<6;j++)a.mark('ring',3,0,.24+j*.094,0,.61,.61,.49,Math.PI/2);
    a.mark('rod',1,0,.55,0,.32,.82,.32);
    for(const s of [-1,1]){
      a.link(1,s*.38,.18,0,s*1.6,3.08,0,.22);
      a.mark('terminal',0,s*1.6,3.08,0,.51,.51,.51);
      a.mark('capstone',0,s*.55,.24,0,.97,.44,.91);
      a.mark('terminal',3,s*.55,.57,0,.67,.82,.67);
      a.link(3,s*.65,.31,-.35,s*1.57,2.97,-.11,.084);
      for(let j=0;j<7;j++){
        const q=j/7;
        a.mark('ring',j%2?3:0,s*(.4+.43*q),.28+q*.93,0,.7-.14*q,.7-.14*q,.53,Math.PI/2);
      }
      a.mark('terminal',3,s*1.61,3.08,0,.54,.68,.54);
      if(t>.13&&t<.9){
        spark(a,s*.42,.33,-.08,s*x,h,-.08,t+s*.7,.061);
        spark(a,s*x,h,0,s*(x+.45),h+.31,-.33,t+s,.061);
        a.mark('ring',3,s*x,h,0,.69,.69,.59,Math.PI/2);
        a.mark('lens',2,s*x,h,0,.35,.46,.35);
        const train=Math.max(0,p-.15);
        a.mark('ring',1,s*(.45+1.1*train),.4+2.54*train,0,.48,.48,.5,Math.PI/2);
      }
    }
    if(t<.70)spark(a,-x,h,0,x,h,0,t,.17);
    if(t>.56&&t<.83)spark(a,0,h+.22,0,0,h+.82*arch(ramp(t,.56,.83)),0,t,.12);
    if(t>.16&&t<.68)hit(0,0,0,x+.35);
    if(t>.66&&t<.89)for(const s of [-1,1]){
      spark(a,s*1.6,3.04,0,s*2.34,.1,1.06,t,.14);
      spark(a,s*1.98,1.6,.46,s*2.92,.12,-.33,t+s,.085);
      hit(1,s*2.34,1.06,1.23);
    }
  }),
  storm('fulgurkite','Fulgur Kite','A copper-framed kite tacks across the lane. Lightning grounds through its trailing knots.','line',22,1.05,2.55,(a,t,r,hit)=>{
    const u=ease(ramp(t,.05,.87)),x=sin(u*tau*1.25)*2.2,z=r*u,y=2.45+arch(u)*.83;
    const yaw=.64*cos(u*tau*1.25),bank=.43*sin(u*tau*1.25+.42),billow=.51+.32*sin(t*14);
    const rx=cos(yaw)*cos(bank),ry=sin(bank),rz=-sin(yaw)*cos(bank);
    const upX=-cos(yaw)*sin(bank),upY=cos(bank),upZ=sin(yaw)*sin(bank);
    // The upwind half cups and the lee half folds back on every change of
    // tack. Eight individual panels flex around a spar set into the sail.
    const rim=[[0,.95],[.62,.64],[1.15,.17],[.6,-.65],[0,-1.27],[-.60,-.65],[-1.15,.17],[-.62,.64]];
    for(let j=0;j<8;j++){
      const [vx,vy]=rim[j],[wx,wy]=rim[(j+1)%8],flex=sin(t*13+j*.7)*.12;
      const lx=x+vx*rx+vy*upX,ly=y+vx*ry+vy*upY,lz=z+vx*rz+vy*upZ+flex;
      const xx=x+wx*rx+wy*upX,yy=y+wx*ry+wy*upY,zz=z+wx*rz+wy*upZ+sin(t*13+(j+1)*.7)*.12;
      const bow=billow*(j<4?1+.54*sin(yaw):1-.54*sin(yaw));
      const apexX=x-sin(yaw)*bow,apexZ=z-cos(yaw)*bow;
      a.facet(j===0||j===4?3:j%2?0:1,lx,ly,lz,xx,yy,zz,apexX,y+.1,apexZ,.03);
      a.link(3,lx,ly,lz,xx,yy,zz,.065);
      // The copper mesh is stitched into the silk at two courses. The
      // current follows the seam of the panel rotating into the wind.
      const charged=(j+Math.floor(u*8))%8<=1;
      for(const fraction of [.36,.71]){
        const inverse=1-fraction,wire=charged?2:3;
        a.link(wire,apexX*inverse+lx*fraction,(y+.1)*inverse+ly*fraction,apexZ*inverse+lz*fraction,
          apexX*inverse+xx*fraction,(y+.1)*inverse+yy*fraction,apexZ*inverse+zz*fraction,.036);
      }
      a.link(charged?2:3,lx,ly,lz,apexX,y+.1,apexZ,.045);
      if(j%2===0)a.mark('terminal',3,lx,ly,lz,.145,.21,.145);
    }
    let lx=x,ly=y-1.42,lz=z;
    for(let j=1;j<=5;j++){
      const q=Math.max(0,u-j*.025),nx=sin(q*tau*1.25)*2.2,ny=y-1-j*.22,nz=r*q;
      const sway=sin(t*9+j*.85)*.19;
      a.link(3,lx,ly,lz,nx+sway,ny,nz,.095);
      if(j%2){
        a.facet(0,nx+sway,ny,nz,nx+sway-.43,ny+.13,nz-.1,nx+sway-.27,ny-.19,nz+.035);
        a.facet(1,nx+sway,ny,nz,nx+sway+.43,ny+.15,nz-.1,nx+sway+.24,ny-.19,nz+.08);
        a.mark('pebble',3,nx+sway,ny,nz,.19,.18,.2);
      }
      lx=nx;ly=ny;lz=nz;
    }
    if(t>.14&&t<.9){spark(a,lx,ly,lz,lx,.08,lz,t);hit(0,lx,lz,1.05);}
  }),
  storm('rotarygap','Rotary Spark Gap','A revolving contact connects five terminals, sending a separate discharge down each spoke.','zone',19,3.4,2.65,(a,t,r,hit)=>{
    const step=ramp(t,.12,.83)*5,h=step*tau/5;
    for(let j=0;j<15;j++){
      const k=j*tau/15,kk=k+.23;
      a.link(0,cos(k)*2.65,.12,sin(k)*2.65,cos(kk)*2.65,.12,sin(kk)*2.65,.074);
    }
    a.mark('quern',0,0,.27,0,2.17,.58,2.17);
    for(let j=0;j<8;j++){
      const k=j*tau/8+h;
      a.mark('slab',3,cos(k)*.91,.49,sin(k)*.91,.29,.32,.34,0,-k);
    }
    a.mark('rod',0,0,.55,0,1.2,1.1,1.2);a.link(3,0,1.36,0,cos(h)*1.76,1.36,sin(h)*1.76,.27);
    a.mark('terminal',1,cos(h)*1.76,1.47,sin(h)*1.76,.43,.45,.43);
    for(let i=0;i<5;i++){
      const k=i*tau/5,x=cos(k)*2.62,z=sin(k)*2.62;
      a.mark('capstone',0,x,.16,z,.94,.40,.87,0,-k);
      a.mark('terminal',3,x,.36,z,.69,.58,.69);
      for(let j=0;j<3;j++)a.mark('ring',j%2?3:0,x,.44+.13*j,z,.56-.07*j,.56-.07*j,.4,Math.PI/2);
      a.link(3,cos(k)*1.07,.23,sin(k)*1.07,x,.22,z,.11);
      a.mark('rod',1,x,.46,z,.26,.88,.26);a.mark('terminal',2,x,1,z,.46,.46,.46);
      const prev=step-i,active=(prev>=0&&prev<.42)||(i===0&&step>4.83);
      if(active){
        const midX=cos(k)*1.18,midZ=sin(k)*1.18;
        const px=cos(h)*1.76,pz=sin(h)*1.76,hump=1.82+.33*sin(h*2+t*16);
        spark(a,px,1.51,pz,x*.85,hump,z*.85,t,.16);
        spark(a,x*.85,hump,z*.85,x,1,z,t,.16);
        spark(a,x,1,z,x*.94,.08,z*.94,t+.3,.08);
        a.mark('lens',2,x*.85,hump,z*.85,.34,.26,.34);hit(i,x,z,1.24);
      }
    }
  }),
  storm('stormstitch','Stormstitch','A shuttle weaves an electrified seam between alternating ground pins.','line',21,1.12,2.5,(a,t,r,hit)=>{
    const p=ramp(t,.08,.88)*6,idx=Math.min(5,Math.floor(p)),u=p-idx;
    const lateral=i=>i===0?0:(i%2?1.5:-1.5);
    for(let j=0;j<=6;j++){
      const x=lateral(j),z=j*r/6;
      a.mark('terminal',1,x,.52,z,.41,1.04,.41);
      a.mark('ring',2,x,.88,z,.41,.41,.44,Math.PI/2);
      if(j<idx)a.link(0,x,.19,z,lateral(j+1),.19,(j+1)*r/6,.07);
    }
    const x=lateral(idx)*(1-u)+lateral(idx+1)*u,z=r*p/6,y=.89+arch(u)*1.16;
    const yaw=Math.atan2(lateral(idx+1)-lateral(idx),r/6);
    a.mark('shuttle',1,x,y,z,.8,2.19,.7,Math.PI/2,yaw);
    const eyeX=x-Math.sin(yaw)*.63,eyeZ=z-Math.cos(yaw)*.63;
    a.mark('ring',3,eyeX,y+.27,eyeZ,.96,1.19,1.32,.26,yaw);
    a.mark('ring',2,eyeX,y+.27,eyeZ-.05,.8,1.02,.42,.26,yaw);
    a.link(1,lateral(idx),.84,idx*r/6,eyeX,y+.21,eyeZ,.105);
    a.link(2,x,y,z,x+Math.sin(yaw)*1.48,y-.09,z+Math.cos(yaw)*1.48,.15);
    spark(a,lateral(idx),.55,idx*r/6,x,y,z,t);
    if(t>.08&&t<.89)hit(idx,x,z,1.12);
  }),
  storm('thunderstylus','Thunder Stylus','A charged needle plays a grooved disc. The pickup tracks inward and discharges through the spindle.','zone',18,3.3,2.45,(a,t,r,hit)=>{
    const p=ease(ramp(t,.14,.76)),h=t*tau*1.43,d=2.78*(1-p),x=cos(h)*d,z=sin(h)*d;
    a.mark('quern',0,0,.16,0,6.05,.39,6.05);
    for(let j=0;j<16;j++){
      const k=j*tau/16+h,reach=j%2?2.45:2.15;
      a.link(j%4?0:3,cos(k)*reach,.39,sin(k)*reach,cos(k)*2.75,.39,sin(k)*2.75,.063);
    }
    a.mark('rod',3,0,.49,0,.54,.91,.54);
    for(let j=0;j<5;j++)a.mark('ring',1,0,.36,0,1.38+j*.94,1.38+j*.94,.2,Math.PI/2);
    for(let j=0;j<18;j++){
      const age=Math.max(.14,t-j*.009),earlier=Math.max(.14,age-.009);
      if(t<.14||age>.78)continue;
      const aa=age*tau*1.43,ab=earlier*tau*1.43;
      const da=2.78*(1-ease(ramp(age,.14,.76))),db=2.78*(1-ease(ramp(earlier,.14,.76)));
      a.link(j<5?2:3,cos(aa)*da,.46,sin(aa)*da,cos(ab)*db,.46,sin(ab)*db,.061+(1-j/18)*.05);
    }
    // A hinged copper counterweight carries the pickup from the outer
    // groove to the spindle. Its support gives the arm a visible fulcrum.
    a.mark('capstone',0,-2.8,.22,-1.9,1.12,.40,.91);
    a.mark('terminal',3,-2.8,.96,-1.9,.58,1.62,.58);
    a.mark('ring',3,-2.8,1.76,-1.9,.77,.77,.64,Math.PI/2);
    a.link(3,-2.8,1.72,-1.9,-2.8,2.17,-1.9,.29);
    const elbowX=-2.8+(x+2.8)*.67,elbowZ=-1.9+(z+1.9)*.67;
    a.link(1,-2.8,2.17,-1.9,elbowX,1.99,elbowZ,.20);
    a.link(3,elbowX,1.99,elbowZ,x,1.36,z,.125);
    a.mark('terminal',0,x,1.37,z,.47,.34,.56);
    a.mark('needle',2,x,1,z,.39,.86,.39);
    spark(a,x,.68,z,x,.28,z,t);
    if(t>.14&&t<.75)hit(0,x,z,.82);
    if(t>.71){
      const beat=ramp(t,.71,.97),height=2.5*arch(beat),reach=2.1*ease(beat);
      a.mark('terminal',2,0,.58+height,0,.48,.76,.48);
      for(let j=0;j<4;j++){
        const k=j*tau/4+.3;
        spark(a,0,.66+height,0,cos(k)*reach,.39,sin(k)*reach,t+j,.12);
      }
      fringe(a,beat,0,.35,0,12,1.93,1.32);if(beat>.12&&beat<.68)hit(1,0,0,1.7);
    }
  }),
];
