import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';

function arena() {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'players', position: [0, 0, 0], health: 10 });
  m.upsertEntity({ id: 'ally', teamId: 'players', position: [1, 0, 0], health: 10 });
  m.upsertEntity({ id: 'foe', teamId: 'targets', position: [2, 0, 0], health: 10 });
  return m;
}

const heal = {
  ownerId: 'caster', targetId: 'ally', amount: 0.16, abilityUid: 'mechanics/worldshape/the-crimson-biome',
  element: 'blood', castId: 'pulse', mechanic: 'worldshape', tags: ['transfusion']
};

test('commitHeal restores a wounded ally and records the ledger', () => {
  const m = arena();
  m.entities.get('ally').health = 2;
  const out = m.commitHeal(heal);
  assert.equal(out.ok, true);
  assert.equal(m.entities.get('ally').health, 2.16);
  assert.equal(m.effects.at(-1).kind, 'heal');
  assert.equal(m.effects.at(-1).amount, 0.16);
  assert.equal(m.recentEvents.at(-1).type, 'heal');
});

test('commitHeal refuses hostile, protected, dead and oversized restoration', () => {
  const m = arena();
  assert.equal(m.commitHeal({ ...heal, targetId: 'foe' }).ok, false);
  assert.equal(m.entities.get('foe').health, 10);
  m.entities.get('ally').tags.push('immune:heal');
  m.entities.get('ally').health = 4;
  assert.equal(m.commitHeal(heal).reason, 'protected patient');
  assert.equal(m.entities.get('ally').health, 4);
  m.entities.get('ally').tags.length = 0;
  m.entities.get('ally').alive = false;
  assert.equal(m.commitHeal(heal).ok, false);
  assert.equal(m.commitHeal({ ...heal, amount: 11 }).ok, false);
});

test('commitSpend is the only blood-price writer and stops on protection', () => {
  const m = arena();
  const spent = m.commitSpend({ ownerId: 'caster', amount: 0.12, abilityUid: 'mechanics/stance/crimson-archon', element: 'blood', castId: 'stroke', mechanic: 'stance' });
  assert.equal(spent.ok, true);
  assert.ok(Math.abs(m.entities.get('caster').health - 9.88) < 1e-9);
  assert.equal(m.effects.at(-1).kind, 'spend');
  m.entities.get('caster').tags.push('invulnerable');
  assert.equal(m.commitSpend({ ownerId: 'caster', amount: 0.12, abilityUid: 'mechanics/stance/crimson-archon', element: 'blood', castId: 'stroke', mechanic: 'stance' }).ok, false);
  assert.ok(Math.abs(m.entities.get('caster').health - 9.88) < 1e-9);
});

test('structure damage and confirmed death do not invent a second health writer', () => {
  const m = arena();
  const anchor = { id: 'a', health: 3 };
  assert.equal(m.commitStructureDamage(anchor, 2, { abilityUid: 'mechanics/weave/x' }).amount, 2);
  assert.equal(anchor.health, 1);
  assert.equal(m.effects.at(-1).kind, 'structure-damage');
  m.confirmDeath('foe');
  assert.equal(m.entities.get('foe').health, 0);
  assert.equal(m.entities.get('foe').alive, false);
});

test('audited UCSM call sites no longer assign .health directly', () => {
  const files = [
    'packs/sandbox/src/combat/ucsm/mechanics/SovereignActions.js',
    'packs/sandbox/src/combat/ucsm/mechanics/WorldDomains.js',
    'packs/sandbox/src/combat/ucsm/mechanics/WeaveNetwork.js',
    'packs/sandbox/src/combat/ucsm/mechanics/WeaveFinal.js',
    'packs/sandbox/src/combat/ucsm/mechanics/ConvergenceFinale.js',
    'packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js',
    'packs/sandbox/src/combat/ucsm/PackAdapter.js',
    'packs/sandbox/src/framework/SandboxFramework.js'
  ];
  for (const file of files) {
    const src = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.equal(/\.(health)\s*(\+|-)?=/.test(src), false, file);
  }
});
