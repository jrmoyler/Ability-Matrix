# Shipped castable inspection

The [inventory](legacy-inventory.csv) contains the 423 shippable genome records. It is rebuilt with `node tools/demiurge-content.mjs`. The editor reads the same table from `legacy.js`. Each row retains its source path, base values and channel locks. The classification uses host type, pack, cast shape and delivery. It is a conservative interface audit, not a review of every line of vendored gameplay code.

| Class | Count | Interpretation |
|---|---:|---|
| A | 0 | No host implementation has a proof of full semantic equivalence. |
| B | 115 | Atelier shares a host. A choreography interpreter and matching contact semantics are still needed. |
| C | 280 | Geometry and selected movement data can seed a graph. The original host still owns collisions, hit cadence, filtering or cleanup. |
| D | 8 | Summons, buffs and ordered placement need adapters for input, ownership or placement state. |
| E | 20 | The cinematic host owns shot timing and choreography. Automatic conversion would lose that behavior. |

The inspection envelope round-trips the catalog metadata for every shipped identifier. Import re-resolves against the current local catalog and rejects changed or stale records. Passing an identifier as `generate({source:uid,role:'burst'})` takes compatible geometry, element and delivery as a starting point, retaining the source UID for inspection. Unsupported values reject compilation. The resulting graph has its own identifier and balance. The tests exercise this partial transfer for each of the 23 elements.

Full round-trip validation of activation, damage, targeting, motion, collision, resource policies, timing, environmental effects, reactions, mutations and termination remains open. No shipped implementation is replaced.
