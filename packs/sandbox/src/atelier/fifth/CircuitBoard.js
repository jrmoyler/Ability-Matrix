import { Mesh, PlaneGeometry, ShaderMaterial } from 'three';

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
  return material.uniforms.cycle;
}
