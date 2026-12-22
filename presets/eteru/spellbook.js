import { describeEteru } from './gameplay.js';
export { describeEteru, eteruSettings } from './gameplay.js';

// Shared by both spellbooks. Index immutable rows on first search. New lab
// entries are distinct objects, so revisions never reuse stale search text.
const indexed = new WeakMap();
function indexOf(entry) {
  let text = indexed.get(entry);
  if (!text) {
    const a = entry;
    text = [a.uid, a.label, a.hint, a.id, a.pack, a.family, a.kind, a.cast, a.castAnim,
      a.key, a.element, a.element === 'storm' ? 'Lightning' : '', a.category,
      a.school, a.type, a.role, a.sourceKind, a.sourceKey, a.pack === 'eteru' ? describeEteru(a) : '', a.ultimate ? 'ultimate' : '']
      .join(' ').toLowerCase();
    indexed.set(entry, text);
  }
  return text;
}

export function searchQuery(query) {
  const value = query.toLowerCase().trim();
  if (!value) return () => true;
  // Exact source links must not also return every preset starting with these digits.
  const id = value.match(/^(?:#?eteru[\/_]|#)(\d+)$/);
  if (id) return entry => entry.uid === 'eteru/' + Number(id[1]);
  const words = value.split(/\s+/);
  return entry => {
    const text = indexOf(entry);
    return words.every(word => text.includes(word));
  };
}

export function inEteruScope(entry, scope) {
  if (entry.pack !== 'eteru') return false;
  return scope === 'eteru' || (scope === 'eteru-ultimate' && entry.ultimate) ||
    scope === 'role:' + entry.role || scope === 'category:' + entry.category;
}

export function addEteruFilters(select, entries) {
  const rows = entries.filter(a => a.pack === 'eteru');
  if (!rows.length) return;
  function group(label) {
    const node = document.createElement('optgroup');
    node.label = label;
    select.append(node);
    return node;
  }
  const second = select.children[1];
  select.insertBefore(new Option('All Eteru', 'eteru'), second);
  if (rows.some(a => a.ultimate)) select.insertBefore(new Option('Ultimate moves', 'eteru-ultimate'), second);
  const roles = group('Eteru by role');
  const categories = group('Eteru by category');
  for (const [field, parent] of [['role', roles], ['category', categories]]) {
    const values = [...new Set(rows.map(row => row[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en'));
    for (const value of values) parent.append(new Option(value[0].toUpperCase() + value.slice(1), field + ':' + value));
  }
}
