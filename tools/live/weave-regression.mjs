// Pass an Ability Matrix checkout to measure UCSM rail dispatches in that revision.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root = resolve(process.argv[2] ?? '.');
const from = (rel) => import(pathToFileURL(resolve(root, rel)));
const {CombatStateManager} = await from(
  'packs/sandbox/src/combat/ucsm/CombatStateManager.js',
);
const {MechanicSystems} = await from(
  'packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js',
);
const m = new CombatStateManager(),
  s = new MechanicSystems(m),
  uid = 'mechanics/weave/vector-rail';
m.upsertEntity({
  id: 'caster',
  position: [0, 0, -4],
  health: 10,
  teamId: 'player',
});
for (const [i, position] of [
  [-3, 0, 0],
  [3, 0, 0],
  [0, 0, 4],
].entries())
  s.weave.activate({
    id: 'node' + i,
    ownerId: 'caster',
    family: 'weave',
    uid,
    position,
  });
m.advance();
for (const [id, x] of [
  ['first', -1],
  ['second', 1],
])
  m.upsertEntity({id, position: [x, 0, 0], health: 10, teamId: 'enemy'});
const launches = [];
for (let i = 0; i < 230; i++) {
  m.cues.length = 0;
  m.advance();
  for (const cue of m.cues.filter(
    (c) => c.uid === uid && c.circuitPhase === 'payoff',
  ))
    launches.push({
      tick: m.tick,
      target: cue.targetId,
      from: cue.rays[0],
      to: cue.position,
    });
}
const revision =
  process.argv[3] ??
  execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
console.log(
  JSON.stringify(
    {
      revision,
      setup:
        'Three real UCSM anchors and two stationary opposing riders. Each rider enters once. Advance 230 ticks without additional input.',
      launches,
    },
    null,
    2,
  ),
);
