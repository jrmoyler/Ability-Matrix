import { LampreyBody } from './LampreyBody.js';
import { sculpt } from '../sculpture/surface.js';
import { reliquaries } from '../sculpture/reliquaries.js';
import { enamel,luminous,piece,joint,plate,hoop,wire,turned,bead,ribbon,motif,tau,ease,breathe } from './forms.js';

const palette=()=>[enamel('#801831','#fd4962'),enamel('#41303f','#a43c52'),luminous('#ff877b')];
const droplet=()=>turned([[0,-.66],[.21,-.44],[.31,-.15],[.29,.09],[.16,.33],[.05,.55],[0,.76]]);
const authored=[
  {id:'red-seamstress',reliefScale:.28,residueCount:3,contactScale:.31,label:'Red Seamstress',hint:'A curved needle darts across the lane, pulling a continuous stitch behind it.',cast:'line',range:14,radius:1.35,duration:2.05,
    build(g){
      const [red,iron,glow]=palette(), needle=joint(g), arc=[];
      const steel=enamel('#bbc5d1','#94c9e1'),polish=luminous('#fff3c9');
      for(let i=0;i<=12;i++){const a=-1.18+i*.19;arc.push([Math.sin(a)*.94,Math.cos(a)*.84,0]);}
      piece(needle,wire(arc,.115),steel);
      piece(needle,plate([[-.89,.28],[-.52,.85],[.03,1.11],[.68,.75],[.94,.13],[.52,.61],[.01,.82],[-.48,.62]],.095),steel);
      piece(needle,wire([[-.80,.38],[-.48,.82],[.05,.98],[.53,.76],[.85,.27]],.056),polish,0,0,-.13);
      const eye=piece(needle,hoop(.19,.055),polish,-.86,.31);eye.scale.x=.74;
      const thread=motif(g,9,(p,i)=>{const sign=i%2?1:-1,shaft=joint(p),needlework=joint(p,sign*1.18,0,1);
        const route=[[-sign*1.18,.04,0],[-sign*.73,.48,.18],[sign*.38,.85,.61],[sign*1.18,.04,1]];
        piece(shaft,wire(route,.053),red);
        const loop=piece(needlework,hoop(.15,.045),iron,0,.17);loop.scale.z=.9;
        piece(needlework,wire([[0,-.03],[0,-.24],[sign*.08,-.37]],.065),red);
        return {p,shaft,needlework};});
      return {needle,thread};
    },
    update({needle,thread},t,reach,hit){
      const f=ease(.05,.76,t),phase=f*9*Math.PI,x=-1.18*Math.cos(phase);
      needle.position.set(x,.27+Math.abs(Math.sin(phase))*.67,f*reach);needle.rotation.z=Math.sin(phase)*.9;needle.rotation.y=.43*Math.sin(phase*.57);needle.scale.setScalar(breathe(t));
      thread.forEach(({p,shaft,needlework},i)=>{
        p.position.set(0,.21,i*reach/9);p.scale.z=reach/9;
        const start=i/9,draw=ease(start,start+.11,f),tension=ease(start+.09,start+.28,f);
        p.visible=draw>.001&&t<.995;
        shaft.position.x=(i%2?1:-1)*(draw-1)*1.18;
        shaft.scale.set(draw,.18+.90*(1-tension)+.14*Math.sin(tension*Math.PI*3),draw);
        needlework.scale.setScalar(draw*(1-ease(.86,1,t)));
        shaft.scale.multiplyScalar(1-ease(.80,1,t));
      });
      if(t>.05&&t<.77)hit('needle',x,f*reach,1.35);
    }},
  {id:'marrow-lamprey',reliefScale:.30,residueCount:3,contactScale:.28,label:'Marrow Lamprey',hint:'A segmented lamprey swims an S-curve and bites at the far end.',cast:'line',range:15,radius:1.3,duration:1.85,
    build(g){
      const [red,iron,glow]=palette(), body=bead(),group=joint(g);
      const chain=motif(group,12,(p,i)=>{const size=.44*(1-i/15);
        if (i===0) {const head=piece(p,body,red);head.scale.set(size,size*.88,size*1.38);}
        if(i>0&&i<9)piece(p,plate([[-.08,0],[.04,.4],[.15,0]],.12),glow,0,size*.66);
        return p;});
      for(let j=0;j<2;j++){
        const whisk=piece(chain[0],wire([[0,0,.21],[(j?1:-1)*.42,.20,.32],[(j?1:-1)*.72,.07,.62],[(j?1:-1)*.79,-.17,.7]],.074),red);
      }
      for(const side of [-1,1]){
        const eye=piece(chain[0],bead(),glow,side*.39,.19,.21);eye.scale.set(.11,.12,.105);
        piece(chain[0],wire([[side*.38,-.18,.36],[side*.50,-.05,.17],[side*.46,.16,-.15],[side*.34,.23,-.38]],.052),glow);
      }
      const lip=piece(chain[0],hoop(.42,.085),red,0,0,.42);
      for(let j=0;j<9;j++){const a=tau*j/9;const fang=piece(lip,plate([[-.05,0],[.05,0],[0,-.15]],.04),glow,.31*Math.sin(a),.31*Math.cos(a),.06);fang.rotation.z=-a;}
      const jaw=motif(chain[0],2,(p,i)=>{const side=i?1:-1;p.position.set(side*.23,-.05,.17);
        const cheek=piece(p,plate([[0,-.10],[.19,-.24],[.81,-.12],[.95,.15],[.46,.07],[.14,.24]],.18),iron);
        cheek.rotation.y=side*.95;
        for(let j=0;j<3;j++)piece(cheek,plate([[-.04,0],[.09,0],[.04,.19]],.055),glow,.28+j*.2,.10+j*.012);
        return p;});
      return {group,chain,jaw,skin:new LampreyBody(group,chain)};
    },
    update({group,chain,jaw,skin},t,reach,hit){
      const gape=ease(.47,.71,t)*(1-ease(.71,.80,t));
      jaw.forEach((p,i)=>{const side=i?1:-1;p.scale.x=side;p.rotation.y=side*(.73+gape*.91);p.rotation.z=side*gape*.21;});
      const f=ease(.04,.78,t);
      const path=u=>Math.sin(u*tau*1.1)*1.35*Math.sin(Math.PI*Math.min(1,Math.max(0,u)));
      group.scale.y=breathe(t);
      chain.forEach((p,i)=>{const station=f-i*.31/reach;
        // Uncoil successive vertebrae through the launch point. On short
        // casts the old negative station put the entire tail behind the caster.
        const u=Math.max(0,station);
        p.visible=i===0||station>0;
        p.position.set(path(u),1.20+.37*Math.sin(u*tau*2.4),u*reach);
        p.rotation.y=Math.atan2(path(u+.01)-path(u-.01),.02*reach);p.scale.setScalar(breathe(t));
      });
      // Pitch the oral disc up during anticipation, then bite down at the target.
      const rise=ease(.25,.65,t), bite=ease(.71,.79,t);
      chain[0].rotation.x=-.76*rise + .94*bite;
      skin.follow(breathe(t));
      if(t>.05&&t<.78)hit('body',path(f),f*reach,1.23);
      if(t>.77&&t<.83)hit('bite',0,reach,1.55);
    }},
  {id:'ventricle-bellows',reliefScale:.58,label:'Ventricle Bellows',hint:'A suspended double chamber contracts twice, driving successive pressure rings.',cast:'zone',range:14,radius:3.6,duration:2.4,
    build(g){
      const [red,iron,glow]=palette(), heart=joint(g,0,1.5), flesh=bead();
      const lobes=[];
      for(const s of [-1,1]){const lobe=joint(heart,s*.30);lobes.push(lobe);const half=piece(lobe,flesh,red,s*.17,0);half.scale.set(.57,.94,.65);half.rotation.z=-s*.32;
        piece(lobe,wire([[s*.14,-.36,.51],[s*.59,-.02,.57],[s*.37,.26,.67],[s*.29,.43,.55]],.053),red);
        const neck=piece(heart,wire([[s*.42,.52,0],[s*.56,1.12,0],[s*.27,1.36,.04]],.16),iron);
        piece(lobe,wire([[s*.35,.29,.42],[s*.38,.19,.62],[s*.2,-.14,.56],[s*.09,-.53,.41]],.042),glow);}
      const artery=wire([[-.22,.18,.51],[-.49,.65,.39],[-.47,1.16,.21],[-.15,1.46,.08],[.31,1.32,-.13],[.46,1.05,-.28]],.19);
      piece(heart,artery,red);
      piece(heart,wire([[-.29,.56,.48],[-.76,.69,.36],[-.88,.98,.28]],.135),iron);
      for(const side of [-1,1])piece(heart,wire([[0,-.88,.23],[side*.26,-.46,.51],[side*.39,-.3,.60],[side*.36,-.01,.67]],.042),iron);
      const hoops=motif(g,2,(p,i)=>{const ring=piece(p,hoop(1,.034),i?glow:red);ring.rotation.x=Math.PI/2;
        const second=piece(p,hoop(.93,.024),i?red:glow,0,.07);second.rotation.x=Math.PI/2;return p;});
      const jets=[-1,1].map(s=>{
        const p=joint(g),path=[[s*.57,1.35,0],[s*1.16,1.14,.25],[s*1.49,.58,.35],[s*1.72,.18,.44]];
        const fluid=piece(p,wire(path,.115),red);
        const bolus=piece(g,droplet(),glow);return {p,fluid,bolus,s};});
      return {heart,hoops,lobes,jets};
    },
    update({heart,hoops,lobes,jets},t,r,hit){
      const starts=[.28,.59],beat=starts.reduce((n,b)=>n+Math.sin(ease(b-.09,b+.13,t)*Math.PI),0);
      heart.scale.setScalar(breathe(t)*1.13);heart.rotation.y=.27+.33*Math.sin(t*5);heart.position.y=1.36+beat*.08;
      lobes.forEach((lobe,i)=>{const b=starts[i],press=ease(b-.13,b+.02,t)*(1-ease(b+.025,b+.17,t)),s=i?1:-1;
        lobe.scale.set(1.19-.82*press,1+.20*press,1-.51*press);lobe.position.x=s*(.42-.14*press);
        const {p,fluid,bolus}=jets[i],flow=ease(b-.045,b+.16,t),tail=ease(b+.12,b+.26,t);
        p.visible=flow>.001&&tail<.999;fluid.geometry.setDrawRange(0,Math.floor(fluid.geometry.index.count*flow/3)*3);
        p.scale.setScalar(1-.36*tail);
        bolus.visible=flow>.001&&flow<.999;bolus.position.set(s*(.57+flow*1.15),1.35-1.17*flow,.44*flow);
        bolus.scale.set(.26,.43,.26);bolus.rotation.z=s*.64;
      });
      hoops.forEach((p,i)=>{const b=starts[i],wave=ease(b,b+.24,t),radius=wave*3.45;
        p.visible=t>=b&&t<b+.26;p.position.y=.12+.05*i;p.scale.set(radius,1,radius);
        if(p.visible)for(let j=0;j<14;j++){const a=j*tau/14;hit('pulse'+i,Math.sin(a)*radius,Math.cos(a)*radius,.85);}
      });
    }},
  {id:'carmine-pennon',reliefScale:.42,residueCount:4,contactScale:.43,label:'Carmine Pennon',hint:'A blood-red standard unfurls from its mast and cuts a sweeping half-circle.',cast:'zone',range:14,radius:3.4,duration:1.85,
    build(g){
      const [red,iron,glow]=palette(), mast=joint(g), cloth=joint(mast,0,1.45);
      piece(mast,turned([[.14,0],[.10,.45],[.07,2.97],[.16,3.03],[0,3.5]]),iron);
      const upper=[],lower=[];
      for(let i=0;i<=18;i++){const x=i*3.15/18,z=.19*Math.sin(x*3.5);
        upper.push([x,1.34-.11*x,z]);lower.push([x,.15+.11*x+(i>13?.12*(i-13):0),z]);}
      for(let k=3;k<=12;k+=3){const [x,y,z]=lower[k];const tassel=piece(cloth,droplet(),red,x,y-.26,z);tassel.scale.set(.36,.55,.29);tassel.rotation.z=.22;}
      const clothMesh=piece(cloth,ribbon(upper,lower),red),clothVerts=clothMesh.geometry.attributes.position,base=new Float32Array(clothVerts.array);
      const pennants=motif(cloth,5,(p,i)=>{const x=.51+i*.48;p.position.set(x,.25+x*.10,.18*Math.sin(x*3.5));
        piece(p,plate([[-.14,.06],[.15,.11],[.15,-.19],[-.02,-.82],[-.19,-.35]],.055),i%2?red:iron);
        piece(p,wire([[.05,.01],[.037,-.24],[-.05,-.55]],.028),glow,0,0,.05);return p;});
      const tailsA=[],tailsB=[];
      for(let k=0;k<=28;k++){const f=k/28,a=-1.6+3.3*f,rad=2.78+.19*Math.sin(f*11);
        tailsA.push([Math.cos(a)*rad,.10,-Math.sin(a)*rad]);
        tailsB.push([Math.cos(a)*(rad-.40*Math.sin(f*Math.PI)),.10,-Math.sin(a)*(rad-.40*Math.sin(f*Math.PI))]);}
      const smear=piece(g,ribbon(tailsA,tailsB),red);
      piece(cloth,wire(upper,.046),glow);
      piece(cloth,wire([[.23,.6,.18],[.73,.97,.12],[1.21,.64,-.16],[1.64,.95,-.1],[2.21,.72,.22]],.035),glow);
      return {mast,cloth,clothVerts,base,pennants,smear};
    },
    update({mast,cloth,clothVerts,base,pennants,smear},t,r,hit){
      const sweep=ease(.24,.79,t),whip=Math.sin(sweep*Math.PI);
      for(let j=0;j<clothVerts.count;j++){
        const k=j*3,x=base[k],u=x/3.15,phase=9*u-13*t;
        clothVerts.setXYZ(j,x,base[k+1]+u*.28*Math.sin(phase),base[k+2]+u*(.30+.48*whip)*Math.sin(phase-.7));}
      clothVerts.needsUpdate=true;
      pennants.forEach((p,i)=>{const u=(.51+i*.48)/3.15;p.rotation.x=.31+.68*Math.sin(u*9-t*13);p.rotation.z=whip*.43;});
      smear.geometry.setDrawRange(0,Math.floor(sweep*28)*6);smear.scale.setScalar(1-ease(.84,1,t));
      const angle=-1.6+ease(.24,.79,t)*3.3;
      mast.position.y=-2.9*(1-ease(0,.18,t))-2.9*ease(.84,1,t);mast.rotation.y=angle;cloth.scale.x=ease(.11,.32,t)*(1-ease(.80,.97,t));cloth.visible=cloth.scale.x>.001;cloth.rotation.x=.13*Math.sin(t*18);
      if(t>.27&&t<.79)for(const d of [.8,2.52])hit('flag',Math.cos(angle)*d,-Math.sin(angle)*d,1.02);
    }},
  {id:'ruby-diving-bell',reliefScale:.62,label:'Ruby Diving Bell',hint:'A hollow bell of blood lifts into view, sealing the ground when it drops.',cast:'zone',range:16,radius:2.75,duration:1.95,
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
      const drop=ease(.43,.57,t);canopy.position.y=.12+1.12*(1-drop);canopy.scale.setScalar(breathe(t));canopy.rotation.y=.6*t;
      drops.forEach((p,i)=>{const a=i*tau/10, f=ease(.56,.85,t);
        const d=2.0+1.1*f;p.position.set(Math.cos(a)*d,.2+Math.sin(f*Math.PI)*(.65+(i%3)*.25),Math.sin(a)*d);
        p.scale.setScalar(Math.sin(f*Math.PI));p.rotation.z=-Math.cos(a)*f;});
      if(t>.54&&t<.63)hit('seal',0,0,2.75);
    }}
].map(s=>({...s,element:'blood',accent:'#f76570'}));

export const bloodSpells = authored.map(spell => sculpt(spell, reliquaries));
