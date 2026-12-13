import { liveCatalog } from '../foundry/live.js';
import { SIGNATURE_REACTIONS } from '../catalyst/signatures.js';
import { MUTATION_GRAPH } from '../metamorphosis/graph.js';
import { PROBES } from '../metamorphosis/probes.js';
import { list as savedCreations } from '../foundry/creations.js';

function practice(kind, id, definition) {
  return {
    uid: kind + ':' + id, id, kind, label: definition.name,
    element: definition.element, accent: '#00d9b5',
    hint: [definition.delivery, definition.target, definition.family].filter(Boolean).join(' '),
  };
}

export const practiceEntries = [
  ...liveCatalog.map(d => practice('foundry', d.uid, d)),
  ...SIGNATURE_REACTIONS.map(d => practice('reaction', d.id, d)),
  ...Object.keys(PROBES).map(id => practice('mutation', id, MUTATION_GRAPH.lookup(id))),
];

/** Brand-new spells saved from the Foundry. Read fresh: the list changes. */
export function creationEntries(store) {
  return savedCreations(store).map(r => ({
    uid: 'creation:' + r.uid, id: r.uid, kind: 'creation', label: r.name, element: r.element,
    accent: /^#[0-9a-f]{6}$/i.test(r.color) ? r.color : '#e9b75b', score: r.score,
    hint: [r.description, r.delivery, r.target, r.score.toFixed(1) + '/10'].filter(Boolean).join(' '),
  }));
}

export function selectPractice(app, entry) {
  if (entry.kind === 'foundry' || entry.kind === 'creation') return app.openFoundry(entry.id);
  if (entry.kind === 'reaction') {
    app.reactionLab.open();
    return app.reactionLab.loadScenario(entry.id);
  }
  app.mutationLab.open();
  return app.mutationLab.loadScenario('probe:' + entry.id);
}
