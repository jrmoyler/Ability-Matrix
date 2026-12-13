import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { WORLDSHAPE_FX } from '../packs/sandbox/src/combat/ucsm/mechanics/WorldshapeShaders.js';
import { WEAVE_FX } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveShaders.js';

test('each flagged mechanic reaches a tuned render layer in the arena', t => {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, -10] });
  const s = new MechanicSystems(m), view = new MechanicPresentation(new Scene(), s);
  t.after(() => view.dispose());
  const grades = readFileSync(new URL('../docs/review58/mechanic-grades.md', import.meta.url), 'utf8');
  const rows = [...grades.matchAll(/^\| (mechanics\/[^ ]+) \| ([\d.]+) \|/gm)];
  assert.equal(new Set(rows.map(r => r[1])).size, 115);
  const missed = [];
  for (const [, uid, score] of rows) {
    if (Number(score) > 8.5) continue;
    const family = uid.split('/')[1];
    const data = { uid, family, id: uid, ownerId: 'caster', position: [0, 0, 0], direction: [0, 0, 1] };
    const kinds = { weave: ['anchor'], stance: ['stance', 'finisher'] }[family] ?? [family];
    if (family === 'worldshape') assert.equal(s.worldshape.activate(data), null);
    let tuned = false;
    for (const kind of kinds) {
      const g = view.build(kind, s.worldshape.regions.get(uid) ?? data);
      g.traverse(n => {
        const record = n.userData.vfx ?? WORLDSHAPE_FX.get(n) ?? WEAVE_FX.get(n);
        if (record?.clarity != null && record.clarity !== 1) tuned = true;
      });
    }
    if (!tuned) missed.push(uid);
    s.worldshape.regions.clear();
  }
  assert.deepEqual(missed, []);
});

test('a raised Vector Rail crest cannot move a shared socket or the next cast', t => {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, -10] });
  const view = new MechanicPresentation(new Scene(), new MechanicSystems(m));
  t.after(() => view.dispose());
  const anchor = (slug, x) => view.add(slug, 'anchor', {
    uid: 'mechanics/weave/' + slug, family: 'weave', id: slug, ownerId: 'caster',
    position: [x, 0, -2], direction: [0, 0, 1]
  }).invocation.mesh;
  const vector = anchor('vector-rail', -2);
  const lattice = anchor('chronometric-lattice', 2);
  assert.equal(vector.material, lattice.material);
  for (const [mesh, elevation, x] of [[vector, 1, -2], [lattice, 0, 2], [vector, 1, -2]]) {
    mesh.onBeforeRender();
    const { highArrow, destination } = mesh.material.uniforms;
    assert.equal(highArrow.value, elevation);
    assert.deepEqual(destination.value.toArray(), [x, 0, -2]);
  }
});

test('shield impact height resets when its pooled debris is reused for another force mechanic', t => {
  const m = new CombatStateManager();
  const view = new MechanicPresentation(new Scene(), new MechanicSystems(m));
  t.after(() => view.dispose());
  view._forceBlow('finisher', { uid: 'mechanics/stance/aegis-exemplar', family: 'stance', position: [0, 0, 0] });
  const impact = view.forceBlows[0];
  assert.ok(impact.fx.group.scale.y < 1);
  impact.live = false;
  view._forceBlow('reversal', { uid: 'mechanics/counter/newtonian-judgment', family: 'counter', position: [1, 0, 1] });
  assert.equal(view.forceBlows.length, 1);
  assert.equal(impact.fx.group.scale.y, 1);
});
