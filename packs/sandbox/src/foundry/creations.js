// Foundry creations: brand-new spells a creator saved to the spellbook.
//
// The Labs are where things are made; the spellbook is where they are kept and
// cast. A creation enters the spellbook only through publish(), which runs the
// quality gate first: the graph is refined to QUALITY_BAR and refused if it
// cannot reach it, so nothing in the spellbook scores below 8.5/10.
//
// Stored in localStorage under one key so the arena and the outer Matrix page
// (same origin) read the same list. Each record keeps the graph, never compiled
// code; it is compiled again wherever it is loaded.
import { compile } from './compiler.js';
import { refine, score, QUALITY_BAR } from './quality.js';

export const KEY = 'ability-matrix/creations@1';
const MAX = 64;

function storage(store) {
  return store ?? globalThis.localStorage;
}
function slug(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'spell';
}

/** Saved creations, newest first. Unreadable records are skipped, not thrown. */
export function list(store) {
  let raw;
  try { raw = JSON.parse(storage(store)?.getItem(KEY) ?? '[]'); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  return raw.filter(r => r && typeof r.uid === 'string' && r.uid.startsWith('foundry/my-') && r.graph && r.score >= QUALITY_BAR);
}
function write(records, store) {
  try {
    storage(store).setItem(KEY, JSON.stringify(records));
  } catch (error) {
    throw Error('Could not save to the spellbook. ' + error.message);
  }
}

/** Public spellbook fields for one record (no graph). */
export function entry(record) {
  const { uid, name, element, delivery, target, score: points, description, color, time } = record;
  return { uid, name, element, delivery, target, score: points, description, color, time };
}

/**
 * Refine, gate and save a graph as a spellbook creation. Republishing the same
 * project replaces its earlier entry. Returns the saved record together with
 * the score card and the refinements applied.
 */
export function publish(graph, { project = null, store, now = Date.now() } = {}) {
  const refined = refine(graph);
  if (!refined.compiled || refined.score < QUALITY_BAR) {
    const reasons = refined.notes.length ? refined.notes.slice(0, 3).join(' · ') : 'It does not compile';
    throw Object.assign(Error(`Scores ${refined.score.toFixed(1)}/10, below the ${QUALITY_BAR} bar. ${reasons}`), { card: refined });
  }
  const records = list(store);
  const previous = project && records.find(r => r.project === project);
  const name = refined.compiled.definition.name;
  // Creations live in their own namespace so they never shadow a shipped cast.
  const uid = previous?.uid ?? 'foundry/my-' + slug(name) + '-' + (now % 46656).toString(36);
  const final = structuredClone(refined.graph);
  const uidNode = final.nodes.find(n => n.type === 'uid');
  if (uidNode) uidNode.value = uid;
  const compiled = compile(final);
  const card = score(compiled);
  if (!card.pass) throw Error('Re-scoring after naming failed the bar.');
  const d = compiled.definition;
  const record = {
    uid, project, name: d.name, element: d.element, delivery: d.delivery, target: d.target,
    description: d.description, color: d.color, score: card.score, hash: compiled.hash, time: now, graph: final,
  };
  const rest = records.filter(r => r.uid !== uid);
  if (rest.length >= MAX) throw Error(`The spellbook holds ${MAX} creations. Remove one first.`);
  write([record, ...rest], store);
  return { record, card, changes: refined.changes };
}

export function remove(uid, store) {
  write(list(store).filter(r => r.uid !== uid), store);
}

/** Compile one saved creation for the arena; null if it no longer passes. */
export function load(uid, store) {
  const record = list(store).find(r => r.uid === uid);
  if (!record) return null;
  try {
    const compiled = compile(record.graph);
    return compiled.definition.uid === uid ? { record, compiled } : null;
  } catch {
    return null;
  }
}
