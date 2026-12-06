import { surfaceFamily } from './animated.js';

export const holySurface=surfaceFamily('holy',['#81492c','#efc285','#fff3c3'],`
  float tessera=pow(.5+.5*cos(27.*u+3.*abs(v)+i),9.);
  float inset=exp(-abs(abs(v)-.53)*15.);
  color=mix(body,middle,.26+.63*lambert)+trim*(.18*inset+.44*edge+.25*rim+.15*tessera);
  density=.52+.30*inset+.10*edge;
`,{
  'pilgrimstairs':[10,`
    float stair=floor(i/2.),s=2.*mod(i,2.)-1.,start=.07+stair*.135,light=pulse(t,start,start+.31);
    float x=.79*sin(stair*.99-.75),z=(stair+1.)*L/5.;
    float h=.15+stair*.21+.51*pulse(t,start,start+.24);
    float r=(.17+.57*u)*sin(PI*u),a=2.4*u+v*.86;
    vec3 p=vec3(x+s*(.98+r*cos(a)),h+.5+u*1.36*light+.13*v*(1.-u),z+r*sin(a));
    return vec4(p,gate(t,start,start+.38,.05));
  `],
  'mercydoors':[6,`
    float open=ease(t,.1,.36)*(1.-ease(t,.55,.67)),lane=i-2.5;
    float aperture=1.38*open;
    float x=lane*.36*open+(.19+.38*u)*v;
    float y=(2.76-.32*abs(lane))*(1.-u)+.15*u+.12*sin(PI*u);
    return vec4(x*(1.+.89*u),y,.16+u*(1.22+1.51*open),gate(t,.12,.76,.09)*open*(.67+.22*aperture));
  `],
  'livingrubric':[8,`
    float letter=floor(i/2.),turn=mod(i,2.)*2.-1.,beat=.24+letter*.13;
    float height=pulse(t,beat,beat+.29),a=turn*(.23+u*4.8)+.44*letter;
    vec2 pos=vec2(0.,L*(letter+1.)/4.-.5)+radial(a)*(.33+.54*u+.11*v);
    return vec4(ground(pos,.22+height*(.26+1.9*u)+.17*v*sin(PI*u)),gate(t,beat,beat+.31,.046));
  `],
  'vesperscales':[6,`
    float pan=floor(i/3.),s=2.*pan-1.,rib=mod(i,3.);
    float swing=.49*pulse(t,.17,.51)-.58*pulse(t,.48,.85),x=s*2.*cos(swing);
    float h=3.26+s*2.*sin(swing)-1.79,beat=mix(.24,.56,pan);
    float pour=pulse(t,beat,beat+.29),a=rib*TAU/3.+v*.61+u*.34;
    float r=mix(.53,1.15,u);
    return vec4(ground(vec2(x,0.)+radial(a)*r,mix(h,.10,u)),gate(t,beat,beat+.32,.045)*(.50+.48*pour));
  `],
  'brimminggrail':[6,`
    float f=ease(t,.57,.86),a=(i+u)*TAU/6.,r=.18+3.14*f;
    r+=(.08+.27*f)*v+.11*sin(5.*a+4.*f)*f;
    vec2 pos=vec2(1.89,.74)+radial(a)*r;
    float crest=(1.-v*v)*(.11+.41*sin(PI*f))+.16*(.5+.5*cos(9.*a-f*4.))*f;
    return vec4(ground(pos,.085+crest),gate(t,.565,.95,.056));
  `]
});
