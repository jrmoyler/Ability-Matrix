import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, PlaneGeometry, ShaderMaterial } from 'three';

// Coordinates are in the assembly stage's XZ plane. Each circuit leaves a
// socket through a fan of parallel copper traces, turns 45° and reaches a via.
export function circuitBoard(group, pads) {
  const material = new ShaderMaterial({
    uniforms: {cycle: {value: 0}},
    vertexShader: `varying vec2 loc;
      void main(){loc=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 loc; uniform float cycle;
      float trace(vec2 p,vec2 a,vec2 b){
        vec2 v=b-a;
        float q=clamp(dot(p-a,v)/max(.0001,dot(v,v)),0.,1.);
        return length(p-a-q*v);
      }
      void main(){
        vec2 p=loc;
        float cut=abs(p.x)+abs(p.y);
        if(cut>4.21)discard;
        vec3 solder=mix(vec3(.018,.07,.065),vec3(.036,.16,.13),.5+.5*cos(28.*p.y));
        float copper=0.,charge=0.,vias=0.;
        ${pads.map(([x,z],i)=>`{
          vec2 socket=vec2(${x.toFixed(3)},${z.toFixed(3)});
          float seat=smoothstep(${(i+.69).toFixed(3)},${(i+.79).toFixed(3)},cycle);
          for(int line=0;line<4;line++){
            float k=float(line);
            vec2 a=socket+vec2(.08+k*.13,0.);
            float signZ=${i===0?'-1.':'1.'};
            vec2 b=a+vec2(0.,signZ*(.48+.12*k));
            vec2 c=b+vec2(.30,signZ*.30);
            vec2 d=c+vec2(${i===1?'.23':'.63'},0.);
            float dist=min(trace(p,a,b),min(trace(p,b,c),trace(p,c,d)));
            float mask=1.-smoothstep(.020,.053,dist);
            float via=1.-smoothstep(.021,.047,abs(length(p-d)-.055));
            copper=max(copper,mask); vias=max(vias,via);
            float packet=.45+.55*pow(.5+.5*cos(5.*length(p-a)-cycle*14.),4.);
            charge=max(charge,(mask+via)*seat*packet);
          }
        }`).join('\n')}
        float margin=min(2.53-abs(p.x),1.99-abs(p.y));
        float edge=1.-smoothstep(.016,.04,abs(margin-.08));
        vec3 surface=mix(solder,vec3(.57,.28,.075),max(copper,edge*.55));
        surface=mix(surface,vec3(.84,.61,.24),vias);
        gl_FragColor=vec4(mix(surface,vec3(.32,1.18,.78),min(charge,1.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const board = new Mesh(new PlaneGeometry(5.06,3.98), material);
  board.rotation.x=-Math.PI/2;
  board.position.y=.079;
  group.add(board);
  const cycle=material.uniforms.cycle;
  attachBusTest(group,pads,cycle);
  return cycle;
}

// Each seated die drives its own flexible copper bus up to the gangway test
// point. The following die keeps running the already-closed lanes.
function attachBusTest(group,pads,cycle) {
  const pos=[],data=[],indices=[];
  for(const [i,[x,z]] of pads.entries()){
    const dx=-x,dz=-z,len=Math.hypot(dx,dz);
    for(let step=0;step<=32;step++){
      const u=step/32;
      for(let col=0;col<5;col++){
        const s=(col-2)/2, width=.12+.16*Math.sin(Math.PI*u);
        pos.push(x+dx*u-dz*s*width/len,.33,z+dz*u+dx*s*width/len);
        data.push(u,s,i);
      }
      if(step===32)continue;
      const a=(i*33+step)*5;
      for(let k=0;k<4;k++)indices.push(a+k,a+k+5,a+k+1,a+k+1,a+k+5,a+k+6);
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('bus',new Float32BufferAttribute(data,3));geo.setIndex(indices);
  const mat=new ShaderMaterial({
    side:DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,uniforms:{cycle},
    vertexShader:`attribute vec3 bus;uniform float cycle;varying vec3 v;varying float charge;
      void main(){
        v=bus;charge=clamp((cycle-bus.z-.70)/.24,0.,1.);
        vec3 p=position;
        float bend=sin(3.14159*bus.x);
        p.y+=charge*(1.30*bus.x+.52*bend+.22*bend*(1.-bus.y*bus.y));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 v;varying float charge;uniform float cycle;
      void main(){
        if(v.x>charge||charge<.01)discard;
        float edge=smoothstep(.66,.96,abs(v.y));
        float trace=smoothstep(.25,.8,cos(v.y*9.42));
        float packet=pow(.5+.5*cos(v.x*13.-cycle*18.+v.z),5.);
        vec3 c=mix(vec3(.028,.21,.22),vec3(.67,.35,.10),edge);
        c+=vec3(.28,.89,.63)*packet*trace;
        gl_FragColor=vec4(c,.52+.29*edge+.15*packet);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new Mesh(geo,mat);mesh.frustumCulled=false;group.add(mesh);
}
