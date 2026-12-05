// Replay identical combat commands and external hits using two real revisions.
// The browser route sheets document player controls and rendering separately.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [baseDir, candidateDir, output] = process.argv.slice(2);
if (!baseDir || !candidateDir || !output)
  throw Error('Pass base checkout, candidate checkout and output JSON');

async function sample(checkout) {
  const dir = resolve(checkout, 'packs/sandbox/src/combat/ucsm');
  const { CombatStateManager } = await import(pathToFileURL(resolve(dir, 'CombatStateManager.js')));
  const { MechanicSystems } = await import(pathToFileURL(resolve(dir, 'mechanics/MechanicSystems.js')));

  function setup(slug) {
    const manager = new CombatStateManager();
    const systems = new MechanicSystems(manager);
    function add(id, x, z) {
      manager.upsertEntity({ id, teamId: id === 'caster' ? 'player' : 'targets', health: 20, position: [x,0,z] });
      return manager.entities.get(id);
    }
    const owner = add('caster', 0, 0), foe = add('foe', 4, 0);
    const uid = 'mechanics/counter/' + slug;
    assert.ok(systems.command({ family: 'counter', uid }).ok);
    for (let i=0; i<15 && !systems.counter.windows.has(owner.id); i++) manager.advance();
    assert.ok(systems.counter.windows.has(owner.id), uid + ': guard must be active');
    function strike(tags, extra = {}) {
      manager.submit({ type: 'hit', abilityUid: 'audit/hostile-contact', ownerId: foe.id,
        teamId: foe.teamId, targetIds: [owner.id], damage: .4, element: 'fire', tags, ...extra });
    }
    function advance(count) { for (let i=0; i<count; i++) manager.advance(); }
    return { manager, systems, owner, foe, add, strike, advance };
  }

  const out = {};
  {
    const { manager, foe, add, strike, advance } = setup('backdraft-reprisal');
    const rear = add('rear', 5.6, 0), front = add('front', 3, 0);
    strike(['melee']); advance(2);
    out.backdraft = { primaryHP: foe.health, rearHP: rear.health, frontHP: front.health,
      fireFootprint: [...manager.regions.values()].find(r => r.element === 'fire')?.shape };
  }
  {
    const { owner, foe, strike, advance } = setup('shatterpoint-reversal');
    strike(['melee']); strike(['melee']); advance(2);
    out.shatterpoint = { defenderAfterFollowThrough: owner.health, attackerAfterFracture: foe.health };
    strike(['melee']); advance(1);
    out.shatterpoint.defenderAfterNextAttack = owner.health;
  }
  {
    const { systems, add, strike, advance } = setup('feedback-execution');
    add('other', 5, 0);
    const first = systems.command({ family: 'worldshape', ownerId: 'foe', position: [-6,0,-4] });
    const second = systems.command({ family: 'worldshape', ownerId: 'other', position: [6,0,-4] });
    advance(1); strike(['pulse']); advance(32);
    out.feedback = {
      attacker: systems.results.find(r => r.id === first.id),
      independent: systems.results.find(r => r.id === second.id),
      terrainOwners: [...systems.worldshape.regions.values()].map(r => r.ownerId)
    };
  }
  {
    const { manager, foe, strike, advance } = setup('undertow-reversal');
    const start = [...foe.position];
    strike(['rush']); advance(2);
    out.undertow = { start, end: foe.position, attackerHP: foe.health,
      waterFootprint: [...manager.regions.values()].find(r => r.element === 'water')?.shape };
  }
  {
    const { systems, strike, advance } = setup('faultline-retort');
    strike(['heavy','melee']); advance(2);
    function surface() {
      return { height: systems.worldshape.heightAt([6,0,0]),
        blocksWalk: systems.worldshape.movementBlocked([6,0,-2],[6,0,2]),
        blocksSight: systems.worldshape.blocked([6,0,-2],[6,0,2]) };
    }
    out.faultline = { atContact: surface() };
    advance(30);
    out.faultline.afterExpiry = surface();
  }
  {
    const { manager, owner, foe, add, strike, advance } = setup('facet-reprisal');
    const second = add('interposer', 2, 0);
    manager.setPosition(foe.id, 4, 0, 2);
    strike(['projectile'], { sourcePosition: [4,0,0] }); advance(2);
    out.facet = { originalShooterHP: foe.health, firstContactHP: second.health, defenderShield: owner.shields };
  }
  return out;
}

const base = await sample(baseDir), candidate = await sample(candidateDir);
assert.ok(candidate.backdraft.rearHP < base.backdraft.rearHP);
assert.equal(candidate.backdraft.primaryHP, base.backdraft.primaryHP);
assert.equal(candidate.backdraft.frontHP, base.backdraft.frontHP);
assert.ok(candidate.shatterpoint.defenderAfterFollowThrough > base.shatterpoint.defenderAfterFollowThrough);
assert.ok(candidate.shatterpoint.defenderAfterNextAttack < candidate.shatterpoint.defenderAfterFollowThrough);
assert.equal(base.feedback.attacker.ok, true);
assert.equal(candidate.feedback.attacker.ok, false);
assert.equal(candidate.feedback.independent.ok, true);
assert.deepEqual(candidate.undertow.start, base.undertow.end);
assert.ok(candidate.undertow.end[2] !== candidate.undertow.start[2]);
assert.equal(base.faultline.atContact.blocksWalk, false);
assert.equal(candidate.faultline.atContact.blocksWalk, true);
assert.deepEqual(base.faultline.afterExpiry, candidate.faultline.afterExpiry);
assert.ok(candidate.facet.originalShooterHP > base.facet.originalShooterHP);
assert.ok(candidate.facet.firstContactHP < base.facet.firstContactHP);
await writeFile(output, JSON.stringify({ setup: 'Identical queued guard, hostile hit and actor positions. Each revision uses its own actual fixed-tick UCSM. Actor health starts at 20.', base, candidate }, null, 2)+'\n');
