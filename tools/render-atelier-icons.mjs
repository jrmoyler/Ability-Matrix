// Bake the actual posed sculptures into small spellbook illustrations. The
// orthographic projection uses each mesh's transform and instance colors.
// Run from the repository root with Node.js and Python/Pillow.
import { spawnSync } from 'node:child_process';
import { Color, Matrix4, Vector3 } from 'three';
import { spells } from '../packs/sandbox/src/atelier/roster.js';
import { Group } from 'three';
const toEye = new Vector3(.74,.70,1).normalize();
const right = new Vector3().crossVectors(new Vector3(0,1,0),toEye).normalize();
const up = new Vector3().crossVectors(toEye,right);
const sun = new Vector3(-.45,.85,.55).normalize();
const pose = new Matrix4(), world = new Matrix4();
const a = new Vector3(), b = new Vector3(), c = new Vector3();
const normal = new Vector3(), edge = new Vector3(), base = new Color(), color = new Color();
const pictures = spells.map(spell => {
  const root = new Group(), triangles = [], art = spell.build(root);
  for (let i=0;i<=35;i++) spell.update(art,i/60,8,()=>{});
  root.updateMatrixWorld(true);
  root.traverseVisible(mesh => {
    const geo = mesh.geometry, material = mesh.material;
    if (!mesh.isMesh || !geo?.attributes.position || !material || material.opacity < .1) return;
    // Ground marks and flame sheets store a noise seed in their red channel.
    // These flat shader proxies do not describe the sculpture's silhouette.
    if (geo.type === 'PlaneGeometry' && material.uniforms?.clock && material.uniforms?.fade) return;
    const count = mesh.isInstancedMesh ? mesh.count : 1;
    const points = geo.attributes.position, indices = geo.index;
    for (let n=0;n<count;n++) {
      world.copy(mesh.matrixWorld);
      if (mesh.isInstancedMesh) { mesh.getMatrixAt(n,pose); world.multiply(pose); }
      base.copy(material.color ?? new Color(spell.accent));
      if (mesh.instanceColor) mesh.getColorAt(n,base);
      const get = (v,i) => v.fromBufferAttribute(points,indices ? indices.getX(i) : i).applyMatrix4(world);
      const length = indices?.count ?? points.count;
      for (let i=0;i+2<length;i+=3) {
        get(a,i);get(b,i+1);get(c,i+2);
        normal.subVectors(b,a).cross(edge.subVectors(c,a));
        if (normal.lengthSq()<1e-12) continue;
        normal.normalize();
        if (normal.dot(toEye)<0) normal.negate();
        const light=.52+.94*Math.max(0,normal.dot(sun))+.19*(1-Math.abs(normal.dot(toEye)))**2;
        color.copy(base).multiplyScalar(light);
        triangles.push([a.dot(right),-a.dot(up),b.dot(right),-b.dot(up),c.dot(right),-c.dot(up),
          (a.dot(toEye)+b.dot(toEye)+c.dot(toEye))/3,color.getHex()]);
      }
    }
  });
  if (!triangles.length) throw Error('No visible geometry for ' + spell.id);
  // Rasterize each cast independently to cap memory, even with dense models.
  const paint=spawnSync('python',['-c',`
import sys,json,io,base64
from PIL import Image,ImageDraw
faces=json.load(sys.stdin)
xs=[x for face in faces for x in face[:6:2]]; ys=[y for face in faces for y in face[1:6:2]]
scale=300/max(max(xs)-min(xs),max(ys)-min(ys),.0001)
cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2
im=Image.new('RGBA',(320,320));d=ImageDraw.Draw(im)
for f in sorted(faces,key=lambda f:f[6]):
 p=[((f[i]-cx)*scale+160,(f[i+1]-cy)*scale+160) for i in (0,2,4)]
 k=f[7];d.polygon(p,fill=(k>>16,(k>>8)&255,k&255,255))
buf=io.BytesIO();im.resize((80,80),Image.Resampling.LANCZOS).save(buf,'PNG');print(base64.b64encode(buf.getvalue()).decode())
`],{input:JSON.stringify(triangles),encoding:'utf8',maxBuffer:16*1024*1024});
  if(paint.status!==0)throw Error(paint.stderr);
  return paint.stdout.trim();
});
const bake=spawnSync('python',['-c',`
import sys,json,io,base64
from PIL import Image
tiles=json.load(sys.stdin);sheet=Image.new('RGBA',(800,80*((len(tiles)+9)//10)))
for i,t in enumerate(tiles):sheet.paste(Image.open(io.BytesIO(base64.b64decode(t))),(i%10*80,i//10*80))
sheet.save('icons/elemental-atelier.webp',lossless=True)
`],{input:JSON.stringify(pictures),encoding:'utf8'});
if(bake.status!==0)throw Error(bake.stderr);
