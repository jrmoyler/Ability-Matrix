import {at,cos,gem,group,loop,orb,palette,phase,pi,plaque,revolve,series,show,sin,smooth,spell,TAU,window,wire} from './workshop.js';

const brass=()=>palette('sound','#68492f','#dcb967','#fffbc3',.75);
export const sound=[
  spell('hammered-interval','Hammered Interval','sound','A dulcimer lays four strings across the marked ground. Its mallets alternate from bass to treble.','#ffd68d','zone',16,3.3,2.85,
    root=>{
      const m=brass(),stand=group(root);
      const board=at(plaque(stand,m[0],[[-2.96,-1.55],[-1.78,1.57],[1.78,1.57],[2.96,-1.55]],.22),0,.19,0);
      board.rotation.x=pi/2;
      for(const side of [-1,1]){
        const rosette=at(loop(stand,m[1],.37,.052),side*1.08,.338,-.02);
        for(let j=0;j<3;j++){
          const a=j*pi/3,petal=at(loop(stand,m[1],.25,.025),side*1.08,.345,-.02);
          petal.rotation.y=a;petal.scale.z=.39;
        }
        wire(stand,m[1],[[side*2.76,.36,-1.36],[side*2.41,.36,-.45],[side*1.64,.36,1.39]],.045);
      }
      for(const s of [-1,1])wire(stand,m[0],[[s*3.02,.14,-1.65],[s*2.7,.38,-.86],[s*1.75,.38,1.55]],.13);
      const strings=series(4,i=>{const w=2.7-i*.3,z=-1.2+i*.8;return wire(stand,m[2],[[-w,.39,z],[0,.41,z],[w,.39,z]],.06);});
      const hammers=[-1,1].map(s=>{
        const p=group(stand);wire(p,m[0],[[0,0,0],[s*.38,.28,0],[s*.84,.03,0]],.075);
        orb(p,m[1],s*.86,.04,0,.26,.19,.21);return p;
      });
      return {stand,strings,hammers};
    },
    ({stand,strings,hammers},t,L,strike)=>{
      show(stand,window(t,0,1));
      strings.forEach((w,i)=>{
        const due=.19+i*.16,v=phase(t,due,due+.17);
        w.position.y=.21*sin(v*TAU*3)*(1-v);const z=-1.2+i*.8;
        if(t>=due&&t<due+.06)for(let k=-2;k<=2;k++)strike('note'+i,k*(2.7-i*.3)/2,z,.77);
      });
      hammers.forEach((h,j)=>{
        const i=t<.42+j*.1?j:j+2,due=.19+i*.16,s=j*2-1;
        const lift=Math.min(1,Math.abs(t-due)*7);
        at(h,s*(2.55-.23*i),.36+lift*.78,-1.2+i*.8);h.rotation.z=-s*(.15+lift*.62);
      });
    }
  ),
  spell('bent-note','Bent Note','sound','A brass horn throws a bowed note off-axis before it bends back to the selected point.','#e7cd7d','line',19,1.4,2.15,
    root=>{
      const m=brass(),horn=group(root),voice=group(root);
      const bell=revolve(horn,m[1],[[.10,-.6],[.14,-.12],[.26,.19],[.54,.44],[.79,.51],[.78,.57],[.55,.51],[.23,.27],[.1,-.3]],20);bell.rotation.x=pi/2;
      wire(horn,m[0],[[0,0,-.58],[.24,-.32,-.95],[.49,-.08,-1.15],[.13,.32,-1.02],[-.18,.36,-.8]],.12);
      for(let i=0;i<3;i++){const c=loop(voice,m[i===1?2:1],.78-i*.13,.063,pi*.13,pi*1.87);c.rotation.x=pi/2; c.position.z=-i*.28;}
      return {horn,voice};
    },
    ({horn,voice},t,L,strike)=>{
      const u=phase(t,.18,.84),x=3.08*sin(pi*u)**2,z=L*u;
      at(horn,0,.92,.9);horn.rotation.y=.28;show(horn,window(t,0,.58));
      at(voice,x,.87+.32*sin(u*TAU),z);
      voice.rotation.y=Math.atan2(3.08*pi*sin(2*pi*u),L);voice.rotation.z=.9*u;
      show(voice,(.65+.55*sin(pi*u))*window(t,.13,1));
      if(t>.18&&t<.87)strike('bend',x,z,1.3);
    }
  ),
  spell('pedal-reeds','Pedal Reeds','sound','Organ pipes surface at five distinct stops down the lane and speak a broken chord.','#e7f8a2','line',17,1.5,2.55,
    root=>{
      const m=palette('sound','#455c56','#bfcf78','#fff6ba',.61);
      return series(5,(i)=>{
        const bank=group(root);
        for(let j=0;j<3;j++){
          const h=1.04+j*.59+i*.12,x=(j-1)*.56;
          at(revolve(bank,m[j%2],[[.1,0],[.21,.22],[.20,h],[.25,h+.08],[.15,h+.08],[.14,h-.14]],12),x,0,0);
          for(const face of [-1,1]){
            at(plaque(bank,m[0],[[-.125,0],[-.125,.17],[0,.26],[.125,.17],[.125,0]],.045),x,h*.6,face*.196);
            wire(bank,m[1],[[x-.13,h*.61,face*.21],[x,h*.61+.13,face*.24],[x+.13,h*.61,face*.21]],.035);
          }
          at(loop(bank,m[2],.212,.036),x,h-.095,0);
          at(loop(bank,m[1],.205,.038),x,.24,0);
        }
        at(plaque(bank,m[0],[[-.91,-.2],[-.81,.30],[.80,.30],[.92,-.2]],.50),0,.24,0);
        wire(bank,m[1],[[-.72,.12,-.31],[-.75,.39,-.3],[.74,.39,-.30],[.72,.12,-.31]],.054);
        const lip=group(bank);
        for(let j=0;j<3;j++){
          const w=at(loop(lip,m[j===2?1:2],.20,.030,pi*.10,pi*1.8), (j-1)*.56,1.05+j*.59+i*.12,0);
          w.rotation.y=j*.65;
        }
        return {bank,lip};
      });
    },
    (r,t,L,strike)=>r.forEach(({bank,lip},i)=>{
      const order=[0,2,1,4,3],due=.15+order[i]*.145,v=phase(t,due,due+.22),x=(i%2?1:-1)*.65,z=(i+1)*L/5;
      at(bank,x,0,z);show(bank,window(t,Math.max(0,due-.13),due+.29)); bank.scale.y*=.25+.75*smooth(phase(t,due-.105,due));
      lip.scale.set(1+.18*v,1,1+.45*v);lip.position.y=.06+.56*v;
      if(t>=due&&t<due+.13)strike('stop'+i,x,z,1.55);
    })
  ),
  spell('skin-and-rim','Skin and Rim','sound','A bronze drum strikes the center, then its rim throws the reply in a circle.','#f8cf89','zone',18,3.2,2.4,
    root=>{
      const m=brass(),p=group(root);
      revolve(p,m[0],[[.08,.1],[.73,.24],[1.11,.61],[1.22,1.1],[1.18,1.2],[.01,1.2]],20);
      const head=group(p,0,1.20,0);
      const vellum=revolve(head,m[1],[[.008,.055],[.55,.048],[1.13,.03]],30);
      at(loop(head,m[2],1.13,.055),0,.05,0);
      const mallet=group(p,0,1.76,-.95);
      wire(mallet,m[0],[[0,.28,-.69],[0,.13,.10],[0,0,.88]],.09);
      orb(mallet,m[1],0,-.05,1.04,.25,.24,.26);
      for(let k=0;k<3;k++)at(loop(head,m[0],.31+.21*k,.021),0,.075,0);
      const rods=series(10,(i,a)=>{
        const s=group(p);s.rotation.y=a;wire(s,m[1],[[.82,.33,0],[.91,.45,0],[1.16,1.18,0]],.046);
        return at(orb(s,m[2],0,0,0,.105),1.17,1.25,0);
      });
      return {p,head,rods,mallet,roll:series(2,()=>loop(root,m[2],1,.073))};
    },
    ({p,head,rods,mallet,roll},t,L,strike)=>{
      show(p,window(t,0,.96));const pulse=phase(t,.25,.44);
      mallet.rotation.x=-.33+.75*sin(pi*phase(t,.10,.39)); show(mallet,window(t,.015,.52));head.scale.setScalar(1+.07*sin(pulse*pi*3));p.scale.y*=1-.18*sin(pulse*pi*2)*(1-pulse);
      rods.forEach((o,i)=>o.position.y=1.25+.16*sin((t*8+i*.37)*pi));
      if(t>.25&&t<.31)strike('skin',0,0,1.45);
      roll.forEach((o,i)=>{
        const due=.49+i*.17,v=phase(t,due,due+.24),r=1.05+2.05*v;
        at(o,0,.24+.26*sin(v*pi),0);show(o,r*window(t,due-.06,due+.34));
        if(t>due&&t<due+.24)for(let j=0;j<14;j++)strike('rim'+i,r*cos(j*TAU/14),r*sin(j*TAU/14),.78);
      });
    }
  ),
  spell('rest-scissors','Rest Scissors','sound','Two engraved blades close on crossing diagonals, opening a short silence before the second clap.','#e2fff6','zone',16,3.2,2.2,
    root=>{
      const m=palette('sound','#364d60','#9cd1cf','#efffe7',.7);
      const pair=[-1,1].map(s=>{
        const blade=group(root);
        const edge=plaque(blade,m[1],[[-.15,-1],[.21,-.8],[.34,.55],[.23,2.26],[-.07,3.12],[-.29,1.40]],.18);
        edge.rotation.x=pi/2;
        const grip=at(loop(blade,m[1],.61,.126),0,0,-1.42);
        grip.scale.x=.79;
        at(loop(blade,m[0],.47,.065),0,.055,-1.42).scale.x=.78;
        wire(blade,m[1],[[s*.41,0,-1.63],[s*.73,.05,-1.87],[s*.78,.09,-2.08]],.095);
        at(gem(blade,m[2],.24,.31),0,.15,-.14);
        for(let j=0;j<4;j++)wire(blade,m[0],[[-.15,.13,.48+j*.31],[.11,.13,.61+j*.31]],.036);
        return blade;
      });
      const echoes=series(2,i=>{
        const echo=group(root);
        for(const side of [-1,1]){
          wire(echo,m[i?1:2],[[0,.28,.20],[side*.56,.63,.43],[side*.96,.31,.53],[side*1.32,.71,.43],[side*1.77,.42,.18]],.055);
        }
        return echo;
      });
      return {pair,echoes};
    },
    ({pair,echoes},t,L,strike)=>{
      echoes.forEach((e,j)=>{
        const due=j?.76:.31,v=phase(t,due,due+.17);
        at(e,0,.48+v*.48,1.5);show(e,window(t,due-.035,due+.20)*(.35+v));
      });
      pair.forEach((p,i)=>{
      const sign=i*2-1,close=smooth(phase(t,.2,.34))-smooth(phase(t,.4,.66))+smooth(phase(t,.69,.78));
      const a=sign*(.91-.82*close);at(p,0,1.13+i*.14,-.55);p.rotation.set(-.24,a,0,'YXZ');show(p,window(t,0,.99));
      if((t>.24&&t<.35)||(t>.71&&t<.81))for(let j=0;j<5;j++){
        const d=j*.65;strike(t<.5?'clap':'encore',sin(a)*d,cos(a)*d-.55,.78);
      }
      });
    }
  )
];
