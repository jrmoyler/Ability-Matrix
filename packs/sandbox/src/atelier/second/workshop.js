import {
  BufferGeometry, CatmullRomCurve3, Color, DoubleSide, ExtrudeGeometry, Float32BufferAttribute,
  Group, LatheGeometry, Mesh, MeshStandardMaterial, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3
} from 'three';

export const TAU = Math.PI * 2;
export const sin = Math.sin, cos = Math.cos, pi = Math.PI;
export const clamp = (u) => Math.max(0, Math.min(1, u));
export function phase(t, a, b) { return clamp((t-a)/(b-a)); }
export function smooth(u) { return u*u*(3-2*u); }
export function window(t,a,b) { return smooth(phase(t,a,a+.065))*(1-smooth(phase(t,b-.12,b))); }
export function group(parent,x=0,y=0,z=0) {
  const node = new Group();
  parent.add(node); node.position.set(x,y,z);
  return node;
}
export function at(node,x=0,y=0,z=0) { node.position.set(x,y,z); return node; }
export function show(node, size) {
  node.visible = size > .002;
  node.scale.setScalar(Math.max(.001,size));
}
export function series(n, fn) { return Array.from({length:n},(_,i)=>fn(i,i*TAU/n)); }
// Material coordinates travel with the artifact. These low-contrast finishes
// retain the arena lighting and keep the inlaid and load-bearing parts distinct.
const finishes = {
  crystal: `float band = abs(fract(dot(atelierP,vec3(1.7,2.6,.9))) - .5);
    float edge = 1. - smoothstep(.016,.045,band);
    diffuseColor.rgb *= .86 + .14*smoothstep(.08,.46,band);
    diffuseColor.rgb += atelierTrim * (.19 * edge);`,
  wind: `vec2 warp = atelierP.xz*34. + atelierP.yy*19.;
    float weave = sin(warp.x)*sin(warp.y);
    diffuseColor.rgb *= .92 + .08*weave;
    float stripe = abs(fract(atelierP.z*1.7 + atelierP.x*.46) - .5);
    diffuseColor.rgb += atelierTrim * (.11 * (1.-smoothstep(.014,.044,stripe)));`,
  sound: `float groove = abs(fract(13.*atelierP.y + 3.*length(atelierP.xz)) - .5);
    diffuseColor.rgb *= .78 + .22*smoothstep(.045,.19,groove);
    diffuseColor.rgb += atelierTrim * (.085 * (1.-smoothstep(.02,.052,groove)));`,
  nature: `float grain = sin(32.*atelierP.x + 3.*sin(4.*atelierP.y) + 9.*atelierP.z);
    float rib = abs(fract(4.*atelierP.y - 2.7*abs(atelierP.x)) - .5);
    diffuseColor.rgb *= .89 + .09*grain;
    diffuseColor.rgb += atelierTrim * (.11 * (1.-smoothstep(.015,.046,rib)));`,
  poison: `vec3 q = atelierP*8.;
    float mottle = sin(q.x+1.4*sin(q.z))*sin(q.y*.8+q.z);
    diffuseColor.rgb *= .81 + .17*mottle;
    diffuseColor.rgb += atelierTrim * (.13*smoothstep(.4,.85,mottle));`
};
export function palette(finish, base, trim, light, metal=.32) {
  const trimColor = new Color(trim);
  return [base,trim,light].map((c,i)=>{
    const material = new MeshStandardMaterial({
      color:c, emissive:new Color(c), emissiveIntensity:[.09,.25,.73][i],
      metalness:i===0?metal:metal*.65, roughness:[.42,.28,.26][i],
      side:DoubleSide, flatShading:i===0,
    });
    material.onBeforeCompile = shader => {
      shader.uniforms.atelierTrim = {value:trimColor};
      shader.vertexShader = 'varying vec3 atelierP;\n'+shader.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n atelierP=position;');
      shader.fragmentShader = 'varying vec3 atelierP; uniform vec3 atelierTrim;\n'+shader.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n{\n'+finishes[finish]+'\n}');
    };
    material.customProgramCacheKey = () => 'atelier-second-'+finish;
    return material;
  });
}
function mesh(parent, geometry, material) {
  const part = new Mesh(geometry,material);
  parent.add(part);
  return part;
}
// An uneven six-sided lozenge with a long crown and a shorter point, cut in
// three bands. Explicit planar triangles catch light independently on turning.
export function gem(parent,m,r,h, tilt=.12,n=6) {
  const points=[], ring=(i,s,y,dx=0)=>[r*s*cos(i*TAU/n)+dx,y,r*s*sin(i*TAU/n)];
  for(let i=0;i<n;i++) {
    const a=ring(i,.84,-.23*h), b=ring(i+1,.84,-.23*h), c=ring(i,1,.16*h), d=ring(i+1,1,.16*h);
    points.push(...[0,-h*.5,0],...a,...b,...a,...c,...b,...c,...d,...b,...c,...[tilt*r,.5*h,0],...d);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(points,3)); geo.computeVertexNormals();
  return mesh(parent,geo,m);
}
export function plaque(parent,m,xy,depth=.10) {
  const s=new Shape();
  xy.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); s.closePath();
  const geo = new ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:1,bevelSize:.023,bevelThickness:.022,steps:1});
  geo.translate(0,0,-depth*.5);
  return mesh(parent,geo,m);
}
export function wire(parent,m,path,r=.045) {
  const c=new CatmullRomCurve3(path.map(p=>new Vector3(...p)));
  return mesh(parent,new TubeGeometry(c,Math.max(6,path.length*2),r,6,false),m);
}
export function revolve(parent,m,ry,n=20) {
  return mesh(parent,new LatheGeometry(ry.map(([r,y])=>new Vector2(r,y)),n),m);
}
export function orb(parent,m,x,y,z,rx,ry=rx,rz=rx) {
  const o=at(mesh(parent,new SphereGeometry(1,14,10),m),x,y,z);
  o.scale.set(rx,ry,rz); return o;
}
export function loop(parent,m,r,width=.045,start=0,end=TAU,rise=0) {
  return wire(parent,m,Array.from({length:33},(_,i)=>{
    const u=i/32,a=start+(end-start)*u; return [r*cos(a),u*rise,r*sin(a)];
  }),width);
}
// Curved, double-sided membranes running between two authored rails.
export function sheet(parent,m,rail,count=22) {
  const vertices=[];
  for(let i=0;i<count;i++) {
    const [a,b]=rail(i/count), [c,d]=rail((i+1)/count);
    vertices.push(...a,...b,...c,...c,...b,...d);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(vertices,3)); g.computeVertexNormals();
  return mesh(parent,g,m);
}
export function blades(parent,m,n,outline,depth=.12) {
  return series(n,(_,a)=>{
    const hub=group(parent); hub.rotation.y=a;
    return plaque(hub,m,outline,depth);
  });
}
export function spell(id,label,element,hint,accent,cast,range,radius,duration,build,update) {
  return {id,label,element,hint,accent,cast,range,radius,duration,build,update};
}
