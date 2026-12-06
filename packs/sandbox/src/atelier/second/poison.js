import { poisonSurface } from '../surfaces/poison.js';
import {stream} from './fields.js';
import {at,cos,gem,group,loop,orb,palette,phase,pi,plaque,revolve,series,sheet,show,sin,smooth,spell,TAU,window,wire} from './workshop.js';

const gall=()=>palette('poison','#50432b','#a4bd37','#e9fd72',.25);
export const poison=[
  spell('gall-retort','Gall Retort','poison','A crooked retort boils and spits three beads of gall onto successively farther marks.','#c5e650','line',17,1.45,2.8,
    root=>{
      const m=gall(),flask=group(root);
      revolve(flask,m[0],[[.13,.05],[.52,.18],[.74,.61],[.61,1.02],[.27,1.26],[.16,1.4]],18);
      wire(flask,m[1],[[0,1.3,0],[0,1.9,.12],[0,2.08,.47],[0,1.91,.89]],.15);
      at(loop(flask,m[2],.68,.055),0,.74,0);
      return {flask,drops:series(3,i=>{
        const pod=group(root),pool=group(root);
        orb(pod,m[2],0,0,0,.23,.35,.23);
        orb(pod,m[1],0,.34,-.13,.13);
        for(const side of [-1,1])stream(pod,u=>[side*.17*sin(pi*u),.21+.23*sin(pi*u)-u*.91,-.08-.86*u],.18,'#c8fa51',1.8);
        for(let j=0;j<5;j++)orb(pool,m[j%2?0:1],.55*cos(j*TAU/5),.05,.55*sin(j*TAU/5),.63,.085,.52);
        const splash=group(root);
        for(let j=0;j<5;j++){
          const a=j*TAU/5;
          stream(splash,u=>{const r=.21+.58*u;return [r*cos(a),.13+(.61+.18*(j%2))*sin(pi*u),r*sin(a)];},.20,'#c7fc5e',2.2);
          orb(splash,m[j%2?1:2],.72*cos(a),.44+(j%2)*.19,.72*sin(a),.093,.14,.085);
        }
        return {pod,pool,splash};
      })};
    },
    ({flask,drops},t,L,strike)=>{
      at(flask,-.74,0,.95);flask.rotation.y=.35;flask.rotation.x=.07*sin(t*TAU*6);show(flask,window(t,0,.9));
      drops.forEach(({pod,pool,splash},i)=>{
        const start=.15+i*.16,v=phase(t,start,start+.29),z=L*(i+1)/3,x=[-.86,.95,0][i];
        at(pod,-.48*(1-v)+x*v,1.72*(1-v)+1.85*sin(pi*v)+.12,1.55+(z-1.55)*v);
        pod.rotation.x=.36+v*pi*.8;show(pod,window(t,start-.04,start+.33));
        at(pool,x,.025,z);show(pool,window(t,start+.286,.99));
        const impact=phase(t,start+.268,start+.42);
        at(splash,x,.08,z);show(splash,window(t,start+.255,start+.45)*(.57+.63*impact));
        if(t>start+.27&&t<start+.35)strike('droplet'+i,x,z,1.47);
      });
    }
  ),
  spell('adder-fan','Adder Fan','poison','Five enameled fangs open like a folding fan and rake from left to right.','#d7e978','zone',17,3.4,2.2,
    root=>{
      const m=palette('poison','#483246','#a2b44a','#f8e974',.47);
      const hinge=group(root,0,.84,-.78);hinge.rotation.x=-.38;
      at(gem(hinge,m[0],.37,.42,0,8),0,.04,0);
      return series(5,(i)=>{
        const rib=group(hinge);
        const blade=plaque(rib,m[i%2],[[0,.1],[-.14,.77],[-.4,1.55],[-.36,2.2],[-.11,2.96],[.15,3.27],[.13,2.54],[.24,1.65],[.15,.62]],.19);
        blade.rotation.x=pi/2;
        wire(rib,m[2],[[0,.13,.31],[-.14,.13,1.22],[-.21,.13,1.96],[-.06,.13,2.72]],.037);
        for(let j=0;j<4;j++){
          const z=.59+j*.49;
          wire(rib,m[2],[[.12,.15,z-.08],[-.09,.18,z],[-.25,.15,z+.15]],.036);
          orb(rib,m[0],.10,.12,z+.12,.072,.07,.11);
        }
        wire(rib,m[1],[[.04,.09,.16],[.22,.12,.80],[.19,.13,1.41]],.06);
        const drip=at(gem(rib,m[2],.105,.42),.09,-.04,2.94);
        return {rib,drip};
      });
    },
    (r,t,L,strike)=>r.forEach(({rib:p,drip},i)=>{
      const a=.13+i*.075,v=smooth(phase(t,a,a+.18)),angle=-1.14+(.19+i*.53)*v+.25*smooth(phase(t,.59,.83));
      const withdrawal=smooth(phase(t,.71+i*.016,.9+i*.012));
      p.rotation.set(-.08-i*.038-.24*withdrawal,angle+(i-2)*.071*withdrawal,(i-2)*.036,'YXZ');
      p.position.y=i*.075+.21*withdrawal;
      drip.position.y=-.03-.44*sin(pi*phase(t,a+.08,a+.28));
      show(p,window(t,.01*i,.96));
      if(t>a&&t<a+.2)for(let j=0;j<4;j++){const d=.72+j*.77;strike('fang'+i,sin(angle)*d,cos(angle)*d*cos(.38)-.78,.68);}
    })
  ),
  spell('vesper-pomander','Vesper Pomander','poison','A suspended pomander swings over the mark and sheds scented poison in alternating pools.','#e9bc74','zone',18,2.9,2.8,
    root=>{
      const m=palette('poison','#574137','#d7a153','#d6ed79',.57),pivot=group(root,0,3.7,0);
      // The censer swings from a fixed hook. Its counterweighted arm gives
      // the pendulum a visible origin even at the two ends of the swing.
      const stand=group(root);
      at(revolve(stand,m[0],[[.52,0],[.51,.12],[.27,.24],[.18,.40]],12),0,0,-1.38);
      wire(stand,m[1],[[0,.29,-1.38],[0,2.72,-1.38],[0,3.41,-1.23],[0,3.88,-.84],[0,3.93,-.28],[0,3.70,0]],.10);
      wire(stand,m[0],[[0,2.51,-1.38],[0,2.95,-.92],[0,3.45,-.80],[0,3.85,-.72]],.062);
      at(loop(stand,m[1],.15,.032),0,3.72,.005).rotation.y=pi/2;
      wire(pivot,m[1],[[0,0,0],[0,-.8,.03],[0,-1.62,0]],.048);
      const fruit=group(pivot,0,-2.07,0);orb(fruit,m[0],0,0,0,.51,.62,.51);
      series(8,(_,a)=>wire(fruit,m[1],[[0,-.61,0],[.43*cos(a),-.36,.43*sin(a)],[.52*cos(a),.08,.52*sin(a)],[.33*cos(a),.5,.33*sin(a)],[0,.62,0]],.052));
      const pools=series(3,i=>{
        const fog=group(root);
        for(let j=0;j<6;j++)orb(fog,m[j%3===0?2:0],.53*cos(j*TAU/6),.18+(j%2)*.14,.53*sin(j*TAU/6),.47,.29,.44);
        const curls=series(3,(j,a)=>{
          const plume=group(fog,.30*cos(a),0,.30*sin(a));
          stream(plume,v=>{const a2=v*TAU*.92+a,r=.09+.21*v;
            return [cos(a2)*r,.12+1.45*v,r*sin(a2)];
          },.37,'#c2e178',.65);
          sheet(plume,m[j%2?2:1],v=>{
            const angle=v*TAU*.85+a,r=.16+.17*v,w=.045*sin(pi*v);
            const x=cos(angle)*r,z=sin(angle)*r;
            return [[x-w,.12+1.18*v,z],[x+w,.12+1.18*v,z]];
          });
          return plume;
        });
        const pour=group(root);
        stream(pour,u=>[.075*sin(TAU*u),u,.03*cos(u*pi)],.14,'#f1e397',1.7);
        wire(pour,m[1],[[0,0,0],[.055,.32,.02],[-.02,.68,0],[0,1,0]],.029);
        return {fog,curls,pour};
      });
      return {pivot,pools,stand};
    },
    ({pivot,pools,stand},t,L,strike)=>{
      show(stand,window(t,0,.98));
      const swing=phase(t,.08,.8);pivot.rotation.z=.99*cos(swing*TAU);show(pivot,window(t,0,.98));
      pools.forEach(({fog:p,curls,pour},i)=>{
        const due=.08+.36*i,x=i%2?-1.74:1.74;
        const sx=2.35*sin(pivot.rotation.z),sy=3.7-2.35*cos(pivot.rotation.z);
        const dx=sx-x,dy=sy-.20,flow=window(t,due-.015,due+.23);
        at(pour,x,.20,0);pour.visible=flow>.02;pour.rotation.z=-Math.atan2(dx,dy);
        pour.scale.set(Math.max(.002,flow),Math.max(.002,Math.hypot(dx,dy)*flow),1);
        at(p,x,.035+.11*phase(t,due,due+.3),0);show(p,window(t,due,due+.36)*(1+.46*phase(t,due,due+.33)));
        curls.forEach((c,j)=>{c.rotation.y=j+t*3;c.scale.y=.35+phase(t,due,due+.24);});
        if(t>due+.045&&t<due+.29)strike('vapor'+i,x,0,1.58);
      });
    }
  ),
  spell('slug-script','Slug Script','poison','A bright sea slug writes an S of caustic mucus whose spots flare behind it.','#d4ed72','line',16,1.25,3,
    root=>{
      const m=palette('poison','#453846','#a4bf51','#ffb279',.16),slug=group(root);
      orb(slug,m[0],0,.29,0,.48,.27,1.05);orb(slug,m[1],0,.32,.66,.34,.29,.42);
      for(const s of [-1,1]){
        wire(slug,m[2],[[s*.16,.49,.81],[s*.22,.74,.9],[s*.28,.87,1.04]],.059);
        for(let j=0;j<5;j++){
          const plume=at(gem(slug,m[(j%2)+1],.10,.62-j*.05),s*.27,.54,-.75+j*.26);plume.rotation.z=-s*.44;
        }
      }
      const slime=group(root);
      const path=[-1,1].map(side=>sheet(slime,m[side===1?1:0],u=>{
        const mid=1.62*sin(u*TAU),w=.19+.08*sin(pi*u);
        return [[mid+side*.014,.075,u],[mid+side*w,.087,u]];
      },80));
      const rim=sheet(slime,m[1],u=>{
        const edge=1.62*sin(u*TAU)-.24-.035*sin(3*TAU*u);
        return [[edge-.024,.092,u],[edge+.024,.092,u]];
      },80);
      path.push(rim);
      return {slug,slime,path,spots:series(8,i=>{
        const mark=group(root);
        const r=sin(i*4)*.13;
        orb(mark,m[1],r,.12,0,.78,.14,1.21);
        orb(mark,m[0],.43,.1,.55,.48,.11,.78);
        orb(mark,m[1],-.39,.11,-.31,.54,.12,.76);
        wire(mark,m[2],[[-.41,.26,-.46],[-.38,.27,-.12],[-.46,.24,.23]],.065);
        return mark;
      })};
    },
    ({slug,slime,path,spots},t,L,strike)=>{
      const u=smooth(phase(t,.045,.78)),x=1.62*sin(u*TAU);
      const left=Math.max(0,u-.62/L);
      slime.visible=t<.97;slime.scale.set(1,1,L);
      path.forEach(track=>track.geometry.setDrawRange(0,Math.floor(left*80)*6));
      at(slug,x,.08,L*u);slug.rotation.y=Math.atan2(1.62*TAU*cos(u*TAU),L);
      show(slug,window(t,0,.90));if(t>.05&&t<.8)strike('slug',x,L*u,1.03);
      spots.forEach((o,i)=>{
        const d=(i+1)/9,px=1.62*sin(d*TAU),z=d*L,fade=1-smooth(phase(t,.85,1));
        at(o,px,.06,z);o.visible=u>=d&&fade>.005;const swell=(1+.35*sin(pi*phase(t,.76,.94)))*fade;
        o.rotation.y=Math.atan2(1.62*TAU*cos(d*TAU),L);o.scale.set(.34*swell,.20,.42*swell);
        if(t>.8&&t<.87)strike('script',px,z,1.15);
      });
    }
  ),
  spell('bitter-capsule','Bitter Capsule','poison','A seed capsule drills into the mark. Its two halves spring apart and fling a spiral of toxic kernels.','#cde885','zone',17,3.3,2.45,
    root=>{
      const m=gall();
      const halves=[-1,1].map(s=>{
        const half=group(root);
        sheet(half,m[0],u=>{
          const y=2.1*u,r=.64*Math.pow(sin(pi*u),.66);
          return [[0,y,-r],[s*r,y+.02,r*.12]];
        });
        sheet(half,m[1],u=>{
          const y=2.1*u,r=.64*Math.pow(sin(pi*u),.66);
          return [[s*r,y+.02,r*.12],[0,y,r]];
        });
        wire(half,m[2],[[0,0,0],[s*.43,.51,.10],[s*.63,1,.1],[s*.44,1.58,.05],[0,2.08,0]],.044);
        return half;
      });
      return {halves,kernels:series(9,(_,a)=>gem(root,m[a>pi?2:1],.15,.44,.26,5))};
    },
    ({halves,kernels},t,L,strike)=>{
      const drop=smooth(phase(t,.05,.31)),split=smooth(phase(t,.38,.67));
      halves.forEach((h,i)=>{const s=i*2-1;at(h,s*.52*split,(1-drop)*2.28+.12,0);h.rotation.z=-s*1.05*split;show(h,window(t,0,.88));});
      if(t>.29&&t<.34)strike('capsule',0,0,1.2);
      kernels.forEach((o,i)=>{
        const due=.40+i*.027,v=phase(t,due,due+.28),a=i*TAU/9+.85*v,r=.2+2.55*v,x=r*cos(a),z=r*sin(a);
        at(o,x,1.2*(1-v)+.98*sin(pi*v)+.13,z);o.rotation.z=a+v*3;
        show(o,window(t,due-.03,due+.37));
        if(t>due+.19&&t<due+.29)strike('seed'+i,x,z,.92);
      });
    }
  )
// Keep the slug's back and the moving droplets clear of earlier floor splashes.
].map(spell => poisonSurface({...spell,reliefScale:({'slug-script':.29,'gall-retort':.65,'bitter-capsule':.70})[spell.id]}));
