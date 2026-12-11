# Domain resource budgets

DomainEngine enforces the following simulation ceilings. Those are safety limits, not frame-rate guarantees.

| Scope | Limit | Behavior at capacity |
|---|---:|---|
| Resident instances | 64 | Refuse creation, including during terminal visual retention |
| Per owner | 8 | Refuse creation or acquisition |
| Local overlap | 16 | Conservative enclosing-disk admission, stable reverse-ID collapse on movement overflow |
| Owner accounts | 256 | Refuse a new account |
| Root-relative depth | 3 | Refuse descendants beyond depth three |
| Lifetime children per parent | 4 | Refuse extra children even after an earlier child expires |
| Rules per definition | 12 | Reject during validation |
| Formation and lifetime | 300 + 3,600 ticks | Reject longer definitions |
| Commands per tick | 128 | Refuse create, action and queue submissions after the cap |
| Pending commands | 128 | Refuse overflow or scheduling beyond 3,900 ticks |
| Entity batch and cache | 192 | Reject an oversized sampleEntities call, clear the read cache when full |
| History records | 2,048 | Retain the newest observations only |

Cancellation and dependency removal remain available when ordinary command capacity is exhausted. Each can terminate an instance only once. History is diagnostic. Gameplay commits do not rely on consumers polling the ring. Rejections are explicit return values or logged refusals when queued work cannot commit.

Creation charges the owner's domain reserve, initialized by the host or defaulting to 1,000. The authored budget is a separate, finite upkeep allocation granted with the cast. It cannot be withdrawn into player energy. Upkeep applies equally during capture, suppression and fusion. Running out collapses the domain before it can supply further rules. There is no automatic refill, refund, time dilation or mutation-driven escrow generation. UCSM and consuming systems remain responsible for their own costs and contact limits.

The 192-entity ceiling applies to an explicit batch. Individual immutable facts queries are read-only and have bounded cache size, with no write-side per-entity tracking. Consumers must cap their own effect applications. No domain automatically creates children on reaction or mutation. Host requests must carry the parent ID for lineage enforcement. The engine cannot identify a falsely declared root from an untrusted host.
