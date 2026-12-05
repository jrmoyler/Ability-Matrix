import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { STANCE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/stance-presets.js';
import { royalStrike } from '../packs/sandbox/src/combat/ucsm/mechanics/SovereignActions.js';

function arena(element) {
  const m = new CombatStateManager(),
    s = new MechanicSystems(m),
    p = STANCE_VARIANTS.find((p) => p.element === element);
  const owner = m.upsertEntity({ id: 'caster', teamId: 'player', health: 12, position: [0, 0, 0] });
  const target = m.upsertEntity({ id: 'foe', teamId: 'foes', health: 14, position: [0, 0, 2.8] });
  const ally = m.upsertEntity({ id: 'ally', teamId: 'player', health: 3, position: [0, 0, 2.8] });
  const advance = (n) => {
    for (let i = 0; i < n; i++) m.advance();
  };
  s.command({ family: 'stance', uid: p.uid });
  advance(s.t(p.anticipation) + 1);
  const a = s.stance.active.get(owner.id);
  const click = (at = target.position) => {
    assert.ok(royalStrike(s, a, at));
    advance(1);
  };
  const wait = () => advance(s.t(0.35));
  const output = (tag) => m.recentEvents.findLast((e) => e.abilityUid === p.uid && e.tags.includes(tag));
  return { m, s, p, a, owner, target, ally, click, advance, wait, output };
}

test('attack direction of the orrery rotates the front body and its damage radius', () => {
  const g = arena('cosmic');
  g.click();
  assert.deepEqual(g.a.orbits, [1, 2, 0]);
  assert.equal(g.output('orbit-120').shape.r, 2);
  g.wait();
  g.click([0, 0, 3.8]);
  assert.deepEqual(g.a.orbits, [0, 1, 2]);
  assert.equal(g.output('orbit-012').shape.r, 1.3);
  assert.equal(g.ally.health, 3);
});

test('mass shift changes guard strength, movement and the landing disc', () => {
  const g = arena('gravity');
  g.click();
  assert.equal(g.a.heavy, true);
  assert.ok(g.s.speed('caster') < 0.6);
  g.m.submit({
    type: 'hit',
    ownerId: 'foe',
    teamId: 'foes',
    element: 'fire',
    abilityUid: 'practice/strike',
    damage: 1,
    targetIds: ['caster']
  });
  g.advance(1);
  assert.ok(12 - g.owner.health < 1 - g.p.reduction);
  g.wait();
  g.click();
  assert.equal(g.a.heavy, false);
  assert.equal(g.s.speed('caster'), g.p.speed);
  assert.ok(g.owner.position[0] > 1);
});

test('a shadow stays at the departure point and cuts a real lane; interruption removes it', () => {
  const g = arena('shadow');
  g.click();
  assert.deepEqual(g.a.echo.position, [0, 0, 0]);
  assert.ok(g.owner.position[0] > 1);
  assert.equal(g.target.health, 14);
  g.advance(9);
  assert.ok(g.target.health < 14);
  assert.equal(g.a.echo, null);
  g.wait();
  g.click();
  const hp = g.target.health;
  g.s.cancel('caster');
  g.advance(15);
  assert.equal(g.target.health, hp);
});

test('three phased cuts bypass shields while the vent obeys them', () => {
  const g = arena('void');
  g.target.shields = 3;
  for (let i = 0; i < 3; i++) {
    g.click();
    g.wait();
  }
  assert.equal(g.target.shields, 3);
  assert.ok(g.target.health < 13);
  const hp = g.target.health;
  g.click();
  assert.equal(g.a.instability, 0);
  assert.equal(g.target.health, hp);
  assert.ok(g.target.shields < 3);
});

test('a measured vitality payment powers armor; only accurate blood weapon hits receive a refund', () => {
  const g = arena('blood');
  g.click();
  assert.equal(g.a.bloodMode, 'sabre');
  assert.equal(g.a.precisionHits, 1);
  assert.ok(Math.abs(g.owner.health - (12 - 0.12 * 0.35)) < 1e-8);
  assert.equal(g.owner.shields, 0.12);
  g.wait();
  const hp = g.owner.health;
  g.click([0, 0, 5]);
  assert.equal(g.a.bloodMode, 'lance');
  assert.equal(g.a.precisionHits, 1);
  assert.ok(Math.abs(g.owner.health - (hp - 0.12)) < 1e-8);
});

test('ward-bolt-ward finishing spell uses its actual radius, power and last-rune element', () => {
  const g = arena('arcane');
  g.click();
  g.wait();
  g.click([0, 0, 5]);
  g.wait();
  g.click();
  assert.deepEqual(g.a.runes, ['ward', 'bolt', 'ward']);
  assert.ok(g.s.stance.finish('caster'));
  const hit = g.m.queue.find((e) => e.type === 'hit' && e.castId.endsWith(':finish'));
  assert.equal(hit.element, 'holy');
  assert.equal(hit.shape.r, g.p.finisherRadius + 1);
  assert.equal(hit.damage, g.p.damage + 0.24);
});

test('a mirror step takes exactly one direct blow and expires after its window', () => {
  const g = arena('illusion');
  g.click();
  const hit = () => {
    g.m.submit({
      type: 'hit',
      ownerId: 'foe',
      teamId: 'foes',
      abilityUid: 'practice/strike',
      element: 'force',
      damage: 1,
      targetIds: ['caster']
    });
    g.advance(1);
  };
  hit();
  assert.equal(g.owner.health, 12);
  hit();
  assert.ok(g.owner.health < 12);
  g.wait();
  g.click();
  g.advance(g.s.t(1.4));
  const hp = g.owner.health;
  hit();
  assert.ok(g.owner.health < hp);
});

test('fast action cycles record only two hit sites; replay revalidates current occupants', () => {
  const g = arena('time');
  g.click();
  g.advance(g.s.t(0.2));
  g.click();
  g.advance(g.s.t(0.2));
  g.click();
  assert.equal(g.a.recording.length, 2);
  g.target.position = [6, 0, 6];
  assert.ok(g.s.stance.finish('caster'));
  assert.ok(!g.m.queue.some((e) => e.tags.includes('bounded-replay')));
  const b = arena('time');
  b.click();
  b.advance(b.s.t(0.2));
  b.click();
  b.s.stance.finish('caster');
  assert.equal(b.m.queue.filter((e) => e.tags.includes('bounded-replay')).length, 2);
});

test('reverse movement chains a rebound; rejected movement cannot bank distance', () => {
  const g = arena('motion');
  g.click();
  g.wait();
  const before = g.a.bank;
  g.click([0, 0, -2]);
  assert.ok(g.a.bank > before);
  assert.equal(g.a.chain, 2);
  assert.ok(g.m.cues.some((c) => c.action === 'vector-rebound'));
  g.wait();
  g.s.worldshape.move = (from) => [...from];
  const bank = g.a.bank;
  g.click();
  assert.equal(g.a.bank, bank);
});

test('articulated weapon inputs switch recoil, range and strike shape', () => {
  const g = arena('tech');
  g.click();
  assert.equal(g.a.armMode, 'piston');
  assert.ok(g.owner.position[2] > 0.6);
  assert.equal(g.output('servo-piston').shape.kind, 'disc');
  g.wait();
  g.click([0, 0, 6]);
  assert.equal(g.a.armMode, 'rail');
  assert.ok(g.owner.position[2] < 0.4);
  assert.equal(g.output('servo-rail').shape.kind, 'capsule');
});

// Use the production one-click recipe with its normal one-health sandbox
// opponent. The clock is advanced without animation frames in this unit test.
test('one-click finishes each form after its normal target falls or moves out of reach', async () => {
  const { Vector3 } = await import('three');
  const { MechanicAutoCast } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
  const skybreaker = STANCE_VARIANTS.find(preset => preset.passive === 'slipstream');
  for (const p of [skybreaker, ...STANCE_VARIANTS.slice(12)]) {
    const m = new CombatStateManager(),
      s = new MechanicSystems(m);
    const owner = m.upsertEntity({ id: 'caster', teamId: 'player' });
    const dummy = { position: new Vector3(0, 0, 2.8), root: { visible: true } };
    m.upsertEntity({ id: 'dummy:0', teamId: 'targets', position: dummy.position.toArray() });
    let dashHeading;
    const app = {
      character: { position: new Vector3(), facing: Math.PI, setFacing(yaw) { this.facing = yaw; } },
      locomotion: { requestDash() { dashHeading = app.character.facing; } },
      camera: { getWorldDirection: (v) => v.set(0, 0, -1) },
      dummies: { ownSlots: [{ dummy }] },
      combat: { _dummyId: () => 'dummy:0', manager: m },
      elapsed: 0
    };
    const host = {
      systems: s,
      app,
      cast: (family, position, direction, action, uid) => s.command({ family, position, direction, action, uid }),
      royalStrike(at) {
        const done = royalStrike(s, s.stance.active.get('caster'), at);
        app.character.position.fromArray(owner.position);
        return done;
      }
    };
    const auto = new MechanicAutoCast(host);
    auto._frames = async (n) => {
      for (let i = 0; i < n; i++) {
        m.advance();
        app.elapsed += 1 / m.budget.tickRate;
      }
    };
    auto._seconds = async (seconds) => auto._frames(s.t(seconds));
    const result = await auto._stance('stance', p.uid, p.uid, () => true);
    assert.equal(result.ok, true, p.name + ': ' + result.reason);
    if (p === skybreaker) assert.equal(dashHeading, 0, 'dash faces the opponent on the positive Z axis');
    const impact = m.recentEvents.find(
      (e) => e.abilityUid === p.uid && e.castId?.endsWith(':finish') && e.type === 'hit'
    );
    assert.ok(impact?.targetIds.length, p.name);
    assert.equal(s.stance.active.size, 0);
    // A practice blow cannot grant armor that absorbs subsequent real combat.
    assert.ok(owner.shields <= 0.6, p.name + ' retained practice armor: ' + owner.shields);
    if (m.entities.has('practice-attacker')) assert.equal(m.entities.get('practice-attacker').alive, false);
  }
});

test('the false body and its outgoing strike remain individually owned and clear from the scene', async () => {
  const { Scene } = await import('three');
  const { MechanicPresentation } = await import('../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js');
  const encounter = arena('illusion');
  const scene = new Scene();
  const view = new MechanicPresentation(scene, encounter.s);
  encounter.click();
  const cues = encounter.m.cues.filter(cue => cue.action === 'false-double' || cue.action === 'mirror-strike');
  assert.equal(cues.length, 2);
  for (const cue of cues) view.cue(cue);
  assert.equal(view.items.size, 2);
  view.clear();
  assert.equal(scene.children.length, 0);
  view.dispose();
});

test('Conduction dash requires two live charged foes and respects intervening terrain', () => {
  const g=arena('storm'), other=g.m.upsertEntity({id:'second',teamId:'foes',position:[3,0,2.8]});
  const tap=()=>royalStrike(g.s,g.a,other.position);
  assert.equal(tap(),false);
  for(const foe of [g.target,other]) foe.statuses.push({tag:'charged',expiresTick:g.m.tick+60});
  const blocked=g.s.worldshape.blocked.bind(g.s.worldshape);
  g.s.worldshape.blocked=()=>true;
  assert.equal(tap(),false);
  g.s.worldshape.blocked=blocked;
  assert.equal(tap(),true);
  assert.ok(g.owner.position[0]>2 && g.owner.position[2]>2);
});
test('a liquid dodge moves the caster and leaves a committed water wake', () => {
  const g=arena('water');
  g.click([2,0,1]);
  assert.deepEqual(g.a.dodgeFrom,[0,0,0]);
  assert.ok(g.owner.position[0]>1.9);
  assert.ok([...g.m.regions.values()].some(r=>r.tag==='tidal-wake' && r.element==='water'));
});
