// Replay the same intercepted secondary hit on two worktrees. This uses the
// deterministic UCSM entry point and complements the player-input traces.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [root] = process.argv.slice(2);
if (!root) throw Error('Provide the worktree to measure');
const from = (file) => import(pathToFileURL(resolve(root, 'packs/sandbox/src/combat/ucsm', file)));
const { CombatStateManager } = await from('CombatStateManager.js');
const { MechanicSystems } = await from('mechanics/MechanicSystems.js');
const { CONVERGENCE_FINALE } = await from('mechanics/ConvergenceFinale.js');
const { MechanicAutoCast } = await from('mechanics/MechanicAutoCast.js');
const rows = [];
for (const [element, at, action] of [
  ['force', 0.33, 'push'],
  ['blood', 0.35, 'draw']
]) {
  const p = CONVERGENCE_FINALE.find((p) => p.element === element),
    m = new CombatStateManager(),
    s = new MechanicSystems(m);
  const caster = m.upsertEntity({ id: 'caster', teamId: 'blue', position: [0, 0, -4], health: 10 });
  const foe = m.upsertEntity({ id: 'center', teamId: 'red', position: [0, 0, 0], health: 10 });
  m.submit({
    type: 'terrain-impact',
    abilityUid: 'fixture/imprint',
    element: p.ingredientExample,
    ownerId: 'caster',
    teamId: 'blue',
    position: [0, 0, 0],
    shape: { kind: 'disc', x: 0, z: 0, r: 1 },
    durationTicks: 180
  });
  m.advance();
  s.convergence.activate({
    family: p.family,
    uid: p.uid,
    ownerId: 'caster',
    position: [0, 0, 0],
    direction: [0, 0, 1],
    id: 'fusion'
  });
  const run = (t) => {
    for (let i = 0; i < s.t(t); i++) m.advance();
  };
  run(at - 1 / m.budget.tickRate);
  const before = [...foe.position],
    cost = caster.health;
  s.counter.activate({
    family: 'counter',
    id: 'guard',
    ownerId: 'center',
    position: before,
    direction: [0, 0, -1]
  });
  run(0.12);
  const deflected = m.recentEvents.findLast(
    (e) => e.type === 'hit' && e.abilityUid === p.uid && e.tags.includes(action)
  );
  const afterGuard = caster.health;
  run(0.9);
  rows.push({
    uid: p.uid,
    setup: 'perfect counter during ' + action,
    targetsAfterFiltering: deflected.targetIds,
    before,
    after: foe.position,
    displacement: Math.hypot(foe.position[0] - before[0], foe.position[2] - before[2]),
    healthAfterDeposit: cost,
    healthAfterCounter: afterGuard,
    healthAfterSettlement: caster.health
  });
}
const m = new CombatStateManager(),
  s = new MechanicSystems(m);
m.upsertEntity({ id: 'caster', teamId: 'player', health: 5, position: [0, 0, 0] });
const host = {
  systems: s,
  adapter: { enabled: true },
  app: { character: { position: { x: 0, y: 0, z: 0 } } },
  clear: () => s.reset(),
  cast: (family, position, direction, action, uid) => s.command({ family, position, direction, action, uid })
};
const auto = new MechanicAutoCast(host);
auto.ahead = (x, z) => [x, 0, z];
auto._frames = async (n) => {
  for (let i = 0; i < n; i++) m.advance();
};
await auto.cast('mechanics/convergence/sacred-concordance');
await auto._frames(s.t(1));
rows.push({
  uid: 'mechanics/convergence/sacred-concordance',
  setup: 'empty arena, one-click Cast',
  shieldAfter: m.entities.get('caster').shields
});
console.log(JSON.stringify(rows, null, 2));
