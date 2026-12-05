import {BoxGeometry, InstancedMesh, Matrix4, Vector3, TetrahedronGeometry} from 'three';
import {enamel,luminous,piece,joint,plate,hoop,wire,turned,bead,ribbon,motif,tau,ease,breathe} from './forms.js';

const palette=()=>[enamel('#38306c','#9080ff'),enamel('#ae8350','#f6ac77'),luminous('#a8c3ff')];
export const arcaneSpells=[
  {id:'royal-imprimatur',label:'Royal Imprimatur',hint:'A brass seal stamps the ground and leaves its glowing monogram behind.',cast:'zone',range:15,radius:2.55,duration:1.85,
    build(g){
      const [ink,brass,glow]=palette(), stamp=joint(g), mark=joint(g,0,.1);
      piece(stamp,turned([[0,0],[1.58,0],[1.65,.12],[1.59,.32],[.56,.56],[.36,.73],[.27,1.15],[0,1.22]],12),brass);
      piece(stamp,turned([[.28,.88],[.34,1.24],[.56,1.81],[.59,2.19],[.43,2.36],[0,2.41]]),ink);
      for(let i=0;i<8;i++){const relief=joint(stamp);relief.rotation.y=i*tau/8;
        piece(relief,plate([[-.13,.08],[0,.32],[.13,.08],[0,-.05]],.07),ink,0,.22,1.52);}
      const seal=piece(mark,hoop(1.55,.045),glow);seal.rotation.x=-Math.PI/2;
      const sigil=joint(mark);sigil.rotation.x=-Math.PI/2;
      piece(sigil,wire([[-.76,-.48],[-.46,.7],[0,-.18],[.46,.7],[.76,-.48]],.073),glow);
      piece(sigil,wire([[-.73,-.67],[0,-.85],[.73,-.67]],.042),brass);
      return {stamp,mark};
    },
    update({stamp,mark},t,r,hit){
      const down=ease(.31,.44,t), up=ease(.49,.73,t);
      stamp.position.y=.15+(1-down)*2.6+up*1.64;stamp.rotation.z=.21*(1-down)-up*.26;
      stamp.scale.setScalar(breathe(t)*(1-ease(.65,.83,t)));mark.scale.setScalar(ease(.40,.48,t)*(1-ease(.8,1,t))*1.25);
      if(t>.41&&t<.49)hit('stamp',0,0,2.55);
    }},
  {id:'meridian-divider',label:'Meridian Divider',hint:'An oversized drafting compass plants one foot and scores a luminous arc with the other.',cast:'zone',range:15,radius:3.15,duration:2.3,
    build(g){
      const [ink,brass,glow]=palette(), compass=joint(g), leg=plate([[-.04,0],[.16,.54],[.21,2.25],[.14,2.48],[-.13,2.48],[-.18,1],[-.06,.29]],.17);
      for(const i of [0,1]){const p=joint(compass,2.65*i,.11);p.rotation.z=i?.53:-.53;piece(p,leg,i?ink:brass);piece(p,wire([[0,.2],[.045,.74],[.05,2.32]],.03),glow,0,0,.12);}
      const adjust=piece(compass,hoop(.52,.055,.81*Math.PI),brass,1.33,1.57);
      adjust.rotation.z=.30;piece(compass,turned([[.06,0],[.08,.3],[.17,.35],[.16,.45],[.04,.51]],10),ink,1.99,1.49);
      const axle=piece(compass,hoop(.27,.075),brass,1.32,2.27);piece(compass,new BoxGeometry(.12,.74,.17),ink,1.32,2.84);
      const dots=new InstancedMesh(new BoxGeometry(.049,.04,1),glow,27), matrix=new Matrix4(),scale=new Vector3();
      for(let i=0;i<27;i++){
        const a=-.62+4.95*i/26;
        matrix.makeRotationY(a).scale(scale.set(1,1,i%3?.20:.40));
        matrix.setPosition(2.65*Math.cos(a),.13,-2.65*Math.sin(a));dots.setMatrixAt(i,matrix);
      }
      dots.instanceMatrix.needsUpdate=true;g.add(dots);
      return {compass,dots};
    },
    update({compass,dots},t,r,hit){
      const f=ease(.19,.82,t),angle=-.62+f*4.95;
      compass.rotation.y=angle;compass.scale.setScalar(breathe(t));
      dots.count=Math.floor(f*26)+1;dots.scale.setScalar(breathe(t));
      if(t>.19&&t<.83)hit('nib',2.65*Math.cos(angle),-2.65*Math.sin(angle),.91);
    }},
  {id:'casting-bones',label:'Casting Bones',hint:'Five engraved divining dice tumble onto a pentagram. The fifth die connects their marks and strikes the center.',cast:'zone',range:13,radius:3,duration:2.6,
    build(g){
      const [ink,brass,glow]=palette(),cage=joint(g),poly=new TetrahedronGeometry(.85), pos=poly.attributes.position;
      const dice=motif(g,5,(die,i)=>{
        piece(die,poly,i%2?brass:ink);
        for(let j=0;j<4;j++){
          const corners=Array.from({length:3},(_,k)=>new Vector3().fromBufferAttribute(pos,j*3+k));
          const [a,b,c]=corners, mid=a.clone().add(b).add(c).multiplyScalar(1/3);
          const trace=corners.map(v=>v.clone().lerp(mid,.19).multiplyScalar(1.015).toArray());
          piece(die,wire([...trace,trace[0]],.023),glow);
          const pip=piece(die,bead(),j%2?glow:brass,mid.x*1.07,mid.y*1.07,mid.z*1.07);pip.scale.setScalar(.094);
        }return die;
      });
      const vertices=dice.map((_,i)=>[1.87*Math.cos(i*tau/5),.13,1.87*Math.sin(i*tau/5)]);
      const lines=vertices.map((v,i)=>piece(cage,wire([v,vertices[(i+2)%5]],.043),glow));
      const crown=piece(g,turned([[0,-.46],[.51,0],[.23,.33],[0,.73]],5),brass);
      return {dice,vertices,lines,crown};
    },
    update({dice,vertices,lines,crown},t,r,hit){
      dice.forEach((p,i)=>{
        const start=.04+i*.061,drop=ease(start,start+.35,t),bounce=ease(start+.35,start+.49,t);
        const [x,,z]=vertices[i];p.visible=t>=start;
        p.position.set(x*drop,.48+2.6*(1-drop)+.49*Math.sin(bounce*Math.PI),z*drop);
        p.rotation.set(i*.93+drop*4.1+bounce*.42,i+drop*5.4,i*.4+.44*drop);p.scale.setScalar(ease(start,start+.08,t)*(1-ease(.83,.98,t)));
        if(t>=start+.32&&t<start+.41)hit('cast'+i,x,z,1.04);
        lines[i].visible=t>=start+.37&&t<.96;lines[i].scale.setScalar(1-.92*ease(.84,.98,t));
      });
      const rise=ease(.63,.74,t);crown.position.y=.56+rise*1.27;crown.rotation.y=t*6;crown.scale.setScalar(rise*(1-ease(.84,.98,t)));
      if(t>.69&&t<.78)hit('reading',0,0,1.69);
    }},
  {id:'quill-of-erasure',label:'Quill of Erasure',hint:'A feather pen inscribes three broad slashes across the aimed lane.',cast:'line',range:14,radius:1.15,duration:1.95,
    build(g){
      const [ink,brass,glow]=palette(), quill=joint(g), nib=plate([[0,0],[-.17,.52],[0,.81],[.17,.52]],.07);
      piece(quill,nib,brass);piece(quill,wire([[0,.49],[.16,1.45],[.62,2.5]],.055),glow);
      for(let i=0;i<9;i++){const f=i/9;
        for(const s of [-1,1]){const fringe=plate([[0,0],[s*(.43-.21*f),.24],[s*(.61-.39*f),.61],[s*.11,.36]],.05);
          piece(quill,fringe,ink,.07+f*.47,.83+f*1.28);}}
      const slashes=motif(g,3,(p,i)=>{const sign=i%2?-1:1;
        piece(p,ribbon([[-sign*1.7,.1,0],[-sign*.2,.11,.13],[sign*1.8,.13,.36]], [[-sign*1.64,.1,-.1],[-sign*.24,.11,-.27],[sign*1.66,.13,.2]]),glow);
        return p;});
      return {quill,slashes};
    },
    update({quill,slashes},t,reach,hit){
      const clock=ease(.02,.87,t)*3,index=Math.min(2,Math.floor(clock)),u=clock-index;
      const sign=index%2?-1:1, f=ease(.12,.7,u), jump=ease(.7,1,u);
      const x=sign*(-1.7+3.5*f);
      const z=reach*(.24+.31*index+.31*jump)+.36*(f-jump);
      quill.position.set(x,.15+Math.sin(jump*Math.PI)*1.8,z);quill.rotation.z=-.39*sign+.17*Math.cos(u*Math.PI);quill.scale.setScalar(breathe(t)*1.32);
      slashes.forEach((p,i)=>{p.position.z=reach*(.24+.31*i); p.scale.setScalar(ease(i+.12,i+.7,clock)*(1-ease(.84,1,t)));});
      if(u>.1&&u<.7)hit('stroke'+index,x,z,1.15);
    }},
  {id:'folio-falcon',label:'Folio Falcon',hint:'A gilded book beats its covers like wings, then dives at the end of the line.',cast:'line',range:17,radius:2.2,duration:1.85,
    build(g){
      const [ink,brass,glow]=palette(), bird=joint(g);
      const wings=[-1,1].map(s=>{const p=joint(bird);const cover=piece(p,new BoxGeometry(1.12,.16,1.5),ink,s*.59,0);
        piece(p,new BoxGeometry(1.04,.12,1.37),brass,s*.58,.13);
        for(let j=0;j<4;j++)piece(p,new BoxGeometry(.61-j*.067,.025,.03),glow,s*.6,.205,-.45+.21*j);
        return p;});
      for(const s of [-1,1]){
        const leaf=piece(wings[s===1?1:0],plate([[0,0],[.58,.15],[.90,.53],[.78,.54],[.47,.37]],.055),brass,s*.42,.03,-.47);
        leaf.rotation.x=-1.05;leaf.scale.x=s;
      }
      const keel=piece(bird,turned([[0,-.64],[.17,-.42],[.22,.24],[.12,.67],[0,.81]],7),brass);keel.rotation.x=Math.PI/2;
      const beak=piece(bird,plate([[-.14,0],[.14,0],[0,.65]],.11),brass,0,0,.65);beak.rotation.x=Math.PI/2;
      return {bird,wings};
    },
    update({bird,wings},t,reach,hit){
      const f=ease(.04,.78,t);bird.position.set(.71*Math.sin(f*tau),.33+2.75*Math.sin(Math.PI*f)+.9*(1-f),reach*f);
      bird.rotation.x=-.42*Math.cos(f*Math.PI);bird.scale.setScalar(breathe(t)*(1-ease(.84,.98,t)));
      wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.28+.61*Math.sin(t*35)));
      if(t>.73&&t<.84)hit('dive',0,reach,2.22);
    }}
].map(s=>({...s,element:'arcane',accent:'#a5aeff'}));
