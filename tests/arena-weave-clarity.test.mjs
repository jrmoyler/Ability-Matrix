import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { MechanicSystems } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicSystems.js';
import { MechanicPresentation } from '../packs/sandbox/src/combat/ucsm/mechanics/MechanicPresentation.js';
import { buildStormLinkBolts } from '../packs/sandbox/src/combat/ucsm/mechanics/WeaveStormBolts.js';

test('Worldroot crowns stay staggered with a clear gap at minimum spacing', t => {
  const m = new CombatStateManager();
  m.upsertEntity({id:'caster',teamId:'player',position:[0,0,0],health:10});
  const s = new MechanicSystems(m), v = new MechanicPresentation(new Scene(),s);
  t.after(() => v.dispose());
  v.reducedMotion = true;
  const uid = 'mechanics/weave/worldroot-network';
  const positions = [[-1.5,0,-2.8],[1.4,0,-3],[0,0,-5.2]];
  positions.forEach((position,i) => s.weave.activate({
    id:'tree'+i,ownerId:'caster',uid,family:'weave',position,direction:[0,0,-1]
  }));
  m.advance();
  v.update();
  const tops = positions.map((_,i) => {
    const g = v.items.get('tree'+i).g;
    g.updateMatrixWorld(true);
    let top = 0, leaves = 0;
    g.traverse(n => {
      if (!n.isMesh || n.material !== v.mat.worldrootLeaf) return;
      leaves++;
      const p = new Vector3(), attr = n.geometry.attributes.position;
      for (let j = 0; j < attr.count; j++) {
        p.fromBufferAttribute(attr,j).applyMatrix4(n.matrixWorld).sub(g.position);
        assert.ok(Math.hypot(p.x,p.z) < .75);
        top = Math.max(top,p.y);
      }
    });
    assert.equal(leaves,12);
    return top;
  });
  assert.ok(tops[1]-tops[0] > .32 && tops[2]-tops[1] > .32, String(tops));
});

test('Neural Thunder Grid leaves the rail clear and freezes under reduced motion', t => {
  const g = new Group();
  buildStormLinkBolts(g,{ax:0,az:0,bx:2.9,bz:0,r:.34});
  t.after(() => g.userData.weaveBoltsDispose());
  const geo = g.getObjectByName('weave-storm-link-bolts').geometry;
  const {aA,aB,aStyle} = geo.attributes;
  const {update} = g.userData.weaveBolts;
  for (let i = 0; i < 42; i++) {
    update(i/14,false);
    assert.ok(geo.instanceCount > 22 && geo.instanceCount < 80);
    assert.ok(aA.getY(0) > 1.2 && aB.getY(21) > 1.2);
    for (let j = 0; j < geo.instanceCount; j++) {
      assert.ok(aStyle.getY(j) < 1.2);
      if (aStyle.getZ(j) === 1) assert.ok(aStyle.getX(j) < .045);
    }
  }
  update(1,true);
  const sample = () => [aA,aB,aStyle].map(attr => attr.array.slice());
  const frozen = sample();
  update(2,true);
  assert.deepEqual(sample(),frozen);
  g.userData.vfxExit = 1;
  update(3,false);
  assert.equal(geo.instanceCount,0);
});
