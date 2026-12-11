"""Capture active Lab placements. This advances the territory clock separately
from combat for framing. Run against a staged root as in verify-territory-play.py.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

out=Path('docs/phase-ii/project-sovereignty/ground-pass/arena')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as api:
    b=api.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],
       args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':1050,'height':625},device_scale_factor=.7,service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if 'Shader Error' in m.text else None)
    p.set_default_timeout(180000)
    p.route('**/packs/sandbox/index.html?*',lambda r:r.continue_(url=r.request.url+'&warm=0'))
    p.goto(os.environ['MATRIX_URL']+'/index.html?sovereignty=1#linear_ice',wait_until='domcontentloaded')
    p.wait_for_selector('#stage[src]')
    if p.locator('#guide[open]').count():
        p.click('#guideSkip')
    f=p.query_selector('#stage').content_frame()
    f.wait_for_function('window.matrix?.territory && window.app')
    p.wait_for_selector('#loading',state='hidden')
    f.evaluate("""()=>{
      app.stop();app.combat.manager._acc=0;
      app.time.tick=function(){this.wallDelta=1/15;return 1/15};
      app.frame();
    }""")
    for i in range(23):
        element=f.evaluate("""i=>{
          const host=matrix.territory;
          const field=name=>document.querySelector('[data-sv="'+name+'"]');
          document.querySelector('[data-sovereignty]').click();
          field('reset').click();
          field('domain').value=String(i);
          field('domain').dispatchEvent(new Event('change',{bubbles:true}));
          field('place').click();
          field('close').click();
          for(let j=0;j<48;j++) host.step();
          app.frame();
          const d=host.engine.instances[0];
          if(d?.state!=='ACTIVE') throw Error(JSON.stringify(host.lastResult));
          return d.definition.element;
        }""",i)
        p.screenshot(path=str(out/(element+'.jpg')),quality=90)
        print(i,element,flush=True)
        assert not errors,errors
    assert len(list(out.glob('*.jpg')))==23
    b.close()
