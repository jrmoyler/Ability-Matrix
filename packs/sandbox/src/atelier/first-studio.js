import * as T from 'three';
import {frame} from '../core/FrameUniforms.js';
import {sculptures} from './first-solids.js';
import { Fields } from './first-fields.js';
import { LAYER } from '../core/Layers.js';

export const tau = Math.PI * 2, sin = Math.sin, cos = Math.cos;
export const unit = x => Math.max(0, Math.min(1, x));
export const ramp = (t, a, b) => unit((t-a)/(b-a));
export function ease(t) { t = unit(t); return t*t*(3-2*t); }
export const arch = t => sin(Math.PI*unit(t));
const shapes = {
  ...sculptures,
  slab: () => new T.BoxGeometry(1,1,1),
  pebble: () => new T.IcosahedronGeometry(.5,0),
  lens: () => new T.SphereGeometry(.5,18,12),
  tooth: () => new T.ConeGeometry(.5,1,6),
  rod: () => new T.CylinderGeometry(.5,.5,1,10),
  ring: () => new T.TorusGeometry(.5,.055,6,40),
};
const axis = new T.Vector3(0,1,0);
const geometries = new Map();
const sr = {
  fire:['#471c20','#d74d20','#ffe394'], frost:['#285f86','#86d3ec','#f1ffff'],
  storm:['#38305e','#746ed6','#d7fbff','#be8355'], water:['#134c62','#32a6b0','#d1fff3','#87b9ac'],
  earth:['#503930','#a57a49','#f3cb81'],
};
const grain = {
  fire:'sin(vP.y*9.0 + sin(vP.x*11.0 + uClock*9.0)*2.0 - uClock*11.0)',
  frost:'cos((vP.x + vP.y*.55)*32.0+floor(vP.z*6.0)*2.2)',
  storm:'sin(vP.y*14.0+floor(vP.x*15.0 + uClock*8.0)*2.0)',
  water:'sin(vP.y*20.0 + sin(vP.z*7.0+uClock*7.0)*3.0 + uClock*7.0)',
  earth:'sin(vP.y*24.0+sin(vP.z*4.0+vP.x*4.0)*2.8)',
};
// Each instance carries its surface colour. Model-space texture keeps markings
// attached to moving bodies, while view-space normals keep facets readable.
function surface(element) {
  return new T.ShaderMaterial({
    uniforms:{uClock:{value:0},uFade:{value:1},uLightDir:frame.uLightDir,uGlow:frame.uGlobalGlow},
    vertexShader:`varying vec3 vN,vP,vColour,vEye;
    void main(){vP=position; vColour=instanceColor;
      vec3 s=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
      vN=normalize(normalMatrix*mat3(instanceMatrix)*(normal/max(s,vec3(.000001))));
      vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.0);vEye=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float uClock,uFade,uGlow; uniform vec3 uLightDir;varying vec3 vN,vP,vColour,vEye;
    void main(){vec3 n=normalize(vN);float rim=pow(1.0-abs(dot(n,normalize(vEye))),2.4);
      float vein=smoothstep(.55,.98,${grain[element]});
      vec3 light=normalize(mat3(viewMatrix)*uLightDir);
      float diffuse=.47+.70*max(dot(n,light),0.);
      float spec=pow(max(0.,dot(n,normalize(light+normalize(vEye)))),${element==='water'?'42.':element==='frost'?'28.':'12.'});
      float rough=fract(sin(dot(floor(vP*49.),vec3(41.73,11.82,77.92)))*4354.37);
      vec3 col=vColour*(diffuse+vein*.17+rough*.065)+(.06*vein+.25*rim)*sqrt(vColour);
      col+=spec*sqrt(vColour)*${element==='earth'?'0.23':'0.76'}+pow(max(max(vColour.r,vColour.g),vColour.b),4.)*vColour*.16*uGlow;
      ${element==='earth'?`
      float seam=abs(sin((vP.y+vP.x*.18)*18.+sin(vP.z*5.+vP.x*4.)*1.7));
      float cleft=1.-smoothstep(.025,.095,seam);
      col*=.79+.21*rough;
      col=mix(col,col*vec3(.3,.39,.48),cleft*.74);
      `:''}
      gl_FragColor=vec4(col,uFade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,transparent:true,depthWrite:true,
  });
}
class Studio {
  constructor(group,element) {
    this.group=group;
    this.fields=new Fields(group,element);
    this.paint=surface(element);
    const pigments=element==='earth'?['#48423e','#9c826c','#e5c7a0']:sr[element];
    this.inks=pigments.map(c=>new T.Color(c));
    this.batches={};
    this.pen=new T.Object3D();
    this.dir=new T.Vector3();
  }
  begin(t) {
    this.paint.uniforms.uClock.value=t;
    this.paint.uniforms.uFade.value=ease(t/.065)*ease((1-t)/.13);
    for(const batch of Object.values(this.batches)) batch.count=0;
  }
  mark(shape,ink,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
    this.pen.rotation.set(rx,ry,rz);
    this.place(shape,ink,x,y,z,sx,sy,sz);
  }
  link(ink,x,y,z,xx,yy,zz,width,shape='rod') {
    this.dir.set(xx-x,yy-y,zz-z);
    const len=this.dir.length();
    if(len<.002)return;
    this.pen.quaternion.setFromUnitVectors(axis,this.dir.multiplyScalar(1/len));
    this.place(shape,ink,(x+xx)/2,(y+yy)/2,(z+zz)/2,width,len,width);
  }
  place(shape,ink,x,y,z,sx,sy,sz) {
    let batch=this.batches[shape];
    if(!batch){
      if(!geometries.has(shape)) geometries.set(shape,shapes[shape]());
      batch=new T.InstancedMesh(geometries.get(shape),this.paint,100);
      batch.frustumCulled=false;batch.castShadow=true;batch.count=0;batch.layers.set(LAYER.WORLD);
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.batches[shape]=batch;this.group.add(batch);
    }
    if(batch.count>=100)throw Error('Atelier instance capacity exceeded');
    this.pen.position.set(x,y,z);this.pen.scale.set(Math.max(.001,sx),Math.max(.001,sy),Math.max(.001,sz));
    this.pen.updateMatrix();
    batch.setMatrixAt(batch.count,this.pen.matrix);batch.setColorAt(batch.count,this.inks[ink]);batch.count++;
  }
  end() {
    for(const batch of Object.values(this.batches)){
      batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
    }
  }
}
export function scene(element,id,label,hint,cast,range,radius,duration,draw) {
  return {id,label,hint,element,accent:sr[element][1],cast,range,radius,duration,
    build(group){const art=new Studio(group,element);return art;},
    update(art,t,reach,strike){art.begin(t);art.fields.begin(t,strike);draw(art,t,reach,art.fields.forward);art.end();art.fields.end();},
  };
}
export function fringe(a,t,x,y,z,n,spread,height,shape='pebble'){
  for(let i=0;i<n;i++){
    const ang=i*2.39996, k=.58+.42*((i*13)%11)/10;
    const d=spread*t*k, size=(.09+.09*k)*(1-.85*t);
    a.mark(shape,i%3,x+cos(ang)*d,y+arch(t)*height*k,z+sin(ang)*d,size,size*(1.5+k),size,t*4,ang,t*2);
  }
}
