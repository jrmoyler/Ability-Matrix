import { enamel,luminous,piece,joint,plate,hoop,wire,turned,bead,ribbon,motif,tau,ease,breathe } from './forms.js';

const palette=()=>[enamel('#801831','#fd4962'),enamel('#41303f','#a43c52'),luminous('#ff877b')];
const droplet=()=>turned([[0,-.66],[.21,-.44],[.31,-.15],[.29,.09],[.16,.33],[.05,.55],[0,.76]]);
export const bloodSpells=[
  {id:'red-seamstress',label:'Red Seamstress',hint:'A curved needle darts across the lane, pulling a continuous stitch behind it.',cast:'line',range:14,radius:1.35,duration:2.05,
    build(g){
      const [red,iron,glow]=palette(), needle=joint(g), arc=[];
      for(let i=0;i<=12;i++){const a=-1.18+i*.19;arc.push([Math.sin(a)*.94,Math.cos(a)*.84,0]);}
      piece(needle,wire(arc,.115),iron);
      piece(needle,plate([[-.89,.28],[-.52,.85],[.03,1.11],[.68,.75],[.94,.13],[.52,.61],[.01,.82],[-.48,.62]],.095),iron);
      const eye=piece(needle,hoop(.16,.047),glow,-.86,.31);eye.scale.x=.74;
      const thread=motif(g,9,(p,i)=>{const sign=i%2?1:-1;
        const cord=piece(p,wire([[-sign*1.18,0,0],[-sign*.54,.92,.35],[sign*.55,.94,.72],[sign*1.18,0,1]],.115),red);
        const glint=piece(p,wire([[-sign*.55,1.00,.35],[0,1.04,.52],[sign*.43,.98,.7]],.024),glow);
        const knot=piece(p,droplet(),red,sign*1.17,.28,1);knot.scale.set(.69,.56,.69);return p;});
      return {needle,thread};
    },
    update({needle,thread},t,reach,hit){
      const f=ease(.05,.76,t),phase=f*9*Math.PI,x=-1.18*Math.cos(phase);
      needle.position.set(x,.27+Math.abs(Math.sin(phase))*.67,f*reach);needle.rotation.z=Math.sin(phase)*.9;needle.rotation.y=phase*.4;needle.scale.setScalar(breathe(t));
      thread.forEach((p,i)=>{p.position.set(0,.12,i*reach/9);p.scale.set(1,1,reach/9);p.scale.multiplyScalar(ease(i/9,(i+.7)/9,f)*(1-ease(.80,1,t)));});
      if(t>.05&&t<.77)hit('needle',x,f*reach,1.35);
    }},
  {id:'marrow-lamprey',label:'Marrow Lamprey',hint:'A segmented lamprey swims an S-curve and bites at the far end.',cast:'line',range:15,radius:1.3,duration:1.85,
    build(g){
      const [red,iron,glow]=palette(), body=bead(),group=joint(g);
      const chain=motif(group,12,(p,i)=>{const size=.44*(1-i/15);
        const flesh=piece(p,body,i%3?red:iron);flesh.scale.set(size,size*.88,size*1.38);
        if(i>0&&i<9)piece(p,plate([[-.08,0],[.04,.4],[.15,0]],.12),glow,0,size*.66);
        return p;});
      for(let j=0;j<2;j++){
        const whisk=piece(chain[0],wire([[0,0,.21],[(j?1:-1)*.42,.20,.32],[(j?1:-1)*.72,.07,.62],[(j?1:-1)*.79,-.17,.7]],.074),red);
      }
      const lip=piece(chain[0],hoop(.42,.085),red,0,0,.42);
      for(let j=0;j<9;j++){const a=tau*j/9;const fang=piece(lip,plate([[-.05,0],[.05,0],[0,-.15]],.04),glow,.31*Math.sin(a),.31*Math.cos(a),.06);fang.rotation.z=-a;}
      return {group,chain};
    },
    update({group,chain},t,reach,hit){
      const f=ease(.04,.78,t);
      const path=u=>Math.sin(u*tau*1.1)*1.35*Math.sin(Math.PI*Math.min(1,Math.max(0,u)));
      group.scale.y=breathe(t);
      chain.forEach((p,i)=>{const u=f-i*.31/reach;
        p.position.set(path(u),1.04+.22*Math.sin(u*tau*2.4),u*reach);
        p.rotation.y=Math.atan2(path(u+.01)-path(u-.01),.02*reach);p.scale.setScalar(breathe(t));
      });
      if(t>.05&&t<.78)hit('body',path(f),f*reach,1.23);
      if(t>.77&&t<.83)hit('bite',0,reach,1.55);
    }},
  {id:'ventricle-bellows',label:'Ventricle Bellows',hint:'A suspended double chamber contracts twice, driving successive pressure rings.',cast:'zone',range:14,radius:3.6,duration:2.4,
    build(g){
      const [red,iron,glow]=palette(), heart=joint(g,0,1.5), flesh=bead();
      for(const s of [-1,1]){const half=piece(heart,flesh,red,s*.39,0);half.scale.set(.57,.94,.65);half.rotation.z=-s*.32;
        piece(heart,wire([[s*.41,-.36,.51],[s*.59,-.02,.57],[s*.37,.26,.67],[s*.29,.43,.55]],.053),red);
        const neck=piece(heart,wire([[s*.42,.52,0],[s*.56,1.12,0],[s*.27,1.36,.04]],.16),iron);
        piece(heart,wire([[s*.65,.29,.42],[s*.38,.19,.62],[s*.2,-.14,.56],[s*.09,-.53,.41]],.042),glow);}
      const artery=wire([[-.22,.18,.51],[-.49,.65,.39],[-.47,1.16,.21],[-.15,1.46,.08],[.31,1.32,-.13],[.46,1.05,-.28]],.19);
      piece(heart,artery,red);
      piece(heart,wire([[-.29,.56,.48],[-.76,.69,.36],[-.88,.98,.28]],.135),iron);
      for(const side of [-1,1])piece(heart,wire([[0,-.88,.23],[side*.26,-.46,.51],[side*.39,-.3,.60],[side*.36,-.01,.67]],.042),iron);
      const hoops=motif(g,2,(p,i)=>{const ring=piece(p,hoop(1,.034),i?glow:red);ring.rotation.x=Math.PI/2;
        const second=piece(p,hoop(.93,.024),i?red:glow,0,.07);second.rotation.x=Math.PI/2;return p;});
      return {heart,hoops};
    },
    update({heart,hoops},t,r,hit){
      const starts=[.28,.59],beat=starts.reduce((n,b)=>n+Math.sin(ease(b-.09,b+.13,t)*Math.PI),0);
      heart.scale.setScalar(breathe(t)*(1-.33*beat));heart.rotation.y=t*2.3;heart.position.y=1.5+beat*.19;
      hoops.forEach((p,i)=>{const b=starts[i],wave=ease(b,b+.24,t),radius=wave*3.45;
        p.visible=t>=b&&t<b+.26;p.position.y=.12+.05*i;p.scale.set(radius,1,radius);
        if(p.visible)for(let j=0;j<14;j++){const a=j*tau/14;hit('pulse'+i,Math.sin(a)*radius,Math.cos(a)*radius,.85);}
      });
    }},
  {id:'carmine-pennon',label:'Carmine Pennon',hint:'A blood-red standard unfurls from its mast and cuts a sweeping half-circle.',cast:'zone',range:14,radius:3.4,duration:1.85,
    build(g){
      const [red,iron,glow]=palette(), mast=joint(g), cloth=joint(mast,0,1.45);
      piece(mast,turned([[.14,0],[.10,.45],[.07,2.97],[.16,3.03],[0,3.5]]),iron);
      const upper=[],lower=[];
      for(let i=0;i<=18;i++){const x=i*3.15/18,z=.19*Math.sin(x*3.5);
        upper.push([x,1.34-.11*x,z]);lower.push([x,.15+.11*x+(i>13?.12*(i-13):0),z]);}
      for(let k=3;k<=12;k+=3){const [x,y,z]=lower[k];const tassel=piece(cloth,droplet(),red,x,y-.26,z);tassel.scale.set(.36,.55,.29);tassel.rotation.z=.22;}
      piece(cloth,ribbon(upper,lower),red);piece(cloth,wire(upper,.046),glow);
      piece(cloth,wire([[.23,.6,.18],[.73,.97,.12],[1.21,.64,-.16],[1.64,.95,-.1],[2.21,.72,.22]],.035),glow);
      return {mast,cloth};
    },
    update({mast,cloth},t,r,hit){
      const angle=-1.6+ease(.24,.79,t)*3.3;
      mast.position.y=-2.9*(1-ease(0,.18,t))-2.9*ease(.84,1,t);mast.rotation.y=angle;cloth.scale.x=ease(.11,.32,t)*(1-ease(.80,.97,t));cloth.rotation.x=.13*Math.sin(t*18);
      if(t>.27&&t<.79)for(const d of [.8,2.52])hit('flag',Math.cos(angle)*d,-Math.sin(angle)*d,1.02);
    }},
  {id:'ruby-diving-bell',label:'Ruby Diving Bell',hint:'A hollow bell of blood lifts into view, sealing the ground when it drops.',cast:'zone',range:16,radius:2.75,duration:1.95,
    build(g){
      const [red,iron,glow]=palette(), canopy=joint(g), profile=[[2.4,.1],[2.35,.34],[2.17,.45],[1.97,.9],[1.71,1.54],[1.13,2.08],[.42,2.37],[0,2.42]];
      const shell=turned(profile,32);piece(canopy,shell,red);
      const rim=piece(canopy,hoop(2.37,.105),iron,0,.14);rim.rotation.x=Math.PI/2;
      piece(canopy,hoop(.29,.079),iron,0,2.65);
      for(let j=0;j<3;j++){const port=joint(canopy);port.rotation.y=j*tau/3;
        const frame=piece(port,hoop(.45,.107),iron,0,.91,2.04);frame.rotation.x=-.47;
        const glass=piece(frame,bead(),red);glass.scale.set(.39,.39,.19);
        piece(frame,wire([[-.29,-.1],[-.16,.22],[.12,.30]],.033),glow,0,0,.20);
      }
      for(let i=0;i<8;i++){const rib=joint(canopy);rib.rotation.y=i*tau/8;piece(rib,wire(profile.slice(0,-1).map(([rad,y])=>[rad+.025,y,0]),.038),glow);}
      const drops=motif(g,10,(p,i)=>{piece(p,droplet(),i%2?red:glow).scale.set(.45,.57,.45);return p;});
      return {canopy,drops};
    },
    update({canopy,drops},t,r,hit){
      const drop=ease(.43,.57,t);canopy.position.y=.12+2.3*(1-drop);canopy.scale.setScalar(breathe(t));canopy.rotation.y=.6*t;
      drops.forEach((p,i)=>{const a=i*tau/10, f=ease(.56,.85,t);
        const d=2.0+1.1*f;p.position.set(Math.cos(a)*d,.2+Math.sin(f*Math.PI)*(.65+(i%3)*.25),Math.sin(a)*d);
        p.scale.setScalar(Math.sin(f*Math.PI));p.rotation.z=-Math.cos(a)*f;});
      if(t>.54&&t<.63)hit('seal',0,0,2.75);
    }}
].map(s=>({...s,element:'blood',accent:'#f76570'}));
