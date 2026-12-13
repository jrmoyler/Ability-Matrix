import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { COUNTER_VARIANTS, MECHANIC_PRESETS } from '../packs/sandbox/src/combat/ucsm/mechanics/presets.js';

function rig() {
  const m = new CombatStateManager();
  m.upsertEntity({ id: 'caster', teamId: 'player' });
  const s = new MechanicSystems(m), scene = new Scene(), v = new MechanicPresentation(scene, s);
  return { m, s, scene, v };
}

test('all elemental guard rigs have bounded animated pieces', () => {
  for (const p of [MECHANIC_PRESETS.counter, ...COUNTER_VARIANTS]) {
    const { m, s, v } = rig();
    s.counter.windows.set('caster', { id: p.uid, uid: p.uid, family: 'counter', ownerId: 'caster', direction: [0,0,1], position: [0,0,0] });
    v.update();
    const item = v.items.get(p.uid), moving = [];
    item.g.traverse((n) => { if (n.userData.counterMotion) moving.push(n); });
    assert.ok(moving.length >= 8, p.name);
    const before = moving.map((n) => [n.position.y, n.scale.y, n.rotation.y, n.rotation.z]);
    m.tick += 5; v.update();
    const after = moving.map((n) => [n.position.y, n.scale.y, n.rotation.y, n.rotation.z]);
    assert.notDeepEqual(after, before, p.name);
    v.dispose();
  }
});

test('counter reversal travels from defender to attacker and resolves a bounded impact', () => {
  for (const p of [MECHANIC_PRESETS.counter, ...COUNTER_VARIANTS]) {
    const { m, scene, v } = rig();
    const cue = { kind: 'mechanic', phase: 'reversal', family: 'counter', uid: p.uid, id: p.uid, tick: 0,
      ownerId: 'caster', position: [8,0,0], from: [0,0,0], direction: [1,0,0] };
    v.cue(cue); v.update();
    const item = [...v.items.values()][0], paths = [], projectiles = [], impacts = [];
    item.g.traverse((n) => {
      if (n.userData.counterTrail !== undefined) paths.push(n);
      if (n.userData.counterProjectile) projectiles.push(n);
      if (n.userData.counterImpact) impacts.push(n);
    });
    assert.equal(paths.length, 8, p.name);
    assert.equal(projectiles.length, 1, p.name);
    assert.equal(impacts.length, 1, p.name);
    assert.equal(projectiles[0].position.x, -8, p.name);
    assert.equal(impacts[0].visible, false, p.name);
    m.tick = 8; v.update();
    assert.equal(projectiles[0].visible, false, p.name);
    assert.equal(impacts[0].visible, true, p.name);
    assert.ok(paths.every(n => n.visible), p.name);
    m.tick = 22; v.update();
    assert.equal(v.items.size, 0, p.name);
    v.dispose(); assert.equal(scene.children.length, 0);
  }
});

test('False Opening frames the exchanged fighters between translucent mirror leaves', () => {
  const { v } = rig();
  const uid = 'mechanics/counter/false-opening';
  const impact = v.build('reversal', {
    uid, id: 'swap', family: 'counter', ownerId: 'caster',
    position: [0, 0, 0], from: [0.55, 0, -2.5], direction: [0, 0, -1]
  });
  const panels = [];
  impact.traverse(node => {
    if (node.geometry?.name === 'counter-cut:false-opening' &&
        node.material?.name === 'counter-mirror:false-opening') panels.push(node);
  });
  assert.equal(panels.length, 6);
  for (const panel of panels) {
    assert.ok(Math.abs(panel.position.x) >= 1.7);
    assert.ok(panel.material.opacity < 0.5);
    assert.equal(panel.material.depthWrite, false);
  }
  v.dispose();
});

test('Facet cracks at the recipient and its awarded armour follows only the defender', () => {
  const { m, v } = rig();
  const data = { kind: 'mechanic', phase: 'reversal', family: 'counter', id: 'facet-hit',
    uid: 'mechanics/counter/facet-reprisal', ownerId: 'caster', direction: [0, 0, -1],
    from: [0, 0, 0], position: [2, 0, -3],
    facetReturn: { defenderId: 'caster', recipientId: 'foe', shieldBefore: .2, restored: .15 } };
  const caster = m.entities.get('caster');
  caster.shields = .35;
  v.cue(data); m.tick = 7; v.update();
  const item = [...v.items.values()][0];
  const armour = item.g.getObjectByName('facet-restored-armour');
  const fragments = item.g.getObjectsByProperty('name', 'facet-impact-splinter');
  assert.equal(fragments.length, 7);
  assert.ok(fragments.every(n => n.userData.counterImpactMotion.spread > 1));
  assert.equal(armour.visible, true);
  assert.equal(armour.material.transparent, true);
  const before = armour.position.clone();
  m.setPosition('caster', 1, 0, 2); v.update();
  assert.deepEqual(armour.position.clone().sub(before).toArray(), [1, 0, 2]);
  assert.deepEqual(item.g.position.toArray(), data.position);
  caster.shields = .2; v.update();
  assert.equal(armour.visible, false);
  const capped = v.build('reversal', { ...data, facetReturn: { ...data.facetReturn, restored: 0 } });
  assert.equal(capped.getObjectByName('facet-restored-armour'), undefined);
  const missed = v.build('reversal', { ...data, facetReturn: { ...data.facetReturn, recipientId: null } });
  assert.equal(missed.getObjectByName('counter-impact'), undefined);
  v.dispose();
});

test('effect pool remains capped and reduced motion leaves guard poses stable', () => {
  const { m, s, v } = rig();
  const p = COUNTER_VARIANTS[0];
  v.reducedMotion = true;
  s.counter.windows.set('caster', { id:'guard', uid:p.uid, family:'counter', ownerId:'caster', direction:[0,0,1], position:[0,0,0] });
  v.update(); const guard = v.items.get('guard').g, parts=[];
  guard.traverse(n => { if(n.userData.counterMotion) parts.push(n); });
  const before = parts.map(n=>[...n.position.toArray(), ...n.scale.toArray(), ...n.rotation.toArray().slice(0,3)]);
  m.tick = 5; v.update();
  assert.deepEqual(parts.map(n=>[...n.position.toArray(), ...n.scale.toArray(), ...n.rotation.toArray().slice(0,3)]), before);
  for(let i=0;i<50;i++) v.cue({kind:'mechanic',phase:'reversal',family:'counter',uid:p.uid,id:`c${i}`,tick:m.tick,position:[8,0,0],from:[0,0,0]});
  assert.equal(v.effects.length, 32); assert.ok(v.items.size <= 33);
  v.update();
  const effect = v.items.get(v.effects[0]).g; let impact, projectile;
  effect.traverse(n => { if (n.userData.counterImpact) impact=n; if (n.userData.counterProjectile) projectile=n; });
  assert.equal(impact.visible, true); assert.equal(projectile.visible, false);
  v.dispose();
});

for (const preset of [MECHANIC_PRESETS.counter, ...COUNTER_VARIANTS]) {
  test(`${preset.name}: moving guard, window timing and elevated return`, () => {
    for (const outcome of ['perfect', 'partial', 'whiff']) {
      const { m, s, v } = rig();
      m.upsertEntity({ id: 'foe', teamId: 'enemy', position: [6, 3, 7], health: 10 });
      assert.equal(s.command({ family: 'counter', uid: preset.uid }).ok, true);
      for (let tick = 0; tick <= s.t(preset.anticipation); tick++) m.advance();
      const window = s.counter.windows.get('caster');
      assert.ok(window, 'guard opened');
      m.setPosition('caster', 2, 1, 4);
      if (outcome !== 'perfect') while (m.tick < window.perfectUntil) m.advance();
      // A renderer may first see the guard after several simulation ticks.
      v.update();
      const guard = v.items.get(window.id).g;
      const veil = guard.getObjectByName('counter-hero:' + preset.uid.split('/').at(-1));
      assert.equal(veil.userData.vfx.strength > 1, outcome === 'perfect');
      assert.ok(veil.userData.vfx.introFloor >= 0.8, 'veil visible when the guard opens');
      assert.ok(guard.getObjectByName('counter-orbit').scale.x >= 0.9, 'guard silhouette visible immediately');
      if (outcome === 'whiff') {
        while (m.tick <= window.expiresTick) m.advance();
      } else {
        m.submit({ type: 'hit', ownerId: 'foe', teamId: 'enemy', abilityUid: 'practice/strike', element: preset.antidote ? 'poison' : 'fire',
          position: [6, 3, 7], targetIds: ['caster'], damage: 0.4, ...preset.practiceHit });
        m.advance();
      }
      const phase = outcome === 'perfect' ? 'reversal' : outcome;
      const cue = m.cues.find(c => c.phase === phase);
      assert.ok(cue, phase);
      v.cue(cue);
      v.update();
      const item = v.items.get(v.effects.at(-1));
      if (outcome === 'perfect') {
        let projectile;
        item.g.traverse(n => { if (n.userData.counterProjectile) projectile = n; });
        // Spatial counters can relocate either party at the guard contact.
        const [x,y,z] = m.entities.get('caster').position;
        const [ex,ey,ez] = m.entities.get('foe').position;
        assert.deepEqual(item.g.position.toArray(), [ex,ey,ez]);
        assert.deepEqual(projectile.position.toArray(), [x-ex, y-ey+1.15, z-ez]);
        m.advance();
        v.update();
        assert.equal(projectile.visible, false);
        assert.equal(item.g.getObjectByName('counter-impact').visible, true);
        const hit = m.effects.find(e => e.kind === 'damage' && e.targetId === 'foe');
        assert.deepEqual(hit.from, [x, z]);
      } else {
        assert.deepEqual(item.g.position.toArray(), [2, 1, 4]);
        assert.equal(item.g.children.length, outcome === 'partial' ? 2 : 3);
        v.reducedMotion = true;
        v.update();
        m.tick += 2;
        v.update();
        assert.deepEqual(item.g.scale.toArray(), [1, 1, 1]);
        assert.deepEqual(item.g.position.toArray(), [2, 1, 4]);
      }
      v.dispose();
    }
  });
}

test('each counter returns along its own path and resolves into distinct moving geometry', () => {
  const paths = new Set(), silhouettes = new Set();
  for (const p of [MECHANIC_PRESETS.counter, ...COUNTER_VARIANTS]) {
    const { m, v } = rig();
    v.cue({ kind: 'mechanic', phase: 'reversal', family: 'counter', uid: p.uid, id: p.uid, tick: 0,
      from: [-4, 3, 0], position: [3, 1, 2] });
    v.update();
    const root = [...v.items.values()][0].g;
    let projectile;
    root.traverse(node => { if (node.userData.counterProjectile) projectile = node; });
    const path = projectile.userData.counterProjectile.path.map(point => point.toArray());
    assert.deepEqual(path[0], [-7, 3.15, -2]);
    assert.deepEqual(path.at(-1), [0, 1.15, 0]);
    assert.ok(path.flat().every(Number.isFinite));
    paths.add(JSON.stringify(path));

    const impact = root.getObjectByName('counter-impact');
    const solids = [], moving = [];
    impact.traverse(node => {
      if (node.isMesh && node.material.isMeshStandardMaterial) solids.push([node.geometry.type, node.geometry.attributes.position.count]);
      if (node.userData.counterImpactMotion) moving.push(node);
    });
    silhouettes.add(JSON.stringify(solids));
    assert.ok(moving.length >= 5 && solids.length <= 20, p.name);
    const pose = () => moving.map(node => [...node.position.toArray(), ...node.rotation.toArray().slice(0, 3)]);
    m.tick = 1;
    v.update();
    const landed = pose();
    m.tick += 5;
    v.update();
    assert.notDeepEqual(pose(), landed, p.name);
    v.reducedMotion = true;
    v.update();
    assert.deepEqual(pose(), landed, 'static resolved pose');
    v.dispose();
  }
  assert.equal(paths.size, COUNTER_VARIANTS.length + 1);
  assert.equal(silhouettes.size, COUNTER_VARIANTS.length + 1);
});

test('an interrupted charge loses its anticipation ring without clearing unrelated casts',()=>{
  const {v}=rig();
  const cue={kind:'mechanic',family:'worldshape',uid:MECHANIC_PRESETS.worldshape.uid,
    ownerId:'foe',position:[2,0,-4],direction:[0,0,1],tick:1};
  v.cue({...cue,id:'interrupted',phase:'anticipation'});
  v.cue({...cue,id:'other',phase:'anticipation'});
  v.cue({...cue,id:'interrupted',phase:'refused',reason:'Interrupted by Feedback Execution'});
  assert.deepEqual([...v.items.values()].map(i=>i.data.id),['other']);
  assert.equal(v.effects.length,1);
  v.dispose();
});

test('counter launch clouds stay at the feet and a relocating guard closes at the intercept', async () => {
  const { ElementVolumetrics } = await import('../packs/sandbox/src/effects/ElementVolumetrics.js');
  for (const slug of ['nocturne-riposte', 'false-opening', 'heartbeat-reversal', 'backdraft-reprisal', 'briar-retribution']) {
    const { s, m, v } = rig();
    const fx = new ElementVolumetrics({});
    const uid = 'mechanics/counter/' + slug;
    const foe = m.upsertEntity({ id: 'foe', teamId: 'red', position: [1, 0, -3], health: 10 });
    const submit = m.submit.bind(m);
    m.submit = event => { fx.observe(event); return submit(event); };
    const step = () => {
      m.advance();
      fx.update(1 / m.budget.tickRate);
      for (const cue of m.cues) v.cue(cue);
      v.update();
    };
    assert.ok(s.command({ family: 'counter', uid }).ok);
    for (let i = 0; i < 12 && !s.counter.windows.has('caster'); i++) step();
    const guard = v.items.get(s.counter.windows.get('caster').id);
    const origin = guard.g.position.clone();
    m.submit({ type: 'hit', ownerId: foe.id, teamId: foe.teamId, targetIds: ['caster'],
      abilityUid: 'practice/strike', element: 'fire', damage: .4, tags: ['pulse'], sourcePosition: foe.position });
    for (let i = 0; i < 7; i++) {
      step();
      assert.ok(fx.live.length, slug);
      assert.ok(fx.live.every(p => p.mesh.position.y + p.mesh.scale.y < .5), slug);
      assert.ok(guard.g.position.equals(origin), slug);
    }
    const reversal = [...v.items.values()].find(item => item.kind === 'reversal');
    assert.ok(reversal, slug);
    if (slug === 'nocturne-riposte' || slug === 'false-opening') {
      const mesh = reversal.invocation.mesh;
      mesh.onBeforeRender();
      assert.ok(mesh.material.uniforms.source.value.y > 1, slug);
      assert.ok(mesh.material.uniforms.destination.value.y > 1, slug);
    }
    fx.dispose();
    v.dispose();
  }
});
