import { spell, phase, pulse, TAU, sin, cos } from './brush.js';

const sun = ['#ffcc56','#fffbe1','#ff823b','#bbf5ff'];
const rainbow = ['#ffbc54','#fffbda','#ff5c87','#71dffe','#a68bff','#94ffc1','#ff9961'];
function light(id,label,hint,cast,range,radius,duration,paint,tints=sun) {
  return spell({id,label,hint,element:'light',cast,range,radius,duration},tints,paint);
}

export const lights = [
  light('lanterncrossing','Lantern Crossing','Three pleated lanterns drift across the mark. Each lights a different patch of floor as it rises.','zone',20,3.3,2.7,(b,t,d,hit)=>{
    for(let i=0;i<3;i++){
      const start=.06+i*.095, drift=phase(t,start,.77+i*.045),a=TAU*i/3;
      const x=(2.85-3.9*drift)*cos(a)+.26*sin(t*5+i),z=(2.85-3.9*drift)*sin(a);
      const y=.67+1.58*drift+.53*sin(Math.PI*drift),beat=.34+i*.15;
      const glint=pulse(t,beat,beat+.19);
      const fold=.68+.32*phase(t,start,start+.15);
      b.put('orb',x,y,z,.54,.67*fold,.54,i===1?2:0);
      b.put('veil',x,y,z,.87,.97,.87,i===1?2:0);
      b.put('veil',x,.055,z,.54+glint,.07,.54+glint,0);
      b.ring(x,y,z,.54,2);
      b.ring(x,y-.28*fold,z,.495,2);
      b.ring(x,y+.28*fold,z,.495,2);
      for(let j=0;j<8;j++){
        const u=j*TAU/8;
        b.stick(x+.24*cos(u),y-.48,z+.24*sin(u),x+.47*cos(u),y,z+.47*sin(u),.025,2);
        b.stick(x+.47*cos(u),y,z+.47*sin(u),x+.24*cos(u),y+.48,z+.24*sin(u),.025,2);
      }
      b.ring(x,y+.48,z,.27,2);b.ring(x,y-.48,z,.27,2);
      b.stick(x,y-.45,z,x-.08,y-.78,z+.06,.028,2);
      b.put('gem',x-.08,y-.78,z+.06,.08,.14,.08,2);
      for(let n=0;n<4;n++){
        const f=(t*1.8+n*.25+i*.15)%1,A=a+n*2.4;
        b.put('gem',x+.34*cos(A)*f,y-.45-.75*f,z+.34*sin(A)*f,.043,.078*(1-f),.043,1);
      }
      b.star(x,y,z,.79*glint);
      b.ring(x,.06,z,.42+glint*1.02,0);
      if(t>beat+.045&&t<beat+.16)hit(i,x,z,1.43);
    }
  }),
  light('luxweaver','Luxweaver','Two banks of luminous threads weave a moving crosshatch along the aim line.','line',20,1.2,1.65,(b,t,d,hit)=>{
    const p=phase(t,.05,.82);
    for(let i=0;i<8;i++){
      const z=Math.max(0,p*d-i*.67), a=z*.8, w=1.55;
      b.stick(-w,.84+.42*sin(a),z,w,.87+.42*cos(a),Math.max(0,z-2.45),.034,1);
      b.stick(w,.9+.42*cos(a),z,-w,.76+.42*sin(a),Math.max(0,z-2.45),.043,0);
      for(const s of [-1,1]) b.put('gem',w*s,.9,z,.105,.21,.105,2);
    }
    const shuttle=1.58*sin(p*24),head=p*d;
    for(let row=0;row<5;row++){
      const X=(row-2)*.64,Z=Math.max(0,head-4.1);
      b.stick(X,.77,Z,X,1.05,head,.046,row%2?3:2);
    }
    b.put('veil',shuttle,1.23,head,.67,.43,.55,1);
    b.put('gem',shuttle,1.23,head,.56,.19,.27,2,0,sin(p*24)*.23);
    b.stick(-1.83,.22,head,-1.83,1.49,head,.089,2);
    b.stick(1.83,.22,head,1.83,1.49,head,.089,2);
    b.stick(-1.83,.22,head,1.83,.22,head,.067,0);
    if(t>.07&&t<.83) hit('warp',0,p*d,1.6);
  }),
  light('needlecamera','Camera Obscura','A floating pinhole gathers wide rays, then projects an inverted fan downrange.','line',24,2.6,1.8,(b,t,d,hit)=>{
    const focus=d*.32, fan=phase(t,.37,.72), r=1.7;
    const image=phase(t,.37,.72);
    b.put('rim',0,1.45,focus-.19,.59,.59,.59,0,0,0,t*.45);
    b.put('orb',0,1.45,focus-.1,.39,.39,.135,3);
    b.put('veil',0,1.45,focus,.78,.78,.37,1);
    for(let k=0;k<5;k++){
      const angle=TAU*k/5;
      const x=1.38*cos(angle)*image,y=1.55+1.14*sin(angle)*image;
      const X=1.38*cos(angle+TAU*2/5)*image,Y=1.55+1.14*sin(angle+TAU*2/5)*image;
      b.stick(x,y,focus+(d-focus)*image,X,Y,focus+(d-focus)*image,.048,3);
    }
    b.ring(0,1.45,focus,.35+.17*pulse(t,.12,.55),0,0);
    for(let k=0;k<4;k++){
      const a=Math.PI*.25+TAU*k/4, x=.98*cos(a),y=.98*sin(a);
      const X=.98*cos(a+TAU/4),Y=.98*sin(a+TAU/4);
      b.stick(x,1.45+y,focus-.78,X,1.45+Y,focus-.78,.088,2);
      b.stick(x,1.45+y,focus-.78,.28*x,1.45+.28*y,focus,.059,0);
    }
    for(let i=-3;i<=3;i++){
      const x=i*.56,y=1.45+sin(i*1.4)*.68;
      b.stick(x,y,.2,0,1.45,focus*phase(t,0,.34),.042,0);
      const X=-i*r*.45*fan,Z=focus+(d-focus)*fan;
      b.stick(0,1.45,focus,X,1.45-sin(i*1.4)*.68*fan,Z,.044,i===0?1:3);
      b.star(X,1.45-sin(i*1.4)*.68*fan,Z,.27*fan);
      if(t>.36&&t<.75) hit('image',X,Z,.65);
    }
  }),
  light('heliograph','Heliograph Relay','Three tilted signal mirrors send a pulse down a zigzag route. Aim through the returning glints.','line',21,1.1,2,(b,t,d,hit)=>{
    const xs=[0,-1.8,1.7,-.7,0], zs=[0,.23,.49,.72,1],p=phase(t,.17,.81)*4;
    for(let i=0;i<4;i++){
      if(i>0){
        b.put('slab',xs[i],1.45,zs[i]*d,1.13,1.56,.14,3,0,i%2?.62:-.62,.12);
        b.ring(xs[i],1.45,zs[i]*d,.77,0,0,i%2?.62:-.62);
        b.put('orb',xs[i],.15,zs[i]*d,.37,.13,.37,2);
        b.stick(xs[i],.05,zs[i]*d,xs[i],1.36,zs[i]*d,.06,2);
      }
      if(p<=i) continue;
      const f=Math.min(1,p-i),x=xs[i]+(xs[i+1]-xs[i])*f,z=(zs[i]+(zs[i+1]-zs[i])*f)*d;
      b.stick(xs[i],1.45,zs[i]*d,x,1.45,z,.068,1);
      b.star(x,1.45,z,.54);
      b.put('veil',x,1.45,z,.55,.62,.5,1);
      if(p<i+1||i===3) hit('signal',x,z,1.08);
    }
  }),
  light('chromafold','Chromafold','A folded strip of spectrum opens into seven diverging blades of color.','line',18,1,1.85,(b,t,d,hit)=>{
    const p=phase(t,.15,.8), w=phase(t,.28,.77);
    for(let i=0;i<7;i++){
      const l=i-3,x=l*w*1.03,z=d*p*(1-.035*Math.abs(l)),h=.85+.16*(3-Math.abs(l));
      b.stick(.11*l,1.05,.4,x,h,z,.047,i);
      b.put('gem',x,h,z,.18,.37,.84,i,0,l*.065,-l*.18);
      const fold=phase(t,.015,.31);
      b.put('panel',x,h,z,Math.max(.1,.41*fold),.4+fold*.32,.8,i,1.1,l*.07,-.12*l);
      b.put('veil',x,h,z,.29,.32,.84,i);
      b.star(x,h,z,.21);
      if(t>.16&&t<.83) hit('spectrum',x,z,.72);
    }
  },rainbow)
];
