// From the repository root, render two fresh directories, then pack their shots.
// node tools/render-eteru-classic.mjs classic
// node tools/capture-eteru.mjs collections 1001 4930
// node tools/eteru-book-art.mjs classic collections
import { chromium } from 'playwright';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const [classic, collections] = process.argv.slice(2);
const output = 'packs/sandbox/public/spellbook-art';
const records = [];
for (let i = 1; i <= 1000; i += 50) {
  records.push({ paths: [join(classic, i + '-' + (i+49) + '.png')], ids: Array.from({length:50}, (_,j) => i+j) });
}
for (const f of (await readdir(collections)).filter(f => /^\d+\.json$/.test(f))) {
  records.push({ paths: [0,1,2].map(k => join(collections, f.replace('.json', '-' + k + '.png'))),
    ids: JSON.parse(await readFile(join(collections, f), 'utf8')) });
}
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || process.env.CHROMIUM_PATH});
try {
  const page = await browser.newPage();
  await page.evaluate(() => {
    const canvas = size => {
      const node = document.createElement('canvas');
      node.width = node.height = size;
      return node.getContext('2d', { willReadFrequently:true });
    };
    // Each 20 by 20 atlas stays below 2048 px even on small WebGL devices.
    const tile = 54, pages = [], seen = new Set();
    const scratch = canvas(100);
    function pose(image,x,y,size) {
      scratch.drawImage(image,x,y,size,size,0,0,size,size);
      const pixels = scratch.getImageData(0,0,size,size).data;
      const bg = size === 100 ? [5,11,24] : [9,19,36];
      // Use a weighted centroid and variance to frame small projectiles and
      // sprawling ground circles with comparable margins. Suppress whiteouts.
      let sum=0, sx=0, sy=0, variance=0, clipped=0;
      for (let i=0; i<size*size; ++i) {
        const r=pixels[i*4], g=pixels[i*4+1], b=pixels[i*4+2];
        const weight = Math.max(0,Math.min(160,Math.abs(r-bg[0])+Math.abs(g-bg[1])+Math.abs(b-bg[2]))-8);
        const u=i%size, v=Math.floor(i/size);
        sum+=weight; sx+=u*weight; sy+=v*weight; variance+=(u*u+v*v)*weight;
        if (Math.min(r,g,b)>242) clipped+=weight;
      }
      if (!sum) return {score:0};
      const u=sx/sum, v=sy/sum;
      const extent=Math.round(Math.max(30,Math.min(size,Math.sqrt(Math.max(0,variance/sum-u*u-v*v))*3.5)));
      const start=n=>Math.max(0,Math.min(size-extent,Math.round(n-extent/2)));
      return {score:sum-.85*clipped, image, x:x+start(u), y:y+start(v), extent};
    }
    window.pack = async ({images,ids}) => {
      const source=await Promise.all(images.map(async url=>{
        const img=new Image(); img.src=url; await img.decode(); return img;
      }));
      const classic=source.length===1;
      ids.forEach((id,k)=>{
        const x=k%5, y=Math.floor(k/5);
        const best=[0,1,2].map(t=>classic ? pose(source[0],x*300+t*100,y*118+18,100) :
          pose(source[t],x*96,y*96,96)).sort((a,b)=>b.score-a.score)[0];
        if (!best.score || id<1 || id>4930) throw Error('Invalid frame for '+id);
        seen.add(id);
        const i=id-1;
        const ctx=pages[Math.floor(i/400)] ??= canvas(tile*20);
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(best.image,best.x,best.y,best.extent,best.extent,i%20*tile,Math.floor(i/20)%20*tile,tile,tile);
      });
    };
    window.finish=()=>({count:seen.size,images:pages.map(p=>p.canvas.toDataURL('image/webp',.73))});
  });
  for (const {paths,ids} of records) {
    const images=await Promise.all(paths.map(async file=>'data:image/png;base64,'+await readFile(file,'base64')));
    await page.evaluate(args=>window.pack(args),{images,ids});
  }
  const {count,images} = await page.evaluate(()=>window.finish());
  assert.equal(count,4930);
  assert.equal(images.length,13);
  await mkdir(output,{recursive:true});
  for (const [i,url] of images.entries()) {
    assert.match(url,/^data:image\/webp;base64,/);
    await writeFile(join(output,i+'.webp'),Buffer.from(url.split(',')[1],'base64'));
  }
} finally { await browser.close(); }
