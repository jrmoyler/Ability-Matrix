// Allocate the production presentation, render all 69 declarations, then dispose.
// The blank host keeps counters independent of geometry shared by other arena owners.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from '../packs/sandbox/node_modules/vite/dist/node/index.js';

const [output] = process.argv.slice(2);
if (!output) throw Error('Usage: node tools/profile-catalyst-resources.mjs OUTPUT');
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({
  root: resolve('packs/sandbox'), logLevel: 'error', server: { host: '127.0.0.1', hmr: false },
  plugins: [{ name: 'isolated-profile', configureServer(s) {
    s.middlewares.use('/resource-profile', (_, res) => { res.setHeader('Content-Type','text/html'); res.end('<title>Catalyst GPU profile</title>'); });
  } }]
});
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE, headless: true,
  args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  await page.goto(new URL('/resource-profile', server.resolvedUrls.local[0]).href);
  const result = await page.evaluate(async () => {
    const THREE = await import('/node_modules/three/build/three.module.js');
    const { ReactionPresentation } = await import('/src/catalyst/presentation.js');
    const { SIGNATURE_REACTIONS: definitions } = await import('/src/catalyst/signatures.js');
    const { ReactionEngine } = await import('/src/catalyst/engine.js');
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 25);
    camera.position.set(0, 3.5, 6);
    camera.lookAt(0, .6, 0);
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(384,384);
    const draw = () => renderer.render(scene,camera);
    draw();
    const counts = () => ({geometries:renderer.info.memory.geometries, textures:renderer.info.memory.textures,
      programs:renderer.info.programs.length});
    const baseline = counts();
    const cycles = [];
    for (let c = 0; c < 3; c++) {
      const sim = new ReactionEngine({seed:50});
      const fx = new ReactionPresentation(scene, {capacity:8});
      const passes = [];
      for (let pass = 0; pass < 3; pass++) {
        let accepted=0, draws=0, peakDrawCalls=0;
        for (const d of definitions) {
          const regionId = d.element;
          sim.submit({regionId,elements:d.inputs,context:{parameters:{...d.conditions, saturation:1}}});
          const [event] = sim.step();
          if (!event.resolution.consequence?.activated || event.resolution.definition.id !== d.id)
            throw Error('Unexpected scenario: ' + d.id);
          accepted += Number(fx.accept({ key:regionId, id:d.id, element:d.element, role:d.role,
            tick:event.tick, durationTicks:d.durationTicks, intensity:event.resolution.consequence.productIntensity }));
          fx.advance(event.tick);
          draw();
          draws+=renderer.info.render.calls;
          peakDrawCalls=Math.max(peakDrawCalls,renderer.info.render.calls);
        }
        passes.push({accepted, draws, peakDrawCalls, active:fx.active.size, evictions:fx.evictions, ...counts()});
      }
      fx.advance(sim.tick+100);
      draw();
      const expired={active:fx.active.size,drawCalls:renderer.info.render.calls};
      fx.dispose();
      draw();
      cycles.push({passes,expired,disposed:counts()});
    }
    renderer.getContext().finish();
    renderer.dispose();
    renderer.forceContextLoss();
    return {baseline,cycles};
  });
  await writeFile(output,JSON.stringify({browser:browser.version(),...result},null,2)+'\n');
} finally { await browser.close(); await server.close(); }
