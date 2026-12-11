// Replays a real gallery cast across a prepared Genesis terrain seam.
import { preview } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const checkout = process.argv[2] || '.', output = process.argv[3];
const scenarios = {
  wick: { uid:'codex/pollen', substrate:'fire', neighbor:'nature' },
  arc: { uid:'codex/riptide', substrate:'storm', neighbor:'water' }
};
const scenario = scenarios[process.argv[4] || 'wick'];
if (!scenario) throw new Error('Unknown capture scenario');
if (!output) throw new Error('Usage: node tools/capture-catalyst-combat.mjs CHECKOUT OUTPUT_DIRECTORY [wick|arc]');
await mkdir(output, {recursive:true});
const server = await preview({root:resolve(checkout),build:{outDir:'site'},preview:{host:'127.0.0.1',port:0},logLevel:'error'});
const {chromium} = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--num-raster-threads=2','--renderer-process-limit=2','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport:{width:960,height:650}});
  page.on('pageerror',error=>console.error(error));
  page.on('console',message=>{if(message.type()==='error'||message.text().startsWith('[capture]'))console.error(message.text());});
  await page.goto(server.resolvedUrls.local[0]+'packs/sandbox/?hud=0&bin=wasm&warm=0',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!(window.app?.worldState && window.matrix),null,{polling:250,timeout:150000}).catch(async err=>{console.error(await page.evaluate(()=>({url:location.href,title:document.title,body:document.body.innerText.slice(-900),app:!!window.app,matrix:!!window.matrix})));throw err;});
  console.log('Arena initialized');
  const evidence = await page.evaluate(async({uid,substrate,neighbor})=>{
    const {app,matrix}=window;
    app.stop();
    app.time.tick=()=>{app.time.wallDelta=1/30;return 1/30;};
    app.combat.enabled=true;
    app.paused=false;
    matrix.clear();
    app.freeCast=true;
    const world=app.worldState.engine, size=world.cellSize;
    app.frame();
    const origin=app.character.position.clone();
    const ray=origin.clone().set(0,.25,.5).unproject(app.camera).sub(app.camera.position).normalize();
    const hit=app.camera.position.clone().addScaledVector(ray,-app.camera.position.y/ray.y);
    const bearing=hit.sub(origin); bearing.y=0; bearing.normalize();
    const aim=origin.clone().addScaledVector(bearing,7);
    const startX=Math.floor(aim.x/size), startZ=Math.floor(aim.z/size);
    // Genesis deposits overlap near cell boundaries. A concentrated neighboring
    // substrate and a smaller center deposit preserve a two-material seam.
    const center=[(startX+.5)*size,0,(startZ+.5)*size];
    world.enqueue({element:neighbor,position:[center[0]+size,0,center[2]],radius:.4,intensity:3});
    world.advance();
    world.enqueue({element:substrate,position:center,radius:.4,intensity:1});
    world.advance();
    const terrain=world.sample(aim.x,aim.z);
    const manager=app.combat.manager, direct=[];
    const off=manager.onEvent(e=>{if(direct.length<120)direct.push({type:e.type,element:e.element,position:e.position,resident:world.sample(e.position[0],e.position[2]).dominantElement,depth:e.depth,tags:e.tags,abilityUid:e.abilityUid,castId:e.castId,tick:e.tick});});
    console.log('[capture] casting '+uid);
    const cast=await matrix.cast(uid,{distance:7});
    if (!cast) throw new Error('Gallery cast did not fire');
    const post=app.post.render.bind(app.post), shadow=app.contactShadows.render.bind(app.contactShadows);
    const layers=app.renderLayers?.bind(app);
    app.post.render=app.contactShadows.render=app.renderLayers=()=>{};
    const frames=[];
    try {
      for(let i=0;i<=105;i++) {
        app.frame();
        if([3,12,30,60].includes(i)) {
          shadow(app.scene);post();layers?.();
          frames.push({frame:i,image:app.canvas.toDataURL('image/jpeg',.85),
            products:app.catalyst?.engine.products()??[]});
        }
      }
    } finally {app.post.render=post;app.contactShadows.render=shadow;app.renderLayers=layers;off();}
    return {uid,aim:aim.toArray(),terrain,cast,direct,frames,trace:app.catalyst?.engine.trace()??[],metrics:app.catalyst?.engine.metrics()??null};
  },scenario);
  for(const item of evidence.frames) {
    await writeFile(resolve(output,'combat-'+item.frame+'.jpg'),Buffer.from(item.image.split(',')[1],'base64'));delete item.image;
  }
  await writeFile(resolve(output,'combat-trace.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(evidence.metrics,evidence.direct.length);
} finally {await browser.close();await server.httpServer.close();}
