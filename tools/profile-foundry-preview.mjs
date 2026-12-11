// Run with a local Playwright installation. No third-party browser code ships.
import {createRequire} from 'node:module';
import {createServer} from 'vite';
import {resolve} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const server=await createServer({root:resolve('packs/sandbox'),logLevel:'error',server:{host:'127.0.0.1',hmr:false}});
let browser;
try{
  await server.listen();
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  await page.route('**/bench.html',r=>r.fulfill({contentType:'text/html',body:'<div style="width:388px;height:230px"></div>'}));
  await page.goto(server.resolvedUrls.local[0]+'bench.html');
  const measurements=await page.evaluate(async()=>{
    const [{compile},{BLUEPRINTS},{simulate},{mountPreview},{openFoundry}]=await Promise.all([
      import('/src/foundry/compiler.js'),import('/src/foundry/content.js'),import('/src/foundry/runtime.js'),
      import('/src/foundry/preview.js'),import('/src/foundry/editor.js')
    ]);
    const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const summary=list=>{
      list.sort((a,b)=>a-b);
      return Object.fromEntries([50,95,99,100].map(q=>['p'+q,+list[Math.ceil(list.length*q/100)-1].toFixed(2)]));
    };
    const samples=[];
    for(const graph of BLUEPRINTS.slice(0,3)){
      const c=compile(graph),report=simulate(c,{scenario:'multiple'});
      const div=document.querySelector('div'),preview=mountPreview(div,c,report);
      const times=[],peaks={};
      let prev=await paint();
      for(let i=0;i<=report.ticks;i++){
        preview.seek(i);
        const now=await paint();
        if(i>4)times.push(now-prev);
        prev=now;
        for(const [k,v] of Object.entries(preview.stats()))if(k!=='frame')peaks[k]=Math.max(peaks[k]??0,v);
      }
      preview.dispose();
      samples.push({name:c.definition.name,ticks:report.ticks,frameMs:summary(times),peaks,canvasRemoved:!div.querySelector('canvas')});
    }
    const editor=openFoundry();
    await paint();
    const controls=document.querySelector('dialog.df');
    const latency=[];
    for(let i=0;i<32;i++){
      const t=performance.now();
      controls.querySelector(i%2?'[data-a=step]':'[data-a=back]').click();
      await paint();await paint();latency.push(performance.now()-t);
    }
    editor.close();
    return {renderer:'Chromium SwiftShader',preview:'388x230',samples,stepToSecondPaintMs:summary(latency)};
  });
  console.log(JSON.stringify({browser:browser.version(),...measurements},null,2));
}finally{await browser?.close();await server.close()}
