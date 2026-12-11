"""Exercise shell controls on a local staging server with Python Playwright.

Point MATRIX_URL at the root shell with Vite-built packs/sandbox and presets.
The initial shell ability is not counted. Inputs use real buttons and key events.
"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(os.environ.get('TERRITORY_OUTPUT','docs/phase-ii/project-sovereignty/evidence/retest'))
out.mkdir(exist_ok=True, parents=True)
url = os.environ.get('MATRIX_URL', 'http://127.0.0.1:5290').rstrip('/')
query = '?sovereignty=1&metamorphosis=1&mutations=fire%2Fignition-front#linear_ice'
sample = """() => {
  app.frame();
  const host=matrix.territory, e=host.engine, live=app.metamorphosis;
  const actor=host.manager.entities.get('caster');
  const units=live.engine.live().filter(i=>i.genomeUid==='codex/solarlash').map(i=>({
    cast:i.castId, id:i.id, authoritative:live.engine.isAuthoritative(i),
    delivery:i.phenotype.delivery, topology:i.phenotype.spatial?.topology,
    position:i.position, distance:i.travelled, stability:i.phenotype.energetic.stability,
    energy:i.phenotype.energetic.energy, hits:i.accounting.hits,
    local:host.at(i.position,i.control.ownerId,i.control.teamId,'fire')
  }));
  const state=live.state();
  return {tick:e.tick, position:actor.position, speed:app.locomotion.velocity.length(),
    laws:host.values('caster','fire'), domains:e.instances.map(d=>({
      id:d.id, owner:d.ownerId, ability:d.abilityId, origin:d.origin,
      radius:d.boundary.r, state:d.state, budget:d.budget
    })), units, mutations:state.mutations, transfers:state.transferred,
    shadows:state.shadows, armed:state.armed};
}"""

with sync_playwright() as api:
    b = api.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],
                            args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p = b.new_page(viewport={'width':1050,'height':625}, device_scale_factor=.7, service_workers='block')
    p.set_default_timeout(60000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.route('**/packs/sandbox/index.html?*', lambda route:route.continue_(url=route.request.url+'&warm=0'))
    p.goto(url+'/index.html'+query, wait_until='domcontentloaded')
    p.wait_for_selector('#stage[src]')
    if p.locator('#guide[open]').count():
        p.click('#guideSkip')
    f = p.query_selector('#stage').content_frame()
    f.wait_for_function("window.matrix?.territory && app.metamorphosis.enabled",timeout=120000)
    p.wait_for_selector('#loading', state='hidden')
    # Ignore unsimulated wall time accumulated while preloading shader programs.
    f.evaluate("""()=>{
      app.stop(); app.combat.manager._acc=0;
      app.time.tick=function(){this.wallDelta=1/15;return 1/15};
    }""")
    rows = []

    def frame(action):
        row = f.evaluate(sample)
        row['readout']=f.evaluate("document.querySelector('[data-territory-rules]').textContent")
        if action.startswith('Shift'):
            assert ('Speed ×1.23' in row['readout']) == (row['laws'].get('movementSpeed')==1.23)
            if os.environ.get('CAPTURE_STEPS'):
                p.screenshot(path=str(out/('walk%03d.jpg'%len(rows))),quality=90)
        rows.append(dict(input=action, **row))
        print(action,row['tick'],round(row['speed'],2),row['laws'].get('movementSpeed'),row['mutations'],
              [(i['cast'],i['delivery'],i['stability']) for i in row['units']], flush=True)
        return row

    def save(name):
        p.screenshot(path=str(out/(name+'.jpg')),quality=88)

    def lab(element):
        if f.locator('.hud-labs__toggle').is_visible():
            f.click('.hud-labs__toggle')
        f.click('[data-sovereignty]')
        f.select_option('[data-sv=domain]',element)

    def cast(action):
        already=rows[-1]['mutations']
        target='#list [data-uid="codex/solarlash"]' if action=='control' else '#castBtn'
        p.click(target)
        f.wait_for_function('app.slot?.uid==="codex/solarlash"')
        p.wait_for_timeout(250)
        for _ in range(15):
            row=frame(action)
            transformed=next((u for u in row['units'] if u['authoritative'] and u['delivery']=='pulse'),None)
            if transformed and row['mutations']>already:
                save(action)
                return transformed
        raise AssertionError('No pulse transfer for '+action)

    frame('start')
    control=cast('control')
    for _ in range(24):
        if not frame('settle')['units']:
            break
    lab('17')  # Chrysalis Archive. Include the 4 m ignition point.
    f.fill('[data-sv=r]','8')
    f.click('[data-sv=place]')
    f.click('[data-sv=close]')
    for _ in range(6):
        if frame('archive')['laws'].get('mutationStability'):
            break
    lab('3')  # Tide Exchange, unedited.
    f.click('[data-sv=arm]')
    changed=cast('archive-cast')
    for _ in range(5):
        if frame('inside')['laws'].get('movementSpeed'):
            break
    def focus_arena():
        # The page-level Cast button otherwise keeps focus in the parent shell.
        box=p.locator('#stage').bounding_box()
        x,y=box['width']*.52,box['height']*.44
        assert f.evaluate('([x,y])=>document.elementFromPoint(x,y)?.tagName',[x,y])=='CANVAS'
        p.mouse.click(box['x']+x,box['y']+y)
        assert p.evaluate("document.activeElement.id==='stage'")

    focus_arena()
    p.keyboard.down('Shift')
    for key,expected in [('d',1),('a',1.23)]:
        p.keyboard.down(key)
        assert f.evaluate("key=>app.input.keys.has('Key'+key.toUpperCase())",key)
        for _ in range(24):
            row=frame('Shift+'+key.upper())
            if row['laws'].get('movementSpeed',1)==expected:
                break
        p.keyboard.up(key)
        save('exit' if key=='d' else 'return')
        assert row['laws'].get('movementSpeed',1)==expected
    p.keyboard.up('Shift')
    replay=f.evaluate('matrix.territory.replay()')
    (out/'frames.json').write_text(json.dumps(dict(frames=rows,replay=replay,errors=errors),indent=2)+'\n')
    assert control['stability']==900 and changed['stability']==925
    assert changed['local']['mutationStability']==1.34
    assert any(r['speed']>7.2 and r['laws'].get('movementSpeed')==1.23 for r in rows)
    assert not errors and replay['ok']
    # The player settles before a rival setup. No challenger IDs, position,
    # damage or capture percentages are sent from this script.
    for _ in range(7):
        frame('stop')
    lab('3')
    f.click('[data-sv=reset]')
    f.click('[data-sv=rival]')
    f.click('[data-sv=close]')
    focus_arena()
    for _ in range(4):
        frame('rival')
    attempts=[]
    for i in range(4):
        if i:
            for _ in range(6):
                frame('cooldown')
        p.keyboard.press('l')
        result=f.evaluate('matrix.territory.lastResult')
        print('challenge', result, flush=True)
        attempts.append(dict(receipt=result,frame=frame('challenge')))
        if i==0:
            p.keyboard.press('l')
            blocked=f.evaluate('matrix.territory.lastResult')
            assert blocked.get('reason')=='challenge cooldown',blocked
            save('contest')
        assert result.get('progress')==25*(i+1),result
    assert attempts[-1]['frame']['domains'][0]['owner']=='caster'
    save('captured')
    replay=f.evaluate('matrix.territory.replay()')
    (out/'challenge.json').write_text(json.dumps(dict(attempts=attempts,blocked=blocked,replay=replay,
                                                    errors=errors),indent=2)+'\n')
    assert replay['ok'] and not errors
    b.close()
