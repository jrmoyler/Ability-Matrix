// Use the same shipped records as the outer Matrix, including non-slot actions.
import base from '../../../../presets/catalog.json' with { type: 'json' };
import atelier from '../../../../presets/atelier/catalog.json' with { type: 'json' };
import expansion from '../../../../presets/expansion/catalog.json' with { type: 'json' };
import mechanics from '../../../../presets/mechanics/catalog.json' with { type: 'json' };

export const arenaEntries = [base, atelier, expansion, mechanics]
  .flatMap(catalog => catalog.abilities)
  .filter(entry => entry.status === 'live')
  .filter(entry => entry.kind !== 'move' || entry.move || entry.action) // Walk, run, drive and idle are input tips.
  .sort((a, b) => a.label.localeCompare(b.label, 'en'));

export function findEntries(query, collection, entries = arenaEntries) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return entries.filter(a => {
    if (collection && collection !== a.kind && collection !== a.family) return false;
    const text = [a.uid, a.label, a.element, a.kind, a.family, a.cast, a.hint].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export function playEntry(api, entry, aim = false) {
  api.stopAuto();
  if (entry.kind === 'mechanic') return aim ? api.selectMechanic(entry.uid) : api.castMechanic(entry.uid);
  if (entry.kind === 'buff') return api.runAction(entry.pack, entry.action || entry.id);
  if (entry.kind === 'move') return entry.move ? api.move(entry.move) : api.action(entry.action);
  if (aim && entry.kind === 'ability') return api.arm(entry.uid);
  return api.cast(entry.uid);
}
