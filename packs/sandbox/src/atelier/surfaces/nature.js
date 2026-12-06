import { surfaceFamily } from './animated.js';

export const natureSurface = surfaceFamily('nature',['#563c26','#9cca64','#f3cf88'],`
  float rib=exp(-abs(v)*12.)+pow(max(0.,cos(u*35.-3.*abs(v))),10.)*.47;
  color=mix(body,middle,.17+.67*lambert)+trim*(.32*rib+.17*edge+.28*rim);
  density=.86;
`,{
  // A maple key autorotates. The two curled wakes come directly off its wings.
  'samara-return':[2,`
    float back=step(.53,t),time=t-.095*u;
    float f=back>.5?1.-ease(time,.53,.92):ease(time,.08,.53);
    float travel=back>.5?phase(time,.53,.92):phase(time,.08,.53);
    float a=time*16.+i*PI, w=.19*v*sin(PI*u),r=(.53+.64*u)+w;
    vec3 p=vec3((1.-2.*back)*1.7*sin(PI*f)+r*cos(a),
      1.05+.76*sin(PI*travel)+.44*r*sin(a)-.34*u+w,L*f+.51*r*sin(a));
    return vec4(p,gate(t,.07,.95,.06)*(.79-.58*u));
  `],
  // Threads stretch from each dew-covered tip to the mark as the frond bends.
  'sundew-palms':[9,`
    float frond=floor(i/3.),j=mod(i,3.),a=frond*TAU/3.,beat=.21+frond*.115;
    float pitch=.13+1.16*ease(t,beat,beat+.25);
    vec2 ray=radial(a),side=vec2(-ray.y,ray.x);
    float length=1.72+.35*j;
    vec2 tip=ray*(2.68-length*sin(pitch)-.35*cos(pitch))+side*(j-1.)*.31;
    float h=length*cos(pitch)-.35*sin(pitch);
    vec2 location=mix(tip,ray*(.36+.11*j),u)+side*.21*sin(PI*u);
    float bead=.048+.069*pow(.5+.5*cos(28.*u-t*7.),4.);
    return vec4(ground(location+side*v*bead,.14+h*(1.-u)*(1.-u)+bead*(1.-v*v)),gate(t,beat-.09,beat+.43,.065)*.88);
  `],
  // Paper-thin parachutes open in sequence above their own fruit.
  'lantern-husks':[12,`
    float pod=floor(i/4.),j=mod(i,4.),beat=.27+pod*.195,p=phase(t,beat,beat+.27);
    float a=j*TAU/4.+p*.66,r=.16+1.13*u*p;
    float width=.34*sin(PI*u)*(.4+.6*p);
    vec2 dir=radial(a), pos=vec2(pod==1.?-.85:.58,(pod+1.)*L/3.);
    pos+=dir*r+vec2(-dir.y,dir.x)*width*v;
    return vec4(ground(pos,1.81+.92*sin(PI*p)+.84*u-.47*u*u-.15*v*v),
      gate(t,beat-.02,beat+.36,.04));
  `],
  'bramble-shuttle':[12,`
    float segment=floor(i/2.),s=2.*mod(segment,2.)-1.,side=2.*mod(i,2.)-1.;
    float head=phase(t,.07,.71)*6.,growth=clamp(head-segment,0.,1.);
    float cinch=ease(t,.74,.87),along=u*growth;
    float a=along*TAU*1.35+side*1.57,leaf=sin(PI*u)*(.15+.16*pow(sin(a),2.));
    vec3 p=vec3(s*1.68*(1.-2.*along)*(1.-.81*cinch)+.18*cos(a)+leaf*v,
      .39+.42*sin(PI*along)+.19*sin(a)+.19*(1.-v*v)*sin(PI*u),L*(segment+along)/6.);
    return vec4(p,gate(t,.06,.96,.04)*smoothstep(0.,.18,growth));
  `],
  // A split, lobed canopy releases loose leaves on the acorn impacts.
  'oakfall-cache':[15,`
    float branch=floor(i/5.),j=mod(i,5.),beat=.40+branch*.14;
    float grow=ease(t,.02,.36),drop=phase(t,beat+.10+j*.013,beat+.43+j*.011);
    float a=branch*TAU/3.+(j-2.)*.26,r=(.53+u*1.42)*grow+drop*.75;
    float w=sin(PI*u)*(.18+.24*pow(sin(PI*u*3.4),2.));
    vec2 dir=radial(a+.31*drop),pos=dir*r+vec2(-dir.y,dir.x)*w*v;
    float y=grow*(1.77+.76*sin(PI*u)+u*.29)+.14*(1.-v*v)-drop*drop*1.44;
    return vec4(ground(pos,y),gate(t,.025,.97,.085));
  `]
});
