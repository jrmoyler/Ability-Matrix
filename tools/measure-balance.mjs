// Measure every live castable in the real sandbox and write presets/balance.json.
// (catalog live castables + presets/expansion live casts)
//
//   node tools/measure-balance.mjs [--out=presets/balance.json] [--only=uid,uid] [--pack=codex]
//                                  [--workers=2] [--raw=/path/raw.json] [--from-raw=/path/raw.json]
// --dist serves the built sandbox, optionally selected by CAPTURE_DIST_DIR.
//
// Boots packs/sandbox headless (Vite dev server + Chromium/SwiftShader, the
// same boot as tools/capture-cast.mjs), then for each live castable in
// presets/catalog.json (status live, kind != move):
//
//   1. stands a standardized target set: STANDARD dummies only, a Cluster of 7
//      (the sunflower knot, first body at the centre) centred where the bridge's
//      aim lands — 70 % into the cast's reach, straight up-screen;
//   2. turns every dummy into a body that never falls and counts blows the way
//      the duel's WizardBody + DuelRound do: a `kill`/`freeze` is a blow, at
//      most one per 0.45 s per body, 10 HP each, and each counted blow is
//      reported to the unified combat state (PackAdapter#_hit) exactly as the
//      wizard does — so statuses/reactions are the real ones;
//   3. casts it once through window.matrix.cast (the Cast button's path) under
//      a fixed 30 Hz clock with rendering stubbed out, and steps until every
//      live instance has finished (or a cap);
//   4. records per body: raw kill calls, counted blows, first-blow time, the
//      force (`hit.impulse`/`lift`/`spin`) the cast threw it with; per cast:
//      bodies hit, time to first hit, active duration, statuses seen on hit
//      bodies, reactions logged by UCSM.
//
// The numbers are turned into a balance entry with the rules in RULES below
// (see docs/framework/balance-data.md). Casts that land no blow headless — a
// summon that needs steering, a self buff — or that fail to run are DERIVED
// from the ability's own preset settings and flagged `source: 'derived'`.
import { applyCaptureShadowBudget } from './capture-shadow-budget.mjs';
import { createServer, preview } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATUS_OF } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { governEntry } from '../packs/sandbox/src/combat/balance/budgets.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => {
  const [k, ...v] = a.slice(2).split('=');
  return [k, v.length ? v.join('=') : true];
}));

/** The sandbox's own gameplay rules the numbers are expressed in. */
export const RULES = Object.freeze({
  hpPerBlow: 10,              // WizardBody#kill → Duel#_struck → _hitWizard(10)
  blowInterval: 0.45,         // DuelRound grace: one blow per body per 0.45 s
  duelMinCooldown: 1.5,       // Duel#_entryFor: cooldown = max(preset cooldown ?? 3, 1.5)
  duelDefaultCooldown: 3,
  wizardHp: { apprentice: 90, adept: 120, archmage: 150 },
  clockHz: 30,
  formation: 'cluster',
  targets: 7,
  separation: 2.4,
  aimFraction: 0.7,           // MatrixBridge#aimPoint: 70 % into the reach
  bodyRadius: 0.42,
  maxSeconds: 20
});

const catalog = JSON.parse(readFileSync(join(ROOT, 'presets/catalog.json'), 'utf8'));
// The catalog's live castables, plus the Matrix Expansion casts (presets/expansion, status live),
// which the sandbox registers next to them but the catalog does not list.
const expansion = readdirSync(join(ROOT, 'presets/expansion')).filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => ({ f, p: JSON.parse(readFileSync(join(ROOT, 'presets/expansion', f), 'utf8')) }))
  .filter(({ p }) => p.format === 'collective-ability-preset@1' && p.status === 'live' && p.kind !== 'move')
  .map(({ f, p }) => ({
    uid: p.uid, pack: p.pack, id: p.id, kind: p.kind ?? 'ability', element: p.element, cast: p.cast,
    cooldown: p.settings?.cooldown, range: p.settings?.range, zoneRadius: p.settings?.zoneRadius ?? null, file: join('presets/expansion', f)
  }));
const atelierPath = join(ROOT, 'presets/atelier/catalog.json');
const atelier = existsSync(atelierPath)
  ? JSON.parse(readFileSync(atelierPath, 'utf8')).abilities
      .filter((a) => a.status === 'live' && a.kind !== 'move')
      .map((a) => ({ ...a, file: join('presets/atelier', a.id + '.json') }))
  : [];
export const CASTABLES = [...catalog.abilities.filter((a) => a.status === 'live' && a.kind !== 'move'), ...expansion, ...atelier];
let castables = CASTABLES;
if (flags.only) { const set = new Set(String(flags.only).split(',')); castables = castables.filter((a) => set.has(a.uid)); }
if (flags.pack) { const set = new Set(String(flags.pack).split(',')); castables = castables.filter((a) => set.has(a.pack)); }

const presetOf = (a) => {
  const f = a.file ? join(ROOT, a.file) : join(ROOT, 'presets', a.pack, `${a.id}.json`);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
};

// ───────────────────────────── measuring ─────────────────────────────

async function measureAll(list) {
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright').catch(() => createRequire(import.meta.url)('playwright'));
  const port = Number(flags.port ?? 5600 + Math.floor(Math.random() * 300));
  const server = flags.dist ? await preview({
    root: join(ROOT, 'packs/sandbox'),
    logLevel: 'error',
    build: { outDir: process.env.CAPTURE_DIST_DIR || 'dist' },
    preview: { host: '127.0.0.1', port: 0 }
  }) : await createServer({
    root: join(ROOT, 'packs/sandbox'),
    cacheDir: mkdtempSync(join(tmpdir(), 'measure-vite-')),
    plugins: [{
      name: 'balance-capture-shadow-budget',
      transform(code, id) {
        if (id.endsWith('/world/Environment.js')) return code.replace('mapSize.set(4096, 4096)', 'mapSize.set(512, 512)');
      }
    }],
    server: { host: '127.0.0.1', port, strictPort: false, hmr: false, watch: { ignored: ['**/*'] } },
    logLevel: 'error'
  });
  if (!flags.dist) await server.listen();
  process.stderr.write('server up\n');
  const url = server.resolvedUrls?.local?.[0] ?? `http://127.0.0.1:${port}/`;
  const checkpoint = resolve(String(flags.raw ?? join(tmpdir(), 'measure-balance-raw.json')));
  const results = {};
  if (flags.resume && existsSync(checkpoint)) {
    try { Object.assign(results, JSON.parse(readFileSync(checkpoint, 'utf8'))); } catch { /* start clean */ }
  }
  const queue = list.filter((a) => {
    const prev = results[a.uid];
    return !prev || prev.error;
  });
  const launchBrowser = () => chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-watchdog', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--single-process', '--disable-features=Vulkan']
  });
  let browser = await launchBrowser();
  process.stderr.write('browser up\n');
  const workers = Math.max(1, Number(flags.workers ?? 2));
  const t0 = Date.now();
  let done = list.length - queue.length;
  const total = list.length;
  async function worker(w) {
    let page = null;
    const open = async () => {
      page = await browser.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
      if (flags.dist) await applyCaptureShadowBudget(page);
      page.on('pageerror', (e) => { page.__errors?.push(String(e.message)); });
      page.__errors = [];
      await page.goto(`${url}?hud=0&warm=0&shotBackend=webgl2`, { waitUntil: 'domcontentloaded' });
      process.stderr.write(`[w${w}] page loading\n`);
      await page.waitForFunction(() => window.matrix && window.app && window.app.character?.root, null, { timeout: 300000 });
      await page.evaluate(installHarness, RULES);
      process.stderr.write(`[w${w}] page ready\n`);
    };
    await open();
    while (queue.length) {
      const a = queue.shift();
      let r;
      try {
        page.__errors.length = 0;
        r = await Promise.race([
          page.evaluate(measureOne, { uid: a.uid, action: a.action ?? null, pack: a.pack, rules: RULES }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 240000))
        ]);
        if (page.__errors.length) r.pageErrors = page.__errors.slice(0, 3);
      } catch (e) {
        r = { uid: a.uid, error: String(e?.message ?? e).slice(0, 500) };
        try { await page.close(); } catch {}
        page = null;
        try { await open(); } catch (err) {
          try { await browser.close(); } catch {}
          browser = await launchBrowser();
          await open();
          r.error += ` / reopened browser: ${err.message}`;
        }
      }
      // A cast that landed nothing gets one more try. Prefer another pass on
      // the same page (measureOne already clears). A full navigation is the
      // fallback, and a crash there must not drop the rest of the roster.
      if (!r.error && !a.action && !(r.blowsTotal > 0) && !r.retried) {
        try {
          const again = await page.evaluate(measureOne, { uid: a.uid, action: null, pack: a.pack, rules: RULES });
          again.retried = true;
          again.firstAttempt = { blowsTotal: r.blowsTotal, fired: r.fired };
          if ((again.blowsTotal ?? 0) > 0 || again.fired) r = again;
        } catch (e) {
          r.retryError = String(e?.message ?? e).slice(0, 300);
          try { await page.close(); } catch {}
          page = null;
          try { await open(); }
          catch (err) {
            try { await browser.close(); } catch {}
            browser = await launchBrowser();
            await open();
            r.retryError += ` / reopened browser`;
          }
        }
      }
      results[a.uid] = r;
      done++;
      mkdirSync(dirname(checkpoint), { recursive: true });
      writeFileSync(checkpoint, JSON.stringify(results));
      process.stderr.write(`[w${w}] ${done}/${total} ${a.uid} blows=${r.blowsTotal ?? '-'} bodies=${r.bodiesHit ?? '-'} ${r.error ? 'ERR ' + r.error : ''} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
    }
    await page.close().catch(() => {});
  }
  try {
    await Promise.all(Array.from({ length: workers }, (_, i) => worker(i)));
  } finally {
    await browser.close().catch(() => {});
    await server.close().catch(() => {});
  }
  return results;
}

/** Runs in the page once: fixed clock, rendering off, the blow counter. */
async function installHarness(rules) {
  const { settings } = app._vendorHost;
  app.stop();
  app.time.tick = () => 1 / rules.clockHz;
  app.post.render = () => {};
  app.contactShadows.render = () => {};
  app.renderLayers = () => {};
  settings.global.timeScale = 1;
  window.__settings = settings;
  window.__clock = 0;
  // Every body: never falls, counts blows like WizardBody + DuelRound.
  const H = window.__harness = { bodies: new Map(), on: false };
  const record = function (kind, x, z, force) {
    if (!H.on) return false;
    let b = H.bodies.get(this);
    if (!b) { b = { calls: 0, blows: 0, last: -Infinity, first: null, firstCall: null, impulse: 0, lift: 0, spin: 0, kinds: {} }; H.bodies.set(this, b); }
    b.calls++;
    b.kinds[kind] = (b.kinds[kind] ?? 0) + 1;
    if (b.firstCall === null) b.firstCall = window.__clock;
    if (force && typeof force === 'object') {
      b.impulse = Math.max(b.impulse, Number(force.impulse) || 0);
      b.lift = Math.max(b.lift, Number(force.lift) || 0);
      b.spin = Math.max(b.spin, Number(force.spin) || 0);
    }
    if (window.__clock - b.last + 1e-6 < rules.blowInterval) return false;
    b.last = window.__clock;
    b.blows++;
    if (b.first === null) b.first = window.__clock;
    // As WizardBody#kill on 'hurt': report the blow to the unified combat state.
    const adapter = this.__ucsmAdapter;
    if (adapter?.enabled && adapter.scope) { try { adapter._hit(this, adapter.scope, 'hit'); } catch {} }
    return false;
  };

  H.patch = (dummy) => {
    if (dummy.__measured) return;
    const { kill: origKill, freeze: origFreeze } = Object.getPrototypeOf(dummy);
    dummy.__measured = true;
    dummy.kill = function (x, z, force) { return H.on ? record.call(this, 'kill', x, z, force) : origKill.apply(this, arguments); };
    dummy.freeze = function () { return H.on ? record.call(this, 'freeze', 0, 1, null) : origFreeze.apply(this, arguments); };
  };
}

/** Runs in the page per castable. */
async function measureOne({ uid, action, pack, rules }) {
  const settings = window.__settings;
  const H = window.__harness;
  const out = { uid };
  const step = (n) => {
    for (let i = 0; i < n; i++) { app.frame(); window.__clock += 1 / rules.clockHz; }
  };
  // Clean stage.
  H.on = false;
  try { matrix.clear(); } catch {}
  try { app.combat?.mechanics?.auto?.cancel(); } catch {}
  step(2);
  const p = action ? null : await matrix.preset(uid);
  const s = p?.settings ?? {};
  const meta = app.describe?.(uid) ?? {};
  const min = s.minRange ?? meta.minRange ?? 0.5;
  const max = s.range ?? meta.range ?? min + 6;
  const d = Math.max(2.5, min + (max - min) * rules.aimFraction);
  Object.assign(settings.dummies, {
    enabled: true, formation: rules.formation, count: rules.targets, separation: rules.separation,
    mix: { standard: 1, armored: 0, runner: 0, giant: 0, caster: 0 }, minRadius: d - 0.5, radius: d + 0.5
  });
  if (settings.dummies.hit) settings.dummies.hit.enabled = true;
  if (app.combat) app.combat.enabled = true;
  // Put the caster back in the middle, facing the same way every time.
  try { app.character.position.set(0, 0, 0); } catch {}
  app.dummies.reset?.();
  step(3);
  for (const slot of app.dummies.slots) H.patch(slot.dummy);
  H.bodies.clear();
  const m = app.combat?.manager;
  const logStart = m?.log?.length ?? 0;
  const seenStatus = new Set();
  const casterStatus = new Set();
  const submitted = { hit: 0, status: 0 };
  const origSubmit = m?.submit?.bind(m);
  if (m) m.submit = (e) => { if (e?.type in submitted) submitted[e.type]++; return origSubmit(e); };
  const bodyPos = new Map(app.dummies.slots.map((sl) => [sl.dummy, { x: sl.dummy.position.x, z: sl.dummy.position.z }]));
  const caster = app.character.position.clone();
  // Searches by casts that pick their own targets (handlesOwnHits), for diagnosis.
  const searches = { n: 0, found: 0, minDist: Infinity };
  const field = app.dummies;
  const origFind = field.findTargets;
  field.findTargets = function (x, z, radius, outArr) {
    const r = origFind.call(this, x, z, radius, outArr);
    searches.n++; searches.found += r.length;
    for (const sl of this.slots) searches.minDist = Math.min(searches.minDist, Math.hypot(sl.dummy.position.x - x, sl.dummy.position.z - z) - radius);
    searches.last = { x: +x.toFixed(2), z: +z.toFixed(2), radius: +radius.toFixed(2) };
    return r;
  };
  H.on = true;
  window.__clock = 0;
  const activeCount = () => app.abilities.active.length + [...app.runtimes.values()].reduce((n, r) => n + (r.active?.length ?? 0), 0);
  let fired = false;
  try {
    // The bridge's cast waits on animation frames; keep the clock running for it.
    let on = true;
    const pump = () => { if (!on) return; step(1); requestAnimationFrame(pump); };
    requestAnimationFrame(pump);
    try {
      // A self buff is an action of its pack (the HUD's buff buttons), not a cast.
      if (action) { await matrix.runAction(pack, action); fired = true; out.action = action; }
      else fired = await matrix.cast(uid);
    } finally { on = false; }
  } catch (e) { out.castError = String(e?.message ?? e); }
  const castAt = window.__clock;
  out.fired = !!fired;
  out.summon = !!app.slot?.runtime?.isSummon?.(app.slot.id);
  // A summon is out: hold its fire (Space), as a player would.
  const key = (type) => { try { for (const t of [window, document]) t.dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true })); } catch {} };
  if (out.summon) key('keydown');
  let lastActive = castAt;
  let maxActive = 0;
  const cap = rules.maxSeconds * rules.clockHz;
  let idle = 0;
  for (let f = 0; f < cap; f++) {
    step(1);
    for (const sl of app.dummies.slots) {
      const ent = m?.entities?.get(app.combat?._dummyId?.(sl.dummy));
      for (const st of ent?.statuses ?? []) seenStatus.add(st.tag ?? st.status ?? st.name ?? String(st));
    }
    for (const st of m?.entities?.get('caster')?.statuses ?? []) casterStatus.add(st.tag ?? st.status ?? st.name ?? String(st));
    const n = activeCount();
    maxActive = Math.max(maxActive, n);
    if (n > 0) { lastActive = window.__clock; idle = 0; } else if (++idle > rules.clockHz * 1.0 && f > rules.clockHz * 1.5) break;
  }
  if (out.summon) key('keyup');
  field.findTargets = origFind;
  out.searches = { ...searches, minDist: Number.isFinite(searches.minDist) ? +searches.minDist.toFixed(2) : null, alive: app.dummies.slots.filter((sl) => sl.dummy.alive).length };
  H.on = false;
  if (m) m.submit = origSubmit;
  out.exposure = m?.budget?.exposure ?? null;
  const bodies = [];
  for (const [dummy, b] of H.bodies) {
    const p0 = bodyPos.get(dummy) ?? { x: dummy.position.x, z: dummy.position.z };
    bodies.push({
      dist: +Math.hypot(p0.x - caster.x, p0.z - caster.z).toFixed(2),
      calls: b.calls, blows: b.blows, first: b.first === null ? null : +(b.first - castAt).toFixed(3),
      impulse: b.impulse, lift: b.lift, spin: b.spin, kinds: b.kinds
    });
  }
  bodies.sort((x, y) => y.blows - x.blows || x.dist - y.dist);
  out.aim = { distance: +d.toFixed(2), min, max };
  out.bodies = bodies;
  out.bodiesHit = bodies.filter((b) => b.blows > 0).length;
  out.blowsTotal = bodies.reduce((n, b) => n + b.blows, 0);
  out.blowsMax = bodies.reduce((n, b) => Math.max(n, b.blows), 0);
  const firsts = bodies.map((b) => b.first).filter((x) => x !== null);
  out.firstHit = firsts.length ? Math.max(0, Math.min(...firsts)) : null;
  out.active = +(Math.max(0, lastActive - castAt)).toFixed(3);
  out.maxActive = maxActive;
  out.statuses = [...seenStatus].sort();
  out.casterStatuses = [...casterStatus].sort();
  out.ucsm = { ...submitted, reactions: (m?.log ?? []).slice(logStart).map((r) => r.kind ?? r.name).filter(Boolean) };
  out.settings = { cooldown: s.cooldown ?? meta.cooldown ?? null, lifetime: s.lifetime ?? null, duration: s.duration ?? null, zoneRadius: s.zoneRadius ?? meta.zoneRadius ?? null, range: s.range ?? meta.range ?? null };
  try { matrix.clear(); } catch {}
  step(2);
  return out;
}

// ───────────────────────────── deriving ─────────────────────────────

const r2 = (x) => Math.round(x * 100) / 100;
const num = (...xs) => { for (const x of xs) if (typeof x === 'number' && Number.isFinite(x)) return x; return undefined; };

/** Duel cooldown: Duel#_entryFor uses max(preset cooldown ?? 3, 1.5). */
export function duelCooldown(presetCooldown) {
  return Math.max(Number.isFinite(presetCooldown) ? presetCooldown : RULES.duelDefaultCooldown, RULES.duelMinCooldown);
}

/** Blows one body takes from a cast that touches it for `seconds` (0.45 s rule). */
export function blowsOver(seconds) {
  if (!(seconds > 0)) return 1;
  return 1 + Math.floor(seconds / RULES.blowInterval + 1e-9);
}

/** Bodies of the standard Cluster(7) inside a disc of `radius` at its centre. */
export function clusterBodiesIn(radius, n = RULES.targets) {
  let k = 0;
  for (let i = 0; i < n; i++) {
    const rr = RULES.separation * 0.62 * Math.sqrt(i);
    if (rr <= radius + RULES.bodyRadius) k++;
  }
  return Math.max(1, k);
}

/**
 * Effects (framework ops) from what the cast did:
 *   damage    = blows on the most-hit body × hpPerBlow (the duel's 10 HP per blow)
 *   knockback = the `hit.impulse` the field threw the bodies with
 *   status    = each status UCSM put on the hit bodies, lasting UCSM's status life (budget.exposure)
 *   spawn     = a summon's body, for as long as it was out
 */
function effectsFrom({ perTargetBlows, statuses, impulse, kind, duration, exposure }) {
  const fx = [];
  if (perTargetBlows > 0) fx.push({ op: 'damage', amount: r2(perTargetBlows * RULES.hpPerBlow) });
  if (impulse > 0) fx.push({ op: 'knockback', amount: r2(impulse) });
  for (const st of statuses) if (st) fx.push({ op: 'status', status: st, duration: r2(exposure) });
  if (kind === 'summon') fx.push({ op: 'spawn', amount: 1, duration: r2(duration || 1) });
  return fx;
}

export function buildEntry(a, preset, m) {
  const s = preset?.settings ?? {};
  const presetCd = num(a.cooldown, s.cooldown);
  const cooldown = r2(duelCooldown(presetCd));
  const range = a.cast === 'self' ? 0 : num(s.range, a.range) ?? 0;
  const radius = num(s.zoneRadius, a.zoneRadius) ?? 0;
  const lifetime = num(s.lifetime, s.duration, a.duration);
  const notes = [];
  const measuredOk = m && !m.error && m.fired !== false && m.blowsTotal > 0;
  const exposure = num(m?.exposure) ?? 4;
  let entry;
  if (a.kind === 'buff' && m && !m.error && m.fired) {
    // A self buff lands no blow; what the game records is its element status on
    // the caster (PackAdapter submits a 'status' event) for the buff's duration.
    const st = m.casterStatuses?.length ? m.casterStatuses : [STATUS_OF[a.element]].filter(Boolean);
    const duration = r2(num(a.duration, s.duration, lifetime) ?? 0);
    entry = {
      source: 'measured',
      effects: st.map((x) => ({ op: 'status', status: x, duration, target: 'self' })),
      cooldown, castTime: 0, range: 0, radius: 0, duration, targetsHit: 0,
      measured: { blowsPerCast: 0, damagePerCast: 0, ucsmStatusEvents: m.ucsm?.status ?? 0, casterStatuses: m.casterStatuses ?? [], presetCooldown: presetCd ?? null },
      notes: 'self buff (visual aura): lands no blow on any body; reports its element status on the caster to UCSM'
    };
  } else if (m && !m.error && m.fired && !(m.blowsTotal > 0) && a.kind !== 'summon') {
    // It ran, twice (the retry is on a fresh page), and touched nobody: a support,
    // counter or trap cast whose effect needs allies, incoming attacks or a
    // defeat. Record that honestly — no invented damage — with what UCSM saw.
    const st = [...new Set([...(m.statuses ?? []), ...(m.casterStatuses ?? [])])];
    const duration = r2(m.active > 0 ? m.active : (lifetime ?? 0));
    entry = {
      source: 'measured',
      effects: st.map((x) => ({ op: 'status', status: x, duration: r2(exposure) })),
      cooldown, castTime: 0, range, radius, duration, targetsHit: 0,
      measured: { blowsPerCast: 0, damagePerCast: 0, active: m.active, statuses: st, ucsmStatusEvents: m.ucsm?.status ?? 0, retried: !!m.retried, presetCooldown: presetCd ?? null }
    };
    notes.push(`lands no blow on the standard target set (also on a fresh-page retry): a conditional or support cast${a.hint || preset?.hint ? ` — "${String(a.hint ?? preset?.hint).slice(0, 120)}"` : ''}`);
  } else if (measuredOk) {
    const hitBodies = m.bodies.filter((b) => b.blows > 0);
    const perTarget = m.blowsMax;
    const meanBlows = m.blowsTotal / Math.max(1, hitBodies.length);
    const impulse = Math.max(0, ...hitBodies.map((b) => b.impulse || 0));
    const lift = Math.max(0, ...hitBodies.map((b) => b.lift || 0));
    const duration = r2(m.active > 0 ? m.active : (lifetime ?? 0));
    entry = {
      source: 'measured',
      effects: effectsFrom({ perTargetBlows: perTarget, statuses: m.statuses ?? [], impulse, kind: a.kind, duration, exposure }),
      cooldown, castTime: r2(m.firstHit ?? 0), range, radius, duration, targetsHit: m.bodiesHit,
      measured: {
        blowsPerCast: m.blowsTotal, blowsMaxTarget: m.blowsMax, blowsMeanTarget: r2(meanBlows),
        damagePerCast: m.blowsTotal * RULES.hpPerBlow, timeToFirstHit: m.firstHit, active: m.active,
        impulse: r2(impulse), lift: r2(lift), statuses: m.statuses ?? [], reactions: m.ucsm?.reactions ?? [],
        aimDistance: m.aim?.distance, presetCooldown: presetCd ?? null
      }
    };
    if (a.kind === 'summon') notes.push(`summon: out until recalled; blows counted over the ${RULES.maxSeconds} s window with fire held`);
    if (m.active >= RULES.maxSeconds - 0.1) notes.push(`still live at the ${RULES.maxSeconds} s cap`);
    if (radius === 0 && m.bodiesHit > 1) entry.radius = r2(Math.max(RULES.bodyRadius, RULES.separation * 0.62 * Math.sqrt(m.bodiesHit - 1)));
  } else {
    // DERIVED from this ability's own settings, using the field's hit rules.
    const shape = a.cast === 'line' || a.cast === 'path' ? 'line' : a.cast;
    let targets; let perTarget; let why;
    if (a.kind === 'buff') { targets = 0; perTarget = 0; why = 'self buff: lands no blow'; }
    else if (a.kind === 'summon') {
      // A summon fires on its own each 0.5 s at bodies within its reach for its lifetime.
      const life = lifetime ?? 6;
      targets = 1; perTarget = Math.max(1, Math.floor(life / Math.max(RULES.blowInterval, num(s.fireInterval, s.fireRate && 1 / s.fireRate) ?? 0.5)));
      why = 'summon: steered/fired by the player, derived from lifetime / fire interval';
    } else if (shape === 'zone' || shape === 'ground' || shape === 'point' || shape === 'gate' || shape === 'scribe' || shape === 'ring') {
      const footprint = radius || num(s.radius) || 3;
      targets = clusterBodiesIn(footprint);
      perTarget = blowsOver(num(lifetime, 0) - num(s.dissolveTime, s.fadeTime, 0) * 0.5);
      why = `zone: disc r=${footprint} over the Cluster(7), touching for its lifetime under the 0.45 s rule`;
    } else {
      targets = clusterBodiesIn(1.2); perTarget = 1;
      why = 'line: capsule r≈1.2 through the Cluster(7), one pass';
    }
    const speed = num(s.speed);
    const castTime = speed && range ? r2((range * RULES.aimFraction) / speed) : 0;
    entry = {
      source: 'derived',
      // UCSM leaves STATUS_OF[element] on every body a hit lands on.
      effects: effectsFrom({ perTargetBlows: perTarget, statuses: perTarget > 0 ? [STATUS_OF[a.element]] : [], impulse: num(s.hit?.impulse, s.impulse) ?? 0, kind: a.kind, duration: lifetime ?? a.duration ?? 0, exposure }),
      cooldown, castTime, range, radius, duration: r2(lifetime ?? a.duration ?? 0), targetsHit: targets,
      derived: { rule: why, presetCooldown: presetCd ?? null }
    };
    if (m?.error) notes.push(`measurement failed: ${m.error}`);
    else if (m && !(m.blowsTotal > 0)) notes.push(`measured run landed no blow (fired=${m.fired}${m.summon ? ', summon' : ''}); derived`);
    else if (!m) notes.push('not measured');
  }
  if (notes.length) entry.notes = notes.join('; ');
  return entry;
}

// ───────────────────────────── main ─────────────────────────────

async function main() {
  let raw;
  if (flags['from-raw']) raw = JSON.parse(readFileSync(String(flags['from-raw']), 'utf8'));
  else {
    raw = await measureAll(castables);
    const rawOut = flags.raw ?? join(tmpdir(), 'measure-balance-raw.json');
    mkdirSync(dirname(resolve(rawOut)), { recursive: true });
    writeFileSync(rawOut, JSON.stringify(raw, null, 1));
    process.stderr.write(`raw measurements: ${rawOut}\n`);
  }
  if (flags['dry']) return;
  const outPath = resolve(String(flags.out ?? join(ROOT, 'presets/balance.json')));
  const prior = existsSync(outPath) && (flags.only || flags.pack) ? JSON.parse(readFileSync(outPath, 'utf8')) : null;
  const abilities = { ...(prior?.abilities ?? {}) };
  for (const a of castables) {
    const preset = presetOf(a);
    const measured = buildEntry(a, preset, raw[a.uid]);
    abilities[a.uid] = governEntry({
      uid: a.uid,
      kind: a.kind ?? preset?.kind,
      cast: a.cast ?? preset?.cast,
      label: preset?.label,
      hint: preset?.hint ?? a.hint,
      presetCooldown: preset?.settings?.cooldown ?? a.cooldown
    }, measured);
  }
  const sorted = Object.fromEntries(Object.entries(abilities).sort(([x], [y]) => (x < y ? -1 : 1)));
  const counts = Object.values(sorted).reduce((o, e) => ((o[e.source] = (o[e.source] ?? 0) + 1), o), {});
  const roleCounts = {};
  for (const entry of Object.values(sorted)) {
    const role = entry.governance?.role;
    if (role) roleCounts[role] = (roleCounts[role] ?? 0) + 1;
  }
  const doc = {
    format: 'collective-ability-balance@1',
    generatedAt: new Date().toISOString(),
    generator: 'node tools/measure-balance.mjs',
    rules: {
      ...RULES,
      governance: 'role-budgets@1',
      archmageHp: 150,
      note: 'hpPerBlow and blowInterval are the raw stationary measurement. governance.stationaryDamage is the upper bound after the role window. governance.competitiveDamage is the moving-target expectation, not a second measurement.'
    },
    counts: { ...counts, roles: roleCounts },
    abilities: sorted
  };
  writeFileSync(outPath, JSON.stringify(doc, null, 1) + '\n');
  process.stderr.write(`wrote ${outPath}: ${JSON.stringify(counts)}\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(() => process.exit(0), (e) => { process.stderr.write(`measure-balance: ${e.stack ?? e}\n`); process.exit(1); });
}
