# Open acceptance gates

| Gate | Verified | Remaining work |
|---|---|---|
| Visual reference | The independent reviewer examined 387 frames for 69 signatures across three passes. Five received 8, thirty received 7, twenty-eight received 6, and six received 5. | All 69 are below the required 9. Use the individual correction in each scorecard row. Capture the cause, the transformation of the affected material or target, and the gameplay payoff in an arena encounter before rescoring. |
| Physical frame pacing | Fixed-tick stress, synchronized arena samples on SwiftShader and repeated renderer disposal were measured. | Verify 60 FPS on documented desktop hardware and sustained 30+ FPS on a physical Galaxy A15 or documented equivalent. Measure power/thermal state, frame-time tails and long-session GPU residency. |
| External integration | Five v1 contracts have local tests. Genesis and UCSM run inside the sandbox. | Exercise each contract against the actual Biome Triad, Character Forge, Arsenal Forge, Combat Dynamics and Aetherion engine revisions. |
| Overload behavior | Admission limits, product limits, cycle stops and regional deferral are deterministic and visible in diagnostics. | Validate encounter budgets against representative production traffic. A 96-root-per-tick synthetic workload exceeded the default receipt and product budgets. Rejected roots cannot be counted as successful throughput. |
| Replay boundary | Identical submitted events replay with matching terminal hashes. Integrated frame-pacing tests include a dropped frame. | Full-game replay requires the host's original input stream, collision times and character state. The scheduler snapshot covers its own simulation. |
| Audio and host responses | Definitions supply presentation audio identifiers and typed combat/environment consequences. | Bespoke audio assets, host-specific character animation, and remote equipment or encounter persistence require consumer implementation. |

The isolated lab makes timings, attribution and termination inspectable. Its scene cannot establish a particular reaction's quality amid competing spells or prove device performance. [Visual review](VISUAL-SCORECARD.md) · [Measured loads](PERFORMANCE-REPORT.md)
