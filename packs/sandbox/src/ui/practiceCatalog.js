import { liveCatalog } from '../foundry/live.js';
import { SIGNATURE_REACTIONS } from '../catalyst/signatures.js';
import { MUTATION_GRAPH } from '../metamorphosis/graph.js';
import { PROBES } from '../metamorphosis/probes.js';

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

export function selectPractice(app, entry) {
  if (entry.kind === 'foundry') return app.openFoundry(entry.id);
  if (entry.kind === 'reaction') {
    app.reactionLab.open();
    return app.reactionLab.loadScenario(entry.id);
  }
  app.mutationLab.open();
  return app.mutationLab.loadScenario('probe:' + entry.id);
}
