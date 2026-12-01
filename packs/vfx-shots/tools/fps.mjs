/**
 * Live frame-rate test on the real GPU (WebGPU), production build.
 *
 *   npm run build && node tools/fps.mjs [--size 1920x1080] [--port 5601] [--headful]
 *
 * Serves dist/ with `vite preview`, opens the app in showcase mode, casts each of
 * the 10 shots with its number key and records every requestAnimationFrame delta
 * over the shot's length. Prints average fps, the 1%-low fps and the worst frame.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const [W, H] = opt('size', '1920x1080').split('x').map(Number);
const PORT = Number(opt('port', '5601'));
const HEADFUL = args.includes('--headful');
const SHOT_SECONDS = 6.5;
const SHOTS = [
  ['prism', 'Digit1'], ['mercury', 'Digit2'], ['solar', 'Digit3'], ['chrono', 'Digit4'],
  ['aurora', 'Digit5'], ['djinn', 'Digit6'], ['cryo', 'Digit7'], ['spore', 'Digit8'],
  ['orbital', 'Digit9'], ['banshee', 'Digit0']
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const server = spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT, stdio: 'ignore'
  });
  const base = `http://127.0.0.1:${PORT}/`;
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(base)).ok) break; } catch { /* not up yet */ }
    await sleep(200);
  }

  const browser = await puppeteer.launch({
    headless: HEADFUL ? false : 'new',
    args: [
      '--enable-unsafe-webgpu',
      '--ignore-gpu-blocklist',
      '--enable-features=Vulkan',
      '--no-sandbox',
      `--window-size=${W},${H}`,
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--mute-audio'
    ],
    defaultViewport: { width: W, height: H, deviceScaleFactor: 1 }
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(
      () =>
        (Boolean(window.app) && Boolean(window.app._raf)) ||
        (typeof window.__rendererBackend === 'string' && window.__rendererBackend !== 'webgpu'),
      { timeout: 120000 }
    );
    const info = await page.evaluate(() => ({
      backend: window.__rendererBackend ?? null,
      adapter: window.app?.renderer?.adapterInfo ?? null
    }));
    if (info.backend !== 'webgpu') {
      throw new Error(
        `Expected WebGPU backend (window.__rendererBackend === 'webgpu'), got ${JSON.stringify(info.backend)}`
      );
    }
    const a = info.adapter;
    const gpu = a
      ? [a.vendor, a.architecture, a.device, a.description].filter(Boolean).join(' / ') || 'webgpu'
      : 'webgpu';
    console.log(`Backend: ${info.backend} | GPU: ${gpu}\nViewport ${W}x${H}, production build\n`);
    await sleep(1500);

    const rows = [];
    for (const [id, key] of [['(empty arena)', null], ...SHOTS]) {
      if (key) await page.keyboard.press(key);
      const deltas = await page.evaluate((seconds) => new Promise((resolve) => {
        const out = [];
        let last = performance.now();
        const end = last + seconds * 1000;
        const tick = (now) => {
          out.push(now - last);
          last = now;
          if (now < end) requestAnimationFrame(tick); else resolve(out);
        };
        requestAnimationFrame(tick);
      }), SHOT_SECONDS);
      const sorted = [...deltas].sort((a, b) => b - a);
      const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
      const p99 = sorted[Math.max(0, Math.floor(sorted.length * 0.01))];
      rows.push({ id, avgFps: (1000 / avg).toFixed(1), low1Fps: (1000 / p99).toFixed(1), worstMs: sorted[0].toFixed(1) });
      await page.keyboard.press('KeyC');
      await sleep(600);
    }
    console.table(rows);
    const gpuErrors = await page.evaluate(() =>
      Array.isArray(window.__gpuErrors) ? [...window.__gpuErrors] : []
    );
    if (errors.length) console.error('browser errors:', errors);
    if (gpuErrors.length) console.error('WebGPU errors:', gpuErrors);
    if (errors.length || gpuErrors.length) process.exitCode = 1;
  } finally {
    await browser.close();
    server.kill();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
