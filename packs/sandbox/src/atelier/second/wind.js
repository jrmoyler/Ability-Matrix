import {at,cos,gem,group,loop,orb,palette,phase,pi,plaque,series,sheet,show,sin,smooth,spell,TAU,window,wire} from './workshop.js';

const silk=()=>palette('wind','#32686f','#98e2d0','#efffe2',.24);
function pennon(p,m,length,width,hand=1) {
  return sheet(p,m,u=>{
    const x=hand*(.22*sin(u*TAU)+u*u*.45),z=-u*length;
    return [[x,.12*sin(u*pi),z],[x+.1,width*(1-u*.84)+.23*sin(u*pi),z+.12*sin(u*pi)]];
  });
}
export const wind=[
  spell('swallowtail-tack','Swallowtail Tack','wind','A fork-tailed kite cuts three hard tacks before diving onto the aim point.','#82ead3','line',20,1.4,2.25,
    root=>{
      const m=silk(),p=group(root);
      for(const s of [-1,1]){
        // Two bowed cloth panels meet along a raised spar. The contrasting
        // insert and stitched hems stay legible from above and below.
        sheet(p,m[1],u=>{
          const x=s*1.25*u;
          return [[x,.13*sin(pi*u),1.21-1.68*u],[x,.24*sin(pi*u),-.59+.12*u]];
        });
        sheet(p,m[0],u=>{
          const x=s*(.11+.89*u);
          return [[x,.16+.14*sin(pi*u),.86-1.23*u],[x,.22+.13*sin(pi*u),.61-1.04*u]];
        });
        wire(p,m[0],[[0,.07,1.2],[s*.59,.24,.38],[s*1.24,.035,-.49]],.049);
        wire(p,m[2],[[s*.06,.10,-.49],[s*.58,.24,-.02],[s*.98,.14,-.31]],.032);
        const fork=at(pennon(p,m[1],1.67,.30,s),s*.32,0,-.42);
        fork.rotation.z=s*.24;
      }
      at(gem(p,m[0],.14,.92),0,.13,.06).rotation.x=pi/2;
      const curls=series(4,(i)=>{
        const g=group(root),h=group(g);
        sheet(h,m[i%2?1:0],u=>{
          const a=.2+u*1.8,r=.6+.9*u;
          return [[r*cos(a),.16+.43*sin(pi*u),r*sin(a)],[r*cos(a),.17+.69*sin(pi*u),r*sin(a)]];
        });
        wire(h,m[2],[[.6,.15,.12],[.66,.56,.64],[.14,.71,1.13],[-.62,.18,1.36]],.031);
        return g;
      });
      return {p,curls};
    },
    ({p,curls},t,L,strike)=>{
      const u=phase(t,.08,.83),way=[0,-2.3,2.3,-1.25,0],seg=Math.min(3,Math.floor(u*4)),v=u*4-seg;
      const x=way[seg]+(way[seg+1]-way[seg])*smooth(v);
      at(p,x,1.18+.65*sin(pi*u)-.89*phase(t,.75,.88),L*u);p.rotation.set(-.15+.65*phase(t,.72,.9),Math.atan2((way[seg+1]-way[seg])*6*v*(1-v),L/4),.26*cos(u*3*pi));
      show(p,window(t,0,.92));if(t>.08&&t<.85)strike('tack'+seg,x,L*u,1.16);
      curls.forEach((o,i)=>{
        const v=phase(t,.76,.99);
        at(o,0,.05,L);o.rotation.y=i*pi/2+v*.85;
        show(o,window(t,.75,1)*(.32+1.48*v));
      });
      if(t>.83&&t<.90)strike('landfall',0,L,1.5);
    }
  ),
  spell('sirocco-bellows','Sirocco Bellows','wind','Pleated sails squeeze shut and expel three widening pressure fronts.','#e5f5be','line',16,2.4,2.7,
    root=>{
      const m=palette('wind','#65745b','#c3d5a0','#fbf7cd',.28),sails=group(root,0,1.15,.5);
      // The bellows sits at an angle to the firing line so that the opening
      // seam between each accordion fold stays visible behind the caster.
      sails.rotation.y=-.86;
      sails.position.x=-1.02;
      for(let i=0;i<9;i++){
        const r=i%2===0?.86:1.14, next=i%2===0?1.14:.86;
        const rib=at(loop(sails,m[i%2?1:0],r,.053),0,0,i*.26);rib.rotation.x=pi/2;
        sheet(sails,m[i%2?1:0],u=>{
          const a=u*TAU;
          return [[r*cos(a),r*sin(a),i*.26],[next*cos(a),next*sin(a),(i+1)*.26]];
        });
      }
      for(const s of [-1,1]){
        wire(sails,m[0],[[s*.87,-.40,-.06],[s*1.02,-.41,-.45],[s*1.03,.38,-.44],[s*.86,.43,0]],.10);
        wire(sails,m[1],[[s*.8,0,2.18],[s*.85,.29,2.34],[s*.48,.13,2.64]],.09);
      }
      return {sails,waves:series(3,i=>{
        const p=group(root);
        for(const side of [-1,1]){
          wire(p,m[side===1?1:2],[[0,.8,.8],[side*.8,1,.51],[side*1.78,.48,-.16],[side*2.16,.15,-.65]],.07);
          sheet(p,m[1],u=>{
            const x=side*(.18+u*1.96),y=.24+.57*sin((u+.12)*pi),z=.64-1.20*u*u;
            return [[x,y,z],[x,y-.28*sin(pi*u),z-.34*sin(pi*u)]];
          });
        }
        return p;
      })};
    },
    ({sails,waves},t,L,strike)=>{
      const breath=sin(phase(t,.08,.68)*3*pi)**2;show(sails,window(t,0,.84));sails.scale.z*=.45+.95*breath;
      waves.forEach((p,i)=>{
        const due=.15+i*.19,v=phase(t,due,due+.40),z=L*v;
        at(p,0,.06,z);show(p,window(t,due,due+.43)*(.46+.74*v));
        if(t>due&&t<due+.4)strike('gust'+i,0,z,.64+1.9*v);
      });
    }
  ),
  spell('eyewall-iris','Eyewall Iris','wind','Curved pressure vanes close an annulus inward and leave its eye clear until the final snap.','#a6f6ec','zone',18,3.5,2.25,
    root=>{
      const m=silk();
      return series(7,(i,a)=>{
        const vane=group(root);
        sheet(vane,m[1],u=>{const x=1.05*u,z=.78*sin(u*pi);return [[x,.26+1.22*(1-u),z],[x-.63*sin(pi*u),.12,z+.16]];});
        wire(vane,m[2],[[0,1.48,0],[.44,.94,.72],[1.05,.26,0]],.05);
        at(pennon(vane,m[0],1.12,.23),0,.33,0);return vane;
      });
    },
    (vanes,t,L,strike)=>vanes.forEach((p,i)=>{
      const u=smooth(phase(t,.15,.8)),a=i*TAU/7+u*1.95,r=3.35*(1-u)+.16;
      const x=r*cos(a),z=r*sin(a);at(p,x,.15+.09*sin(t*pi*3),z);p.rotation.y=-a+.75;show(p,window(t,0,1));
      if(t>.15&&t<.85)strike('eyewall',x,z,.95);
    })
  ),
  spell('leeward-ladder','Leeward Ladder','wind','Five steps of compressed air climb the lane, then collapse in reverse order.','#c9ead3','line',16,1.85,2.85,
    root=>{
      const m=silk();
      return series(5,i=>{
        const tread=group(root);
        sheet(tread,m[1],u=>{const x=3.2*u-1.6,w=sin(pi*u);return [[x,.46*w,-.58*w],[x,.04*w,.64*w]];});
        wire(tread,m[2],[[-1.6,0,0],[-.68,.28,-.24],[.68,.28,-.24],[1.6,0,0]],.05);
        for(const side of [-1,1]){
          at(pennon(tread,m[0],1.16,.38,side),side*.92,0,.05);
          wire(tread,m[0],[[side*1.22,.11,0],[side*1.05,.28,-.18],[side*.82,.38,-.31]],.042);
        }
        return tread;
      });
    },
    (steps,t,L,strike)=>steps.forEach((p,i)=>{
      const a=.06+i*.10,b=.62+(4-i)*.063,z=L*(i+1)/5;
      at(p,0,.12+(1+i*.27)*smooth(phase(t,a,a+.15))*(1-smooth(phase(t,b,b+.09))),z);
      p.rotation.z=.13*cos(t*6+i);show(p,window(t,a,b+.17));
      if(t>a+.045&&t<a+.1)strike('lift'+i,0,z,1.75);
      if(t>b+.055&&t<b+.11)strike('step'+i,0,z,1.75);
    })
  ),
  spell('dustwing-migration','Dustwing Migration','wind','A flock of paper-thin wings spirals outward from the mark and folds back onto its roost.','#ffe7aa','zone',18,3.5,2.65,
    root=>{
      const m=palette('wind','#716343','#eac68b','#fff3cb',.18);
      return series(8,(i)=>{
        const bird=group(root);
        const wings=[-1,1].map(s=>plaque(bird,m[(i+(s+1)/2)%2],[[0,0],[s*.38,.49],[s*.88,.4],[s*.59,.16],[s*.15,-.13]],.05));
        const breast=gem(bird,m[2],.1,.52);breast.rotation.x=pi/2;return {bird,wings};
      });
    },
    (flock,t,L,strike)=>flock.forEach(({bird,wings},i)=>{
      const u=phase(t,i*.016,.87),a=i*TAU/8+u*3.3,r=.15+3.1*sin(pi*u),x=r*cos(a),z=r*sin(a);
      at(bird,x,.52+1.35*sin(u*pi)+.18*sin(u*TAU*3+i),z);bird.rotation.y=-a+pi/2-u*pi;
      wings.forEach((w,j)=>w.rotation.y=(j*2-1)*.62*sin(u*TAU*6+i));show(bird,window(t,i*.016,.98));
      if(u>.12&&u<.96)strike(u<.5?'outwind':'homewind',x,z,.74);
    })
  )
];
