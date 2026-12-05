import test from 'node:test';
import assert from 'node:assert/strict';

import { DIFFICULTIES, DuelBrain, aimAt, chooseCast, steer, threatens, PREFERRED_RANGE } from '../packs/sandbox/src/combat/duel/DuelAI.js';
import { CPU_EXCLUSIONS, buildLoadout, classifyCastable, classifyMechanic, filterCastables, parseCpuParam } from '../packs/sandbox/src/combat/duel/DuelLoadout.js';
import { DuelRound, castTouches } from '../packs/sandbox/src/combat/duel/DuelReferee.js';
import { seededRandom } from '../packs/sandbox/src/combat/DummyArchetypes.js';
import { ELEMENT_OF } from '../packs/sandbox/src/config/elements.js';
import { PLAYABLE_MECHANICS, MECHANIC_PRESETS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';

test('loadout: summons, buffs, casters that move or copy their body are excluded with a reason', () => {
  for (const uid of ['handcast/drone', 'handcast/monowheel', 'linear-ext/boost', 'collective/blink', 'atlas/recall', 'casting/lance', 'matrix-expansion/ashen-doppelganger']) {
    const verdict = classifyCastable(uid);
    assert.equal(verdict.ok, false, uid);
    assert.ok(verdict.reason.length > 10, `${uid} says why`);
  }
  assert.equal(classifyCastable('linear/meteor').ok, true);
  assert.equal(classifyCastable('x/summoned', { kind: 'summon' }).ok, false);
  assert.equal(classifyCastable('x/self', { cast: 'self' }).ok, false);
  assert.equal(classifyCastable('nonsense').ok, false);

  // Over the whole sandbox roster: every exclusion that names a real uid is one.
  const { allowed, excluded } = filterCastables(Object.keys(ELEMENT_OF));
  assert.ok(allowed.length > 200, 'nearly everything works from a second caster');
  for (const { uid } of excluded) assert.ok(CPU_EXCLUSIONS[uid], uid);
  assert.ok(!allowed.includes('handcast/drone'));
});

test('loadout presets: random element, one element, mirror and custom', () => {
  const allowed = ['linear/meteor', 'collective/swarm', 'codex/solarlash', 'linear/ice', 'handcast/frost', 'codex/rimeward'];
  const elementOf = (uid) => ({ 'linear/meteor': 'fire', 'collective/swarm': 'fire', 'codex/solarlash': 'fire', 'linear/ice': 'frost', 'handcast/frost': 'frost', 'codex/rimeward': 'frost' })[uid];
  const random = seededRandom(3);
  const r = buildLoadout('random', { allowed, elementOf, random, size: 2 });
  assert.equal(r.castables.length, 2);
  assert.ok(r.castables.every((uid) => elementOf(uid) === r.element));
  const one = buildLoadout('element', { allowed, elementOf, element: 'frost' });
  assert.deepEqual(one, { castables: ['linear/ice', 'handcast/frost', 'codex/rimeward'], element: 'frost' });
  const mirror = buildLoadout('mirror', { allowed, elementOf, mirror: ['linear/ice', 'handcast/drone', 'linear/ice'] });
  assert.deepEqual(mirror.castables, ['linear/ice'], 'mirror keeps only what the CPU may cast, once');
  const custom = buildLoadout('custom', { allowed, elementOf, custom: ['codex/solarlash', 'collective/blink'] });
  assert.deepEqual(custom.castables, ['codex/solarlash']);
  assert.deepEqual(parseCpuParam('linear/meteor, codex/solarlash,,<script>'), ['linear/meteor', 'codex/solarlash']);
});

test('every implemented mechanic is usable by the CPU, each with a note', () => {
  assert.ok(PLAYABLE_MECHANICS.length >= 31);
  for (const preset of Object.values(MECHANIC_PRESETS)) {
    const verdict = classifyMechanic(preset);
    assert.equal(verdict.ok, true);
    assert.ok(verdict.reason);
  }
  assert.equal(classifyMechanic(null).ok, false);
});

test('AI choice: in range and off cooldown, least recently used first', () => {
  const loadout = [
    { id: 'near', range: 6, minRange: 0 },
    { id: 'far', range: 20, minRange: 8 },
    { id: 'mid', range: 14, minRange: 2 }
  ];
  const ready = () => true;
  const noise = () => 0;
  assert.equal(chooseCast(loadout, { distance: 4, ready, random: noise }).id, 'near');
  const lastUsed = new Map([['near', 5]]);
  assert.equal(chooseCast(loadout, { distance: 4, ready, lastUsed, random: noise }).id, 'mid');
  assert.equal(chooseCast(loadout, { distance: 18, ready, random: noise }).id, 'far');
  assert.equal(chooseCast(loadout, { distance: 4, ready: (id) => id === 'far', random: noise }), null);
  assert.equal(chooseCast(loadout, { distance: 40, ready, random: noise }), null);
});

test('AI movement holds its preferred range and strafes', () => {
  const far = steer({ x: 0, z: 0 }, { x: 0, z: 20 }, 1, 3);
  assert.ok(far.z > 0, 'closes in from far away');
  const near = steer({ x: 0, z: 0 }, { x: 0, z: 3 }, 1, 3);
  assert.ok(near.z < 0, 'backs off when too close');
  const held = steer({ x: 0, z: 0 }, { x: 0, z: PREFERRED_RANGE }, 1, 3);
  assert.ok(Math.abs(held.z) < 1e-9 && Math.abs(held.x) > 0, 'inside the band it only strafes');
  const other = steer({ x: 0, z: 0 }, { x: 0, z: PREFERRED_RANGE }, -1, 3);
  assert.ok(Math.sign(other.x) === -Math.sign(held.x), 'the strafe side flips');
});

test('AI aim error and lead scale with difficulty', () => {
  const from = { x: 0, z: 0 };
  const target = { x: 0, z: 10 };
  const velocity = { x: 4, z: 0 };
  const exact = aimAt(from, target, velocity, DIFFICULTIES.archmage, { random: () => 0.5 });
  assert.ok(exact.x > 1, 'the archmage leads a moving target');
  const naive = aimAt(from, target, velocity, DIFFICULTIES.apprentice, { random: () => 0.5 });
  assert.ok(Math.abs(naive.x) < 1e-9, 'the apprentice aims where you are');
  const spread = (d) => {
    const r = seededRandom(11);
    let worst = 0;
    for (let i = 0; i < 200; i++) worst = Math.max(worst, Math.abs(Math.atan2(aimAt(from, target, null, d, { random: r }).dirX, 1)));
    return worst;
  };
  assert.ok(spread(DIFFICULTIES.apprentice) > spread(DIFFICULTIES.archmage) * 3);
});

test('AI telegraphs every cast for its difficulty before releasing it, then cools down', () => {
  for (const difficulty of Object.values(DIFFICULTIES)) {
    const brain = new DuelBrain({ difficulty, loadout: [{ id: 'bolt', range: 20, minRange: 0, cooldown: 3 }], random: seededRandom(5) });
    const sense = { self: { x: 0, z: 0 }, target: { x: 0, z: 9 } };
    let windupAt = null;
    let releaseAt = null;
    let t = 0;
    for (let i = 0; i < 600 && releaseAt === null; i++) {
      const act = brain.update(1 / 30, sense);
      t += 1 / 30;
      if (act.windup) {
        windupAt = t;
        assert.equal(act.windup.telegraph, difficulty.telegraph);
        assert.deepEqual(act.move, { x: 0, z: 0 }, 'planted while it winds up');
      }
      if (act.release) releaseAt = t;
    }
    assert.ok(windupAt !== null && releaseAt !== null, difficulty.id);
    assert.ok(Math.abs(releaseAt - windupAt - difficulty.telegraph) < 0.05, `${difficulty.id} telegraph`);
    assert.equal(brain.ready('bolt'), false, 'on cooldown after the release');
  }
  assert.ok(DIFFICULTIES.apprentice.telegraph > DIFFICULTIES.adept.telegraph && DIFFICULTIES.adept.telegraph > DIFFICULTIES.archmage.telegraph);
  assert.ok(DIFFICULTIES.apprentice.interval[0] > DIFFICULTIES.archmage.interval[1]);
});

test('AI dodges a threat on its line, sideways, once', () => {
  const threat = { id: 1, origin: { x: 0, z: 0 }, dir: { x: 0, z: 1 }, reach: 20 };
  assert.equal(threatens(threat, { x: 0.5, z: 8 }), true);
  assert.equal(threatens(threat, { x: 5, z: 8 }), false);
  assert.equal(threatens(threat, { x: 0, z: -3 }), false, 'behind the caster');
  const brain = new DuelBrain({ difficulty: { ...DIFFICULTIES.archmage, dodge: 1 }, loadout: [], random: () => 0.3 });
  const act = brain.update(1 / 30, { self: { x: 0.5, z: 8 }, target: { x: 0, z: 0 }, threats: [threat] });
  assert.ok(act.dodge && Math.abs(act.dodge.z) < 1e-9 && act.dodge.x > 0, 'steps off the line, away from it');
  assert.equal(brain.update(1 / 30, { self: { x: 0.5, z: 8 }, target: { x: 0, z: 0 }, threats: [threat] }).dodge, undefined);
});

test('referee: a line cast is the swept capsule, a zone cast a disc armed when it lands', () => {
  const player = { x: 1, z: 6, r: 0.42 };
  const line = { shape: 'line', origin: { x: 0, z: 0 }, front: { x: 0, z: 4 }, u: 0.4, lineRadius: 1.5 };
  assert.equal(castTouches(line, player), false, 'the front has not got there yet');
  assert.equal(castTouches({ ...line, front: { x: 0, z: 8 } }, player), true);
  assert.equal(castTouches({ ...line, front: { x: 0, z: 8 } }, { ...player, x: 2.5 }), false, 'outside the capsule');
  const zone = { shape: 'zone', origin: { x: 0, z: 0 }, front: { x: 0, z: 5 }, landing: { x: 0, z: 10 }, u: 0.5, zoneRadius: 3 };
  assert.equal(castTouches(zone, { x: 0, z: 10, r: 0.4 }), false, 'not armed in flight');
  assert.equal(castTouches({ ...zone, u: 1 }, { x: 0, z: 12.5, r: 0.4 }), true);
  assert.equal(castTouches({ ...zone, u: 1 }, { x: 0, z: 14, r: 0.4 }), false);
});

test('round: HP, grace, reduction, the lethal blow ends it and nothing lands after', () => {
  const round = new DuelRound({ playerHp: 30, wizardHp: 20, grace: 0.5 });
  assert.deepEqual(round.hit('wizard', 10), { landed: true, dealt: 10, lethal: false });
  assert.equal(round.hit('wizard', 10).landed, false, 'inside the grace window');
  round.step(0.6);
  round.reduction.wizard = 0.5;
  assert.equal(round.hit('wizard', 10).dealt, 5);
  round.step(0.6);
  round.reduction.wizard = 0;
  const last = round.hit('wizard', 10);
  assert.equal(last.lethal, true);
  assert.equal(round.over, true);
  assert.equal(round.winner, 'player');
  round.step(1);
  assert.equal(round.hit('player', 99).landed, false, 'the round is over');
  const snap = round.snapshot();
  assert.equal(snap.wizard.hp, 0);
  assert.equal(snap.player.hp, 30);
  assert.equal(snap.wizard.hitsTaken, 3);
});

test('starting a duel warms native CPU pools and shared vendor abilities with callable builders', async () => {
  const {Duel}=await import('../packs/sandbox/src/combat/duel/Duel.js');
  const warmed=[],built=[];
  const opponent={
    stop(){},_setStatus(){},_ensureWizard:async()=>({}),difficulty:DIFFICULTIES.adept,
    _resolve:async()=>[
      {uid:'codex/solarlash',native:true,nativeId:'solarlash'},
      {uid:'linear/meteor',vendorId:'meteor',runtime:{prewarm:id=>built.push(id)}}
    ],
    app:{_prepare(key,build){warmed.push(key);build();},dummies:{addBody(){}}},
    cpu:{prewarm:id=>built.push(id)},cpuCtx:{},_standWizard(){},_resetRoundCombat(){},_emit(){},
    state(){return this.mode;}
  };
  assert.equal(await Duel.prototype._begin.call(opponent,'duel',{}),'duel');
  assert.deepEqual(built,['solarlash','meteor']);
  assert.deepEqual(warmed,['duel:codex/solarlash','linear/meteor']);
});

test('rematch clears the prior guard, shield, delayed hit and shared recovery', async()=>{
  const {Duel}=await import('../packs/sandbox/src/combat/duel/Duel.js');
  const {CombatStateManager}=await import('../packs/sandbox/src/combat/ucsm/CombatStateManager.js');
  const {MechanicSystems}=await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js');
  const manager=new CombatStateManager(),systems=new MechanicSystems(manager);
  const player=manager.upsertEntity({id:'caster',teamId:'player',health:5});
  manager.upsertEntity({id:'wizard',teamId:'targets'});
  player.health=1;player.shields=3;
  systems.actor('caster').recoveryUntil=80;
  manager.submit({type:'hit',ownerId:'wizard',targetIds:['caster'],element:'fire',damage:1,delayTicks:3});
  const duel=Object.assign(Object.create(Duel.prototype),{
    mode:'duel',entries:[],clock:10,counterUntil:16,difficulty:DIFFICULTIES.adept,
    app:{combat:{manager},clearEffects(){systems.reset();manager.clearTerrainEffects();},cooldowns:new Map([['codex/solarlash',2]]),dummies:{addBody(){}}},
    ownerId:'wizard',_clearCasts(){},_standWizard(){},_emit(){},state(){return this.mode;}
  });
  assert.equal(await duel.rematch(),'duel');
  for(let i=0;i<5;i++)manager.advance();
  assert.equal(player.shields,0);
  assert.equal(player.health,5);
  assert.equal(systems.actor('caster').recoveryUntil,0);
  assert.equal(duel.counterUntil,-1);
  assert.equal(duel.app.cooldowns.size,0);
});

test('real referee contacts settle counter timing, target shields, and round HP once', async () => {
  const {CombatStateManager}=await import('../packs/sandbox/src/combat/ucsm/CombatStateManager.js');
  const {MechanicSystems}=await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js');
  const {submitWizardContact,settledRoundDamage}=await import('../packs/sandbox/src/combat/duel/DuelReferee.js');
  const m=new CombatStateManager(), s=new MechanicSystems(m), round=new DuelRound();
  for(const [id,teamId,x] of [['caster','player',0],['cpu','targets',5]])
    m.upsertEntity({id,teamId,position:[x,0,0],health:10});
  const hit=id=>submitWizardContact(m,'cpu',{id,uid:'codex/solarlash',shape:'line'},{x:5,z:0},{x:0,z:0},'fire',10);
  const damage=()=>m.effects.filter(e=>e.kind==='damage');
  hit(1);m.advance();
  assert.equal(settledRoundDamage(damage()[0],10),10);
  assert.ok(s.command({family:'counter',uid:'mechanics/counter/backdraft-reprisal'}).ok);
  for(let i=0;i<10&&!s.counter.windows.has('caster');i++)m.advance();
  hit(2);m.advance();m.advance();
  assert.equal(damage().filter(e=>e.targetId==='caster').length,1);
  const returned=damage().find(e=>e.targetId==='cpu');
  assert.ok(returned);
  round.reduction.wizard=.5;
  assert.equal(round.hit('wizard',settledRoundDamage(returned,10*returned.rawAmount),{settled:true}).dealt,10*returned.amount);
  m.entities.get('caster').shields=1;
  hit(3);m.advance();
  assert.equal(settledRoundDamage(damage().at(-1),10),0);
});

test('duel damage effects update each round bar and show one return flinch', async () => {
  const {Duel}=await import('../packs/sandbox/src/combat/duel/Duel.js');
  const round=new DuelRound(), visuals=[], forwarded=[];
  const duel=Object.assign(Object.create(Duel.prototype),{
    mode:'duel',round,ownerId:'wizard',difficulty:DIFFICULTIES.apprentice,
    app:{combat:{_applyEffect(e){forwarded.push(e);}},shake:{add(){}},flash:{trigger(){}}},
    wizard:{position:{x:4,z:0},showSettledHit(verdict){visuals.push(verdict);}},_emit(){}
  });
  duel._wrapEffects();
  const apply=duel.app.combat._applyEffect;
  const incoming={kind:'damage',abilityUid:'codex/solarlash',targetId:'caster',castId:'duel:contact:1',rawAmount:1,amount:.5,absorbed:.25};
  apply(incoming);
  assert.equal(round.hp.player,97.5);
  round.step(1);
  apply({...incoming,absorbed:.5});
  assert.equal(round.hits.player,1,'full absorption does not consume grace');
  round.reduction.wizard=.5;
  apply({...incoming,targetId:'wizard',abilityUid:'mechanics/counter/backdraft-reprisal',castId:'mc:1:return',from:[0,0]});
  assert.equal(round.hp.wizard,117.5,'stance and shield resolution count once');
  assert.deepEqual(visuals,['hurt']);
  assert.deepEqual(forwarded,[]);
});
