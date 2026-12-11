"""Set CHROMIUM_EXECUTABLE and start the sandbox dev server (HMR off) at port 5199."""
import base64, json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/phase-ii/project-sovereignty/evidence')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':416,'height':256})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' else None)
 p.goto('http://127.0.0.1:5199/?sovereignty=1&warm=0',wait_until='domcontentloaded')
 p.wait_for_function('window.matrix?.territory',timeout=120000)
 p.evaluate("""async()=>{
   app.stop(); app.time.tick=function(){this.wallDelta=1/30;return 1/30};
   window.defs=(await import('/src/sovereignty/catalog.js')).DOMAINS;
   window.host=matrix.territory;
   app.frame();
   await matrix.select('linear/ice');
   app.combat.manager._acc=0; // Start the capture at a fixed tick after warmup.
 }""")
 for i in range(*(list(map(int,sys.argv[1:])) or [23])):
  row=p.evaluate("""async i=>{
   const d=defs[i]; matrix.clear();host.reset(7); host.arm(d);
   if(!await matrix.cast('linear/ice')) throw Error('cast failed');
   const sheet=document.createElement('canvas'), gl=app.renderer.gl, canvas=gl.domElement;
   sheet.width=canvas.width*2;sheet.height=canvas.height*5;
   const ctx=sheet.getContext('2d'),trace=[];
   function shot(){
     app.frame();
     const index=trace.length;
     ctx.drawImage(canvas,index%2*canvas.width,Math.floor(index/2)*canvas.height);
     const e=host.engine, a=e.instances.find(x=>x.originalOwnerId==='caster');
     trace.push({tick:e.tick,state:a?.state,domains:e.instances.length,draws:gl.info.render.calls,geometry:gl.info.memory.geometries,textures:gl.info.memory.textures});
   }
   const sim=n=>{for(let k=0;k<n;k++)app.combat.manager.advance()};
   shot();
   if(!host.engine.instances.length)throw Error('no domain '+JSON.stringify(host.lastResult));
   const id=host.engine.instances[0].id;
   sim(Math.floor(d.formation/4));shot();
   sim(Math.ceil(d.formation/4));shot();
   sim(6);shot();
   sim(6);shot();
   const rival=host.place(defs[(i+4)%23],true);
   sim(14);shot();
   host.action(id,{type:'suppress',ticks:10,actorId:'rival'});shot();
   sim(5);host.cancel(id);host.cancel(rival.id);shot();
   sim(2);shot();
   sim(6);shot();
   return {id:d.element,trace,replay:host.replay(),image:sheet.toDataURL('image/webp',.86)};
  }""",i)
  (out/(row['id']+'.webp')).write_bytes(base64.b64decode(row.pop('image').split(',')[1]))
  print(json.dumps(row),flush=True)
  if errors: raise Exception(errors[:4])
