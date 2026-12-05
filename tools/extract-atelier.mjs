// Export the same definitions that the sandbox registers. Order also indexes
// the raster atlas of the actual spell sculptures in the spellbook.
import { mkdirSync, writeFileSync } from 'node:fs';
import { atelierRoster } from '../packs/sandbox/src/atelier/roster.js';

const dir = new URL('../presets/atelier/', import.meta.url);
mkdirSync(dir, { recursive: true });
const abilities = atelierRoster().map(({ ID, uid, config, status }, index) => {
  const { meta, settings } = config;
  const column = index % 10, row = Math.floor(index / 10);
  const glyph = '<span class="atelier-icon" aria-hidden="true" style="--col:' + column + ';--row:' + row + '"></span>';
  const data = { uid, pack: 'matrix-atelier', id: ID, kind: 'ability', ...meta,
    castAnim: settings.castAnim, cooldown: settings.cooldown, range: settings.range,
    minRange: settings.minRange, zoneRadius: settings.zoneRadius ?? null, status, glyph };
  writeFileSync(new URL(ID + '.json', dir), JSON.stringify({ format: 'collective-ability-preset@1', ...data, settings }, null, 2) + '\n');
  return data;
});
writeFileSync(new URL('catalog.json', dir), JSON.stringify({ format: 'collective-atelier-catalog@1', abilities }, null, 2) + '\n');
