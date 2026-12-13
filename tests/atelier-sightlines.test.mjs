import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Group, Raycaster, Vector3} from 'three';
import {bloodSpells} from '../packs/sandbox/src/atelier/fourth/blood.js';
import {illusionSpells} from '../packs/sandbox/src/atelier/fourth/illusion.js';
import {force} from '../packs/sandbox/src/atelier/fifth/force.js';

function sample(t,id) {
  const spell = [...bloodSpells,...illusionSpells,...force].find(s => s.id === id);
  const group = new Group(), state = spell.build(group), contacts = [];
  t.after(() => {
    const resources = new Set();
    group.traverse(n => {
      if (n.material) resources.add(n.material);
      if (n.geometry) resources.add(n.geometry);
    });
    for (const value of resources) value.dispose();
  });
  function pose(time,reach=6) {
    spell.update(state,time,reach,(...hit) => contacts.push(hit));
    group.updateMatrixWorld(true);
  }
  pose(0);
  return {pose,contacts,art:state.art};
}

test('the Ruby Diving Bell seals the full zone while the near face remains open', t => {
  const {pose,contacts,art} = sample(t,'ruby-diving-bell');
  for (const time of [.32,.55,.64,.76]) {
    pose(time);
    const ray = new Raycaster(new Vector3(0,2.3,-5),new Vector3(0,-1,5).normalize(),0,5);
    const solid = [];
    art.canopy.traverseVisible(n => { if (n.isMesh) solid.push(n); });
    assert.equal(ray.intersectObjects(solid,false).length,0);
  }
  assert.deepEqual(contacts[0],['seal',0,0,2.75]);
});

test('Impossible Stair frames the centre then closes onto the original strike line', t => {
  const {pose,contacts,art} = sample(t,'impossible-stair');
  pose(.39);
  for (const {pair} of art) {
    const [left,right] = pair.map(p => new Box3().setFromObject(p,true));
    assert.ok(left.max.x < -.29 && right.min.x > .29);
  }
  for (let i = 7; i >= 0; i--) pose(.43+(7-i)*.049+.12);
  for (let i = 0; i < 8; i++) {
    assert.ok(contacts.some(([id,x,z]) => id==='tread'+i && x===Math.sin(i*.78)*.75 && z===6*(i+1)/8));
  }
});

test('Borrowed Faces merges above the mark and leaves the kiss at ground centre', t => {
  const {pose,contacts,art} = sample(t,'borrowed-faces');
  for (const time of [.68,.74,.81,.9]) {
    pose(time);
    assert.ok(art.composite.visible);
    assert.ok(new Box3().setFromObject(art.composite,true).min.y > 1.8);
  }
  assert.deepEqual(contacts[0],['kiss',0,0,2.4]);
});

test('Recoil Brake clears the caster during kickback without moving the pulse', t => {
  const {pose,contacts,art} = sample(t,'recoil-brake');
  for (const reach of [1.2,6,17]) {
    for (const time of [.32,.49,.55,.81]) {
      pose(time,reach);
      assert.ok(new Box3().setFromObject(art.g,true).min.z > .08);
      if (art.breaths[0].visible) {
        assert.equal(contacts.at(-1)[2],art.breaths[0].position.z);
      }
    }
  }
  assert.ok(contacts.length);
});
