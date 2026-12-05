import {BoxGeometry} from 'three';
import {enamel,luminous,piece,joint,plate,hoop,wire,bead,motif,tau,ease,breathe} from './forms.js';

const palette=()=>[enamel('#365864','#87d2d6'),enamel('#af7797','#ffc0d9'),luminous('#a5f7e6'),luminous('#ffc2db')];
export const illusionSpells=[
  {id:'venetian-wink',label:'Venetian Wink',hint:'A floating eye opens across six tilting slats and strikes when it blinks.',cast:'zone',range:14,radius:2.55,duration:1.85,
    build(g){
      const [teal,rose,mint,pink]=palette(),root=joint(g), bar=new BoxGeometry(3.86,.34,.11),pupil=new BoxGeometry(.27,.34,.065);
      const slats=motif(root,6,(p,i)=>{const y=(i-2.5)*.39;
        p.position.y=y;piece(p,bar,i%2?teal:rose);
        const width=Math.sqrt(Math.max(.02,1-(y/1.02)**2))*1.71;
        piece(p,new BoxGeometry(2*width,.27,.06),mint,0,0,.085);
        const irisWidth=2*Math.sqrt(Math.max(0,.79**2-y*y));
        if(irisWidth>0){
          piece(p,new BoxGeometry(irisWidth,.29,.065),teal,0,0,.14);
          piece(p,new BoxGeometry(Math.min(irisWidth*.72,.49),.29,.05),rose,0,0,.20);
        }
        if(i===3)piece(p,new BoxGeometry(.23,.19,.045),pink,-.17,.047,.24);
        return p;});
      for(const s of [-1,1]){
        const cap=piece(root,plate([[0,-.24],[.30,0],[0,.61],[-.20,.1]],.12),rose,s*1.98,1.07);cap.rotation.z=-s*.32;
      }
      for(const s of [-1,1])piece(root,wire([[s*1.95,-1.14],[s*2.06,0],[s*1.95,1.14]],.035),pink);
      return {root,slats};
    },
    update({root,slats},t,r,hit){
      root.position.y=1.45;root.scale.setScalar(breathe(t));root.rotation.y=.17+.32*Math.sin(t*4);
      slats.forEach((p,i)=>{const q=t-i*.016;p.rotation.x=(1-ease(.06,.28,q)+ease(.53,.60,q)-ease(.65,.82,q))*1.56;});
      if(t>.57&&t<.68)hit('blink',0,0,2.55);
    }},
  {id:'painted-ladies',label:'Painted Ladies',hint:'Three mirrored butterflies drift into separate lanes and fold into slicing profiles.',cast:'line',range:15,radius:1.1,duration:2.2,
    build(g){
      const [teal,rose,mint,pink]=palette(),upper=plate([[0,0],[.27,.34],[.99,.56],[1.22,.38],[1.06,-.14],[.61,-.32],[.19,-.28]],.045),
      lower=plate([[.07,-.23],[.64,-.28],[.82,-.64],[.57,-.91],[.25,-.77],[.05,-.41]],.045);
      return motif(g,3,(body,i)=>{
        const wings=[-1,1].map(s=>{const flap=joint(body),w=joint(flap);w.scale.x=s;
          piece(w,upper,i===1?rose:teal);piece(w,lower,i===1?teal:rose);
          const eye=piece(w,hoop(.13,.035),i===1?mint:pink,.76,.12,.074);eye.scale.y=.68;
          piece(w,wire([[.08,-.09],[.47,.19],[.97,.39]],.021),mint,0,0,.08);return flap;});
        for(const sign of [-1,1])piece(body,wire([[0,.01],[sign*.12,.33],[sign*.32,.58],[sign*.39,.49]],.028),mint,0,0,.09);
        const thorax=piece(body,bead(),rose,0,-.23);thorax.scale.set(.10,.48,.11);return {body,wings};});
    },
    update(butterflies,t,reach,hit){
      butterflies.forEach(({body,wings},i)=>{const u=ease(.035*i,.76+i*.045,t),offset=(i-1)*2.1;
        const x=offset*Math.sin(u*Math.PI/2)+.29*Math.sin(u*tau*1.65+i);
        body.position.set(x,.95+.72*Math.sin(u*Math.PI)+.21*Math.sin(u*11+i),u*reach);body.rotation.x=-.78;body.rotation.z=(i-1)*.17;
        body.scale.setScalar(breathe(t));wings.forEach((w,j)=>w.rotation.y=(j?1:-1)*(.32+.69*Math.sin(t*31+i)));
        if(u>.03&&u<.99)hit('wing'+i,x,u*reach,1.04);
      });
    }},
  {id:'three-card-omen',label:'Three-Card Omen',hint:'Watch the crowned card as three cards trade places. Its final landing strikes.',cast:'zone',range:13,radius:2.6,duration:2.35,
    build(g){
      const [teal,rose,mint,pink]=palette(), card=plate([[-.43,-.73],[.43,-.73],[.51,-.62],[.51,.62],[.43,.73],[-.43,.73],[-.51,.62],[-.51,-.62]],.085);
      const crown=plate([[-.32,.19],[-.14,.04],[0,.29],[.14,.04],[.32,.19],[.23,-.2],[-.23,-.2]],.045);
      return motif(g,3,(p,i)=>{piece(p,card,i===0?rose:teal);
        const jewel=i===0?crown:plate([[0,.3],[.23,0],[0,-.3],[-.23,0]],.04);
        piece(p,jewel,i===0?pink:mint,0,0,.085);
        const back=piece(p,hoop(.23,.042),i===0?pink:mint,0,0,-.099);back.scale.y=1.65;
        piece(p,wire([[-.31,-.49],[0,-.31],[.31,-.49]],.024),i===0?pink:mint,0,0,.107);
        for(const s of [-1,1])piece(p,new BoxGeometry(.18,.04,.04),mint,s*.29,s*.52,.09);
        return p;});
    },
    update(cards,t,r,hit){
      const left=[-1,0,1],middle=[1,-1,0],right=[0,1,-1],a=ease(.18,.38,t),b=ease(.39,.59,t),drop=ease(.67,.78,t);
      cards.forEach((p,i)=>{const x=(left[i]+(middle[i]-left[i])*a+(right[i]-middle[i])*b)*1.55;
        p.position.set(x,1.34+.52*Math.sin((a+b)*Math.PI)*(i===1?-1:1)-drop*(i?0:1.11),.38*Math.sin((a+b)*Math.PI)*(i===1?1:-1));
        p.rotation.y=(a+b)*Math.PI*2;p.rotation.x=i?0:-drop*Math.PI/2;p.rotation.z=(i-1)*.08*(1-a);
        p.scale.setScalar(breathe(t)*(i?1-ease(.61,.78,t):1+.48*drop));
      });
      if(t>.75&&t<.84)hit('royal',cards[0].position.x,0,1.85);
    }},
  {id:'impossible-stair',label:'Impossible Stair',hint:'Floating treads climb outward, then drop in reverse order from the far end.',cast:'line',range:14,radius:1.55,duration:2.55,
    build(g){
      const [teal,rose,mint,pink]=palette(), slab=plate([[-1.37,-.44],[.77,-.44],[1.37,.12],[-.77,.12]],1.34);
      return motif(g,8,(p,i)=>{piece(p,slab,i%2?rose:teal);
        piece(p,wire([[-.76,.152,.704],[1.32,.152,.704]],.052),i%2?mint:pink);
        const riser=piece(p,plate([[-1.13,-.52],[-.94,0],[.73,0],[.55,-.52]],.05),teal,0,-.24,.65);
        return p;});
    },
    update(stairs,t,reach,hit){
      stairs.forEach((p,i)=>{const f=(i+1)/8,appear=ease(i*.036,i*.036+.13,t),start=.43+(7-i)*.049,fall=ease(start,start+.105,t);
        p.position.set(Math.sin(i*.78)*.75,(.65+i*.26)*(1-fall)+.12,reach*f);
        p.rotation.y=Math.sin(i*.69)*.27;p.rotation.z=(1-appear)*.94;
        p.scale.setScalar(appear*(1-ease(start+.14,start+.22,t)));
        if(t>=start+.084&&t<start+.15)hit('tread',p.position.x,p.position.z,1.55);
      });
    }},
  {id:'borrowed-faces',label:'Borrowed Faces',hint:'Two theatrical masks circle the mark, then meet face to face at its center.',cast:'zone',range:16,radius:2.4,duration:2.05,
    build(g){
      const [teal,rose,mint,pink]=palette(), mask=plate([[-.73,.65],[-.47,.89],[.45,.88],[.74,.61],[.61,-.27],[.30,-.69],[0,-.84],[-.32,-.65],[-.65,-.26]],.16);
      return motif(g,2,(p,i)=>{piece(p,mask,i?teal:rose);
        for(const s of [-1,1]){const eye=piece(p,plate([[-.20,0],[.01,.105],[.2,.04],[.03,-.07]],.04),i?pink:mint,s*.34,.23,.124);eye.scale.x=s;
          piece(p,wire([[s*.18,.38],[s*.36,.48],[s*.57,.44]],.035),i?pink:mint,0,0,.13);}
        piece(p,wire([[-.29,-.26],[0,i?-.16:-.44],[.29,-.26]],.055),i?mint:pink,0,0,.13);
        const back=piece(p,wire([[-.62,.42],[-.44,.63],[0,.73],[.44,.63],[.62,.42]],.046),i?mint:pink,0,0,-.14);
        for(const side of [-1,1]){const plume=piece(p,plate([[0,0],[.10,.52],[.37,.76],[.29,.22]],.09),i?rose:teal,side*.52,.62);plume.scale.x=side;}
        const nose=piece(p,plate([[0,.23],[-.094,-.11],[.12,-.12]],.095),i?rose:teal,0,0,.14);
        return p;});
    },
    update(masks,t,r,hit){
      const wind=ease(.06,.52,t),collapse=ease(.53,.68,t),d=2.05*(1-collapse)+.24;
      masks.forEach((p,i)=>{const a=i*Math.PI+wind*3.5;
        p.position.set(Math.sin(a)*d,1.34+.21*Math.sin(2*a),Math.cos(a)*d);
        const rebound=ease(.68,.84,t);p.position.x+=(i?1:-1)*rebound*.85;
        p.position.y+=rebound*.42;p.rotation.y=(a+Math.PI*collapse)*(1-rebound)+.28*rebound;
        p.rotation.z=.15*Math.sin(a)+(i?1:-1)*.28*rebound;
        p.scale.setScalar(breathe(t)*(1-ease(.77,.94,t)));});
      if(t>.64&&t<.72)hit('kiss',0,0,2.4);
    }}
].map(s=>({...s,element:'illusion',accent:'#eda4d3'}));
