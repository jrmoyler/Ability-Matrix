import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { Vector3 } from 'three';
import { DuelBrain, DIFFICULTIES, threatens } from '../packs/sandbox/src/combat/duel/DuelAI.js';
import { DuelRound } from '../packs/sandbox/src/combat/duel/DuelReferee.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { settings } from '../packs/sandbox/src/config/settings.js';

registerHooks({ load(url, context, next) {
  return url.endsWith('.css') ? {format:'module', source:'', shortCircuit:true} : next(url,context);
} });
const { Duel } = await import('../packs/sandbox/src/combat/duel/Duel.js');
const { PackAdapter } = await import('../packs/sandbox/src/combat/ucsm/PackAdapter.js');

test('Eteru short-range kits close to attack without shortening the telegraph or recovery', () => {
  const entry = {id:'eteru/1',uid:'eteru/1',range:8,cooldown:4,speed:26};
  for (const difficulty of Object.values(DIFFICULTIES)) {
    const brain = new DuelBrain({difficulty,loadout:[entry],random:() => .5});
    const sense = {self:{x:0,z:0},target:{x:0,z:10}};
    let warned, fired;
    for (let tick=1; tick<=300; tick++) {
      const act = brain.update(1/30,sense);
      sense.self.x += act.move.x/30;
      sense.self.z += act.move.z/30;
      if (act.windup) warned = tick;
      if (act.release) { fired = tick; break; }
    }
    assert.ok(fired && warned, difficulty.id);
    assert.ok((fired-warned)/30 >= difficulty.telegraph);
    assert.equal(brain.cooldowns.get(entry.id),entry.cooldown);
  }
});

test('lead follows simulation seconds, ignores teleport spikes and scales with flight speed', () => {
  const p = new Vector3();
  const duel = Object.assign(Object.create(Duel.prototype), {
    mode:'duel',app:{character:{position:p},abilities:{ctx:{}}}
  });
  for (const dt of [1/30,1/60,1/120]) {
    duel._target(dt);
    p.x += 3*dt;
    assert.ok(Math.abs(duel._target(dt).velocity.x-3)<1e-9);
    p.x += 12;
    assert.equal(duel._target(dt).velocity.x,0);
    assert.equal(duel._target(0).velocity.x,0);
  }
  const lead = speed => {
    const entry = {id:'line',speed};
    const brain = new DuelBrain({difficulty:DIFFICULTIES.archmage,loadout:[entry],random:() => .5});
    brain.state = 'windup';
    brain.current = entry;
    return brain.update(1/30,{self:{x:0,z:0},target:{x:0,z:10},targetVelocity:{x:3,z:0}}).release.aim.x;
  };
  assert.ok(lead(12)>lead(48)*3);
});

test('a repeated pooled attack is a fresh threat while haste is harmless and disc edges count', () => {
  const cast = {isActive:true,origin:{x:0,z:0},direction:{x:0,z:1},length:8,eteruAction:'line',row:{role:'attack'}};
  const meta = new WeakMap([[cast,{castId:'a'}]]);
  const duel = Object.assign(Object.create(Duel.prototype), {
    _seen:new WeakMap(), _threatSeq:0, owns:() => false,
    app:{abilities:{active:[cast]},runtimes:new Map(),combat:{_meta:meta}}
  });
  const [threat] = duel._threats();
  assert.deepEqual(duel._threats(),[]);
  meta.set(cast,{castId:'b'});
  assert.notEqual(duel._threats()[0].id,threat.id);
  cast.row.role = 'movement';
  meta.set(cast,{castId:'c'});
  assert.deepEqual(duel._threats(),[]);
  assert.ok(threatens({...threat,zoneRadius:3},{x:1,z:10}));
  assert.ok(!threatens({...threat,zoneRadius:3},{x:1,z:3}));
});

test('hiding practice bodies preserves the wizard as a debuff target until removed', t => {
  const original = settings.dummies.enabled;
  t.after(() => {settings.dummies.enabled = original;});
  settings.dummies.enabled = false;
  const dummy = {}, wizard = {};
  const slots = [{dummy},{dummy:wizard,external:true}];
  const adapter = Object.assign(Object.create(PackAdapter.prototype), {
    app:{dummies:{slots}}, _byId:new Map([['practice',dummy],['wizard',wizard]])
  });
  assert.equal(adapter._expansionTargetable('practice'),false);
  assert.equal(adapter._expansionTargetable('wizard'),true);
  slots.pop();
  assert.equal(adapter._expansionTargetable('wizard'),false);
});

test('first duel initializes both combat health pools and clears transient rematch motion', () => {
  const manager = new CombatStateManager();
  const duel = Object.assign(Object.create(Duel.prototype), {
    ownerId:'wizard',wizard:{position:new Vector3(),ucsmTeam:'cpu'},round:new DuelRound(),
    _dodge:{t:.22},flinch:1,_lastPlayer:new Vector3(1,0,2),
    app:{character:{position:new Vector3()},combat:{manager},cooldowns:new Map(),clearEffects(){}}
  });
  duel._resetRoundCombat();
  assert.equal(manager.entities.get('wizard').maxHealth,12);
  assert.equal(manager.entities.get('caster').maxHealth,100/22);
  assert.equal(duel.flinch,0);
  assert.equal(duel._lastPlayer,null);
  assert.equal(duel._dodge,null);
});

test('archmage Eteru tuning leaves legacy contacts untouched and settles shields once', () => {
  const row = {role:'attack',power:35};
  const duel = Object.assign(Object.create(Duel.prototype),{
    mode:'duel',round:new DuelRound(),difficulty:DIFFICULTIES.archmage,
    app:{eteru:{rows:new Map([['eteru/1',row]])},combat:{_applyEffect(){}},shake:{add(){}},flash:{trigger(){}}},
    _emit(){}
  });
  assert.equal(duel._contactDamage('native/fire'),16);
  assert.equal(duel._contactDamage('eteru/1'),24);
  duel._wrapEffects();
  duel.app.combat._applyEffect({kind:'damage',abilityUid:'eteru/1',targetId:'caster',
    castId:'duel:contact:1',rawAmount:1,amount:1,absorbed:.5});
  assert.equal(duel.round.hp.player,88);
});
