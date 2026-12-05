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
    const p=ramp(t,.16,.68),h=.4+3.25*p,x=.45+1.1*p;
    a.mark('slab',0,0,.13,0,2.47,.25,1.32);
    for(let j=0;j<6;j++)a.mark('ring',3,0,.24+j*.094,0,.61,.61,.49,Math.PI/2);
    a.mark('rod',1,0,.55,0,.32,.82,.32);
    for(const s of [-1,1]){
      a.link(1,s*.38,.18,0,s*1.6,3.85,0,.22);
      a.mark('terminal',0,s*1.6,3.85,0,.51,.51,.51);
      for(let j=0;j<3;j++)a.mark('ring',1,s*.42,.28+j*.14,0,.65,.65,.6,Math.PI/2);
    }
    spark(a,-x,h,0,x,h,0,t,.13);
    if(t>.16&&t<.68)hit(0,0,0,x+.35);
    if(t>.66&&t<.89)for(const s of [-1,1]){
      spark(a,s*1.6,3.8,0,s*2.34,.1,1.06,t);hit(1,s*2.34,1.06,1.23);
    }
  }),
  storm('fulgurkite','Fulgur Kite','A copper-framed kite tacks across the lane. Lightning grounds through its trailing knots.','line',22,1.05,2.55,(a,t,r,hit)=>{
    const u=ease(ramp(t,.05,.87)),x=sin(u*tau*1.25)*2.2,z=r*u,y=2.45+arch(u)*.83;
    const billow=.32+.23*sin(t*tau*2.3);
    // The copper foil encloses the sail. Its charged seam projects forward
    // on the billowed face, so banking reveals a dark and a bright panel.
    a.mark('kite',1,x,y,z,1.18,1.08,1.4+billow,-.16,0,0);
    a.mark('kite',0,x,y,z-.08,1.19,1.1,.68,.02,Math.PI);
    const points=[[x,y+1.06,z],[x+1.27,y+.18,z],[x,y-1.46,z+.21],[x-1.27,y+.18,z]];
    for(let j=0;j<4;j++){const v=points[j],w=points[(j+1)%4];a.link(1,...v,...w,.13);a.link(2,x,y,z+.63,...v,.069);}
    let lx=x,ly=y-1.42,lz=z;
    for(let j=1;j<=5;j++){
      const q=Math.max(0,u-j*.025),nx=sin(q*tau*1.25)*2.2,ny=y-1-j*.22,nz=r*q;
      a.link(0,lx,ly,lz,nx,ny,nz,.08);a.mark('fanrib',1,nx-.18,ny,nz,.44,.3,.12,0,.14,-.33);a.mark('fanrib',2,nx+.18,ny,nz,.44,.3,.12,0,-.14,.33);
      lx=nx;ly=ny;lz=nz;
    }
    if(t>.14&&t<.9){spark(a,lx,ly,lz,lx,.08,lz,t);hit(0,lx,lz,1.05);}
  }),
  storm('rotarygap','Rotary Spark Gap','A revolving contact connects five terminals, sending a separate discharge down each spoke.','zone',19,3.4,2.65,(a,t,r,hit)=>{
    const step=ramp(t,.12,.83)*5,h=step*tau/5;
    a.mark('ring',3,0,.18,0,5.37,5.37,.66,Math.PI/2);
    a.mark('quern',0,0,.27,0,2.17,.58,2.17);
    for(let j=0;j<8;j++){
      const k=j*tau/8+h;
      a.mark('slab',3,cos(k)*.91,.49,sin(k)*.91,.29,.32,.34,0,-k);
    }
    a.mark('rod',0,0,.55,0,1.2,1.1,1.2);a.link(1,0,1.12,0,cos(h)*1.84,1.12,sin(h)*1.84,.23);
    for(let i=0;i<5;i++){
      const k=i*tau/5,x=cos(k)*2.62,z=sin(k)*2.62;
      a.mark('rod',1,x,.46,z,.26,.88,.26);a.mark('terminal',2,x,1,z,.46,.46,.46);
      const prev=step-i,active=(prev>=0&&prev<.42)||(i===0&&step>4.83);
      if(active){spark(a,cos(h)*1.84,1.12,sin(h)*1.84,x,1,z,t);hit(i,x,z,1.24);}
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
    a.mark('ring',2,x-Math.sin(yaw)*.56,y+.09,z-Math.cos(yaw)*.56,.52,.78,.7,.9,yaw);
    a.link(2,x,y,z,x+Math.sin(yaw)*1.48,y-.09,z+Math.cos(yaw)*1.48,.15);
    spark(a,lateral(idx),.55,idx*r/6,x,y,z,t);
    if(t>.08&&t<.89)hit(idx,x,z,1.12);
  }),
  storm('thunderstylus','Thunder Stylus','A charged needle plays a grooved disc. The pickup tracks inward and discharges through the spindle.','zone',18,3.3,2.45,(a,t,r,hit)=>{
    const p=ease(ramp(t,.14,.76)),h=t*tau*1.43,d=2.78*(1-p),x=cos(h)*d,z=sin(h)*d;
    a.mark('rod',0,0,.13,0,6.1,.23,6.1);
    for(let j=0;j<5;j++)a.mark('ring',1,0,.27,0,1.38+j*.94,1.38+j*.94,.2,Math.PI/2);
    a.link(1,-2.8,2.3,-1.9,x,1.36,z,.12);
    a.mark('needle',2,x,1,z,.39,.86,.39);
    spark(a,x,.68,z,x,.28,z,t);
    if(t>.14&&t<.75)hit(0,x,z,.82);
    if(t>.75){fringe(a,ramp(t,.75,.98),0,.3,0,20,2.25,1.45);hit(1,0,0,1.7);}
  }),
];
