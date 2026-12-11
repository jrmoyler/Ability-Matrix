// Isolated renderer evidence. No arena actors, castables, or device claims.
// PLAYWRIGHT_MODULE=... CHROMIUM_EXECUTABLE=... node tools/capture-sovereignty-relief.mjs /tmp/territory-strips
import { createServer } from 'vite';
import { mkdir,writeFile } from 'node:fs/promises';
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out=process.argv[2] || '/tmp/territory-strips';
await mkdir(out,{recursive:true});
const server=await createServer({root:'packs/sandbox',server:{host:'127.0.0.1',port:5216,hmr:false}});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage(), errors=[];
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  await page.goto(server.resolvedUrls.local[0]+'src/sovereignty/presentation.js');
  const count=await page.evaluate(async()=>{
    const source=await (await fetch(location.href)).text();
    const T=await import(source.match(/from "([^"]+three[^"]+)"/)[1]);
    const {DomainPresentation}=await import('/src/sovereignty/presentation.js');
    const {observeEdges}=await import('/src/sovereignty/signals.js');
    const {DOMAINS}=await import('/src/sovereignty/catalog.js');
    const {DomainEngine}=await import('/src/sovereignty/engine.js');
    const {contains}=await import('/src/sovereignty/spatial.js');
    const scene=new T.Scene(), view=new DomainPresentation(scene);
    const camera=new T.OrthographicCamera(-8,8,5,-5,.1,100);
    camera.position.set(6,16,-18);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    camera.layers.enable(1);
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(480,300);
    renderer.setClearColor(0x101827);
    scene.add(new T.GridHelper(40,40,0x253149,0x1a263b));
    window.strip=i=>{
      const d=DOMAINS[i], engine=new DomainEngine({seed:73});
      const sheet=document.createElement('canvas');
      sheet.width=1920;sheet.height=1080;
      const ctx=sheet.getContext('2d');
      ctx.fillStyle='#080f1e';ctx.fillRect(0,0,sheet.width,sheet.height);
      ctx.font='bold 24px sans-serif';ctx.fillStyle='#fff';
      ctx.fillText(d.name+'   /   '+d.element.toUpperCase()+'   •   Isolated DomainEngine   /   software WebGL   /   seed 73',18,33);
      const accept=result=>{if(!result.ok) throw new Error(result.reason);return result.id;};
      const id=accept(engine.create(d,{origin:[0,0,0],ownerId:'home',castId:'origin'}));
      const step=n=>{for(let k=0;k<n;k++) engine.step();};
      const primary=()=>engine.instances.find(a=>a.id===id);
      function inside(){
        for(let x=0;x<6;x+=.5) for(let z=.5;z<8;z+=.5) if(contains(primary(),[x,0,z])) return [x,0,z];
        throw Error('missing interior');
      }
      const clips=[], span=new T.Box3();
      const p=new T.Vector3(), m=new T.Matrix4();
      const frame=label=>{
        const observer={id:'away',teamId:'away',element:d.element};
        const edges=observeEdges(engine,observer,engine.instances);
        view.update(engine.instances,engine.tick,engine.history,false,null,observer,edges);
        clips.push({label,instances:engine.instances,tick:engine.tick,history:engine.history,observer,edges});
        for(const {mesh} of view.views.values()){
          mesh.updateMatrixWorld();
          m.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld);
          const a=mesh.geometry.attributes.position;
          for(let k=0;k<a.count;k++) span.expandByPoint(p.fromBufferAttribute(a,k).applyMatrix4(m));
        }
      };
      frame('Request');
      step(Math.floor(d.formation/2));frame('Formation');
      step(d.formation-engine.tick);frame('Activation');
      step(30);frame('Active');
      const pos=inside();
      const other=accept(engine.create(DOMAINS[i===4?1:4],{origin:pos,ownerId:'away',castId:'rival'}));
      step(25);frame('Overlap');
      accept(engine.action(id,{type:'capture',actorId:'away',teamId:'away',amount:25,position:inside()}));
      frame('Contested');
      accept(engine.cancel(other));step(13);
      accept(engine.action(id,{type:'suppress',actorId:'away',ticks:12}));frame('Suppressed');
      step(13);frame('Recovery');
      accept(engine.action(id,{type:d.anchor?'damageAnchor':'damage',actorId:'away',amount:d.integrity}));
      step(2);frame("Break");
      step(4);frame("Collapse");
      step(4);frame("Residue");
      step(3);frame("Disposed");
      if(scene.children.length!==1 || engine.instances.length) throw Error('leaked territory');
      // Lock one camera for all twelve phases, including the widest rotation
      // and opposing perimeter. Use no camera motion to simulate growth.
      const c=span.getCenter(new T.Vector3()),extent=span.getSize(new T.Vector3());
      const h=Math.max(extent.y,extent.x/1.6)*.5+.5;
      camera.left=c.x-h*1.6;camera.right=c.x+h*1.6;
      camera.top=c.y+h;camera.bottom=c.y-h;
      camera.updateProjectionMatrix();
      clips.forEach(({label,instances,tick,history,observer,edges},j)=>{
        view.update(instances,tick,history,false,null,observer,edges);
        renderer.render(scene,camera);
        const x=(j%4)*480,y=48+Math.floor(j/4)*344;
        ctx.drawImage(renderer.domElement,x,y);
        ctx.fillStyle='#bfdce6';ctx.font='17px monospace';
        ctx.fillText('T'+tick+'   '+label,x+14,y+26+300);
      });
      return [d.element,sheet.toDataURL('image/webp',.86).split(',')[1]];
    };
    return DOMAINS.length;
  });
  for(let i=0;i<count;i++){
    const [element,data]=await page.evaluate(i=>window.strip(i),i);
    if(errors.length) throw new Error(errors.join('\n'));
    await writeFile(out+'/'+element+'.webp',Buffer.from(data,'base64'));
    console.log(element);
  }
} finally {
  await browser.close();
  await server.close();
}
