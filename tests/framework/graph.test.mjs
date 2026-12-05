import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AbilityGraph, GraphHistory, NODE_TYPES, GRAPH_FORMAT, validateGraph, graphToDef, defToGraph, compareIds, checkConnection
} from '../../packs/sandbox/src/framework/graph.js';
import { GraphEditorModel, renderGraphSVG, nodeLabel, paletteGroups } from '../../packs/sandbox/src/framework/graph-editor.js';
import { normalizeDef, stableStringify, ELEMENT_IDS } from '../../packs/sandbox/src/framework/schema.js';

function fireball() {
  const g = new AbilityGraph();
  const root = g.addNode('root', { id: 'fireball', name: 'Fireball', element: 'fire' });
  const attach = (type, params) => g.connect(g.addNode(type, params), 'root', root, 'config');
  attach('trigger', { behavior: 'instant', castTime: 0.5 });
  attach('delivery', { delivery: 'projectile', range: 30, radius: 3, duration: 0 });
  attach('targeting', { targeting: 'direction' });
  attach('cost', { resource: 'mana', amount: 20 });
  attach('cooldown', { cooldown: 4 });
  attach('tag', { tag: 'ignite' });
  attach('modifier', { type: 'range.scale', args: { factor: 1.5 } });
  const dmg = g.addNode('effect', { op: 'damage', amount: 40 });
  const burn = g.addNode('effect', { op: 'status', amount: null, status: 'burn', duration: 3 });
  g.connect(root, 'effects', dmg, 'in');
  g.connect(dmg, 'next', burn, 'in');
  return { g, root, dmg, burn };
}

test('node registry declares ports and params with defaults', () => {
  for (const t of ['root', 'trigger', 'delivery', 'targeting', 'cost', 'cooldown', 'effect', 'condition', 'modifier', 'element', 'tag']) {
    const s = NODE_TYPES[t];
    assert.ok(s, t);
    for (const p of [...s.inputs, ...s.outputs]) assert.ok(['flow', 'config'].includes(p.type));
    for (const p of Object.values(s.params)) assert.ok('default' in p);
  }
  assert.equal(ELEMENT_IDS.length, 23);
});

test('programmatic graph compiles to a valid AbilityDef', () => {
  const { g } = fireball();
  assert.deepEqual(validateGraph(g), []);
  const def = graphToDef(g);
  assert.equal(def.id, 'fireball');
  assert.equal(def.element, 'fire');
  assert.equal(def.castTime, 0.5);
  assert.equal(def.range, 30);
  assert.deepEqual(def.cost, { resource: 'mana', amount: 20 });
  assert.equal(def.cooldown, 4);
  assert.deepEqual(def.tags, ['ignite']);
  assert.deepEqual(def.modifiers, [{ type: 'range.scale', factor: 1.5 }]);
  assert.deepEqual(def.effects, [{ op: 'damage', amount: 40 }, { op: 'status', status: 'burn', duration: 3 }]);
});

test('effects follow topological flow order with id tie-break', () => {
  const g = new AbilityGraph();
  const root = g.addNode('root', { id: 'x' });
  const b = g.addNode('effect', { op: 'heal' }, { id: 'n10' });
  const a = g.addNode('effect', { op: 'damage' }, { id: 'n9' });
  const c = g.addNode('effect', { op: 'stun' }, { id: 'n2' });
  g.connect(root, 'effects', b, 'in');
  g.connect(root, 'effects', a, 'in');
  g.connect(a, 'next', c, 'in'); // c waits for a despite its smaller id, then wins the tie with n10
  assert.deepEqual(graphToDef(g).effects.map((e) => e.op), ['damage', 'stun', 'heal']);
  assert.ok(compareIds('n2', 'n10') < 0);
});

test('condition nodes gate downstream effects into extra.conditions', () => {
  const g = new AbilityGraph();
  const root = g.addNode('root', { id: 'shatter', element: 'frost' });
  const e1 = g.addNode('effect', { op: 'damage', amount: 10 });
  const cond = g.addNode('condition', { kind: 'target-has-status', status: 'chill' });
  const e2 = g.addNode('effect', { op: 'damage', amount: 30 });
  const e3 = g.addNode('effect', { op: 'stun', amount: null, duration: 1 });
  g.connect(root, 'effects', e1, 'in');
  g.connect(e1, 'next', cond, 'in');
  g.connect(cond, 'then', e2, 'in');
  g.connect(e2, 'next', e3, 'in');
  assert.deepEqual(validateGraph(g), []);
  const def = graphToDef(g);
  assert.deepEqual(def.extra.conditions, [{ kind: 'target-has-status', status: 'chill', effects: [1, 2] }]);
});

test('validation: two roots', () => {
  const { g } = fireball();
  g.addNode('root', { id: 'other' });
  assert.ok(validateGraph(g).some((p) => p.code === 'root-count'));
  const empty = new AbilityGraph();
  assert.ok(validateGraph(empty).some((p) => p.code === 'root-count'));
});

test('validation: flow cycle', () => {
  const { g, dmg, burn } = fireball();
  assert.throws(() => g.connect(burn, 'next', dmg, 'in'), /cycle/);
  g.connect(burn, 'next', dmg, 'in', { force: true });
  const probs = validateGraph(g);
  assert.ok(probs.some((p) => p.code === 'cycle'), JSON.stringify(probs));
});

test('validation: bad port, type mismatch, dangling, unknown param, duplicate config', () => {
  const { g, root, dmg } = fireball();
  assert.throws(() => g.connect(root, 'nope', dmg, 'in'), /no output port/);
  const tag = g.addNode('tag', { tag: 'x' });
  assert.throws(() => g.connect(tag, 'root', dmg, 'in'), /mismatch/);
  g.connect(tag, 'root', dmg, 'in', { force: true });
  g.connect(root, 'bogus', dmg, 'in', { force: true });
  g.addNode('effect', { op: 'heal' }); // no input connected
  g.setParams(dmg, { power: 3 });
  const cd = g.addNode('cooldown', { cooldown: 2 });
  g.connect(cd, 'root', root, 'config');
  g.setParams(root, { element: 'plasma' });
  const codes = new Set(validateGraph(g).map((p) => p.code));
  for (const c of ['port-mismatch', 'bad-port', 'dangling', 'unknown-param', 'duplicate-config', 'bad-param', 'def']) assert.ok(codes.has(c), c);
});

const DEFS = [
  { id: 'minimal' },
  {
    id: 'storm-chain', name: 'Storm Chain', element: 'storm', elements: ['water', 'tech'], delivery: 'chain', targeting: 'enemy',
    behavior: 'bouncing', casters: ['humanoid', 'vehicle'], range: 25, radius: 0, duration: 0, cooldown: 6, castTime: 0.3,
    cost: { resource: 'energy', amount: 15 },
    effects: [{ op: 'damage', amount: 25, chain: 3 }, { op: 'status', status: 'shock', duration: 2 }, { op: 'cleanse' }],
    tags: ['shock', 'arc'], modifiers: [{ type: 'range.scale', factor: 2 }, { type: 'behavior.set', behavior: 'homing' }],
    lore: 'kept in extra'
  },
  {
    id: 'gated', element: 'shadow', delivery: 'zone', radius: 5, duration: 4,
    effects: [{ op: 'damage', amount: 5 }, { op: 'slow', amount: 0.3 }, { op: 'damage', amount: 50 }, { op: 'heal', amount: 10 }],
    extra: { conditions: [
      { kind: 'random-chance', chance: 0.25, effects: [0, 2] },
      { kind: 'caster-resource-above', resource: 'health', amount: 50, note: 'x', effects: [2, 3] },
      { kind: 'target-has-status', status: 'fear', effects: [] }
    ] }
  },
  { id: 'opaque-conds', effects: [{ op: 'heal', amount: 1 }], extra: { conditions: [{ weird: true }], ui: { icon: 'x' } } },
  { id: 'card', element: 'time', casters: ['card'], cost: { resource: 'mana', amount: 3 }, effects: [{ op: 'haste', amount: 1, duration: 2 }], modifiers: [{ type: 'economy.discount' }] }
];

test('round-trip def → graph → def for representative defs', () => {
  for (const d of DEFS) {
    const g = defToGraph(d);
    assert.deepEqual(graphToDef(g), normalizeDef(d), d.id);
    assert.deepEqual(validateGraph(g).filter((p) => p.code !== 'def'), [], d.id);
  }
});

test('defToGraph lays out nodes in columns', () => {
  const g = defToGraph(DEFS[2]);
  const root = g.nodes.find((n) => n.type === 'root');
  const xsConfig = new Set(g.nodes.filter((n) => NODE_TYPES[n.type].category === 'config').map((n) => n.x));
  assert.deepEqual([...xsConfig], [0]);
  assert.ok(root.x > 0);
  for (const n of g.nodes.filter((n) => n.type === 'effect' || n.type === 'condition')) assert.ok(n.x > root.x);
  const positions = new Set(g.nodes.map((n) => `${n.x},${n.y}`));
  assert.equal(positions.size, g.nodes.length, 'no overlapping nodes');
});

test('JSON round-trip and clone preserve ids and output', () => {
  const { g } = fireball();
  const json = JSON.parse(JSON.stringify(g.toJSON()));
  assert.equal(json.format, GRAPH_FORMAT);
  const h = AbilityGraph.fromJSON(json);
  assert.deepEqual(h.toJSON(), g.toJSON());
  assert.deepEqual(graphToDef(h), graphToDef(g));
  const c = g.clone();
  c.addNode('tag', { tag: 'z' });
  assert.notEqual(c.nodes.length, g.nodes.length);
  assert.equal(g.addNode('tag'), c.nodes.at(-1).id, 'id counter carried across JSON');
  assert.throws(() => AbilityGraph.fromJSON({ format: 'nope' }), /format/);
});

test('deterministic output', () => {
  const a = stableStringify(graphToDef(fireball().g));
  const b = stableStringify(graphToDef(fireball().g));
  assert.equal(a, b);
  const d = DEFS[1];
  assert.equal(stableStringify(defToGraph(d).toJSON()), stableStringify(defToGraph(d).toJSON()));
});

test('undo/redo covers every mutation', () => {
  const h = new GraphHistory();
  const snaps = [h.graph.toJSON()];
  const root = h.addNode('root', { id: 'u' }); snaps.push(h.graph.toJSON());
  const fx = h.addNode('effect', { op: 'damage' }); snaps.push(h.graph.toJSON());
  const edge = h.connect(root, 'effects', fx, 'in'); snaps.push(h.graph.toJSON());
  h.setParams(fx, { amount: 99 }); snaps.push(h.graph.toJSON());
  h.moveNode(fx, 300, 40); snaps.push(h.graph.toJSON());
  h.disconnect(edge); snaps.push(h.graph.toJSON());
  h.removeNode(fx); snaps.push(h.graph.toJSON());
  h.do((g) => { g.addNode('tag', { tag: 'a' }); g.addNode('tag', { tag: 'b' }); }); snaps.push(h.graph.toJSON());

  for (let i = snaps.length - 2; i >= 0; i--) { assert.ok(h.undo()); assert.deepEqual(h.graph.toJSON(), snaps[i]); }
  assert.equal(h.undo(), false);
  for (let i = 1; i < snaps.length; i++) { assert.ok(h.redo()); assert.deepEqual(h.graph.toJSON(), snaps[i]); }
  assert.equal(h.redo(), false);

  h.undo();
  h.addNode('tag', { tag: 'c' });
  assert.equal(h.canRedo, false, 'new action clears redo');
  const before = h.graph.toJSON();
  assert.throws(() => h.do((g) => { g.addNode('tag'); throw new Error('boom'); }), /boom/);
  assert.deepEqual(h.graph.toJSON(), before, 'failed op rolls back');
});

test('editor model: palette, selection, drag, connect-by-drag', () => {
  const groups = paletteGroups();
  assert.deepEqual(groups.map((g) => g.category), ['core', 'config', 'flow', 'meta']);
  assert.equal(groups.flatMap((g) => g.types).length, Object.keys(NODE_TYPES).length);

  const m = new GraphEditorModel();
  const root = m.addFromPalette('root', 0, 0, { id: 'ed' });
  const fx = m.addFromPalette('effect', 200, 0);
  const tag = m.addFromPalette('tag', 0, 200, { tag: 't' });
  assert.deepEqual(m.selected, [tag]);

  assert.equal(m.canConnect({ nodeId: tag, port: 'root' }, { nodeId: fx, port: 'in' }).ok, false);
  const rev = m.canConnect({ nodeId: fx, port: 'in' }, { nodeId: root, port: 'effects' });
  assert.equal(rev.ok, true);
  assert.equal(rev.from.nodeId, root);

  m.startConnection(fx, 'in');
  assert.ok(m.finishConnection(root, 'effects'));
  m.startConnection(tag, 'root');
  assert.equal(m.finishConnection(fx, 'in'), null);
  assert.match(m.lastError, /mismatch/);
  assert.equal(checkConnection(m.graph, root, 'effects', fx, 'in'), 'already connected');

  m.select(fx);
  m.beginDrag(fx, 10, 10);
  assert.deepEqual(m.dragTo(60, 30)[fx], { x: 250, y: 20 });
  assert.equal(m.graph.getNode(fx).x, 200, 'graph untouched mid-drag');
  m.endDrag();
  assert.equal(m.graph.getNode(fx).x, 250);
  m.undo();
  assert.equal(m.graph.getNode(fx).x, 200);

  m.select(tag);
  assert.equal(m.deleteSelection(), 1);
  assert.equal(m.graph.hasNode(tag), false);
  m.undo();
  assert.equal(m.graph.hasNode(tag), true);
});

test('renderGraphSVG draws every node label and edge', () => {
  const g = defToGraph(DEFS[2]);
  const svg = renderGraphSVG(g, { selected: [g.nodes[0].id] });
  assert.match(svg, /^<svg[^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.ok(svg.endsWith('</svg>'));
  for (const n of g.nodes) assert.ok(svg.includes(nodeLabel(n).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')), nodeLabel(n));
  assert.equal((svg.match(/<path /g) ?? []).length, g.edges.length);
  assert.ok(svg.includes('class="node root selected"'));
});
