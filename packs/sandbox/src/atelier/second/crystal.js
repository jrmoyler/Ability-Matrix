import {field,drawField,stream} from './fields.js';
import {at,blades,clamp,cos,gem,group,loop,palette,phase,pi,plaque,revolve,series,show,sin,smooth,spell,TAU,window,wire} from './workshop.js';

const crown=()=>palette('crystal','#553883','#ca87ff','#faf0ff',.64);
const kunzite=()=>palette('crystal','#742e58','#ffa4c5','#fff1c8',.52);

export const crystal=[
  spell('cleavage-keel','Cleavage Keel','crystal','Two crystal runners shear apart, then cross again at the end of the lane.','#d6a9ff','line',19,1.2,2.15,
    root=>{
      const m=crown();
      const glaze=m[1];glaze.transparent=true;glaze.opacity=.56;glaze.depthWrite=false;
      return [-1,1].map(side=>{
        const runner=group(root);
        const fin=plaque(runner,glaze,[[-1.25,0],[-.72,.5],[.25,1.05],[1.12,.33],[1.5,-.1],[.1,-.23]],.38);
        fin.rotation.y=pi/2;
        const hull=at(gem(runner,m[1],.43,2.82,.40,7),0,.23,.04);
        hull.rotation.x=pi/2;
        const core=at(gem(runner,m[0],.21,2.56,.18,5),0,.27,0);
        core.rotation.x=pi/2;
        for(let j=0;j<3;j++){
          const seam=at(gem(runner,m[2],.07,.92),0,.33+j*.10,-.55+j*.42);
          seam.rotation.z=.32*side;seam.rotation.x=.48;
        }
        for(const flank of [-1,1]){
          const cheek=at(plaque(runner,m[1],[[-.86,.18],[-.28,.71],[.22,.82],[.61,.43],[-.18,.24]],.055),flank*.235,0,0);
          cheek.rotation.y=pi/2;
          wire(runner,m[2],[[flank*.21,.36,.93],[flank*.24,.59,.44],[flank*.23,.81,-.04]],.035);
        }
        for(let j=0;j<4;j++){
          const splint=at(gem(runner,m[j===2?2:1],.18,.75-j*.09),side*(.16+j*.07),.32,-.8+j*.32);
          splint.rotation.x=.55;
        }
        wire(runner,m[2],[[0,.08,-1.3],[0,.05,-.1],[0,.18,1.25]],.035);
        return {runner,groove:field(root,'cleavage','#d7adfa')};
      });
    },
    (r,t,L,strike)=>r.forEach(({runner:o,groove},i)=>{
      const sign=i*2-1,u=smooth(phase(t,.09,.88)),x=sign*2.45*sin(pi*u);
      at(o,x,.20+.38*sin(pi*u),L*u); o.rotation.y=sign*.44*cos(pi*u); show(o,window(t,0,1));
      drawField(groove,x,L*u-1,.88,1.62,t,window(t,.07,.98)*.68);
      if(t>=.09&&t<=.9)strike('keel'+i,x,L*u,.93);
    })
  ),
  spell('amethyst-carillon','Amethyst Carillon','crystal','A hanging cluster tolls from the center outward in three hexagonal courses.','#cd8cff','zone',18,3.6,2.9,
    root=>{
      const m=crown(), axis=group(root);
      at(gem(axis,m[1],.47,2.2),0,2.52,0);
      at(revolve(axis,m[0],[[.08,-.2],[.39,-.14],[.61,.07],[.36,.32],[.08,.42]],6),0,3.31,0);
      at(loop(axis,m[1],.49,.051),0,3.46,0);
      return {axis,score:field(root,'sounding','#c5b8ff'),courses:series(3,(i)=>{
        const course=group(root),r=.62+i*1.18;
        series(6,(j,a)=>{
          const p=group(course,r*cos(a),0,r*sin(a));
          const tip=at(gem(p,m[(i+j)%3],.24+.04*i,1.1+.3*i),0,.64+i*.13,0);
          tip.rotation.z=.24*cos(a); tip.rotation.x=-.24*sin(a);
          const h=1.18+i*.26;
          at(revolve(p,m[0],[[.04,0],[.18,.08],[.28,.18],[.14,.31],[.04,.36]],6),0,h,0);
          wire(p,m[1],[[0,h+.30,0],[0,h+.67,0],[-.18*cos(a),h+.80,-.18*sin(a)]],.035);
          wire(p,m[0],[[0,h+.69,0],[-r*cos(a)*.36,h+.84,-r*sin(a)*.36],[-r*cos(a)*.65,h+1.05,-r*sin(a)*.65]],.052);
        });
        return course;
      })};
    },
    ({axis,courses,score},t,L,strike)=>{
      drawField(score,0,0,3.8,3.8,t,window(t,.12,.98)*.56);
      at(axis,0,.32*cos(t*TAU*3),0);axis.rotation.y=t*4;show(axis,window(t,0,.93));
      courses.forEach((o,i)=>{
        const due=.24+i*.21,v=phase(t,due,due+.27),r=.62+i*1.18;
        at(o,0,.8*(1-phase(t,.02,due))+.25*sin(v*pi),0);
        show(o,window(t,i*.045,due+.31)); o.rotation.y=.18*(1-phase(t,.04,due));o.rotation.x=.11*sin(v*TAU)*(1-v);
        if(t>=due&&t<due+.07)for(let j=0;j<6;j++)strike('course'+i,r*cos(j*TAU/6),r*sin(j*TAU/6),.84);
      });
    }
  ),
  spell('tourmaline-suture','Tourmaline Suture','crystal','Rose needles stitch alternating sides of the lane and cinch its center on the last pull.','#ff9fca','line',17,1.4,2.45,
    root=>{
      const m=kunzite();
      return series(7,i=>{
        const piercer=group(root),s=i%2?1:-1;
        const steel=group(piercer);steel.rotation.z=s*.54;
        at(gem(steel,m[0],.22,1.39,.21,7),0,-.35,0);
        at(gem(steel,m[1],.13,.86,0,6),0,-.98,0);
        const eye=at(loop(steel,m[1],.32,.11),0,.54,0);
        eye.rotation.x=pi/2;eye.scale.z=1.35;
        for(const y of [-.61,-.43,.20]){
          at(revolve(steel,m[2],[[.08,-.074],[.21,-.04],[.23,.05],[.12,.08]],7),0,y,0);
        }
        at(gem(steel,m[1],.13,.55),0,1.05,0);
        const thread=group(root);
        for(const side of [-1,1]){
          wire(thread,m[side===1?1:0],[[s*1.20,.63,0],[s*.61,.90,.18],[side*.19,.99,.51],[-s*.79,.70,.82],[-s*1.20,.52,1]],.072);
          stream(thread,u=>[s*1.2*(1-2*u)+side*.16*sin(pi*u),.67+.47*sin(pi*u),u],.18,'#ffb7d5',1.6);
        }
        return {piercer,thread};
      });
    },
    (joints,t,L,strike)=>joints.forEach(({piercer,thread},i)=>{
      const due=.12+i*.087,s=i%2?1:-1,z=(i+1)*L/8,r=phase(t,due-.11,due+.04);
      const tension=smooth(phase(t,.68,.81)),rebound=sin(pi*phase(t,.81,.95));
      at(piercer,s*(1.56-.36*r+.39*rebound),2.74-1.76*smooth(r)+.55*rebound,z);
      show(piercer,window(t,Math.max(0,due-.12),.98));
      at(thread,0,.32*rebound,z);
      thread.visible=i<6&&t>due&&t<.95;
      thread.scale.set(1-.84*tension+.19*rebound,1-.46*tension+.52*rebound,(L/8)*Math.max(.002,smooth(phase(t,due,due+.09))));
      if(t>=due&&t<due+.07)strike('pin'+i,s*1.2,z,1.05);
      if(t>.77&&t<.86)strike('cinch',0,z,1.4);
    })
  ),
  spell('beryl-escapement','Beryl Escapement','crystal','Two toothed emerald wheels interlock and grind across the marked ground in opposite directions.','#81efd0','zone',16,3,2.3,
    root=>{
      const m=palette('crystal','#12585a','#58d6a7','#d2ffe1',.65);
      return [-1,1].map(s=>{
        const wheel=group(root);
        at(loop(wheel,m[0],.98,.19),0,.2,0);
        at(loop(wheel,m[2],.91,.045),0,.38,0);
        blades(wheel,m[1],8,[[.74,0],[.88,.42],[1.22,.55],[1.48,.19],[1.23,.02]],.37);
        at(gem(wheel,m[0],.32,.94,0,8),0,.28,0);
        const fragments=series(4,(j,a)=>{
          const wedge=gem(root,m[j%2?1:2],.115,.59+.06*j,.35,5);return {wedge,a:a+s*.38};
        });
        return {wheel,teeth:field(root,'ratchet','#87f9bf'),fragments};
      });
    },
    (w,t,L,strike)=>w.forEach(({wheel:o,teeth,fragments},i)=>{
      const s=i*2-1,u=smooth(phase(t,.18,.84)),x=s*(3.5-6*u);
      at(o,x,.36,s*.83);o.rotation.y=s*(u*TAU*1.35+.16);o.rotation.z=s*.12;
      for(const {wedge,a} of fragments){
        const burst=phase(t,.47,.70),d=.10+1.43*burst;
        at(wedge,d*cos(a),.26+1.46*sin(burst*pi),d*sin(a));
        wedge.rotation.set(s*.7+burst*2,a,.5+burst*s);show(wedge,window(t,.46,.77));
      }
      show(o,window(t,0,1));drawField(teeth,x,s*.83,1.69,1.69,t,window(t,.09,.98)*.72);teeth.mesh.rotation.z=o.rotation.y; if(t>.18&&t<.84)strike('wheel'+i,x,s*.83,1.5);
    })
  ),
  spell('opal-stairwell','Opal Stairwell','crystal','A screw dislocation grows angular crystal terraces around a fixed axis. The final fault drops back through its core.','#ffcbb5','zone',17,3.15,2.75,
    root=>{
      const m=palette('crystal','#674666','#edaaa2','#fff0c5',.51);
      const core=group(root);
      const crown=group(core);
      for(let j=0;j<6;j++){
        const a=j*TAU/6;
        at(gem(crown,m[j%3?0:2],.15,.61),.63*cos(a),.41,.63*sin(a));
      }
      const lip=at(loop(core,m[0],.65,.09),0,.23,0);
      at(loop(lip,m[2],.57,.035),0,.08,0);
      const steps=series(13,i=>{
        const u=i/12,theta=u*TAU*1.32-.55,r=.75+1.66*u;
        const shelf=group(root);
        shelf.rotation.y=-theta;
        // Each terrace has a thick fractured dark body, a colored cap and
        // twin interrupted mineral veins along the exposed downstage edge.
        const inner=.72+.16*u,outer=r+.55;
        const section=[[inner,-inner*.32],[outer*.88,-outer*.36],[outer,-outer*.26],[outer,.09],[outer*.91,outer*.33],[inner,inner*.37],[inner*.96,0]];
        const slab=plaque(shelf,m[i%4===2?1:0],section,.24);
        slab.rotation.x=pi/2;
        const top=at(plaque(shelf,m[1],section,.038),0,.144,0);
        top.rotation.x=pi/2;top.scale.set(.96,.89,1);
        wire(shelf,m[2],[[r-.53,.179,-.15],[r-.25,.179,-.21],[r+.17,.179,-.15]],.033);
        return {shelf,r,theta};
      });
      const splinters=series(6,(i,a)=>{
        const chip=at(gem(root,m[i%2?0:1],.14,.84,0,5),0,0,0);
        return {chip,a};
      });
      return {core,crown,steps,splinters};
    },
    ({core,crown,steps,splinters},t,L,strike)=>{
      const rise=smooth(phase(t,.01,.27)),fall=smooth(phase(t,.73,.91));
      show(core,window(t,0,.99));core.scale.y*=.05+.95*rise-.7*fall;
      crown.rotation.y=.25+t*2.4;
      steps.forEach(({shelf,r,theta},i)=>{
        const due=.10+i*.035,v=smooth(phase(t,due,due+.13)),drop=smooth(phase(t,.69+(12-i)*.014,.78+(12-i)*.014));
        shelf.visible=t>due&&drop<.999;
        shelf.scale.set(Math.max(.01,v),Math.max(.01,1-drop*.86),Math.max(.01,v));
        shelf.position.y=(.17+i*.215)*v*(1-drop)+.07;
        shelf.rotation.y=-theta+drop*.63;shelf.position.x=-.35*drop*cos(theta);shelf.position.z=-.35*drop*sin(theta);
        if(t>due+.07&&t<due+.16)strike('terrace'+i,r*cos(theta),r*sin(theta),.89);
      });
      if(t>.79&&t<.88)strike('fault',0,0,1.26);
      splinters.forEach(({chip,a})=>{
        const v=phase(t,.77,.99);at(chip,cos(a)*(.25+v*1.45),.13+1.28*sin(pi*v),sin(a)*(.25+v*1.45));
        chip.rotation.set(v*1.5,a,v*.85);show(chip,window(t,.75,.995));
      });
    }
  )
];
