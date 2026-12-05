import { spells as first } from './first.js';
import { spells as second } from './second.js';
import { spells as third } from './third.js';
import { spells as fourth } from './fourth.js';
import { spells as fifth } from './fifth.js';
import { abilityFor } from './AtelierAbility.js';

export const spells = [...first, ...second, ...third, ...fourth, ...fifth];

export function atelierRoster() {
  return spells.map(spell => {
    const { id, label, element, hint, accent, cast, range, radius, duration } = spell;
    const settings = {
      range, minRange: 0.6, cooldown: Math.round((duration + 1) * 10) / 10,
      lifetime: duration, castAnim: cast === 'line' ? 'cast3' : 'cast2',
      lightColor: accent, lightIntensity: 1.8, lightRadius: 5,
      ...(cast === 'zone' ? { zoneRadius: radius } : {})
    };
    const meta = { label, hint, element, accent, cast, key: '' };
    return {
      ID: id, uid: 'matrix-atelier/' + id, status: 'live',
      config: { id, meta, settings }, Ability: abilityFor(spell),
      buildEditor(gui, block, Editor) {
        const folder = gui.addFolder(label);
        // Hundreds of sliders are expensive on touch devices. Build the
        // controls when this particular folder is first opened.
        let populated = false;
        folder.onOpenClose(() => {
          if (folder._closed || populated) return;
          populated = true;
          Editor.range(folder, block, 'range', 3, 32, 0.25, 'Reach');
          Editor.range(folder, block, 'lifetime', 0.5, 8, 0.05, 'Duration');
          Editor.range(folder, block, 'cooldown', 0.2, 12, 0.1, 'Cooldown');
          if (cast === 'zone') Editor.range(folder, block, 'zoneRadius', 0.5, 8, 0.1, 'Footprint');
        });
        return folder;
      }
    };
  });
}
