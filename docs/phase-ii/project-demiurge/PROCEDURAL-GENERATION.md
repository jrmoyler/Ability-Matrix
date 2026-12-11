# Seeded graph generation

`content.js` exposes `generate`, `variant`, `regenerate`, `compareCandidates`, `ROLES`, `PRESETS` and `BLUEPRINTS`. Each candidate goes through the normal compiler. Generation neither saves nor publishes the result.

```js
import { generate, variant, regenerate, compareCandidates } from './content.js';

const first = generate({
  seed:'harbor-17', element:'frost', role:'burst', delivery:'projectile',
  budget:35, complexity:'advanced', profile:'arena',
  environment:0.3, mutation:'frost/rime-dendrite',
  visual:{material:'glass', texture:'facets'}
});
const alternate = variant(first, {seed:22,role:'control',preserve:['element','delivery']});
const local = regenerate(first, {seed:23,types:['telegraph','energy'],complexity:'simple'});
const report = compareCandidates([first,alternate,local]);
```

The generator uses the existing Metamorphosis seed and random-state functions. Record the seed, all options and graph version for reproducibility. A candidate ID includes a short parameter hash. Always recheck identifier collisions at import. A partial edit retains the existing ID unless identity was selected.

| Input | Behavior |
|---|---|
| element, delivery | Choose canonical identifiers. Absent values can derive from a source graph or a read-only legacy UID. |
| role | burst, sustained, denial, control, mobility, defense, healing, support, summoning, environmental, counterplay or cooperative |
| budget | Initial energy plus conservative channel upkeep, from 1 to 100. An insufficient channel budget rejects. |
| complexity | simple, standard or advanced. Advanced can add tracking, piercing, children or Catalyst dependencies. |
| damage, healing | Explicit per-hit profile overrides. Mixed allegiances reject. |
| profile | Balance policy key such as arena, tactical or cooperative. |
| environment | Boolean or deposit fraction. |
| reaction, mutation | Boolean or explicit signature identifier. Missing or incompatible references reject. |
| visual | Constrained appearance settings such as color, preset, material, texture or audio. |

Role recipes set distinct release rules and target geometry. Seeded choices can concentrate on the nearest target, trade extra coverage for falloff, expose the caster longer in exchange for charges, or split supportive delivery. The mobility recipe changes delivery speed and recovery. It does not move the caster. Defense uses self-restoration and mutation resistance. It does not create an invulnerable actor. The channel preset charges for every interval at a fixed rate. An escalating per-interval price remains unsupported.

Variants retain the selected literal node types and wiring, adding missing controls for the new recipe. Regeneration edits only selected top-level literals. Nested fragment interiors require separate editing. Invalid combinations raise diagnostics. Candidate comparison returns up to 16 compiled profiles, hashes and warnings. Run the lab separately for observed results.

The ten additional starting graphs cover reaction absorption, conditional beam branches, saturation thresholds, bounded constructs, recurring channel cost, a degradation field, allied healing, impact lattice growth, reaction-driven transmutation and delayed aftermath. Conditional dependencies can fail in an unsuitable encounter.
