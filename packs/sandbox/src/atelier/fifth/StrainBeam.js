import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, ShaderMaterial } from 'three';

// As the weight lands, the brass leaves compress beneath it. A travelling
// flexural pulse runs through the pivot into the lifting fork, then rebounds.
export function strainBeam(lever) {
  const pos=[], coords=[], indices=[];
  for(let leaf=0;leaf<3;leaf++){
    for(let j=0;j<=56;j++){
      const u=j/56, bell=Math.sin(Math.PI*u);
      for(let k=0;k<5;k++){
        const s=(k-2)/2;
        pos.push(-1.61+4.16*u,-.07-leaf*.09+bell*.085*(1-s*s),
          .45+s*(.24+.17*bell));
        coords.push(u,s,leaf);
      }
      if (j===56) continue;
      const a=(leaf*57+j)*5;
      for(let k=0;k<4;k++) indices.push(a+k,a+k+5,a+k+1,a+k+1,a+k+5,a+k+6);
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('strain',new Float32BufferAttribute(coords,3));geo.setIndex(indices);
  const time={value:0};
  const mat=new ShaderMaterial({
    side:DoubleSide,uniforms:{time},
    vertexShader:`attribute vec3 strain;uniform float time;varying vec3 v;varying float load;
      void main(){
        v=strain;float forward=clamp((time-.40)/.22,0.,1.);
        float back=clamp((time-.62)/.21,0.,1.);
        float wave=exp(-22.*pow(abs(strain.x-forward),2.))*sin(3.14159*forward);
        float rebound=exp(-24.*pow(abs(strain.x-(1.-back)),2.))*sin(3.14159*back);
        load=wave+.44*rebound;
        vec3 p=position;
        p.y+=(.28+.22*strain.z)*(wave-.36*rebound)*(1.-.4*abs(strain.y));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 v;varying float load;
      void main(){
        float shear=pow(.5+.5*cos(51.*v.x+8.*v.y-4.*load),4.);
        float edge=smoothstep(.72,.98,abs(v.y));
        vec3 steel=mix(vec3(.15,.074,.058),vec3(.82,.43,.15),.3*shear+.60*edge);
        vec3 c=mix(steel,vec3(1.36,.87,.47),min(1.,load*(.43+.66*shear)));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  lever.add(new Mesh(geo,mat));
  return time;
}
