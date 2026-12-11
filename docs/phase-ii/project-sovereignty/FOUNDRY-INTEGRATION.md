# Foundry territory output

In Sovereignty Lab, open **Foundry · domain graph v2** and load the selected signature. Choose a connected node, edit its JSON value and apply. For example, change movementSpeed from 0.92 to 0.77 in the Fire signature. Check the output wire and the changed hash. Place the compiled graph and inspect hostile movement in the cone. The selection form is a starting point. Reloading replaces the current graph. Use **Export package** and copy the selected JSON before leaving. Paste the package and use **Import package** to recompile it.

The inspector edits one draft at a time. Raw JSON exposes all edges. No automatic saving, drag-to-connect canvas or hotbar publishing is implied. An imported graph requiring a cast or ownership receipt cannot be placed directly by this editor.

## Authoring contract

`packs/sandbox/src/foundry/domains.js` extends Demiurge with a separate typed output. The original `compile`, `pack` and `unpack` still reject domain graphs. A v1 graph cannot declare sovereignty. The new schema is `ability-matrix/graph@2` with compiler `demiurge/territory@2` and package `ability-matrix/foundry-package@2`.

```js
import { makeDomainGraph, compileDomain, packDomains, unpackDomains, requestDomain } from './foundry/domains.js';
import { DOMAINS } from './sovereignty/catalog.js';

const graph = makeDomainGraph(DOMAINS[0], {ownership:{teamId:'green'}});
const pkg = packDomains([graph]);
const [restored] = unpackDomains(JSON.stringify(pkg), hostVersions);
const artifact = compileDomain(restored, hostVersions);
// Supply a real authorized {ownerId, teamId, castId, origin, ...} from the host.
const result = requestDomain(engine, artifact, receipt);
```

The local compiler defaults to installed contract revisions. A receiving host supplies its own version dictionary. UCSM and Sovereignty revision 1 are mandatory. A rule requiring Genesis, Catalyst or Metamorphosis adds the relevant dependency. A linked v1 cast requires all three. This check verifies a contract version only. Enabling an optional runtime remains a host decision.

The 49 specifications in `DOMAIN_NODES` are inspectable data. Each edge is `{from, out:'value', to, in}`. Nodes have unique string IDs, types and literal values except the terminal domain. Only that node accepts identity, boundary, formation, duration, cost, upkeep, budget, integrity, conflict, priority, intensity and ordered rule inputs. Slots rule0 through rule11 must be contiguous. Contestability, anchor requirement, presentation and counterplay are optional.

| Operation | Execution |
|---|---|
| geometry → orientation → motion | Build and validate a shape, orientation and time-dependent transform. Either transform may be omitted. |
| channel.* | Set a bounded scalar, predicate or gravity vector according to the registered channel. All 24 channels share rule output typing. |
| rule.target, rule.element | Restrict allegiance and elemental eligibility. A target is required. |
| rule.policy, rule.weight, rule.priority | Select supported channel aggregation and arbitration. Weight requires a weighted policy. |
| ownership | Restrict the request to supplied owner, team or ability IDs. The host supplies the actual identity. |
| cast | Compile a nested v1 graph with the existing compiler. Require the same element and bind to the source ability UID. The host must verify cast provenance. |
| domain | Lower to the immutable definition, bindings, budget report and dependency set. Creation still goes through DomainEngine. |

The compiler checks all connected ports, disallows disconnected nodes and cycles, and rejects unknown keys. Budgets cap source at 65,536 characters, 128 nodes and 192 edges. Runtime validators check spatial complexity, rule bounds, payment and lifetime. Node diagnostics include a stage and source ID where available. Receipt bindings are checked before any request is submitted. Creation tick, activation, expiry, lineage and admission come from the authoritative runtime.

Graph arrays can be reordered without changing compiled output. Package import validates up to 69 graphs within the existing two-megacharacter envelope, recompiles each source, checks every artifact and rejects duplicate IDs. The checksum supports reproducibility only. Package data conveys no publishing rights. Use the locally recompiled object with `requestDomain`.

Run `node --test tests/sovereignty-foundry.test.mjs` for all 23 round trips, live engine admission, movement edits, source restrictions and negative cases.
