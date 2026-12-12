// Run from the repository root after installing Playwright and the sandbox.
import { createServer } from '../packs/sandbox/node_modules/vite/dist/node/index.js';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const out = process.argv[2] ?? 'docs/permafrost';
mkdirSync(out, { recursive: true });
const errors = [];
const server = await createServer({
  root: 'packs/sandbox', server: { host: '127.0.0.1', hmr: false },
  plugins: [{ name: 'pair-stage', configureServer(s) {
    s.middlewares.use('/pair-stage', (_, res) => {
      res.setHeader('Content-Type', 'text/html');
      res.end('<!doctype html><title>Pair stage</title>');
    });
  } }]
});
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(server.resolvedUrls.local[0] + 'pair-stage');
  await page.evaluate(async () => {
    const { ComboSpectacle } = await import('/src/effects/ComboSpectacle.js');
    const { ParticleEngine } = await import('/src/particles/ParticleEngine.js');
    const { DecalSystem } = await import('/src/effects/GroundDecals.js');
    const { BurstSystem } = await import('/src/effects/BurstSphere.js');
    const { frame } = await import('/src/core/FrameUniforms.js');
    const { pairTable } = await import('/src/combat/ucsm/reactions.js');
    const T = await import('/node_modules/three/build/three.module.js');
    const gl = new T.WebGLRenderer({ antialias: true });
    const w = 240, h = 148;
    gl.setSize(w, h);
    gl.setClearColor(0x080f1d);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(39, w/h, .1, 400);
    camera.position.set(0, 5.6, 8);
    camera.lookAt(0, .5, 0);
    camera.layers.enable(1);
    scene.add(new T.HemisphereLight(0xffffff, 0x9189aa, 1.7));
    const sun = new T.DirectionalLight(0xfff1dc, 2);
    sun.position.set(4, 6, 2);
    scene.add(sun);
    frame.uResolution.value.set(w, h);
    const depth = new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
    depth.needsUpdate = true;
    frame.uSceneDepth.value = depth;
    let seed = 51;
    Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 2**32);
    const app = { scene, camera, elapsed: 0, particles: new ParticleEngine(scene),
      decals: new DecalSystem(scene), bursts: new BurstSystem(scene),
      lights: { acquire: () => null }, shake: { add() {} } };
    const fx = new ComboSpectacle(app);
    const rows = pairTable().filter(p => p.lead !== p.catalyst).sort((a,b) => a.tier-b.tier || a.key.localeCompare(b.key));
    window.sheet = (offset) => {
      const sheet = document.createElement('canvas');
      sheet.width = 5*w;
      const batch = rows.slice(offset, offset+45);
      sheet.height = Math.ceil(batch.length/5)*(h+46);
      const c = sheet.getContext('2d');
      c.fillStyle = '#0f1829';
      c.fillRect(0,0,sheet.width,sheet.height);
      for (const [i, pair] of batch.entries()) {
        fx.clear();
        app.decals.clear();
        app.bursts.clear();
        app.particles.reset();
        const s = fx.show([pair.lead, pair.catalyst], { intensity: pair.intensity });
        const steps = pair.tier === 4 ? 8 : pair.key === 'fire|wind' ? 42 : 22;
        for (let n=0;n<steps;n++) {
          frame.uTime.value = app.elapsed += 1/30;
          fx.update(1/30);
          app.bursts.update(1/30);
          app.decals.update(1/30);
        }
        app.particles.flush();
        gl.render(scene,camera);
        const x = i%5*w, y = Math.floor(i/5)*(h+46);
        c.drawImage(gl.domElement,x,y);
        c.fillStyle = '#f5f5f5';
        c.font = 'bold 14px sans-serif';
        c.fillText(pair.key.replace('|',' + ').toUpperCase(), x+12,y+h+17);
        c.fillStyle = pair.tier === 4 ? '#ffc693' : pair.tier === 3 ? '#9aadc5' : '#4be9ce';
        c.font = '12px sans-serif';
        c.fillText(pair.tier === 3 ? 'Independent effects' : pair.name, x+12,y+h+34);
        if (!s.layers.length) throw Error(pair.key);
      }
      return sheet.toDataURL('image/jpeg',.93).split(',')[1];
    };
  });
  for (let offset=0;offset<253;offset+=45) {
    const data = await page.evaluate(start => window.sheet(start),offset);
    writeFileSync(out+'/pairs-'+(1+offset/45)+'.jpg',Buffer.from(data,'base64'));
    console.log('Rendered',Math.min(offset+45,253));
  }
  if (errors.length) throw Error(errors.slice(0,3).join('\n'));
} finally {
  await browser.close();
  await server.close();
}
