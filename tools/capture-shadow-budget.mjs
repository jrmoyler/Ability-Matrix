// Patch only the review browser's first-render shadow setting. Vite can place
// the environment constructor in the entry point or in a shared chunk.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export async function applyCaptureShadowBudget(page) {
  const assets = resolve('packs/sandbox', process.env.CAPTURE_DIST_DIR || 'dist', 'assets');
  const original = 'sun.shadow.mapSize.set(4096,4096)';
  for (const filename of readdirSync(assets)) {
    if (!filename.endsWith('.js')) continue;
    const code = readFileSync(join(assets, filename), 'utf8');
    if (!code.includes(original)) continue;
    await page.route('**/assets/' + filename, async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replaceAll(original, 'sun.shadow.mapSize.set(512,512)');
      await route.fulfill({ response, body });
    });
  }
}
