import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { Vector3 } from 'three';
import { auditBalance } from '../tools/check-eteru-balance.mjs';
import { actionOf, activeBonus, duelRecovery, eteruSettings } from '../presets/eteru/gameplay.js';
import { installEteru, ensureSettings } from '../packs/sandbox/src/eteru/registry.js';
import { eteruEffects, wizardDamage } from '../packs/sandbox/src/eteru/landing.js';
import { DuelRound } from '../packs/sandbox/src/combat/duel/DuelReferee.js';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { App } from '../packs/sandbox/src/core/App.js';

registerHooks({ load(url, context, next) {
  return url.endsWith('.css') ? { format:'module', source:'', shortCircuit:true } : next(url, context);
} });
const { Duel } = await import('../packs/sandbox/src/combat/duel/Duel.js');
const { PackAdapter } = await import('../packs/sandbox/src/combat/ucsm/PackAdapter.js');

function arena(t) {
  const app = Object.assign(Object.create(App.prototype), {
    nativePack: new Map(), cooldowns: new Map(), freeCast:true,
    aim: { arm() {} }, hud: { showToast() {} },
    shake: { add() {} }, flash: { trigger() {} }
  });
  installEteru(app);
  t.after(() => app.eteru.dispose());
  return app;
}

test('every catalog row reproduces from source and satisfies the held-out balance limits', () => {
  const review = auditBalance();
  assert.equal(review.length, 4930);
  assert.equal(review.filter(v => v.hits).length, 2868);
  assert.equal(review.filter(v => v.ultimate).length, 18);
});

test('all attacks pay the tuned amount once on the wizard and respect player shields', t => {
  const app = arena(t);
  const duel = app.duel = Object.assign(Object.create(Duel.prototype), {
    mode:'duel', app, clock:1, counterUntil:-1, _blowLedger:new Map(),
    difficulty:{damage:16}, _emit() {}
  });
  app.combat = { _applyEffect() { assert.fail('unhandled wizard damage'); } };
  duel._wrapEffects();
  let n = 0;
  for (const row of app.eteru.rows.values()) {
    if (row.role !== 'attack') continue;
    const { uid, power } = row;
    const round = duel.round = new DuelRound({wizardHp:90});
    assert.equal(duel._cooldown(uid, row.cooldown), row.cooldown, uid);
    assert.equal(eteruEffects(row, row.duration)[0].amount, power, uid);
    assert.equal(duel._struck({uid,castId:uid}), 'hurt', uid);
    assert.equal(round.hp.wizard, 90 - power, uid);
    round.step(1);
    duel.clock += 1;
    assert.equal(duel._struck({uid,castId:uid}), 'ignore', uid);
    const hp = wizardDamage(row, 16);
    assert.ok(hp > 0 && hp < 40, uid);
    app.combat._applyEffect({
      kind:'damage', abilityUid:uid, targetId:'caster', castId:'duel:contact:' + n,
      rawAmount:hp / 22, amount:hp / 22, absorbed:hp / 44
    });
    assert.equal(round.hp.player, 100 - hp / 2, uid);
    n++;
  }
  assert.equal(n, 2868);
});

test('all 2,062 utility landings match tuned health, timers, field, status or movement values', t => {
  const app = arena(t);
  const origin = new Vector3();
  let n = 0;
  for (const row of app.eteru.rows.values()) {
    if (row.role === 'attack') continue;
    const { uid, id, power } = row;
    const action = actionOf(row);
    ensureSettings(row);
    const manager = new CombatStateManager();
    const caster = manager.upsertEntity({id:'caster',teamId:'player',health:5});
    caster.health = 2;
    const target = manager.upsertEntity({id:'enemy',teamId:'targets'});
    let dashes = 0;
    app.locomotion = { requestDash() { dashes++; } };
    app.cooldowns = new Map([[uid,row.cooldown],['other/cast',1],['eteru/394',3]]);
    const adapter = {
      app, manager, _expansionTargetable: () => true,
      _byId:new Map([['enemy',{alive:true,position:origin}]])
    };
    PackAdapter.prototype._land.call(adapter, {
      element:id, origin, pointAt(_u, out) { return out.copy(origin); }
    }, {uid,element:row.element,castId:uid});
    manager.advance();
    assert.equal(manager.rejected.length, 0, uid);
    assert.equal(caster.statuses.length, 0, uid);
    assert.equal(target.health, 1, uid);
    const [effect] = eteruEffects(row, eteruSettings(row).lifetime);
    assert.equal(effect.amount ?? effect.duration, power, uid);
    assert.equal(dashes, action === 'dash' ? 1 : 0, uid);
    switch (action) {
      case 'debuff': assert.equal(target.statuses[0]?.expiresTick, manager.ticksFor(power), uid); break;
      case 'terrain': assert.equal([...manager.regions.values()][0]?.expiresTick, manager.ticksFor(power), uid); break;
      case 'sanctuary':
      case 'ward':
        assert.equal(caster.shields, power, uid);
        assert.equal(manager.regions.size, action === 'sanctuary' ? 1 : 0, uid);
        break;
      case 'heal': assert.equal(caster.health, 2 + power, uid); break;
      case 'focus':
        assert.equal(app.cooldowns.get('other/cast'), 1 - power, uid);
        assert.equal(app.cooldowns.get('eteru/394'), 3, uid);
        break;
      case 'haste':
      case 'dash':
      case 'empower': {
        const casts = [{row, eteruAction:action}, {row:{power:0.01}, eteruAction:action}];
        const stat = action === 'empower' ? 'empower' : 'haste';
        assert.equal(activeBonus(casts, stat), power, uid);
        casts.shift();
        assert.equal(activeBonus(casts, stat), 0.01, uid);
        break;
      }
      default: assert.fail(uid);
    }
    n++;
  }
  assert.equal(n, 2062);
});

test('duels lock equivalent variants on both sides and preserve cross-element combos and free practice', async t => {
  const app = arena(t);
  const rows = [...app.eteru.rows.values()];
  const [a,b] = rows.filter(row => row.element === 'fire' && row.cast === 'zone' && row.role === 'attack' && !row.ultimate);
  const water = rows.find(row => row.element === 'water' && row.cast === 'zone' && row.role === 'attack' && !row.ultimate);
  app.cooldowns.set(a.uid, 2);
  app.cooldowns.set('eteru/952', 6);
  const duel = app.duel = Object.assign(Object.create(Duel.prototype), {
    app, mode:'duel', entries:[], brain:{cooldowns:new Map(app.cooldowns)}
  });
  app.slot = a;
  assert.equal(await app.arm(), false);
  assert.equal(app.cooldowns.get(a.uid), 2);
  assert.equal(duelRecovery(app,b.uid), 2);
  assert.equal(duelRecovery(app,'eteru/4926'), 6);
  assert.equal(duel._usable(b.uid), false);
  assert.equal(duel._usable(water.uid), true);
  duel.mode = 'off';
  assert.equal(await app.arm(), true);
  assert.equal(app.cooldowns.get(a.uid), 0);
});
