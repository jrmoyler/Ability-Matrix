// External data-driven API (packs/sandbox/src/framework/api.js) and the framework barrel (index.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fw = path.join(root, 'packs/sandbox/src/framework');
const load = (p) => import(pathToFileURL(path.join(fw, p)).href);
const {
  createAbilityKit, AbilityKit, loadKit, defineAbility, ABILITY_JSON_SCHEMA, KIT_FORMAT, inputKind, toSourceDef
} = await load('api.js');
const { defToGraph } = await load('graph.js');
const { compile, AbilityCompileError } = await load('compiler.js');
const { CastingSession } = await load('casting.js');
const schema = await load('schema.js');

const fireball = {
  id: 'fireball', name: 'Fireball', element: 'fire', delivery: 'projectile', targeting: 'enemy', range: 25, radius: 2,
  cooldown: 2, cost: { resource: 'mana', amount: 15 }, effects: [{ op: 'damage', amount: 20 }],
  modifiers: [{ type: 'potency.scale', factor: 1.5 }]
};
const tidePreset = {
  format: 'collective-ability-preset@1', uid: 'test/tide', pack: 'test', id: 'tide', kind: 'attack', element: 'water',
  label: 'Tide', cast: 'zone', cooldown: 3, range: 18, zoneRadius: 3, settings: { damage: 6 }
};
const graphJson = defToGraph({
  id: 'gale', element: 'wind', delivery: 'line', targeting: 'direction', range: 15, cooldown: 1,
  effects: [{ op: 'damage', amount: 4 }, { op: 'knockback', amount: 2 }], tags: ['push']
}).toJSON();
const realPreset = JSON.parse(fs.readFileSync(path.join(root, 'presets/linear-ext/fire.json'), 'utf8'));

test('createAbilityKit compiles defs, presets and graph JSON into one Map', () => {
  const kit = createAbilityKit({ abilities: [fireball, tidePreset, graphJson, realPreset], passives: ['arcane-focus'] });
  assert.deepEqual(kit.errors, []);
  assert.deepEqual(kit.ids(), ['fireball', 'gale', 'linear-ext/fire', 'test/tide']);
  assert.ok(kit.abilities instanceof Map);
  assert.equal(kit.get('fireball').effects[0].amount, 30, 'modifiers applied once');
  assert.equal(kit.get('test/tide').delivery, 'zone');
  assert.equal(kit.get('gale').hash, compile(toSourceDef(graphJson)).hash);
  assert.equal(kit.get('nope'), null);
  assert.deepEqual([inputKind(fireball), inputKind(tidePreset), inputKind(graphJson), inputKind(kit.get('gale')), inputKind(null)], ['def', 'preset', 'graph', 'compiled', null]);
  // Bad input and duplicates are reported, never thrown.
  const bad = createAbilityKit({ abilities: [fireball, { id: 'oops', element: 'plasma' }, fireball, 42] });
  assert.equal(bad.abilities.size, 1);
  assert.deepEqual(bad.errors.map((e) => e.id), ['oops', 'fireball', '']);
  assert.match(bad.errors[0].errors[0], /unknown element "plasma"/);
  assert.match(bad.errors[1].errors[0], /duplicate/);
});

test('kit.validate checks without registering', () => {
  const kit = createAbilityKit();
  assert.deepEqual(kit.validate(fireball), { ok: true, id: 'fireball', kind: 'def', errors: [], hash: compile(fireball).hash });
  const v = kit.validate({ id: 'x', range: -1 });
  assert.equal(v.ok, false);
  assert.match(v.errors.join(), /range must be/);
  assert.equal(kit.validate({ format: 'collective-ability-graph@1', nodes: [], edges: [] }).ok, false);
  assert.equal(kit.abilities.size, 0);
});

test('toJSON / loadKit round-trip keeps ids, hashes, sources, graphs and passives', () => {
  const kit = createAbilityKit({ abilities: [fireball, tidePreset, graphJson], passives: ['thorns', { id: 'frugal', trigger: 'always', stats: { 'cost.scale': 0.5 } }], mode: 'turn', seed: 9, turnSeconds: 2 });
  const fused = kit.fuse('fireball', 'test/tide');
  assert.equal(fused.ok, true, fused.reasons.join());
  const json = kit.toJSON();
  assert.equal(json.format, KIT_FORMAT);
  assert.equal(json.version, schema.FRAMEWORK_VERSION);
  assert.deepEqual(json.abilities.map((a) => [a.id, a.source]), [
    ['fireball', 'def'], ['fusion/fireball+test/tide', 'fusion'], ['gale', 'graph'], ['test/tide', 'preset']
  ]);
  assert.ok(json.abilities.find((a) => a.id === 'gale').graph, 'graph entries keep the editable graph');
  const wire = JSON.stringify(json);
  const back = AbilityKit.loadKit(wire);
  assert.deepEqual(back.errors, []);
  assert.deepEqual(back.ids(), kit.ids());
  for (const id of kit.ids()) assert.equal(back.get(id).hash, kit.get(id).hash, id);
  assert.equal(back.mode, 'turn');
  assert.equal(back.seed, 9);
  assert.equal(back.get('fireball').turn.cooldownTurns, 1, 'turnSeconds survives');
  assert.deepEqual([...back.passives.keys()], ['frugal', 'thorns']);
  assert.equal(back.serialize(), kit.serialize());
  assert.equal(loadKit(json).serialize(), kit.serialize());
  // A tampered bundle is caught by its hash.
  const tampered = structuredClone(json);
  tampered.abilities[0].def.range = 99;
  assert.match(AbilityKit.loadKit(tampered).errors[0].errors[0], /hash mismatch/);
  assert.throws(() => AbilityKit.loadKit({ format: 'nope' }), /expected format/);
});

test('kit.fuse compiles a reaction; incompatible pairs are refused', () => {
  const kit = createAbilityKit({ abilities: [fireball, tidePreset, { id: 'glow', element: 'light', effects: [{ op: 'heal', amount: 3 }] }, { id: 'murk', element: 'shadow', effects: [{ op: 'damage', amount: 3 }] }] });
  const r = kit.fuse('fireball', 'test/tide');
  assert.equal(r.ok, true);
  assert.equal(r.ability.format, schema.COMPILED_FORMAT);
  assert.equal(r.reaction.name, 'Vapor Dominion');
  assert.ok(kit.get(r.ability.id));
  assert.equal(kit.fuse('glow', 'murk').ok, false);
  assert.match(kit.fuse('fireball', 'missing').reasons[0], /unknown ability/);
  const unregistered = createAbilityKit({ abilities: [fireball, tidePreset] });
  unregistered.fuse('fireball', 'test/tide', { register: false });
  assert.equal(unregistered.abilities.size, 2);
});

test('kit.session(): casters reference abilities and passives by id', () => {
  const kit = createAbilityKit({ abilities: [fireball, tidePreset], passives: [{ id: 'frugal', trigger: 'always', stats: { 'cost.scale': 0.5 } }], seed: 3 });
  const s = kit.session();
  assert.ok(s instanceof CastingSession);
  assert.equal(s.mode, 'realtime');
  s.addCaster({ id: 'hero', team: 'blue', resources: { mana: 40 }, abilities: ['fireball'], passives: ['frugal', 'arcane-focus'] });
  s.addCaster({ id: 'goblin', team: 'red', position: [0, 0, 10], abilities: ['test/tide'] });
  const r = s.cast('hero', 'fireball', { unit: 'goblin' });
  assert.equal(r.ok, true, r.reason);
  assert.equal(s.caster('goblin').health, 70);
  assert.equal(s.caster('hero').resources.mana, 32.5);
  assert.throws(() => s.addCaster({ id: 'x', abilities: ['missing'] }), /unknown ability "missing"/);
  assert.throws(() => s.addCaster({ id: 'y', passives: ['missing'] }), /unknown passive/);
  assert.equal(kit.session({ mode: 'turn' }).mode, 'turn');
});

test('defineAbility fills defaults and validates', () => {
  const d = defineAbility({ id: 'poke', element: 'earth', effects: [{ op: 'damage', amount: 1 }] });
  assert.equal(d.delivery, 'projectile');
  assert.deepEqual(d.casters, [...schema.CASTER_KINDS]);
  assert.deepEqual(d.cost, { resource: 'none', amount: 0 });
  assert.equal(JSON.parse(JSON.stringify(d)).id, 'poke');
  assert.throws(() => defineAbility({ id: 'bad', element: 'plasma' }), AbilityCompileError);
});

test('ABILITY_JSON_SCHEMA mirrors schema.js enums and defaults', () => {
  const S = ABILITY_JSON_SCHEMA;
  assert.equal(S.type, 'object');
  assert.deepEqual(S.required, ['id']);
  assert.deepEqual(S.properties.element.enum, [...schema.ELEMENT_IDS]);
  assert.deepEqual(S.properties.delivery.enum, [...schema.DELIVERY]);
  assert.deepEqual(S.properties.targeting.enum, [...schema.TARGETING]);
  assert.deepEqual(S.properties.behavior.enum, [...schema.BEHAVIORS]);
  assert.deepEqual(S.properties.casters.items.enum, [...schema.CASTER_KINDS]);
  assert.deepEqual(S.properties.cost.properties.resource.enum, [...schema.RESOURCES]);
  assert.deepEqual(S.properties.effects.items.properties.op.enum, [...schema.EFFECT_OPS]);
  for (const k of ['range', 'radius', 'duration', 'cooldown', 'castTime']) assert.equal(S.properties[k].default, schema.DEFAULT_DEF[k]);
  assert.ok(Object.isFrozen(S));
  assert.doesNotThrow(() => JSON.stringify(S));
});

test('index.js re-exports every framework module without name clashes', async () => {
  const F = await load('index.js');
  const modules = ['schema', 'modifiers', 'compiler', 'graph', 'graph-editor', 'fusion', 'composition', 'passives', 'casting', 'api', 'ai', 'net', 'simulator']
    .filter((m) => fs.existsSync(path.join(fw, `${m}.js`)));
  const owner = new Map();
  for (const m of modules) {
    const mod = await load(`${m}.js`);
    for (const name of Object.keys(mod)) {
      assert.ok(!owner.has(name), `"${name}" exported by both ${owner.get(name)} and ${m}`);
      owner.set(name, m);
      assert.equal(F[name], mod[name], `index.js is missing ${m}.${name}`);
    }
  }
  for (const name of ['compile', 'fuse', 'CastingSession', 'createCaster', 'createAbilityKit', 'PassiveEngine', 'CompositionLayer', 'AbilityGraph', 'FRAMEWORK_VERSION']) {
    assert.ok(name in F, name);
  }
});
