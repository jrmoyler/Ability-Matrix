import { spell, phase, pulse, TAU, sin, cos } from './brush.js';

const dusk=['#b090ff','#eddcff','#7235bf','#b44ea8'];
function shadow(id,label,hint,cast,range,radius,duration,paint) {
  return spell({id,label,hint,element:'shadow',contactScale:.48,cast,range,radius,duration},dusk,paint);
}
export const shadows=[
  shadow('gloammoth','Gloam Moth','A broad-winged moth swerves down the lane, dusting the ground with violet scales beneath each wingbeat.','line',19,1.5,2.05,(b,t,d,hit)=>{
    const p=phase(t,.08,.8),x=1.22*sin(p*TAU*1.25),z=p*d,y=1.64+.32*sin(p*15),flap=.25+.85*sin(p*23);
    b.put('gem',x,y,z,.18,.22,.82,2);
    for(const s of [-1,1]){
      const X=x+s*1.48*cos(flap),Y=y+1.48*sin(flap);
      b.stick(x,y,z+.38,X,Y,z+.94,.038,0);
      b.stick(X,Y,z+.94,x+s*.38,y,z-.62,.055,3);
      b.put('wing',x,y,z,s*1.47,1,1.19,0,0,0,s*flap);
      b.put('veil',x+s*.65*cos(flap),y+.72*sin(flap),z+.1,.41,.09,.39,3,0,0,s*flap);
      for(let k=0;k<4;k++){
        const w=.55+k*.18;
        b.stick(x,y+.06,z+.1,x+s*w*cos(flap),y+.07+w*sin(flap),z+.57-k*.31,.024,3);
      }
      const ocX=x+s*.85*cos(flap),ocY=y+.85*sin(flap)+.07;
      b.put('orb',ocX,ocY,z+.18,.19,.06,.29,1,0,s*.3,s*flap);
      b.put('orb',ocX,ocY+.055,z+.18,.09,.04,.16,2,0,s*.3,s*flap);
      b.stick(x,y,z+.46,x+s*.22,y+.34,z+.82,.029,1);
      for(let j=1;j<=5;j++)b.put('gem',X+s*j*.026,Y-j*.16,z-j*.21,.038,.1,.05,0);
    }
    if(t>.08&&t<.83)hit('wings',x,z,1.48);
  }),
  shadow('longhound','Long Hound','A low shadow hound runs the line before springing forward in a long final pounce.','line',23,1.35,2.3,(b,t,d,hit)=>{
    const run=phase(t,.04,.49),leap=phase(t,.49,.81),p=.57*run+.43*leap;
    const lateral=2.15*sin(TAU*p),yaw=Math.atan2(TAU*2.15*cos(TAU*p),d),z=0;
    b.pose(lateral,d*p,yaw);
    const y=1.05+.15*Math.abs(sin(t*36))+1.8*sin(Math.PI*leap);
    for(let j=0;j<10;j++){
      const f=j/10,tail=z-.85-j*.155,puff=.18*(1-f);
      b.put('seed',sin(j*.85+t*7)*f*.25,y+.18+.45*f,tail,puff,puff*1.3,puff*1.6,j%2?0:2);
    }
    b.put('seed',0,y,z,.37,.42,1.02,2,0,0,-.12);
    b.put('gem',0,y+.54,z+.84,.38,.45,.56,0,-.34);
    b.put('gem',0,y+.44,z+1.22,.23,.21,.41,2);
    b.put('gem',0,y+.27,z+1.16,.19,.11,.35,0,-.1);
    b.put('veil',0,y+.02,z-.48,.36,.28,.74,0);
    b.put('basalt',0,y-.01,z-.42,.33,.37,.65,0,0,0,-.21);
    b.put('orb',0,y+.21,z+.46,.39,.47,.56,2,-.38);
    b.put('gem',0,y+.39,z+1.48,.19,.14,.27,0);
    for(let j=0;j<7;j++){
      const f=j/7;
      b.put('gem',0,y+.42+.21*(1-f),z+.48-f*1.37,.20*(1-.4*f),.25,.27,0,-.63);
    }
    b.stick(0,y+.04,z-.84,0,y+.64,z-1.55,.13,2);
    for(const s of [-1,1]){
      b.put('bronze',s*.22,y+.88,z+.76,.15,.30,.15,0,-.53);
      b.put('cone',s*.21,y+1.05,z+.76,.19,.64,.19,2,-.32);
      b.put('cone',s*.17,y+.34,z+1.34,.049,.15,.049,1,Math.PI);
      b.put('orb',s*.31,y+.28,z+.53,.15,.3,.29,0,-.49);
      b.star(s*.29,y+.63,z+1.03,.11,1);
      for(const end of [-1,1]){
        const stride=.43*sin(t*29+s*2+end*2)*(1-leap)+.54*end*leap,hip=z+end*.62;
        b.stick(s*.26,y,hip,s*.29,y-.44,hip+stride,.095,0);
        b.put('orb',s*.33,y-.91,hip+stride*.61+.21,.13,.10,.21,0);
        b.stick(s*.29,y-.44,hip+stride,s*.33,y-.92,hip+stride*.61+.16,.069,2);
      }
    }
    if(t>.12&&t<.82)hit('pounce',lateral+sin(yaw),p*d+cos(yaw),leap>.8?1.35:.79);
  }),
  shadow('nightgnomon','Night Gnomon','A black sundial casts a rotating shadow. Only the sweeping hand strikes the dial face.','zone',20,3.4,2.45,(b,t,d,hit)=>{
    const q=phase(t,.16,.8),a=q*TAU-.84;
    b.put('dialface',0,.079,0,2.94,1,2.94,0);
    b.ring(0,.08,0,3,3);
    b.put('gem',0,1.12,0,.36,1.5,.64,2,-.31);
    b.put('panel',0,.95,0,.94,.88,.78,0,0,.95,.23);
    b.put('orb',-1.85*cos(a),1.61,-1.85*sin(a),.22,.22,.22,1);
    b.put('veil',-1.85*cos(a),1.61,-1.85*sin(a),.31,.33,.31,3);
    for(let i=0;i<24;i++){
      const A=i*TAU/24;
      b.put('gem',1.88*cos(A),.12,1.88*sin(A),.092,.045,.21,i%2?0:3,0,-A);
    }
    for(let i=0;i<12;i++){
      const u=i*TAU/12;
      b.stick(2.44*cos(u),.09,2.44*sin(u),2.85*cos(u),.09,2.85*sin(u),.057,i%3===0?1:0);
    }
    for(let i=1;i<=5;i++){
      const r=.57*i,x=r*cos(a),z=r*sin(a);
      b.put('bronze',(r-.285)*cos(a),.112,(r-.285)*sin(a),.32-i*.020,.027,.65,0,0,Math.PI/2-a);
      b.put('gem',x,.146,z,.11,.019,.20,3,0,Math.PI/2-a);
      if(t>.16&&t<.82)hit('hand',x,z,.59);
    }
    b.star(2.9*cos(a),.23,2.9*sin(a),.33,1);
  }),
  shadow('cellardoor','Cellar Door','A dark cellar door opens under the target. Reaching fingers curl over the rim before the lid slams shut.','zone',18,2.3,2.4,(b,t,d,hit)=>{
    const open=phase(t,.13,.36)*(1-phase(t,.61,.72)),a=open*1.48;
    b.pose(0,0,1.05);
    b.put('abyss',0,.083,0,1.64,1,1.29,2);
    for(let k=-2;k<=2;k++){
      b.put('bronze',k*.615,.14+1.25*sin(a),-1.25+1.25*cos(a),.59,.14,2.5,0,-a);
    }
    for(const along of [.46,1.99]){
      b.put('slab',0,.22+along*sin(a),-1.25+along*cos(a),3.12,.13,.18,1,-a);
    }
    b.put('rim',0,.23+1.98*sin(a),-1.25+1.98*cos(a),.25,.28,.24,3,Math.PI/2-a);
    b.put('veil',0,.26,0,.53,.19,.41,2);
    for(const x of [-1.65,1.65])b.stick(x,.13,-1.32,x,.13,1.32,.082,1);
    b.stick(-1.52,.21+1.24*sin(a),-1.25+1.24*cos(a),1.52,.21+1.24*sin(a),-1.25+1.24*cos(a),.052,2);
    for(const side of [-1,1]){
      b.put('gem',side*1.42,.22+2.19*sin(a),-1.25+2.19*cos(a),.12,.13,.12,1);
    }
    const hand=pulse(t,.27,.73);
    for(const s of [-1,1]) for(let i=0;i<4;i++){
      const x=s*(.72+i*.19),z=.58+i*.105,h=(1.28-i*.16)*hand;
      if(!i){
        b.put('orb',s*.97,.25+hand*.44,.54,.42,.45*hand+.01,.21,2,-.46,0,s*.22);
        b.put('veil',s*.97,.36+hand*.39,.54,.59,.68*hand+.02,.37,0);
      }
      b.stick(x,.13,z,x,h+.15,z+.25,.068,2);
      b.stick(x,h+.15,z+.25,x+s*.06,h*.76+.15,z+.51,.057,3);
      b.put('gem',x+s*.06,h*.76+.12,z+.51,.065,.13,.07,1);
    }
    if(t>.37&&t<.51)hit('clutch',.85*sin(1.05),.85*cos(1.05),1.55);
    if(t>.69&&t<.77)hit('lid',0,0,2.15);
  }),
  shadow('thornstitch','Thornstitch','A crooked seam stitches forward along the floor. Side thorns unfold successively from its bends.','line',20,1.2,2.25,(b,t,d,hit)=>{
    const p=phase(t,.06,.77)*10;
    for(let i=0;i<10&&i<=p;i++){
      const s=i%2?1:-1,x=i===0?0:.89*sin((i-1)*1.27),z=i*d/10,f=Math.min(1,p-i),X=x+(.89*sin(i*1.27)-x)*f,Z=z+d*.1*f;
      b.stick(x,.13,z,X,.13,Z,.095,2);
      const spread=.22+.15*sin(i*1.3);
      const mid=(x+X)*.5, midZ=(z+Z)*.5;
      b.put('abyss',mid,.064,midZ,.18,1,Math.max(.10,(Z-z)*.5),2,0,.15*s);
      b.stick(mid-spread,.13,midZ-.13,mid,.38,midZ,.039,3);
      b.stick(mid,.38,midZ,mid+spread,.13,midZ+.19,.039,3);
      b.put('veil',X,.13,Z,.27,.09,.27,2);
      if(f<1){
        b.put('gem',X,.36,Z,.13,.14,.69,1,.49,s*.29);
        b.ring(X,.42,Z-.42,.16,0,0);
      }
      const grow=phase(p-i,.56,1.55),dx=X+s*(.3+1.18*grow),dz=Z-.62*grow;
      b.stick(X,.14,Z,dx,.16+.94*grow,dz,.068,0);
      b.put('gem',dx,.22+1.08*grow,dz,.09*grow,.39*grow,.09*grow,3,0,0,-s*.51);
      if(f<1)hit('thread',X,Z,.73);
      if(grow>.22&&p-i<1.9)hit('thorn',dx,dz,.75);
    }
  })
];
