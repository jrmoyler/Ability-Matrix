// Route a single travelling projectile against its first geometric crossing.
// World coordinates use X/Z. A water lane carries the remaining distance
// along its current. A crystal facet bends a ray toward its own face normal.
const EPS = 1e-6;
const cross = (x, z, dx, dz) => x * dz - z * dx;
const WATER = 'mechanics/weave/hydrostatic-labyrinth';
const GLASS = 'mechanics/weave/prismatic-cathedral';

export function crossedWeave(links, from, to) {
  const dx=to[0]-from[0], dz=to[2]-from[2], length=Math.hypot(dx,dz);
  if(length<EPS) return null;
  let best=null, tied=false;
  for(const link of links) {
    if(link.uid!==WATER && link.uid!==GLASS) continue;
    const {ax,az,bx,bz}=link.shape, ex=bx-ax, ez=bz-az;
    const det=cross(dx,dz,ex,ez);
    if(Math.abs(det)<EPS) continue;
    const t=cross(ax-from[0],az-from[2],ex,ez)/det;
    const edge=cross(ax-from[0],az-from[2],dx,dz)/det;
    if(t<=EPS || t>=1-EPS || edge<0 || edge>1) continue;
    if(best && t>best.t+EPS)continue;
    if(best && Math.abs(t-best.t)<=EPS){tied=true;continue;}
    tied=false;best={link,t,ex,ez};
  }
  if(!best || tied) return null;
  const {link,t,ex,ez}=best;
  const edgeLength=Math.hypot(ex,ez), tx=ex/edgeLength, tz=ez/edgeLength;
  const incidentX=dx/length,incidentZ=dz/length;
  const tangent=incidentX*tx+incidentZ*tz, sign=tangent<0?-1:1;
  let outX=tx*sign, outZ=tz*sign;
  if(link.uid===GLASS) {
    // The crystal pack's prism shader uses an air/glass index ratio of 0.66.
    const refractedTangent=tangent*.66;
    const normalSign=incidentX*(-tz)+incidentZ*tx<0?-1:1;
    const normal=normalSign*Math.sqrt(1-refractedTangent**2);
    outX=tx*refractedTangent-tz*normal;
    outZ=tz*refractedTangent+tx*normal;
  }
  const at=[from[0]+t*dx,to[1],from[2]+t*dz], remaining=(1-t)*length;
  return {id:link.id,uid:link.uid,ownerId:link.ownerId,kink:at,endpoint:[at[0]+outX*remaining,to[1],at[2]+outZ*remaining]};
}
