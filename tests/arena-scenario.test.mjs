import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatStateManager } from '../packs/sandbox/src/combat/ucsm/CombatStateManager.js';
import { ElementalWorldEngine, CastableWorldBridge } from '../packs/sandbox/src/world/genesis/index.js';
import { CombatWorldBridge } from '../packs/sandbox/src/catalyst/CombatWorldBridge.js';
import { SIGNATURE_REACTIONS } from '../packs/sandbox/src/catalyst/signatures.js';
import { queueScenario } from '../packs/sandbox/src/catalyst/arenaScenario.js';

function practice() {
  const manager = new CombatStateManager();
  manager.upsertEntity({id:'caster',teamId:'player',position:[0,0,0]});
  manager.upsertEntity({id:'far',teamId:'opponents',position:[5,0,1]});
  manager.upsertEntity({id:'near',teamId:'opponents',position:[1,0,1]});
  const world = new ElementalWorldEngine();
  const genesisBridge = new CastableWorldBridge({manager,engine:world,emitFeedback:false});
  const seen = [];
  const catalyst = new CombatWorldBridge({manager,world,genesisBridge,
    presentation:{accept:r=>seen.push(r),advance(){}}});
  return {combat:{enabled:true,manager},catalyst,seen};
}

test('every signature exercise resolves its own product on the nearest live target',()=>{
  assert.equal(SIGNATURE_REACTIONS.length,69);
  for (const d of SIGNATURE_REACTIONS) {
    const app = practice();
    assert.ok(queueScenario(app,d.id).accepted,d.id);
    assert.equal(app.catalyst.engine.pending[0].targetId,'near');
    app.combat.manager.advance();
    assert.equal(app.seen[0]?.id,d.id,d.id);
    app.combat.manager.advance();
    assert.ok(app.catalyst.engine.products().some(p=>p.id===d.product),d.id);
  }
});
test('no practice injections into duels, paused sessions or invulnerable targets',()=>{
  const app = practice(), id = SIGNATURE_REACTIONS[0].id;
  for (const override of [{duel:{mode:'duel'}},{paused:true},{combat:{enabled:false}}])
    assert.equal(queueScenario({...app,...override},id).accepted,false);
  assert.equal(queueScenario(app,'unknown').accepted,false);
  app.catalyst.targetable = () => false;
  assert.equal(queueScenario(app,id).accepted,false);
  assert.equal(app.catalyst.engine.pending.length,0);
});

import { PROBES, probeCarrier } from '../packs/sandbox/src/metamorphosis/probes.js';
import { MUTATION_GRAPH } from '../packs/sandbox/src/metamorphosis/graph.js';
import { CASTABLES } from '../packs/sandbox/src/metamorphosis/data/castables.js';
import { createGenomeRegistry } from '../packs/sandbox/src/metamorphosis/genome.js';

test('each mutation preset selects a shipped, eligible live carrier',()=>{
  const registry = createGenomeRegistry(CASTABLES);
  assert.equal(MUTATION_GRAPH.definitions.length,46);
  for (const d of MUTATION_GRAPH.definitions) {
    const genome = registry.get(probeCarrier(registry, PROBES[d.id].carrier));
    assert.equal(genome.runtime,'live',d.id);
    assert.notEqual(MUTATION_GRAPH.staticEligibility(d,genome).status,'unsupported',d.id);
  }
});
