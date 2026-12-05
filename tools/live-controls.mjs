// Inspect real pointer/touch input on a staged production site. No simulation writes.
import {mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {applyCaptureShadowBudget} from './capture-shadow-budget.mjs';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const site=process.argv[2] || 'http://localhost:8193';
const out=resolve(process.env.MECHANICS_EVIDENCE_DIR || 'docs/live-combat/evidence','controls');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined,
  args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir(out,{recursive:true});
try {
  for (const mobile of [false,true]) {
    const key=mobile?'mobile':'desktop', viewport=mobile?{width:390,height:844}:{width:1280,height:800};
    const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'});
    const page=await context.newPage();
    page.setDefaultTimeout(45000);
    await applyCaptureShadowBudget(page);
    await page.addInitScript(()=>{
      if (window === top) {
        window.openingCastFinished = false;
        window.addEventListener('message', event => {
          if (event.source === document.querySelector('#stage')?.contentWindow &&
              event.data?.matrix === 'cast' && event.data.uid === 'mechanics/worldshape/continental-uprising' &&
              event.data.fired) window.openingCastFinished = true;
        });
      }
      if(location.pathname.endsWith('/packs/sandbox/index.html')){
        const url=new URL(location.href);url.searchParams.set('warm','0');history.replaceState(null,'',url);
      }
    });
    const press=async loc=>mobile?loc.tap():loc.click();
    await page.goto(site+'/#mechanics_worldshape_continental-uprising',{waitUntil:'domcontentloaded'});
    const frame=await (await page.locator('#stage').elementHandle()).contentFrame();
    await frame.waitForFunction(()=>window.app?.duel && window.matrix?.castMechanic,null,{timeout:180000});
    const state=()=>frame.evaluate(()=>{
      const s=app.combat.mechanics.systems;
      return {tick:s.m.tick,ridges:[...s.worldshape.regions.values()].map(r=>({id:r.id,uid:r.uid,ridges:r.ridges.length})),
        stance:s.stance.active.get('caster')?.uid??null,energy:s.actor('caster').energy,
        results:s.results.slice(-8).map(({id,uid,ok,reason})=>({id,uid,ok,reason}))};
    });
    // Finish the hash-selected opening cast before clearing and testing a second input.
    await page.waitForFunction(() => window.openingCastFinished, null, {timeout:180000});
    await press(page.locator('#clearBtn'));
    await frame.waitForFunction(()=>!app.combat.mechanics.systems.worldshape.regions.size);
    await press(page.locator('#castBtn'));
    await frame.waitForFunction(()=>[...app.combat.mechanics.systems.worldshape.regions.values()].some(r=>r.ridges.length));
    const cast=await state();
    await press(page.locator('#selectOnly'));
    const uid='mechanics/stance/aegis-exemplar';
    await press(page.locator('#list [data-uid="'+uid+'"]'));
    if(!await page.locator('#armBtn').isVisible()) await press(page.locator('#dockMore'));
    await press(page.locator('#armBtn'));
    await frame.waitForFunction(()=>app.combat.mechanics.selected==='stance');
    if(mobile) {
      await frame.locator('[data-cast]').tap();
    } else {
      const arena=frame.locator('#viewport'), rect=await arena.boundingBox();
      await arena.click({position:{x:rect.width*.5,y:rect.height*.55}});
    }
    await frame.waitForFunction(()=>app.combat.mechanics.systems.stance.active.get('caster')?.uid==='mechanics/stance/aegis-exemplar');
    const arm=await state();
    await press(page.locator('#armBtn'));
    await frame.waitForFunction(()=>!app.combat.mechanics.systems.stance.active.has('caster'));
    const release=await state();
    assert.equal(cast.ridges.length,1,key+' single terrain activation');
    assert.equal(cast.ridges[0].uid,'mechanics/worldshape/continental-uprising');
    assert.equal(cast.ridges[0].ridges,3,key+' expected ridge count');
    assert.deepEqual(arm.ridges,cast.ridges,key+' terrain survives Arm input');
    assert.deepEqual(release.ridges,cast.ridges,key+' terrain survives stance release');
    assert.equal(arm.stance,uid);
    assert.equal(release.stance,null);
    console.log(key, 'Cast, Arm and release verified');
    await press(page.locator('#pauseBtn'));
    const details=frame.locator('.mechanic-controls');
    await press(details.locator('summary'));
    const filter=details.locator('select'), familyControls={};
    for(const family of ['weave','stance','counter','worldshape','convergence']){
      await filter.selectOption(family);
      const choices=details.locator('fieldset:visible button');
      assert.equal(await choices.count(),23);
      const reachable=[];
      for(const b of [choices.first(),choices.last()]){
        await b.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
        const hit=await b.evaluate(el=>{
          const r=el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        });
        assert.ok(hit, key+' unreachable '+await b.textContent());
        reachable.push(await b.textContent());
      }
      familyControls[family]={count:23,reachable};
    }
    await press(details.locator('summary'));
    await page.screenshot({path:resolve(out,key+'.jpg'),quality:85,type:'jpeg'});
    const entry = await frame.locator('script[type="module"][src]').first().getAttribute('src');
    const response = await page.request.get(new URL(entry, frame.url()).href);
    assert.ok(response.ok(), 'production entry bundle retrievable');
    const productionEntrySha256 = createHash('sha256').update(await response.body()).digest('hex');
    const report={key,viewport,productionEntrySha256,device:mobile?'Emulated touch viewport':'Emulated mouse viewport',browser:browser.version(),
      renderer:await frame.evaluate(()=>{const g=app.canvas.getContext('webgl2');const e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e?.UNMASKED_RENDERER_WEBGL??g.RENDERER);}),
      inputs:['Clear','Cast Continental Uprising','Select without casting','Choose Aegis Exemplar','Arm',mobile?'Tap arena Cast':'Click arena','Arm again to release'],cast,arm,release,familyControls};
    await writeFile(resolve(out,key+'.json'),JSON.stringify(report,null,2)+'\n');
    console.log(key+' verified');
    await context.close();
  }
} finally {await browser.close();}
