import {
  BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute,
  Mesh, ShaderMaterial, Vector3
} from 'three';
import { settings } from '../../config/settings.js';
import { frame } from '../../core/FrameUniforms.js';
import { LAYER } from '../../core/Layers.js';
import { paths } from './paths.js';
import { finishes, cutEdge } from './finishes.js';

const sections = 48;
// A folded blade section gives the front, spine and underside different normals.
const section = [[-1,0],[-.6,.21],[.22,.38],[1,0],[.24,-.22],[-.65,-.16],[-1,0]];

function geometryFor(profile, line, reach, element) {
  const positions = [], coordinates = [], indices = [];
  const up = new Vector3(0,1,0), tangent = new Vector3(), side = new Vector3();
  const lift = new Vector3(), center = new Vector3(), vertex = new Vector3();
  for (let copy = 0; copy < profile.copies; copy++) {
    const angle = copy * Math.PI * 2 / profile.copies;
    const points = profile.stations.map(([x,y,z]) => line
      ? new Vector3(copy ? -x : x,y,z*reach)
      : new Vector3(x*Math.cos(angle)-z*Math.sin(angle),y,z*Math.cos(angle)+x*Math.sin(angle)));
    const curve = new CatmullRomCurve3(points);
    for (let i = 0; i <= sections; i++) {
      const s = i / sections;
      curve.getPoint(s,center);
      curve.getTangent(s,tangent);
      if (i === 0) {
        side.crossVectors(tangent,Math.abs(tangent.y) < .94 ? up : new Vector3(0,0,1)).normalize();
      } else {
        // Transport the previous normal across vertical drops and return bends.
        side.addScaledVector(tangent,-side.dot(tangent)).normalize();
      }
      lift.crossVectors(side,tangent).normalize();
      const width = profile.width * cutEdge(element,s) * (.14 + .86*Math.pow(Math.sin(Math.PI*s),.57));
      for (let j = 0; j < section.length; j++) {
        const [lateral,height] = section[j];
        vertex.copy(center).addScaledVector(side,lateral*width).addScaledVector(lift,height*width);
        positions.push(vertex.x,Math.max(.065,vertex.y),vertex.z);
        coordinates.push(s,j/(section.length-1),copy/Math.max(1,profile.copies-1));
        if (i === sections || j === section.length-1) continue;
        const a = positions.length/3-1, b = a+section.length;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('stroke',new Float32BufferAttribute(coordinates,3));
  geometry.setIndex(indices);
  return geometry;
}

export class Gesture {
  constructor(group, spell) {
    this.spell = spell;
    this.profile = paths[spell.id];
    const [body,lit,edge,grain] = finishes[spell.element];
    const material = new ShaderMaterial({
      transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,
      uniforms:{clock:{value:0},opacity:{value:1},glow:frame.uGlobalGlow,body:{value:new Color(body)},lit:{value:new Color(lit)},edge:{value:new Color(edge)}},
      vertexShader:`
        attribute vec3 stroke;
        varying vec3 coord, eye;
        void main(){
          coord=stroke;
          vec4 mv=modelViewMatrix*vec4(position,1.);
          eye=-mv.xyz;
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`
        uniform vec3 body,lit,edge;
        uniform float clock,opacity,glow;
        varying vec3 coord,eye;
        void main(){
          float s=coord.x, a=coord.y, t=clock;
          float head=1.62*t-.08*coord.z;
          float age=head-s;
          if(age<0. || age>.63) discard;
          float envelope=smoothstep(0.,.055,age)*(1.-smoothstep(.18,.63,age));
          float grain=.5+.5*(${grain});
          float spine=1.-smoothstep(.015,.1,abs(a-.33));
          float fissure=smoothstep(.72,.96,grain);
          vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
          float facing=abs(dot(n,normalize(eye)));
          float bevel=.5+.5*dot(n,normalize(vec3(-.3,.78,.5)));
          vec3 ink=mix(body,lit,.14+.45*bevel+.28*grain);
          ink=mix(ink,edge,.54*spine+.21*fissure);
          ink+=edge*glow*(.24*pow(1.-facing,2.)+.36*spine)*(1.-smoothstep(.03,.22,age));
          float alpha=opacity*envelope*(.48+.34*grain+.18*spine);
          if(alpha<.015) discard;
          gl_FragColor=vec4(ink,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    this.mesh = new Mesh(new BufferGeometry(),material);
    this.mesh.layers.set(LAYER.VFX);
    this.mesh.visible = false;
    group.add(this.mesh);
  }

  reset(reach, reduced) {
    this.mesh.visible = false;
    this.reduced = reduced;
    const length = this.spell.cast === 'line' ? reach : 1;
    if (reduced || length === this.length) return;
    this.mesh.geometry.dispose();
    this.mesh.geometry = geometryFor(this.profile,this.spell.cast === 'line',length,this.spell.element);
    this.length = length;
  }

  update(t) {
    const {start,end} = this.profile;
    this.mesh.visible = !this.reduced && t > start && t < end;
    if (this.mesh.visible) {
      this.mesh.material.uniforms.clock.value = (t-start)/(end-start);
      this.mesh.material.uniforms.opacity.value = settings.global.opacity;
    }
  }
}
