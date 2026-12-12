import test from 'node:test';
import assert from 'node:assert/strict';
import { floodChannel } from '../packs/sandbox/src/combat/ucsm/mechanics/WorldshapeFormations.js';
import { MECHANIC_PRESETS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';
import { Scene, Vector3 } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { WORLDSHAPE_VARIANTS } from '../packs/sandbox/src/combat/ucsm/mechanics/worldshapeVariants.js';
import { animateWorldshape } from '../packs/sandbox/src/combat/ucsm/mechanics/worldshapeVisuals.js';

function setup(preset) {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player', position: [0, 0, -10] });
  const s = new MechanicSystems(m);
  const command = { id: 'terrain', family: 'worldshape', uid: preset.uid, ownerId: 'caster', position: [0, 0, 0], direction: [1, 0, 0] };
  assert.equal(s.worldshape.activate(command), null);
  const scene = new Scene(), view = new MechanicPresentation(scene, s), region = s.worldshape.regions.get('terrain');
  return { m, s, scene, view, region };
}
function animated(root) {
  const nodes = [];
  root.traverse(n => { if (n.userData.worldshapeMotion) nodes.push(n); });
  return nodes;
}
function state(nodes) { return nodes.map(n => [...n.position.toArray(), ...n.scale.toArray()]); }

test('all five terrain styles animate deterministically and reduced motion preserves a static pose', () => {
  for (const p of WORLDSHAPE_VARIANTS) {
    const { view, region } = setup(p);
    const a = view.build('worldshape', region), b = view.build('worldshape', region);
    const an = animated(a), bn = animated(b);
    assert.ok(an.length > 0, p.style);
    const first = state(an);
    animateWorldshape(a, 1.25, false);
    animateWorldshape(b, 1.25, false);
    assert.deepEqual(state(an), state(bn), p.style);
    assert.notDeepEqual(state(an), first, p.style);
    const frozen = state(bn);
    animateWorldshape(b, 20, true);
    assert.deepEqual(state(bn), frozen, p.style);
    view.dispose();
  }
});

test('flood chevrons flow in cast direction inside the field radius', () => {
  const p = WORLDSHAPE_VARIANTS.find(x => x.style === 'floodplain'), { view, region } = setup(p);
  const root = view.build('worldshape', region), marker = animated(root).find(n => n.userData.worldshapeMotion.type === 'current');
  animateWorldshape(root, 0, false);
  const x = marker.position.x;
  animateWorldshape(root, 0.25, false);
  assert.ok(marker.position.x > x);
  for (let t = 0; t < 20; t += 0.2) {
    animateWorldshape(root, t, false);
    for (const n of animated(root)) assert.ok(Math.hypot(n.position.x, n.position.z) <= p.radius - 0.4 + 1e-9);
  }
  view.dispose();
});

test('terrain visual vertices stay within each advertised terrain radius', () => {
  for (const p of WORLDSHAPE_VARIANTS) {
    const { view, region } = setup(p), root = view.build('worldshape', region), point = new Vector3();
    animateWorldshape(root, 1.2, false);
    root.updateMatrixWorld(true);
    root.traverse(n => {
      if (!n.isMesh) return;
      const positions = n.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(n.matrixWorld);
        assert.ok(Math.hypot(point.x, point.z) <= p.radius + 1e-5, `${p.style}: ${n.name || n.geometry.type}`);
      }
    });
    view.dispose();
  }
});

test('terrain pulse shapes vary by element and terrain materials carry deterministic detail uniforms', () => {
  const signatures = [];
  for (const p of WORLDSHAPE_VARIANTS) {
    const { view, region } = setup(p), pulse = view.build('terrain-pulse', region);
    const meshes = [];
    pulse.traverse(n => { if (n.isMesh) meshes.push([n.geometry.type, n.material.color.getHex(), ...n.scale.toArray()]); });
    signatures.push(JSON.stringify(meshes));
    assert.ok(meshes.length >= 3, p.style);
    view.dispose();
  }
  assert.equal(new Set(signatures).size, 5);
  const { view } = setup(WORLDSHAPE_VARIANTS[0]);
  for (const name of ['terrainFire', 'terrainIce', 'terrainStorm', 'terrainWater', 'terrainGlass']) {
    const shader = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>' };
    view.mat[name].onBeforeCompile(shader);
    assert.equal(shader.uniforms.terrainClock, view.terrainTime);
    assert.match(shader.fragmentShader, /vTerrainLocal/);
    assert.match(shader.fragmentShader, /terrainClock/);
  }
  view.reducedMotion = true;
  view.s.m.tick = 90;
  view.update();
  assert.equal(view.terrainTime.value, 0);
  assert.equal(view.mat.fire.emissiveIntensity, 1.15);
  view.s.m.tick = 180;
  view.update();
  assert.equal(view.mat.fire.emissiveIntensity, 1.15);
  view.dispose();
});

test('expired terrain retracts, disappears and releases all shared resources on disposal', () => {
  const p = WORLDSHAPE_VARIANTS[0], { m, s, scene, view } = setup(p);
  m.tick = 30;
  view.update();
  const item = view.items.get('terrain');
  assert.ok(item);
  s.worldshape.regions.delete('terrain');
  view.update();
  m.tick += 4;
  view.update();
  assert.ok(item.g.scale.y > 0 && item.g.scale.y < 1);
  m.tick += 6;
  view.update();
  assert.equal(view.items.has('terrain'), false);
  let disposed = 0;
  for (const resource of view.resources) resource.addEventListener('dispose', () => disposed++);
  view.dispose();
  assert.equal(disposed, view.resources.length);
  assert.equal(scene.children.length, 0);
});

test('reduced-motion pulses hold a fixed size and clear without animated retraction', () => {
  const p = WORLDSHAPE_VARIANTS[0], { m, s, view, region } = setup(p);
  view.reducedMotion = true;
  view.cue({ ...region, kind: 'mechanic', phase: 'terrain-pulse', tick: m.tick });
  view.update();
  const pulse = [...view.items.values()].find(x => x.kind === 'terrain-pulse');
  assert.ok(pulse);
  assert.equal(pulse.g.scale.x, 1);
  m.tick += 5;
  view.update();
  assert.equal(pulse.g.scale.x, 1);
  s.worldshape.regions.delete('terrain');
  view.update();
  assert.equal(view.items.has('terrain'), false);
  view.dispose();
});

test('each Worldshape uses pooled faceted terrain at its physical footprint', () => {
  for (const preset of [MECHANIC_PRESETS.worldshape, ...WORLDSHAPE_VARIANTS]) {
    const { view, region } = setup(preset);
    const first = view.build('worldshape', region), second = view.build('worldshape', region);
    const formations = first.children.filter(n => n.name.startsWith('terrain-formation-'));
    assert.equal(formations.length, region.ridges.length || 1, preset.name);
    for (const [index, mesh] of formations.entries()) {
      assert.equal(mesh.geometry, second.getObjectByName(mesh.name).geometry);
      assert.ok(mesh.geometry.attributes.position.count >= 200, mesh.name);
      assert.equal(mesh.geometry.attributes.color.count, mesh.geometry.attributes.position.count);
      if (region.ridges.length) {
        const ridge = region.ridges[index];
        assert.deepEqual([mesh.position.x, mesh.position.z, mesh.scale.x], [ridge.x, ridge.z, ridge.r]);
      }
    }
    assert.ok(!first.children.some(n => n.geometry?.type === 'CylinderGeometry'), preset.name);
    view.dispose();
  }
});

test('cover and walkable ramp occupy their footprint on the first active frame', () => {
  for (const p of [MECHANIC_PRESETS.worldshape, ...WORLDSHAPE_VARIANTS.filter(v => v.ridges.length)]) {
    const { view, m, region } = setup(p);
    view.update();
    const root = view.items.get(region.id).g;
    assert.deepEqual(root.scale.toArray(), [1, 1, 1], p.name);
    const rocks = root.children.filter(n => n.userData.worldshapeMotion?.type === 'uplift');
    assert.equal(rocks.length, region.ridges.length);
    for (const rock of rocks) assert.equal(rock.scale.y, 0.30);
    const initial = rocks.map(rock => rock.position.toArray());
    m.tick += m.budget.tickRate;
    view.update();
    for (const [i, rock] of rocks.entries()) {
      assert.deepEqual(rock.position.toArray(), initial[i]);
      assert.equal(rock.scale.y, 1, p.name);
    }
    view.dispose();
  }
});

test('animated foam follows its raised stream channel in the actual force direction', () => {
  const p = WORLDSHAPE_VARIANTS.find(v => v.current);
  const { view, region } = setup(p), root = view.build('worldshape', region);
  const yaw = Math.atan2(region.direction[0], region.direction[2]);
  assert.equal(root.getObjectByName('worldshapeHero:the-living-floodplain').rotation.y, yaw);
  const flecks = animated(root).filter(n => n.userData.worldshapeMotion.type === 'current');
  for (const age of [0.28, 1.2, 5.4, 17.8]) {
    animateWorldshape(root, age, false);
    for (const fleck of flecks) {
      const { dx, dz, phase, lane, radius, speed, span } = fleck.userData.worldshapeMotion;
      const u = (phase + speed * age) % 1;
      const along = fleck.position.x * dx + fleck.position.z * dz;
      const side = fleck.position.x * dz - fleck.position.z * dx;
      assert.ok(Math.abs(along - (u * 2 - 1) * span) < 1e-8);
      assert.ok(Math.abs(side - floodChannel(lane, u) * radius) < 1e-8);
    }
  }
  view.dispose();
});

test('Stormground draws its pulsing leaders as one pooled channel beside both cover spires', () => {
  const preset = WORLDSHAPE_VARIANTS.find(v => v.style === 'stormground');
  const { view, region } = setup(preset);
  const root = view.build('worldshape', region);
  const channel = root.getObjectByName('stormground-discharge');
  const next = view.build('worldshape', region).getObjectByName(channel.name);
  assert.equal(next.geometry, channel.geometry);
  assert.equal(next.material, channel.material);
  assert.ok(channel.geometry.index.count > channel.geometry.attributes.position.count);
  const travel = channel.geometry.attributes.dischargePosition.array;
  assert.equal(Math.min(...travel), 0);
  assert.equal(Math.max(...travel), 1);
  const shader = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>' };
  channel.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.dischargeClock, view.terrainTime);
  animateWorldshape(root, 0.1, false);
  assert.equal(channel.visible, true);
  animateWorldshape(root, 0.5, false);
  assert.equal(channel.visible, false);
  animateWorldshape(root, 0.9, true);
  assert.equal(channel.visible, false);
  view.dispose();
});

test('23 field previews preserve each radius and restore their own contour on a pooled material', async () => {
  const { MECHANIC_VARIANTS } = await import('../packs/sandbox/src/combat/ucsm/mechanics/presets.js');
  const { buildWorldshapeTelegraph } = await import('../packs/sandbox/src/combat/ucsm/mechanics/worldshapeVisuals.js');
  const { Group } = await import('three');
  const specs = [MECHANIC_PRESETS.worldshape, ...Object.values(MECHANIC_VARIANTS).filter(p => p.family === 'worldshape')];
  const { view } = setup(specs[0]);
  try {
    const ids = new Set();
    const previews = specs.map(spec => {
      const group = new Group();
      buildWorldshapeTelegraph(view, group, spec, true);
      const ring = group.getObjectByName('field-boundary');
      assert.equal(ring.scale.x, spec.radius);
      assert.equal(ring.material, view.mat.surveyBoundary);
      ring.onBeforeRender();
      const id = ring.material.uniforms.field.value;
      assert.ok(id >= 0, spec.uid);
      ids.add(id);
      return { ring, id };
    });
    assert.equal(ids.size, 23);
    for (const {ring, id} of previews.reverse()) {
      ring.onBeforeRender();
      assert.equal(ring.material.uniforms.field.value, id);
    }
  } finally { view.dispose(); }
});
