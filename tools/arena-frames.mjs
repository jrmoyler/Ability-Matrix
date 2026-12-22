// Usage: node tools/arena-frames.mjs http://127.0.0.1:8018/ output 1 4930
// Production gameplay, fixed simulation clock. Only present the requested frames.
// Use the separate unmodified RAF benchmark for timings.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const compact = process.argv.includes('--compact');
const [site, dir, start='1', end='4930'] = process.argv.slice(2).filter(a => a !== '--compact');
const ids = start.includes(',') ? start.split(',').map(Number) :
  Array.from({length:+end - +start + 1}, (_, i) => +start + i);
assert(ids.length && ids.every(n => Number.isInteger(n) && n >= 1 && n <= 4930));
await mkdir(dir, { recursive:true });
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_EXECUTABLE,
  args:['--disable-gpu-compositing','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({viewport: compact ? {width:224,height:126} : {width:256,height:144}});
  const errors=[];
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
  page.on('console', m => {
    if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500));}
  });
  await page.goto(new URL('packs/sandbox/?intro=0&warm=0&hud=0&quality=performance',site).href,
    {waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(() => window.matrix?.metamorphosis && window.app?.character?.model,null,{timeout:150000});
  console.log(new Date().toISOString(),await page.evaluate(()=>{
    app.stop();
    app.combat.feed.showBadges=false;
    if(!app.combat.enabled || app.eteru.rows.size!==4930) throw Error('Missing combat or catalog');
    app.time.tick=()=>1/20;
    return [app.renderer.budget,app.canvas.width,app.canvas.height];
  }));
  const batchSize=10;
  for(let k=0;k<ids.length;k+=batchSize) {
    const range = ids.slice(k,k+batchSize);
    const result=await page.evaluate(async selected=>{
      const gl=app.renderer.gl, context=gl.getContext();
      const {width:w,height:h}=app.canvas;
      const board=document.createElement('canvas');
      board.width=w*3; board.height=h*selected.length;
      const ctx=board.getContext('2d',{alpha:false});
      const rows=[];
      for(const id of selected){
        matrix.clear();
        const uid='eteru/'+id;
        if(!await matrix.cast(uid))throw Error('Cast failed '+uid);
        const cast=app.abilities.active.at(-1);
        if(cast?.row?.uid!==uid || app.combat._meta.get(cast)?.uid!==uid)throw Error('Combat attribution '+uid);
        const record={id,frames:[]};
        const lead=cast.lead;
        const targets=cast.spans ? [lead*.54,lead,lead+.27*(1-lead)] :
          [Math.min(.25,lead||.21),Math.max(lead,.44),.68];
        let progress=0;
        const render=gl.render;
        const shadows=app.contactShadows.render, layers=app.renderLayers, post=app.post.render;
        for(let step=0;step<400 && record.frames.length<3;step++){
          const t=targets[record.frames.length];
          const draw=progress+.05/cast.duration>=t || cast.phase==='travel' && cast.u>=.96 && t===lead;
          try {
            if(!draw) gl.render=app.post.render=app.renderLayers=app.contactShadows.render=()=>{};
            app.frame();
          }finally{
            gl.render=render;app.post.render=post;app.renderLayers=layers;app.contactShadows.render=shadows;
          }
          if(!cast.fx)throw Error('Retired early '+uid+' '+progress+' '+t);
          progress=cast.phase==='travel' ? cast.u*lead :
            lead+(1-lead)*(cast.impactTime+cast.fadeTime)/cast.tail;
          if(!draw || progress+.0001<t) continue;
          if(!cast.fx.group.visible || !gl.info.render.calls || context.isContextLost())throw Error('Missing draw '+uid);
          ctx.drawImage(app.canvas,w*record.frames.length,h*rows.length);
          record.frames.push([cast.phase,+progress.toFixed(3),gl.info.render.calls,gl.info.render.triangles]);
        }
        if(record.frames.length!==3 || context.getError()!==context.NO_ERROR) throw Error('Capture '+uid);
        rows.push(record);
      }
      return {rows, image:board.toDataURL('image/webp',.91)};
    },range);
    assert.deepEqual(errors,[]);
    const name=join(dir,String(range[0]));
    await writeFile(name+'.webp',Buffer.from(result.image.split(',')[1],'base64'));
    await writeFile(name+'.json',JSON.stringify(result.rows));
    console.log(new Date().toISOString(),range.at(-1),result.rows.at(-1).frames.flat().join(' '));
  }
}finally{await browser.close()}
