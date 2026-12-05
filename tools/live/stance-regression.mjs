// Compare the same commands in two worktrees. These isolated fixed-tick
// results accompany the independent player-control captures.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.argv[2];
if (!root) throw Error('Provide a worktree root');
const src = resolve(root, 'packs/sandbox/src/combat/ucsm');
const load = (file) => import(pathToFileURL(resolve(src, file)));
const { CombatStateManager } = await load('CombatStateManager.js');
const { MechanicSystems } = await load('mechanics/MechanicSystems.js');
const { royalStrike } = await load('mechanics/SovereignActions.js');
const { STANCE_VARIANTS } = await load('mechanics/stance-presets.js');
const measurements = [];
for (const p of STANCE_VARIANTS.slice(0, 5)) {
  const m = new CombatStateManager(),
    s = new MechanicSystems(m);
  const owner = m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, 0], health: 10 });
  const foe = m.upsertEntity({ id: 'foe', teamId: 'targets', position: [2, 0, 0], health: 10 });
  const entrant = m.upsertEntity({ id: 'entrant', teamId: 'targets', position: [5, 0, 0], health: 10 });
  const ticks = (n) => {
    for (let i = 0; i < n; i++) m.advance();
  };
  s.command({ family: 'stance', uid: p.uid });
  ticks(s.t(p.anticipation) + 1);
  const held = s.stance.active.get(owner.id);
  const shot = () =>
    m.submit({
      type: 'hit',
      element: 'force',
      abilityUid: 'exercise/projectile',
      ownerId: foe.id,
      teamId: foe.teamId,
      targetIds: [owner.id],
      damage: 0.8,
      tags: ['projectile'],
    });
  let record;
  if (p.passive === 'ember') {
    for (let i = 0; i < 3; i++)
      m.submit({
        type: 'cast-start',
        ownerId: owner.id,
        teamId: owner.teamId,
        abilityUid: 'exercise/strike-' + i,
        element: 'fire',
      });
    ticks(3);
    const fields = [...m.regions.values()].filter((r) => r.tag === 'ember-footprint').length;
    const before = entrant.health;
    m.setPosition(entrant.id, 1, 0, 1);
    ticks(4);
    record = {
      setup: 'Three standard cast starts, then the previous outsider enters the combo footprint.',
      fields,
      before,
      after: entrant.health,
      stationaryFoe: foe.health,
      detonations: m.recentEvents.filter((e) => e.tags.includes('ember-detonation')).length,
    };
  }
  if (p.passive === 'retaliate') {
    shot();
    ticks(3);
    const stored = held.crystalAmmo?.length ?? 0,
      afterBlock = foe.health;
    s.stance.finish(owner.id);
    ticks(3);
    record = {
      setup: 'Block one ranged projectile, then release while the source is alive and visible.',
      stored,
      afterBlock,
      afterRelease: foe.health,
      released: m.recentEvents.filter((e) => e.tags.includes('crystalline-ammunition')).length,
    };
  }
  if (p.passive === 'chain') {
    m.setPosition(entrant.id, 3, 0, 2);
    for (const target of [foe, entrant]) target.statuses.push({ tag: 'charged', expiresTick: m.tick + 60 });
    const before = [...owner.position],
      accepted = royalStrike(s, held, entrant.position);
    record = {
      setup: 'Two live, charged foes within chain range. Aim the stance action at the farthest.',
      before,
      accepted,
      after: owner.position,
    };
  }
  if (p.passive === 'tide') {
    const before = [...owner.position],
      accepted = royalStrike(s, held, [2, 0, 1]);
    ticks(2);
    record = {
      setup: 'While held, issue a directed ground action at (2,0,1).',
      before,
      accepted,
      after: owner.position,
      wakes: [...m.regions.values()].filter((r) => r.tag === 'tidal-wake').length,
    };
  }
  if (p.passive === 'quakes') {
    const before = s.worldshape.heightAt([0, 0, 0]);
    shot();
    ticks(3);
    const peak = s.worldshape.heightAt([0, 0, 0]);
    ticks(m.ticksFor(m.budget.regionLife) + 2);
    record = {
      setup: 'Trigger the heavy tremor and sample its center before, during and after the terrain imprint.',
      before,
      peak,
      afterExpiry: s.worldshape.heightAt([0, 0, 0]),
    };
  }
  measurements.push({ uid: p.uid, ...record });
}
console.log(JSON.stringify(measurements, null, 2));
