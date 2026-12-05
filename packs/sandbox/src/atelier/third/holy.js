import { spell, phase, pulse, TAU, sin, cos } from './brush.js';

const pearl=['#ffe9a0','#fffbf0','#ffae68','#89cbd2'];
function holy(id,label,hint,cast,range,radius,duration,paint) {
  return spell({id,label,hint,element:'holy',cast,range,radius,duration},pearl,paint);
}

export const holies=[
  holy('pilgrimstairs','Pilgrim Stair','Five votive steps rise in procession. Each landing consecrates a separate patch of ground.','line',18,1.65,2.45,(b,t,d,hit)=>{
    for(let i=0;i<5;i++){
      const k=.07+i*.135,show=phase(t,k,k+.1),z=(i+1)*d/5;
      if(!show)continue;
      const y=.15+i*.24;
      b.put('slab',0,y*show,z,2.35,.24,d*.15,0);
      b.put('slab',0,y*show+.132,z,1.58,.022,d*.105,3);
      b.put('gem',0,y*show+.163,z,.24,.028,.34,1);
      b.put('veil',0,y+.16,z,.98,.17,.71,0);
      b.stick(-1.12,y*show+.13,z+d*.071,1.12,y*show+.13,z+d*.071,.04,1);
      for(const x of [-.98,.98]){
        b.put('bar',x,y+.32,z,.072,.41,.072,1);
        b.put('gem',x,y+.61+.035*sin(t*13+i),z,.065,.13,.065,2);
      }
      const beat=pulse(t,k,k+.23);
      if(beat>0)b.ring(0,.06,z,.32+1.4*beat,3);
      if(t>=k+.072&&t<k+.2)hit(i,0,z,1.65);
    }
  }),
  holy('mercydoors','Doors of Mercy','A pointed arch opens over the target. Its two heavy leaves swing shut and strike the threshold.','zone',19,2.6,2.7,(b,t,d,hit)=>{
    const open=phase(t,.1,.36)*(1-phase(t,.55,.67)),h=3.55*phase(t,0,.18),w=1.48;
    for(const s of [-1,1]){
      b.stick(s*w,0,0,s*w,h,0,.135,0);
      b.stick(s*w,h,0,0,h+.95,0,.13,1);
      const a=s*open*1.35,x=s*w-s*cos(a)*w*.5,z=-Math.abs(sin(a))*w*.5;
      b.put('door',x,.14,z,-s*w*.95,h*.84,1,2,0,-a);
      for(let j=0;j<4;j++){
        const local=(j-1.5)*w*.19,xx=x+local*cos(a),zz=z+local*sin(a)-.12;
        b.stick(xx,.28,zz,xx,h*.72,zz,.032,0);
      }
      b.put('veil',x,h*.50,z,w*.55,h*.55,.24,0);
      b.stick(x,.28,z,x,h*.85,z,.045,1);
      for(let j=0;j<3;j++){
        const q=(j+1)*h*.22;
        b.put('gem',x,q,z-.13,.24,.32,.07,0,0,-a);
      }
      b.put('gem',x,h*.52,z-.14,.11,.23,.11,0);
    }
    b.ring(0,.04,0,1+1.65*phase(t,.59,.79),0);
    const ray=pulse(t,.58,.83);
    b.put('veil',0,h*.55,0,1.23*open+.04,h*.57,.56,1);
    b.put('gem',0,2,0,.24*ray,2.7*ray,.24*ray,1);
    if(t>.625&&t<.75) hit('threshold',0,0,2.6);
  }),
  holy('livingrubric','Living Rubric','A scroll unrolls over the floor. Four illuminated letters come alive in reading order.','line',19,1.75,2.5,(b,t,d,hit)=>{
    const len=d*phase(t,.04,.5);
    b.put('slab',0,.1,len/2,2.7,.065,len,0);
    b.put('bar',0,.22,.15,.22,3.05,.22,2,0,0,Math.PI/2);
    b.put('bar',0,.29,len,.24,3.15,.24,2,0,0,Math.PI/2);
    for(const side of [-1,1])b.stick(side*1.18,.15,0,side*1.18,.15,len,.035,2);
    for(let i=0;i<4;i++){
      const z=d*(i+1)/4-.5;if(z>len)continue;
      const k=.24+i*.13,glow=pulse(t,k,k+.29),h=.17+glow*1.45;
      b.stick(-.52,.17,z-.45,0,h,z+.54,.08,2);
      b.stick(0,h,z+.54,.52,.17,z-.45,.08,2);
      b.stick(-.37,.18,z-.12,.37,.18,z-.12,.06,3);
      if(i%2===0)b.stick(-.31,.2,z+.26,.51,.2,z+.26,.048,3);
      if(i>1)b.ring(0,h+.07,z,.28,2);
      for(const side of [-1,1]){
        b.put('gem',side*.89,.18,z,.13,.036,.28,2);
        b.stick(side*.83,.185,z+.48,side*.96,.185,z+.68,.032,3);
      }
      b.put('veil',0,h+.16,z,.72*glow,1.0*glow,.44*glow,0);
      b.star(0,h+.28,z,glow*.56);
      if(t>k+.035&&t<k+.2)hit(i,0,z,1.75);
    }
  }),
  holy('vesperscales','Vesper Scales','Twin pans take turns descending beside the mark. Stand the aim point between two targets.','zone',18,3.3,2.6,(b,t,d,hit)=>{
    const swing=.49*pulse(t,.17,.51)-.58*pulse(t,.48,.85);
    b.stick(0,.08,0,0,3.58,0,.102,0);b.star(0,3.84,0,.49,1);
    b.ring(0,.06,0,.69,0);
    for(const s of [-1,1]){
      const x=s*2*cos(swing),y=3.26+s*2*sin(swing);
      b.stick(0,3.26,0,x,y,0,.088,0);
      for(let j=0;j<3;j++){
        const a=TAU*j/3;
        b.stick(x,y,0,x+.74*cos(a),y-1.62,.74*sin(a),.033,1);
      }
      for(let j=0;j<3;j++){
        const q=j*TAU/3;
        b.put('gem',x+.33*cos(q),y-1.45,.33*sin(q),.17,.29,.17,j===1?2:3);
      }
      b.put('orb',x,y-1.64,0,.8,.19,.8,0);
      b.ring(x,y-1.63,0,.8,2);
      b.put('veil',x,y-1.42,0,.82,.36,.82,0);
      if((s<0&&t>.28&&t<.43)||(s>0&&t>.59&&t<.76)){
        b.ring(x,.06,0,1.38,3);hit(s,x,0,1.56);
      }
    }
  }),
  holy('brimminggrail','Brimming Grail','A chalice fills, spills over its lip and sends a circular wave of benediction out from its foot.','zone',20,3.65,2.6,(b,t,d,hit)=>{
    b.put('orb',0,.18,0,.81,.19,.81,0);b.put('bar',0,.65,0,.14,.96,.14,0);
    for(let j=0;j<6;j++)b.ring(0,1.12+j*.18,0,.26+.135*j,j%2?0:1);
    b.put('orb',0,1.2+phase(t,.08,.44)*.82,0,.89,.1,.89,3);
    for(let i=0;i<12;i++){
      const a=TAU*i/12,p=phase(t,.4,.65);
      const x=cos(a),z=sin(a);
      b.stick(x*.28,1.12,z*.28,x*.94,2.02,z*.94,.049,0);
      if(p>0)b.stick(x*.94,2.02,z*.94,x*(.94+.51*p),2.02-1.92*p,z*(.94+.51*p),.037,3);
    }
    const r=1.4+2.25*phase(t,.58,.85);
    b.put('veil',0,1.87,0,.87,.31,.87,3);
    for(let n=0;n<12;n++){
      const u=(t*2.4+n/12)%1,a=n*2.4,spill=phase(t,.37,.48);
      b.put('orb',cos(a)*(.89+.45*u),2-u*u*1.91,sin(a)*(.89+.45*u),.08*spill,.15*spill,.08*spill,3);
    }
    if(t>.58){b.ring(0,.11,0,r,1);for(let i=0;i<18;i++){
      const a=i*TAU/18;if(t<.88)hit('wash',r*cos(a),r*sin(a),.78);
    }}
  })
];
