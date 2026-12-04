// Serve the staged base and candidate directories, then supply both URLs.
import {writeFile} from 'node:fs/promises';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [base,candidate,output] = process.argv.slice(2);
if (!output) throw Error('Expected base URL, candidate URL, output JSON path');
const rows=[];
for(const [revision,url] of [['base',base],['candidate',candidate]]) {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    const page=await browser.newPage({viewport:{width:900,height:660},serviceWorkers:'block'});
    await page.goto(url+'/#mechanics_worldshape_continental-uprising',{waitUntil:'domcontentloaded'});
    const frame=await (await page.locator('#stage').elementHandle()).contentFrame();
    await frame.waitForFunction(()=>window.app?.duel && window.matrix?.clear,null,{timeout:240000});
    const count=()=>frame.evaluate(()=>{
      const s=app.combat.mechanics.systems, gl=app.canvas.getContext('webgl2');
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {renderer:gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER),tick:s.m.tick,anchors:s.m.anchors.size,terrain:s.worldshape.regions.size,imprints:s.m.regions.size,responses:s.convergence.responses.size,visuals:app.combat.mechanics.presentation.items.size};
    });
    const frames=n=>frame.evaluate(n=>new Promise(resolve=>{
      const times=[]; let last;
      function next(t){if(last!==undefined)times.push(t-last);last=t;
        if(times.length<n) requestAnimationFrame(next);else resolve(times);}
      requestAnimationFrame(next);
    }),n);
    await page.locator('#clearBtn').click();
    await frames(6);
    const before=await count();
    const samples=frames(75);
    for(const uid of ['mechanics/worldshape/the-living-floodplain','mechanics/convergence/storm-catalyst','mechanics/weave/infernal-circuit']){
      await page.locator('#list [data-uid="'+uid+'"]').click();
      await frames(9);
    }
    const busy=await count();
    const times=(await samples).sort((a,b)=>a-b);
    await page.locator('#clearBtn').click();
    await frames(15);
    rows.push({revision,viewport:[900,660],frames:times.length,medianMs:times[37],p95Ms:times[71],maxMs:times.at(-1),before,busy,afterClear:await count()});
    await writeFile(output,JSON.stringify(rows,null,2)+'\n');
  } finally {await browser.close();}
}
