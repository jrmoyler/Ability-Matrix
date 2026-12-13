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
