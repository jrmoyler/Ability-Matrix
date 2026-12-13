import { balanceNativeMaterials } from '../packs/sandbox/src/abilities/nativeMaterialBalance.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import relayConfig from '../packs/sandbox/src/config/atlas/relay.js';
import { ArcRelayAbility, ID } from '../packs/sandbox/src/abilities/atlas/ArcRelayAbility.js';

settings[ID] ??= structuredClone(relayConfig.settings);

function uniformBag() {
  return new Proxy({}, {
    get(target, key) {
      if (!(key in target)) target[key] = { value: key === 'uGravity' ? new Vector3() : 0 };
      return target[key];
    },
  });
}

/** Seven bodies in a cluster 9 m down +z, like the capture tool stands them. */
function makeField() {
  const bodies = [];
  const spots = [[0, 9], [1.4, 9.6], [-1.4, 9.5], [0.6, 11], [-0.8, 11.2], [2.6, 10.6], [-2.7, 10.4]];
  for (const [x, z] of spots) {
    bodies.push({
      alive: true,
      position: new Vector3(x, 0, z),
      kills: 0,
      kill() { if (!this.alive) return false; this.alive = false; this.kills++; return true; },
    });
  }
  const near = (x, z, r, out, alive) => {
    out.length = 0;
    for (const b of bodies) if ((!alive || b.alive) && Math.hypot(b.position.x - x, b.position.z - z) <= r) out.push(b);
    out.sort((a, b) => Math.hypot(a.position.x - x, a.position.z - z) - Math.hypot(b.position.x - x, b.position.z - z));
    return out;
  };
  return {
    bodies,
    field: {
      findTargets: (x, z, r, out) => near(x, z, r, out, true),
      findBodies: (x, z, r, out) => near(x, z, r, out, false),
    },
  };
}

function makeCtx(field) {
  const decals = [];
  const systems = new Map();
  return {
    decals,
    ctx: {
      particles: {
        get(name) {
          if (!systems.has(name)) systems.set(name, { uniforms: uniformBag(), setGradient() {}, emit() {} });
          return systems.get(name);
        },
      },
      decals: { spawn: (type, pos, opts) => decals.push({ type, radius: opts.radius }) },
      bursts: { spawn() {} },
      shake: { add() {}, rumble() {} },
      flash: { trigger() {} },
      lights: { acquire: () => ({}), release() {}, set() {} },
      camera: { position: new Vector3(0, 6, -8) },
      dummies: field,
    },
  };
}

function run(ability, seconds) {
  for (let t = 0; t < seconds; t += 1 / 30) ability.update(1 / 30);
}

test('arc relay: cages tear up round every relay, open, are blown out and sink; all die on one frame', () => {
  const { bodies, field } = makeField();
  const { ctx } = makeCtx(field);
  const ability = new ArcRelayAbility(ctx);
  ability.spawn(new Vector3(0, 0, 0), new Vector3(0, 0, 1), 12);

  const m = new Matrix4();
  const p = new Vector3();
  const s = new Vector3();

  // Growth: relays claimed, nobody dead yet, every relay has a standing cage.
  run(ability, 1.2);
  assert.ok(ability._nodeCount >= 3, `relays claimed (${ability._nodeCount})`);
  assert.equal(bodies.filter((b) => !b.alive).length, 0, 'held, not killed');
  const perRelay = Math.round(settings.relay.prongCount);
  assert.equal(ability.prongs.count, ability._nodeCount * perRelay, 'one cage per relay');
  let tall = 0;
  for (let i = 0; i < ability.prongs.count; i++) {
    ability.prongs.getMatrixAt(i, m);
    s.setFromMatrixScale(m);
    if (s.y > settings.relay.cageHeight * 0.8) tall++;
  }
  assert.ok(tall >= perRelay, `the first cage stands at full height (${tall})`);
  assert.ok(ability.prongs.castShadow, 'the cage casts shadows');

  // Discharge: everyone held dies together.
  run(ability, 2.5);
  const dead = bodies.filter((b) => !b.alive).length;
  assert.equal(dead, ability._nodeCount, 'every relay killed on the discharge');
  for (const b of bodies) assert.ok(b.kills <= 1, 'killed once');

  // Late linger: the rods have sunk below the floor.
  run(ability, 0.9);
  if (ability.prongs.count > 0) {
    ability.prongs.getMatrixAt(0, m);
    p.setFromMatrixPosition(m);
    assert.ok(p.y < -0.3, `rods sink (y=${p.y.toFixed(2)})`);
  }

  // Exit and reuse.
  run(ability, 3);
  ability.destroy?.();
  assert.equal(ability.prongs.count, 0, 'pooled cages hidden on destroy');
  ability.spawn(new Vector3(0, 0, 0), new Vector3(1, 0, 0), 10);
  run(ability, 0.05);
  assert.equal(ability.prongs.count, 0, 'spawn resets the cages');
  ability.dispose();
});

test('arena relay limits additive overlap without dimming reused cores or changing claims', () => {
  const { bodies, field } = makeField();
  const { ctx } = makeCtx(field);
  const entry = balanceNativeMaterials({ ID, Ability: ArcRelayAbility });
  const ability = new entry.Ability(ctx);
  ability.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
  run(ability, 1.2);
  const count = ability._nodeCount;
  assert.ok(count >= 3);
  const { uIntensity } = ability.nodes[0].coreMaterial.uniforms;
  assert.ok(uIntensity.value > 0 && uIntensity.value < settings.relay.coreIntensity * settings.global.glow / 2);
  const initial = uIntensity.value;
  ability.update(1 / 30);
  assert.equal(uIntensity.value, initial);
  assert.ok(ability.tethers[0].material.uniforms.uGlowWidth.value < settings.relay.glowWidth);
  run(ability, 2.5);
  assert.equal(bodies.filter(b => !b.alive).length, ability._nodeCount);
  ability.destroy();
  ability.spawn(new Vector3(), new Vector3(1, 0, 0), 10);
  ability.update(1 / 30);
  assert.equal(ability.forks.material.uniforms.uGain.value, 0.55);
  ability.dispose();
});

test('Arc Relay exposes chests through the near cage and joins both ends of raised links', () => {
  const { field } = makeField();
  const { ctx } = makeCtx(field);
  const entry = balanceNativeMaterials({ ID, Ability: ArcRelayAbility });
  const ability = new entry.Ability(ctx);
  try {
    ability.spawn(new Vector3(), new Vector3(0, 0, 1), 12);
    run(ability, 1.2);
    const node = ability.nodes[0];
    node.cagePhase = -Math.PI / 2;
    const height = () => {
      const matrix = new Matrix4();
      ability.prongs.getMatrixAt(0, matrix);
      return new Vector3().setFromMatrixColumn(matrix, 1).length();
    };
    ability.update(1 / 60);
    assert.ok(height() > 0 && height() < 0.65, 'near rod is below the waist');
    ctx.camera.position.z = 24;
    ability.update(1 / 60);
    assert.ok(height() > 1.8, 'rod rises to full height when viewed from the other side');
    assert.ok(ability._nodeCount >= 3);
    for (let i = 0; i < ability._nodeCount; i++) {
      const target = ability.nodes[i], link = ability.tethers[i];
      assert.equal(target.point.y, settings.dummies.height * settings.relay.nodeHeight);
      assert.ok(target.core.position.y > settings.dummies.height);
      assert.ok(target.warp.position.equals(target.core.position));
      assert.ok(link.material.uniforms.uTo.value.equals(target.core.position));
      assert.ok(link.state.to.equals(target.core.position));
      if (link.fromNode >= 0) {
        const source = ability.nodes[link.fromNode].core.position;
        assert.ok(link.material.uniforms.uFrom.value.equals(source));
        assert.ok(link.state.from.equals(source));
      }
    }
  } finally {
    ability.destroy();
    ability.dispose();
  }
});
