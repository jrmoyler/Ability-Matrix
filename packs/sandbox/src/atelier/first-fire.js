import {scene, sin, cos, tau, ease, ramp, arch, fringe} from './first-studio.js';
const fire=(...args)=>scene('fire',...args);
export const fireSpells=[
  fire('kilnshutters','Kiln Shutters','Three furnace shutters swing open and blast a widening fan across the floor.','zone',20,3.6,2.25,(a,t,r,hit)=>{
    const breathe=1+.12*sin(t*28);
    for(let i=-1;i<=1;i++){
      const delay=.15+.095*(i+1),k=ramp(t,delay,.6+.07*(i+1)),angle=i*.85;
      const x=sin(angle)*1.12,z=cos(angle)*1.12,dx=cos(angle),dz=-sin(angle);
      a.mark('pebble',0,x,.42,z,2.06,.9,1.19,0,angle);
      for(const s of [-1,1]){
        const cx=x+s*.64*dx,cz=z+s*.64*dz;
        a.mark('slab',0,cx,1.15,cz,.39,1.9,.61,0,angle,s*.1);
        a.link(1,cx,1.98,cz,x+s*.25*dx,2.35,z+s*.25*dz,.34);
      }
      a.mark('pebble',0,x,2.33,z,.69,.54,.71,0,angle);
      a.fields.flame(x,z,.21,1.64,2.05*breathe,angle,i+2);
      for(let j=0;j<5;j++){
        const p=ramp(k,j*.07,.65+j*.07),d=1+p*(2.45+j*.12);
        const hot=arch(p)*(.92-.06*j);
        const cx=sin(angle)*d+dx*(j-2)*.19,cz=cos(angle)*d+dz*(j-2)*.19;
        a.fields.flame(cx,cz,.06,hot*1.77,hot*(2.21+j*.2)*breathe,angle,j*.86+i);
        if(p>.05&&p<.96)hit(i,cx,cz,1.23);
      }
      if(t>delay)fringe(a,ramp(t,delay,.78+.06*(i+1)),x,.46,z,12,1.95,2.8,'pebble');
    }
  }),
  fire('brandskipper','Skipping Brand','A white-hot iron skips three times. Each landing throws a skirt of cinders.','line',22,1.65,2.15,(a,t,r,hit)=>{
    const u=ramp(t,.06,.85),b=Math.min(2,Math.floor(u*3)),v=u*3-b,z=r*u;
    const y=.24+arch(v)*(2.9-b*.65),x=sin(tau*u)*.72;
    a.mark('flint',0,x,y,z,1.15,.65,.91,t*13,t*8);
    a.mark('ring',2,x,y,z,1.08,.68,.92,t*13,t*8);
    for(let j=1;j<=7;j++){
      const q=Math.max(0,u-j*.012),hop=Math.min(2,Math.floor(q*3)),h=.26+arch(q*3-hop)*(2.9-hop*.65);
      a.mark('lens',j<4?2:1,sin(tau*q)*.72,h,r*q,.5-j*.043,.44-j*.04,.52-j*.04);
    }
    for(let i=1;i<=3;i++){
      const v=ramp(u,i/3-.022,i/3+.13),cx=sin(tau*i/3)*.72;
      if(u>=i/3-.022){fringe(a,i===3?ramp(t,.825,1):v,cx,.12,r*i/3,11,1.7,1.3);hit(i,cx,r*i/3,1.65);}
    }
  }),
  fire('matchbook','Matchbook Requiem','A folded book of matches opens. Five match heads ignite from left to right.','zone',17,3.3,2.45,(a,t,r,hit)=>{
    const open=ease(t/.28);
    a.mark('matchshell',0,0,.23,.38,4.2,.42,1.4);
    // The opened paper cover falls behind the sticks; the operator always
    // sees their silhouettes and the white-hot tip walking along the row.
    a.mark('slab',0,0,.25+.82*(1-open),.92+open*.74,4.12,.12,1.7,-(1-open)*1.2);
    for(let j=0;j<9;j++)a.mark('slab',1,(j-4)*.39,.23,1.68,.13,.06,1.01,0,.32);
    for(let i=0;i<5;i++){
      const s=i-2, tilt=s*.22*open, x=s*.58, xx=x+sin(tilt)*1.81;
      const p=ramp(t,.25+i*.105,.49+i*.105),burn=ramp(t,.37+i*.105,.68+i*.074);
      const y=.64+(2.06-.64*burn)*open-.14*Math.abs(s), flame=arch(p);
      a.link(1,x,.35,0,xx,y,0,.155);
      a.mark('lens',p>.05?2:0,xx,y,0,.39,.55,.35,0,0,-tilt);
      a.fields.flame(xx,0,y-.18,.93*flame,2.27*flame,tilt,i);
      if(t>.26+i*.105&&t<.41+i*.105)hit(i,xx,0,1.26);
      if(burn>.05)fringe(a,burn,xx,y,0,5,.79,.75);
    }
  }),
  fire('chimneycoil','Chimney Swift','A swift made of coal and flame banks down the lane, then dives beak first.','line',21,2.2,1.95,(a,t,r,hit)=>{
    const u=ease(ramp(t,.05,.8)),z=u*r,x=sin(tau*u)*1.7,y=.42+2.4*arch(u)+.82*(1-u),wing=sin(u*tau*3.5);
    const bank=.52*cos(u*tau),dive=ramp(t,.6,.79);
    // The swift folds its wings in the dive and burns away on contact.
    const wingSize=1-.91*ease(ramp(t,.70,.83));
    if(t<.84){
    a.mark('lens',0,x,y,z,.8,.69,2.09,dive*.9,0,bank);
    a.mark('lens',1,x,y+.23,z+.75,.67,.61,.84,dive*.76);
    a.mark('tooth',2,x,y+.18,z+1.17,.26,.52,.25,Math.PI/2+dive*.65);
    for(const s of [-1,1]){
      const roll=s*wing*.63+bank;
      a.mark(s<0?'wingLeft':'wingRight',1,x+s*.17,y+.17,z+.17,wingSize,.95*wingSize,1.45*wingSize,.83+dive*.42,0,roll);
      a.link(2,x+s*.22,y+.23,z+.42,x+s*.91*wingSize,y+.49+sin(roll)*s*.68,z+.33,.075);
      a.mark('pebble',0,x+s*.25,y+.25,z+.92,.105,.105,.09);
      a.link(1,x+s*.12,y,z-.66,x+s*.36,y-.09,z-1.44,.13);
    }
    }
    // Airflow strips incandescent flecks from the two forked tail feathers.
    for(let j=0;j<8;j++){
      const p=j/8,prev=Math.max(0,u-.1*p);
      a.mark('pebble',j%3?1:2,sin(tau*prev)*1.7+sin(j*3)*p*.32,.36+2.4*arch(prev)+.82*(1-prev),r*prev-1.18,.17*(1-p),.15*(1-p),.38*(1-p));
    }
    if(t>.7){const p=ramp(t,.71,1);fringe(a,p,x,.14,r,19,2.3,1.85);if(t>.76)hit(0,0,r,2.2);}
  }),
  fire('slagladle','Slag Ladle','A foundry ladle tips a glowing stream across the marked basin.','zone',19,3.3,2.35,(a,t,r,hit)=>{
    const tip=ease(ramp(t,.18,.65)),k=ramp(t,.31,.82);
    a.link(0,-3.3,3.7,-.5,-.85,2.8,-.5,.23);
    a.mark('crucible',0,-1.07,2.68,-.5,1.7,1.1,1.48,0,0,-tip*1.15);
    a.mark('ring',1,-.97,2.96,-.5,1.53,1.42,1,Math.PI/2,0,-tip*.94);
    // A continuous hot ribbon connects the lip to the basin as the ladle tips.
    if(t>.27&&t<.92){
      const flow=arch(ramp(t,.27,.92));
      for(let i=0;i<10;i++){
        const v=i/10,w=(i+1)/10,span=.75+k*2.7;
        a.link(i%3?1:2,-.66+v*span,2.86-2.72*v*v,-.5,-.66+w*span,2.86-2.72*w*w,-.5,.09+.17*flow);
      }
    }
    for(let i=0;i<12;i++){
      const p=(t*2.45+i/12)%1,reach=k*2.7;
      const x=-.66+p*(.75+reach),y=2.86-2.72*p*p;
      const size=.06+arch(ramp(t,.23,.92))*.33;
      a.mark('lens',i%4?1:2,x,y,-.5,size,size*(1+p),size);
    }
    const x=.1+2.7*k;
    a.mark('lens',1,-.28+1.32*k,.09,-.5,.13+3.4*k,.16,.14+1.35*k);
    if(t>.32&&t<.87)hit(0,x,-.5,1.08);
  }),
];
