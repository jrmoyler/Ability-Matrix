import { classify, measure, round, scenes } from './measure.js';

const $ = selector => document.querySelector(selector);
const form = $('form');
const status = $('#status');
const progress = $('#progress');
const label = $('#progress span');
const save = $('#save');
const model = $('#model');
const environment = $('#environment');
environment.onchange = () => { model.required = environment.value === 'hardware'; };

function display(report) {
  const { runs, setup, target } = report;
  const intervals = runs.flatMap(run => run.map(r => r.summary));
  const total = key => intervals.reduce((n, s) => n + s[key], 0);
  const missed = round(total('overBudget') / total('frames') * 100);
  const passes = runs.length === 1 ? '1 pass' : runs.length + ' passes';
  $('#summary').textContent = [
    setup.classification, setup.canvas.join(' × '), passes,
    missed + '% of ' + total('frames') + ' intervals missed the ' + target + ' FPS target.'
  ].join(' · ');
  $('tbody').replaceChildren();
  for (const [i, pass] of runs.entries()) {
    for (const { scene, summary } of pass) {
      const row = $('tbody').insertRow();
      for (const value of [i + 1 + ' · ' + scene, summary.fps, summary.p95Ms, summary.p99Ms]) {
        row.insertCell().textContent = value;
      }
    }
  }
  if (save.href) URL.revokeObjectURL(save.href);
  save.href = URL.createObjectURL(new Blob([JSON.stringify(report)], { type: 'application/json' }));
  $('#results').hidden = false;
}

function describe(arena) {
  const app = arena.app;
  const renderer = app.renderer.gl;
  const gl = renderer.getContext();
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  const automation = Boolean(navigator.webdriver);
  return {
    classification: classify(environment.value, model.value, gpu, automation),
    model: model.value.trim(), declared: environment.value, automation,
    userAgent: navigator.userAgent, gpu, webgl: gl.getParameter(gl.VERSION),
    bundle: arena.document.querySelector('script[type="module"][src]')?.getAttribute('src'),
    viewport: [arena.innerWidth, arena.innerHeight], canvas: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    browserDPR: arena.devicePixelRatio, rendererDPR: renderer.getPixelRatio(),
    quality: app.renderer.budget.lean ? 'performance' : 'cinematic',
    shadows: renderer.shadowMap.enabled, shadowMap: app.environment.sun.shadow.mapSize.toArray(),
    reducedMotion: arena.matchMedia('(prefers-reduced-motion: reduce)').matches,
    coarsePointer: arena.matchMedia('(pointer: coarse)').matches,
    combat: app.combat.enabled, catalogCount: app.eteru.rows.size
  };
}

async function run(iframe, signal) {
  const warm = $('#warm').checked;
  const target = Number($('#target').value);
  const duration = $('#duration').value;
  const start = performance.now();
  iframe.src = '../packs/sandbox/index.html?intro=0&hud=0&bin=wasm' + (warm ? '' : '&warm=0');
  iframe.inert = true;
  document.body.prepend(iframe);
  const arena = iframe.contentWindow;
  while (!arena.matrix?.metamorphosis || !arena.app?.character?.model) {
    signal.throwIfAborted();
    if (performance.now() - start > 180000) throw Error('Arena load timed out');
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  const setup = describe(arena);
  const { app } = arena;
  const report = {
    schema: 'ability-matrix/performance@1', setup, target, warm, duration, runs: [],
    started: new Date().toISOString(), loadMs: round(performance.now() - start)
  };
  let lastTime = app.elapsed;
  const frame = async () => {
    signal.throwIfAborted();
    const t = await new Promise(resolve => arena.requestAnimationFrame(resolve));
    signal.throwIfAborted();
    if (app.elapsed === lastTime) throw Error('Arena stopped advancing');
    if (app.canvas.width !== setup.canvas[0] || app.canvas.height !== setup.canvas[1]) {
      throw Error('Render size changed. Restart with a stable orientation.');
    }
    lastTime = app.elapsed;
    return t;
  };
  const running = performance.now();
  do {
    const pass = [];
    for (const scene of scenes) {
      label.textContent = 'Pass ' + (report.runs.length + 1) + ' · ' + scene.name;
      pass.push(await measure(scene, arena, frame, target));
    }
    report.runs.push(pass);
  } while (duration === 'sustained' ? performance.now() - running < 300000 :
    duration === 'replay' && report.runs.length < 2);
  report.runMs = round(performance.now() - running);
  return report;
}

form.onsubmit = async event => {
  event.preventDefault();
  const iframe = document.createElement('iframe');
  const controller = new AbortController();
  const { signal } = controller;
  const abort = message => controller.abort(Error(message));
  const interrupted = new Promise((_, reject) =>
    signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
  status.textContent = '';
  progress.hidden = false;
  label.textContent = 'Loading the arena…';
  $('main').hidden = true;
  $('#stop').onclick = () => abort('Stopped. No partial report was saved.');
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) abort('Page hidden. Restart in the foreground.');
  }, { signal });
  iframe.addEventListener('load', () => {
    const arena = iframe.contentWindow;
    arena.document.addEventListener('webglcontextlost', () => abort('Graphics context lost'), { capture: true, signal });
    arena.addEventListener('error', event => abort(event.message || 'Arena error'), { signal });
    arena.addEventListener('unhandledrejection', () => abort('Arena loading error'), { signal });
  }, { signal });
  try {
    const report = await Promise.race([run(iframe, signal), interrupted]);
    display(report);
  } catch (error) {
    status.textContent = error.message + ($('#results').hidden ? '' : ' Showing the last completed run.');
  } finally {
    controller.abort();
    iframe.remove();
    progress.hidden = true;
    $('main').hidden = false;
    window.scrollTo(0, 0);
  }
};
