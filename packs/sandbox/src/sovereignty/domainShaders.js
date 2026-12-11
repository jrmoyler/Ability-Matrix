import { noiseGLSL } from '../shaders/lib/noise.glsl.js';

// One linked program shared across the entire collection. The base contour
// remains on the authored footprint even as the carvings grow and erode.
export const vertexShader = /* glsl */ `
attribute vec4 aRelief;
uniform float uTime, uGrowth, uStill, uMode, uFall;
uniform vec3 uAnchor;
varying vec4 vRelief;
varying vec3 vPosition, vEye;
void main() {
  vec3 p = position;
  float t = aRelief.y;
  float phase = uTime * 2. + aRelief.w;
  float moving=1.-uStill;
  float phaseOffset=aRelief.w*2.37;
  if (aRelief.x > 5.5) {
    float sail=aRelief.z;
    float travel=(1.-uStill)*uGrowth;
    float wave=sin(t*13.-uTime*3.+phaseOffset);
    if(uMode==0. || uMode==9. || uMode==14.){
      p.y*=1.+.23*wave*travel;
      p.x+=travel*sail*.11*cos(phaseOffset+uTime*3.+t*8.);
    } else if(uMode==3. || uMode==6.){
      p.y+=travel*.11*wave;
      p.x+=travel*.115*cos(t*11.-uTime*2.+phaseOffset);
    } else if(uMode==2.){
      p.y+=travel*.078*sin(t*35.+uTime*9.);
    } else if(uMode==8. || uMode==16.){
      p.y+=travel*.046*max(0.,wave);
    } else if(uMode==18.){
      p.x+=travel*.12*wave*sail;
    }
    float staging=mix(1.,smoothstep(.0,.74,uGrowth-.21*t),moving);
    p.y*=staging*uGrowth;
  } else if (aRelief.x > 3.5) {
    p.y *= uGrowth;
  } else if (aRelief.x > 2.5) {
    p.y *= uGrowth;
    p += uAnchor;
  } else if (aRelief.x > 1.5) {
    float drift = (1.-uStill)*uGrowth;
    float lift = min(1.,max(0.,p.y));
    if(uMode==0. || uMode==6. || uMode==8. || uMode==14.) {
      p.xz += drift*lift*lift*vec2(.109*sin(phase+p.y*4.),.077*cos(phase+t*3.));
    } else if(uMode==3. || uMode==7. || uMode==9. || uMode==16.) {
      p.y *= 1.+.22*sin(phase*1.6+p.x*4.+p.z*2.)*drift;
    } else if(uMode==12. || uMode==15. || uMode==18.) {
      p.y += drift*.16*sin(phase+2.*t);
    } else if(uMode==13.) {
      p.y += drift*.13*(1.+cos(phase));
    } else if(uMode==2.) {
      p.x += drift*.073*lift*sin(18.*phase+t*43.);
    }
    p.y *= mix(.05,1.,uGrowth);
  }
  // The collider is already inert during collapse. The border remains
  // registered to its last footprint. Physical forms retire by material.
  float loss=uFall*moving;
  if(loss>0. && aRelief.x>1.5 && abs(aRelief.x-4.)>.4){
    float lift=sin(3.14159*loss);
    vec2 release=vec2(cos(phaseOffset),sin(phaseOffset));
    if(uMode==0. || uMode==6. || uMode==9. || uMode==14.){
      p.y+=loss*(.52+.83*t);
      p.xz+=.31*loss*release;
    } else if(uMode==1. || uMode==4. || uMode==5. || uMode==21.){
      p.y+=max(.0,sin(3.14159*min(1.,loss*1.4)))*(.14+.43*t);
      p.xz+=loss*release*(.36+.57*t);
    } else if(uMode==3. || uMode==7. || uMode==20.){
      p.y*=1.-loss;
      p.xz+=.15*lift*release;
    } else if(uMode==8. || uMode==16.){
      p.y*=1.-loss;
      p.xz*=1.-loss*loss;
    } else if(uMode==13.){
      p.y=max(.0,p.y-1.5*loss*loss);
    } else if(uMode==15. || uMode==12. || uMode==17.){
      float a=loss*1.47;
      p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz*(1.-loss*loss);
    } else {
      p.y+=lift*t*.39;
      p.xz+=loss*.22*release;
    }
  }
  vPosition = p;
  vRelief = aRelief;
  vec4 eye = modelViewMatrix*vec4(p,1.);
  vEye = eye.xyz;
  gl_Position = projectionMatrix * eye;
}
`;

export const fragmentShader = /* glsl */ `
${noiseGLSL}
uniform vec3 uDark,uBody,uHot;
uniform float uTime,uGrowth,uMode,uFall,uIntegrity,uOwner,uCharge,uContest,uMute,uLink,uMark,uPower;
varying vec4 vRelief;
varying vec3 vPosition,vEye;
uniform vec4 uShape,uEdges[16];
uniform int uProfile,uCount;
uniform float uAngle;
float segment(vec2 p, vec2 a, vec2 b){
  vec2 v=b-a;
  return length(p-a-v*clamp(dot(p-a,v)/max(dot(v,v),.000001),0.,1.));
}
float edgeDistance(vec2 p){
  float d=length(p);
  if(uProfile==0) return min(uShape.x-d,d-uShape.y);
  if(uProfile==1) return uShape.x-length(p-vec2(0.,clamp(p.y,-uShape.w,uShape.w)));
  if(uProfile==2 || uProfile==3){
    if(uProfile==3) p.y-=uShape.w;
    vec2 bounds=uShape.zw-abs(p);
    return min(bounds.x,bounds.y);
  }
  if(uProfile==4) return min(uShape.x-d,segment(vec2(abs(p.x),p.y),vec2(0.),uShape.x*vec2(sin(uAngle),cos(uAngle))));
  if(uProfile==5){
    float span=100.;
    for(int j=0;j<16;j++){
      if(j>=uCount) break;
      span=min(span,segment(p,uEdges[j].xy,uEdges[j].zw));
    }
    return span;
  }
  if(uProfile==6) return 2.;
  return uShape.x-d;
}
float hair(float p) {
  return 1.-smoothstep(.02,.045+min(.15,fwidth(p)),abs(fract(p)-.5));
}
float engraving(vec2 p,float t){
  float r=length(p), a=atan(p.y,p.x+.00001);
  float n=snoise(vec3(p*.84,.15*t));
  float m=uMode;
  if(m==0.) return hair(n*.91+r*.39-t*.29)*.73+.27*max(n,0.);
  if(m==1.) return .5*(hair(dot(abs(p),vec2(.9,.45))+n*.2)+hair(p.y*.79+.1*n));
  if(m==2.) return hair(p.x*.69+floor(p.y*3.)*.18)*(.6+.4*cos(p.y*2.-t*4.));
  if(m==3.) return .49*(hair(p.x+.41*n-t*.24)+hair(p.y*.67+n*.46+t*.18));
  if(m==4.) return hair(p.x*.65+.2*n+floor(p.y*.88)*.5);
  if(m==5.) return .56*(hair(p.x+p.y*.72)+hair(-p.x+p.y*.72));
  if(m==6.) return hair(p.x*.96+.17*sin(p.y-t))*smoothstep(.0,.96,sin(p.y*2.-t*3.));
  if(m==7.) return hair(r*1.7-.35*t)*(.56+.43*cos(a*8.));
  if(m==8.) return hair(.6*r+.66*n+sin(5.*a+r)*.39);
  if(m==9.) return smoothstep(.36,.63,n)*(.68+.32*sin(p.y*3.-t));
  if(m==10.) return hair(3.82*a)*smoothstep(.4,4.,r);
  if(m==11.) return hair((abs(p.x)+abs(p.y))*.68)*hair(p.y*.3);
  if(m==12.) return max(hair(.58*r+a*.4775-.11*t)*.58,step(.985,n));
  if(m==13.) return hair(.93*length(p-vec2(1.21,.0))+.23*t)*(.39+.26*cos(7.*a));
  if(m==14.) return smoothstep(.04,.77,-n)*hair(1.41*p.x-.26*p.y+n);
  if(m==15.) return hair(2.7*log(.2+r)+.34*t+n*.09);
  if(m==16.) return hair(n*.72+r*.21+.08*sin(4.*t));
  if(m==17.) return hair(cos(6.*a)*.42+r*.73)*hair(r*.23);
  if(m==18.) return hair(r+.14*sin(3.*t+p.x*2.))*hair(.72*length(p-vec2(2.,0.)));
  if(m==19.) return hair(a*9.5493)*max(hair(.72*r),step(.86,fract(.72*r)));
  if(m==20.) return hair(p.y*.87-abs(p.x)*.68-.9*t);
  if(m==21.) return hair(max(abs(fract(p.x)-.5),abs(fract(p.y)-.5))+.07)*step(.0,n);
  return hair(max(abs(p.x),abs(p.y))*.72-.18*t);
}
void main() {
  float role=vRelief.x, s=vRelief.y, h=vRelief.z, t=uTime;
  vec3 color;
  float opacity;
  if(role<.5){
    float mark=engraving(vPosition.xz,t);
    float dist=max(0.,edgeDistance(vPosition.xz));
    float haze=snoise(vec3(vPosition.xz*1.22,.27*t));
    float tide=exp(-2.1*dist);
    bool rock=uMode==1.||uMode==4.||uMode==5.;
    bool sap=uMode==0.||uMode==8.||uMode==9.||uMode==16.;
    bool surf=uMode==3.||uMode==6.||uMode==12.||uMode==14.||uMode==15.||uMode==18.;
    float grain=snoise(vec3(vPosition.xz*2.55+vec2(haze*.42),uMode));
    float stratum=rock?floor(haze*4.)*.05:sap?.29*haze+.061*grain:surf?.19*sin(2.*t+haze*3.):0.;
    float inlay=hair(dist*2.6+.13+stratum)*step(dist,.82);
    float filigree=hair(dist*1.88+.11*haze+.07*t)*step(dist,1.21);
    float moss=smoothstep(.19,.76,haze+.26*mark);
    // Directional microrelief from derivatives in view space. Mineral
    // facets hold still, liquid caustics advect, organic veins branch.
    float relief=rock?floor(grain*3.)*.067+haze*.5:sap?abs(grain+haze*.5):surf?sin(haze*3.+grain*.2+t):mark*.22;
    vec3 dp=vec3(vPosition.x,relief*.084,vPosition.z);
    vec3 bump=cross(dFdx(dp),dFdy(dp));
    bump*=inversesqrt(max(dot(bump,bump),1.e-16));
    float sun=clamp(dot(bump*sign(bump.y),normalize(vec3(-.62,.61,.42))),0.,1.);
    float glint=pow(sun,12.)*(sap?.21:.57);
    float seal=clamp(.28*inlay+.39*filigree*tide+mark*.46+tide*.23+.69*glint,0.,1.);
    color=mix(uDark,uBody,.52+.37*moss+.24*mark);
    color=mix(color,uHot,seal);
    color*=.38+.78*sun;
    opacity=clamp(.15+.12*moss+.22*mark+.22*tide+.18*inlay+.19*filigree*tide+.29*glint,0.,.76)*uGrowth;
    // Keep the floor quiet at the centre. Broad bands carry material cues
    // while the edge bears the saturated response and readable silhouette.
    float radius=length(vPosition.xz);
    if(uMode==0.){
      float kiln=smoothstep(.12,.64,mark+.27*haze+.24*tide);
      color=mix(uDark*.41,color,kiln);
      opacity*=.43+.56*kiln;
    } else if(uMode==3.||uMode==6.||uMode==20.){
      float lamina=hair(.51*vPosition.z+.12*haze-.44*t);
      color=mix(color,uHot,.29*lamina);
      opacity*=.62+.31*lamina;
    } else if(uMode==8.||uMode==9.||uMode==16.){
      opacity*=.46+.48*tide;
      color=mix(color,uDark,.34-.23*tide);
    } else if(uMode==11.){
      float lane=1.-smoothstep(.1,.84,abs(radius-(uShape.x+uShape.y)*.5));
      color=mix(color,uHot,.47*lane);
      opacity+=lane*.12*uGrowth;
    } else if(uMode==14.||uMode==15.){
      color=mix(uDark,color,.31+.39*tide);
      opacity*=.36+.58*tide+.21*moss;
    } else if(uMode==12.||uMode==17.||uMode==7.||uMode==13.){
      opacity*=.51+.41*tide;
    }
  } else if(role<1.5){
    float mist=snoise(vec3(s*.96,h*2.2-t*.58,uMode*.31));
    float flux=sin(s*3.-t*2.+mist*1.5);
    float plume=smoothstep(.06,.9,mist+.25*flux+.52-h)*uGrowth;
    plume+=.62*exp(-h*6.)*uGrowth;
    float foot=1.-smoothstep(.018,.094,h);
    float tooth=step(.68,fract(s*(1.+uOwner*.35))) * (1.-smoothstep(.12,.17,h));
    float thread=hair(h*5.-.23*flux)*step(h,.19);
    float crossed=clamp(hair(s-h)+hair(s+h),0.,1.)*uContest;
    float link=hair(4.*h+.51*sin(s*4.-t))*uLink;
    color=mix(uDark,uBody,.69+.27*flux);
    float skin=sin(s*(1.4+.11*uMode)+uMode);
    float rim=.46+.26*skin+.24*flux;
    if(uMode==0.||uMode==8.||uMode==9.||uMode==16.){
      plume*=1.36;
      thread*=.06;
      rim*=.62;
    } else if(uMode==1.||uMode==4.||uMode==5.){
      plume*=.31;
      thread*=step(.52,skin);
      rim=.51*step(.35,skin);
    } else if(uMode==3.||uMode==6.||uMode==15.){
      thread=hair(h*3.-.31*sin(s*1.6-t))*step(h,.33);
      plume*=.62;
    }
    color=mix(color,uHot,clamp(rim*foot+.4*thread+.63*tooth+link,0.,1.));
    color=mix(color,vec3(1.,.42,.13),crossed);
    opacity=clamp(foot*(.36+.35*rim)+tooth*.51+thread*.34+plume*.43+crossed*.67+link*.63,0.,1.);
    opacity*=mix(.31,1.,step(fract(s*.38),uIntegrity));
    opacity*=1.-smoothstep(.72,1.,h);
  } else if(role>6.5) {
    // Low-opacity curtains. Their vertical span and cross section are
    // independently sampled from the physical boundary and authored medium.
    float phase=vRelief.w*1.76;
    float turbulence=snoise(vec3(s*3.+phase,h*2.6-.63*t,t*.14));
    float softness=smoothstep(.0,.17,s)*smoothstep(.0,.17,1.-s);
    float peak=1.-smoothstep(.53,.99,h);
    color=mix(uBody,uHot,.31+.21*turbulence);
    opacity=softness*peak*.36;
    if(uMode==0.){
      float heat=clamp(1.-h*1.27+.49*turbulence,0.,1.);
      color=mix(uDark,uBody,smoothstep(.08,.6,heat));
      color=mix(color,uHot,smoothstep(.52,.97,heat));
      opacity=smoothstep(.12,.66,heat)*peak*.8;
    } else if(uMode==3.){
      float foam=smoothstep(.74,.96,h+.11*turbulence);
      color=mix(uBody*.62,uHot,.18+.73*foam);
      opacity=softness*(.23+.39*foam+.24*hair(2.3*s-.42*t+.24*turbulence));
    } else if(uMode==5.){
      float bevel=min(min(h,1.-h),min(s,1.-s));
      float refractBand=hair(.67*s+.38*h-.14*t);
      color=mix(uBody,uHot,.35+refractBand*.61);
      opacity=.16+.53*(1.-smoothstep(.02,.08,bevel))+.22*refractBand;
    } else if(uMode==9.){
      float pocket=smoothstep(.02,.84,turbulence+.59-h);
      opacity=softness*peak*pocket*.48;
      color=mix(uDark,uBody,.19+.61*pocket);
    } else if(uMode==10.){
      float dust=pow(max(.0,turbulence),3.);
      color=mix(uBody,uHot,.42+dust);
      opacity=(.14+.14*dust)*peak*(1.-s*.52);
    } else if(uMode==14.||uMode==15.){
      color=mix(uDark,uBody,.22+.24*turbulence);
      opacity=softness*peak*(.41+.28*turbulence);
    } else if(uMode==17.){
      float script=step(.57,fract(9.*s+.28*h))*hair(h*2.+.22*sin(93.*s));
      opacity=.09+.43*script+.17*(1.-h);
    } else if(uMode==18.){
      float seam=hair(.47*h+.28*s+.24*sin(t+phase));
      color=mix(uBody,uHot,seam);
      opacity=.1+.24*seam+.42*step(.971,h);
    }
    opacity*=uGrowth;
  } else if(role>5.5){
    float lane=vRelief.w;
    float rate=uMode==2.?1.38:uMode==13.?.64:uMode==19.?.16:.42;
    float p=fract(s-t*rate+lane*.13);
    float head=pow(p,5.);
    float trace=.29+.65*head;
    color=mix(uBody,uHot,.26+.69*head);
    if(uMode==2.){
      trace=.46+.47*pow(.5+.5*cos(t*8.-lane*2.+s*4.),3.);
    } else if(uMode==4.){
      trace=.94;
      color=mix(uDark,uBody,.46+.31*sin(6.*s+lane));
    } else if(uMode==8.||uMode==16.){
      float pulse=uMode==8.?head:pow(abs(sin(3.7*t+lane*.21-3.*s)),8.);
      trace=.88;
      color=mix(uDark,uBody,.38+.54*pulse);
    } else if(uMode==7.||uMode==17.){
      trace=.18+.57*head+.12*hair(6.*s);
    } else if(uMode==13.){
      // Increase point density at the downstream end of a stream.
      trace=.16+.76*pow(fract(s*2.-rate*t+lane*.1),4.);
      color=mix(uBody,uHot,trace);
    } else if(uMode==11.){
      trace=.34+.37*hair(s*5.);
    } else if(uMode==19.){
      trace=.83;
      color=mix(uBody,uHot,.5+.5*cos(t*6.2831853-lane*.523599));
    } else if(uMode==22.){
      trace=.36+.49*pow(.5+.5*cos(t*4.+lane*1.67),3.);
    }
    opacity=trace*uGrowth;
  } else if(role>3.5 && role<4.5) {
    color=uDark*.18;
    opacity=(1.-smoothstep(.0,.96,length(vec2(s,h))))*.89*uGrowth;
  } else {
    vec3 normal=cross(dFdx(vEye),dFdy(vEye));
    normal*=inversesqrt(max(dot(normal,normal),1.e-16));
    vec3 V=normalize(-vEye);
    vec3 L=normalize(vec3(-.42,.82,.46));
    float fresnel=pow(1.-clamp(abs(dot(normal,V)),0.,1.),3.);
    float diffuse=.48+.5*dot(normal,L);
    float spec=pow(max(0.,dot(normal,normalize(L+V))),24.);
    float seam=hair(s*1.6-.41*t+vRelief.w*.66);
    float glaze=.5+.5*sin(h*8.+s*9.-t*2.5+vRelief.w);
    color=mix(uDark,uBody,.24+.54*diffuse+.19*glaze);
    color=mix(color,uHot,clamp(.45*fresnel+.22*seam+.69*spec+.16*s+uMark*.4,0.,1.));
    opacity=.83;
    if(uMode==1.||uMode==5.){
      color=mix(color,uHot,.26*glaze*fresnel);
      color*=.73+.42*diffuse;
    } else if(uMode==4.){
      color*=.68+.19*sin(vPosition.y*32.+glaze)+.19*diffuse;
      opacity=.96;
    } else if(uMode==13.){
      color=mix(uDark,color,.32+.58*fresnel);
      opacity=.95;
    } else if(uMode==20.){
      color=mix(uBody,color,.53);
    }
    if(role>4.5){
      color=mix(uDark*.39,color,.19+.44*diffuse+.21*seam);
      opacity=.91*uGrowth;
    } else if(role>2.5){
      if(uCharge<=0.) discard;
      float lit=step(vPosition.y, uCharge);
      color=mix(color,uHot,.14+.29*lit)*(.4+.68*lit);
      opacity=.94;
    }
  }
  if(uMute>0.){
    color=mix(color,vec3(.25,.32,.37),uMute*.82);
    opacity*=1.-uMute*.76*step(.45,fract((vPosition.x+vPosition.z)*1.87));
  }
  opacity*=1.-uFall;
  if(opacity<.008) discard;
  gl_FragColor=vec4(color*(.79+.23*uPower),opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
