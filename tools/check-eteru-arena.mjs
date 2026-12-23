// Run against the staged production site, e.g. node tools/check-eteru-arena.mjs http://localhost:8058/ --all
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import catalog from '../presets/eteru/catalog.json' with { type: 'json' };

const root = process.argv[2];
const all = process.argv.includes('--all');
const captures = process.env.ETERU_CAPTURES;
if (captures) await mkdir(captures, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: ['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 480 } });
  const errors = [];
  page.on('pageerror', error => { console.error(error); errors.push(error.message); });
  page.on('console', msg => {
    if (msg.type() === 'error') { console.error(msg.text().slice(0, 800)); errors.push(msg.text()); }
  });
  await page.goto(new URL('packs/sandbox/?intro=0&warm=0&hud=0', root).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.matrix?.metamorphosis && window.app?.character?.model, null, { timeout: 180000 });
  const total = await page.evaluate(() => {
    app.stop();
    app.time.tick = () => 1 / 30;
    app.time.wallDelta = 1 / 30;
    return matrix.list().abilities.filter(uid => uid.startsWith('eteru/')).length;
  });
  assert.equal(total, 4930);
  console.log('Eteru registered:', total);
  const checks = [1, 199, 903, 952, 1083, 4767, 4804, 4926, 4930];
  const rows = all ? catalog.abilities : checks.map(id => catalog.abilities[id - 1]);
  for (let index = 0; index < rows.length; index += 25) {
    const batch = rows.slice(index, index + 25);
    await page.evaluate(async items => {
      for (const row of items) {
        const fail = reason => { throw Error(row.uid + ' ' + reason); };
        const fired = await matrix.cast(row.uid);
        if (!fired || app.slot.uid !== row.uid) fail('failed to fire');
        const cast = app.abilities.active.at(-1);
        const meta = app.combat._meta.get(cast);
        if (!cast.fx || cast.row.uid !== row.uid || meta?.element !== row.element || meta.uid !== row.uid) fail('wrong combat record');
        if (app.cooldowns.get(row.uid) <= 0) fail('missing cooldown');
        // Exercise real selection, aim, lifetimes and combat tagging for every
        // UID. Skip expensive GPU and physics frames during this sweep.
        app.abilities.update(0.05);
        app.abilities.update(1.5);
        if (![cast.u, cast.group.position.x, cast.group.position.z, cast.lead].every(Number.isFinite)) fail('invalid trajectory');
        app.abilities.clear();
        if (cast.fx || cast.group.parent) fail('retained effect');
        // Retire interrupted casts and drain start events without advancing
        // every dummy, badge and panel during the bulk sweep.
        app.combat._tracked.delete(cast);
        app.combat.manager.step(0.05);
        app.combat.manager.drain();
        app.combat.volumes?.clear();
      }
    }, batch);
    if (index % 250 === 0 || index + batch.length === rows.length) console.log('Casts checked:', index + batch.length);
  }
  await page.evaluate(async () => {
    const kit = app.framework.buildKitNow();
    if (kit.errors.length || [...app.eteru.rows.keys()].some(uid => !kit.abilities.has(uid))) {
      throw Error('Framework failed to compile the catalog: ' + JSON.stringify(kit.errors.slice(0, 2)));
    }
    const uid = 'eteru/952';
    const preset = await matrix.preset(uid);
    if (!await matrix.applyPreset(uid, { scale: 0.85 })) throw Error('apply failed');
    if ((await matrix.preset(uid)).settings.scale !== 0.85) throw Error('scale lost');
    if (!await matrix.resetPreset(uid) || (await matrix.preset(uid)).settings.scale !== preset.settings.scale) throw Error('reset failed');
    if (await matrix.applyPreset(uid, { speed: -1 })) throw Error('invalid patch applied');
    await matrix.arm(uid);
    if (!app.activeAim.isArmed) throw Error('manual aim failed');
    matrix.clear();
  });
  if (!all || captures) for (const id of checks) {
    const observed = await page.evaluate(async uid => {
      matrix.clear();
      if (!await matrix.cast(uid)) throw Error('Replay failed: ' + uid);
      const ability = app.abilities.active.at(-1);
      const draw = app.post.render, shadows = app.contactShadows.render, layers = app.renderLayers;
      app.post.render = app.contactShadows.render = app.renderLayers = () => {};
      try {
        const count = Math.max(3, Math.round(30 * Math.min(1.9, ability.duration * 0.48)));
        for (let i = 0; i < count; ++i) app.frame();
      } finally {
        app.post.render = draw;
        app.contactShadows.render = shadows;
        app.renderLayers = layers;
      }
      app.frame();
      return [uid, ability.phase, ability.u, ability.fx?.group.visible, app.combat.manager.rejected.slice(-1)];
    }, 'eteru/' + id);
    console.log('Frame:', observed);
    if (captures) await page.screenshot({path: captures + '/' + id + '.png'});
  }
  const duel = await page.evaluate(async () => {
    matrix.clear();
    await matrix.duel.start({castables:['eteru/952','eteru/1083','eteru/1']});
    const entries = app.duel.entries;
    for (const entry of entries) {
      if (!app.duel._cast(entry, { dirX: 0, dirZ: 1, distance: 6 })) throw Error('CPU cast failed: ' + entry.uid);
    }
    const result = app.duel.cpu.active.map(a => a.row?.uid);
    matrix.duel.stop();
    await matrix.select('collective/tempest');
    return result;
  });
  assert.deepEqual(duel.sort(), ['eteru/1083','eteru/952']);
  assert.equal(errors.length, 0, 'browser errors');
  console.log('Duel, aim, preset and native selection checks passed.');
} finally { await browser.close(); }
