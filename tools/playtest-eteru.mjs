// Deterministic headless duels using the arena's two cast managers, hit passes,
// referee and unified combat state. Replace rendering, rig animation and input.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { Group, Scene, Vector3 } from 'three';
import { App } from '../packs/sandbox/src/core/App.js';
import { AbilityManager } from '../packs/sandbox/src/abilities/AbilityManager.js';
import { installEteru, ensureSettings } from '../packs/sandbox/src/eteru/registry.js';
import { EteruAbility } from '../packs/sandbox/src/eteru/EteruAbility.js';
import { activeBonus, duelRecovery } from '../presets/eteru/gameplay.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { DummyField } from '../packs/sandbox/src/combat/DummyField.js';
import { aimAt, DIFFICULTIES, DuelBrain, steer } from '../packs/sandbox/src/combat/duel/DuelAI.js';
import { DuelRound } from '../packs/sandbox/src/combat/duel/DuelReferee.js';
import { WizardBody } from '../packs/sandbox/src/combat/duel/WizardBody.js';
import { settings } from '../packs/sandbox/src/config/settings.js';
registerHooks({ load(url, context, next) {
  return url.endsWith('.css') ? { format:'module', source:'', shortCircuit:true } : next(url, context);
} });
const { Duel } = await import('../packs/sandbox/src/combat/duel/Duel.js');
const { PackAdapter } = await import('../packs/sandbox/src/combat/ucsm/PackAdapter.js');
const noop = () => {};
function seeded(seed) {
  return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
}
function shuffle(rows, random) {
  for (let i = rows.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i+1));
    [rows[i],rows[j]] = [rows[j],rows[i]];
  }
  return rows;
}
function prepare(manager, row) {
  ensureSettings(row);
  if (!manager.pools.has(row.id)) manager.register(row.id, class extends EteruAbility {
    constructor(ctx) {
      super(row, ctx, () => ({group:new Group(), duration:row.duration, update:noop, dispose:noop}));
    }
  });
}
function arena() {
  const scene = new Scene();
  const character = {position:new Vector3(), root:new Group(), faceQuickly:noop, playCast:noop, castLunge:noop};
  const app = Object.assign(Object.create(App.prototype), {
    scene, character, aim:{}, hud:{showToast:noop}, shake:{add:noop}, flash:{trigger:noop},
    nativePack:new Map(), runtimes:new Map(), cooldowns:new Map(), renderer:{gl:{}},
    abilities:new AbilityManager({scene, character, lights:{acquire:noop,release:noop}}),
    dummies:new DummyField(), clearEffects(){ this.abilities.clear(); },
    locomotion:{requestDash(){ this.dash = 0.2; }}
  });
  installEteru(app);
  app.eteru.prepareCast = prepare;
  const combat = app.combat = Object.assign(Object.create(PackAdapter.prototype), {
    app, mechanics:{beforeStep:noop,cue:noop,update:noop,systems:{
      worldshape:{regions:new Map(),blocked:()=>false}, cancel:noop
    }},
    feed:{update:noop,badges:noop}, _meta:new WeakMap(), _tracked:new Set(), _nextDummy:1,
    _wrapped:new WeakSet(), _byId:new Map(), _ids:new WeakMap()
  });
  combat._install();
  const duel = app.duel = new Duel(app);
  duel.on((kind, event) => {
    if (kind !== 'cast') return;
    assert.ok(event.fired, event.uid);
    counters.add(event.uid);
  });
  // A lethal verdict ends the round before a ragdoll is needed.
  const wizard = duel.wizard = duel.cpuCtx.character = {
    position:new Vector3(), alive:true, ucsmTeam:'cpu', hitRadius:settings.dummies.bodyRadius*1.15,
    update:noop, turnToward:noop, playCast:noop, setFacing:noop,
    immuneTo:cast => duel.owns(cast),
    kill: WizardBody.prototype.kill, showSettledHit:noop,
    onStruck(body, blow) {
      const verdict = duel._struck(blow);
      if (verdict === 'lethal') { body.alive = false; return 'ignore'; }
      return verdict;
    }
  };
  app.dummies.addBody(wizard);
  duel.mode = 'duel';
  duel.ownerId = combat._dummyId(wizard);
  return app;
}

// Rotations let both sides switch between three attacks. In the single
// format the player tests one utility alongside the mirrored attack pair.
const rotation = process.argv.includes('--rotation');
const skills = [
  {name:'learner', interval:2.8, speed:1.9, aimError:.25, lead:0},
  {name:'regular', interval:1.9, speed:3.3, aimError:.135, lead:.55},
  {name:'expert', interval:1.1, speed:5.2, aimError:.04, lead:.92}
];
const dt = 1/30;
const attacks = new Set(), counters = new Set(), utilities = new Set();
const dir = new Vector3();
async function match(app, player, cpu, utility, skill, difficulty, seed, sign) {
  const { character, duel, combat, abilities } = app;
  const { wizard } = duel;
  const random = seeded(seed);
  duel._clearCasts();
  combat.manager = new CombatStateManager();
  combat.manager.upsertEntity({id:'caster',teamId:'player'});
  combat.manager.upsertEntity({id:duel.ownerId,teamId:'cpu'});
  app.locomotion.dash = 0;
  character.position.set(0,0,sign * 4);
  wizard.position.set(0,0,-sign * 4);
  wizard.alive = true;
  duel.difficulty = difficulty;
  for (const row of player) prepare(abilities, row);
  prepare(abilities, utility);
  duel.entries = await Promise.all(cpu.map(row => duel._entryFor(row.uid)));
  duel.round = new DuelRound({playerHp:100,wizardHp:difficulty.hp});
  duel.brain = new DuelBrain({difficulty,loadout:duel.entries,random:seeded(seed+1)});
  duel._resetRoundCombat();
  const {round} = duel;
  const self = character.position, target = wizard.position, last = target.clone();
  let wait = skill.interval * .6, nextUtility = 0.65, shots = 0, cpuShots = 0, buffs = 0;
  const before = duel._castSeq;
  for (let frame = 0; frame < 30*45 && !round.over; frame++) {
    const move = steer(self,target,Math.floor(frame / 81) % 2 ? -1 : 1,skill.speed,7);
    const haste = 1 + activeBonus(abilities.active, 'haste') + (app.locomotion.dash > 0 ? 1.8 : 0);
    app.locomotion.dash -= dt;
    self.x += dt * move.x * haste;
    self.z += dt * move.z * haste;
    self.clampLength(0,settings.move.arenaRadius - 1);
    for (const [id, remaining] of app.cooldowns) app.cooldowns.set(id, Math.max(0,remaining-dt));
    wait -= dt;
    nextUtility -= dt;
    // In rotations, prioritize the first ready attack over the support cast.
    const strike = wait <= 0 && player.find(r => !duelRecovery(app,r.uid));
    const row = (rotation && strike) || (nextUtility <= 0 && !duelRecovery(app, utility.uid) ? utility : strike);
    if (row) {
      const range = row.range * (1 + activeBonus(abilities.active, 'empower'));
      const velocity = {x:(target.x-last.x)/dt,z:(target.z-last.z)/dt};
      const aim = aimAt(self,target,velocity,skill,{
        travel:self.distanceTo(target)/(row.speed ?? 48), random,minRange:row.minRange,range
      });
      abilities.select(row.id);
      app._cast(self,dir.set(aim.dirX,0,aim.dirZ),aim.distance);
      assert.equal(abilities.active.at(-1)?.row, row);
      assert.ok(app.cooldowns.get(row.uid)>0,row.uid);
      if (row !== utility) {
        shots++;
        attacks.add(row.uid);
        player.push(player.splice(player.indexOf(row),1)[0]);
        wait = skill.interval;
        nextUtility = Math.max(nextUtility, .45);
      } else {
        buffs++;
        nextUtility = Math.max(1.5,skill.interval);
        wait = Math.max(wait,.45);
      }
    }
    last.copy(target);
    abilities.update(dt);
    duel.update(dt,dt);
    app.dummies.applyHits(abilities.active);
    duel.afterBodies();
    combat.update(dt);
    if (!utilities.has(utility.uid) && abilities.active.some(a => a.row === utility && combat._meta.get(a).landed)) {
      utilities.add(utility.uid);
    }
  }
  cpuShots = duel._castSeq - before;
  assert.equal(combat.manager.rejected.length, 0);
  return { winner:round.winner ?? 'timeout', sec:round.time, shots, cpuShots, buffs,
    pHits:round.hits.wizard,cHits:round.hits.player, noReturn:cpuShots===0 };
}
const app = arena();
const seed = Number(process.env.DUEL_SEED ?? 4960);
assert.ok(Number.isSafeInteger(seed));
const random = seeded(seed);
const rows = [...app.eteru.rows.values()];
const offense = shuffle(rows.filter(r => r.role === 'attack'),random);
const utility = shuffle(rows.filter(r => r.role !== 'attack'),random);
const groups = {};
const limit = Number(process.argv.slice(2).find(v => !v.startsWith('--')) ?? utility.length);
assert.ok(Number.isInteger(limit) && limit > 0 && limit <= utility.length);
settings.dummies.enabled = false;
for (let i = 0; i < limit; i++) {
  const loadout = offset => Array.from({length: rotation ? 3 : 1}, (_,j) =>
    offense[(2*i + offset + 431*j) % offense.length]);
  const difficulty = Object.values(DIFFICULTIES)[Math.floor(i/3)%3];
  const skill = skills[i%3];
  const key = difficulty.id + '/' + skill.name;
  const scores = groups[key] ??= {player:0,wizard:0,timeout:0,sec:0,shots:0,cpuShots:0,buffs:0,pHits:0,cHits:0,noReturn:0};
  for (const sign of [1,-1]) {
    const result = await match(app,loadout(sign===1 ? 0 : 1),loadout(sign===1 ? 1 : 0),utility[i],skill,difficulty,seed-1960+i,sign);
    scores[result.winner]++;
    for (const name of ['sec','shots','cpuShots','buffs','pHits','cHits','noReturn']) scores[name] += +result[name];
  }
  if ((i+1)%200===0) console.error('Completed', 2*(i+1),'rounds');
}
for (const row of Object.values(groups)) row.sec = Math.round(row.sec);
console.log(JSON.stringify({ seed, rotation, groups, playerAttacks:attacks.size, cpuAttacks:counters.size, landedUtilities:utilities.size },null,2));
app.duel._clearCasts();
app.duel.cpu.dispose();
app.duel.telegraph.dispose();
app.abilities.clear();
app.abilities.dispose();
app.eteru.dispose();
