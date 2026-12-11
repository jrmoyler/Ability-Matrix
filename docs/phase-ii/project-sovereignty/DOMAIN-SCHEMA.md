# Request schema

The domain engine accepts plain definitions validated by rules.js and spatial.js. Use the [Foundry v2 contract](FOUNDRY-INTEGRATION.md) for transport. A minimal integration experiment on an authorized host follows.

```js
import {DomainEngine} from './sovereignty/engine.js';
import {DOMAINS} from './sovereignty/catalog.js';
const engine = new DomainEngine({seed:17,resources:{hero:100}});
const request = {ownerId:'hero',teamId:'blue',castId:'demo-1',origin:[0,0,0]};
const receipt = engine.create(DOMAINS[0],request);
if (!receipt.ok) throw Error(receipt.reason);
for(let i=0;i<DOMAINS[0].formation;i++) engine.step();
const sample = engine.facts([0,0,2],{id:'hero',teamId:'blue',element:'fire'});
console.assert(sample.values.elementalAmplification===1.36);
```

A definition names a canonical element, family, geometry, one to twelve rule entries, conflict policy, priority 0–100, intensity 0–2, cost, upkeep, reserve, integrity, formation and duration. The host may also bind abilityId, parentId, anchorId and followId. Use explicit finite coordinates in world units. A failed admission returns a reason. A successful admission is distinct from activation.
