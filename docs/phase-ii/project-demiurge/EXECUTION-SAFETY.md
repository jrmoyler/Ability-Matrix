# Bounds and enforcement

| Resource | Limit |
|---|---|
| Graph | 65,536 serialized characters, structural depth 24, 192 expanded visits, 384 edges, nesting 4 |
| Per graph | One enabled sink, eight local mutations, 32 keys per presentation track |
| Combat | 1–8 targets, 1–8 hits each, interval at least one tick, direct damage and healing 0–3 each, aggregate direct ceiling 32 |
| Lifetime | 1–360 active ticks, cooldown 1–900 ticks, no open scheduling |
| Siblings and lineage | Four child slots, depth four, 32 active instances, 128 lineage records |
| Work | Static operation estimate up to 512, event limit up to 96, Metamorphosis at most 24 mutation events per tick |
| Rendering | 256 particles on high, 48 on low, eight visible secondary bodies |

The runtime debits sibling roots against one hit ledger. Remaining child capacity is conservatively divided among roots before granting mutation descendants. Repeated hits use target-specific windows. Channel exhaustion, interruption and cancellation stop further scheduled manifestations. A cancelled deferred field cannot start on landing. The host delegates reactions to Catalyst and does not recursively execute a new graph on each product.

The operation counter instruments Foundry hit processing. It is not a CPU meter for all work in Genesis, Catalyst or the renderer. Direct caps do not prove bounds on downstream aggregate reaction power. The event and mutation engines retain their own limits. Untrusted data cannot install scripts, add shader sources, change combat ownership directly or enter a catalog through import. The checksum is for change detection, not authentication.
