# Foundry encounter validation

Run `node --test tests/demiurge-runtime.test.mjs` from the repository root. Use `node tools/demiurge-encounters.mjs > trials.json` for the summary, names, partner IDs, measured metrics, timeline and final engine hashes. Add `--full` to retain each frame and event. This is simulation evidence. It does not establish a rendering score or a physical device frame rate.

Each element has three independently initialized trials at seed 7. The tactical graph targets a stationary body, including six ally-healing studies. The systemic graph meets a shipped partner in an integrated arena. The signature graph faces multiple targets. The collection report in [SIGNATURE-BLUEPRINTS.md](SIGNATURE-BLUEPRINTS.md) also measures tactical graphs against multiple targets. Totals from these two target layouts can differ.

The integrated arena selects a live shipped genome with the reagent element, launches both through Metamorphosis and waits for spatial contact before submitting the elemental pair to Catalyst. The chosen modifier remains subject to its world, allegiance, age, delivery, impact and spend requirements. Genesis receives the authored deposit and owns the resulting state. The table reports observed activation counts. A zero can be a valid refusal. Positioning is chosen to expose travel, expiration or impact windows. Convergence trials prime a water region using a UCSM terrain impact. Worldshaping targets open ground beside the actors.

All 23 integrated trials observed a shipped contact, a changed Genesis sample and a successful mechanical command. Sixteen also recorded both a Catalyst activation and a Metamorphosis mutation. All 23 signature trials manifested descendants. Tests compare entire independently simulated reports including events, frame observations and hashes.

| Element | Systemic graph | Shipped partner | Mechanic | Activated reactions | Mutations | Tactical healing | Peak signature children |
|---|---|---|---|---:|---:|---:|---:|
| fire | Orchard Kiln | codex/briar | weave | 1 | 1 | 0 | 2 |
| frost | Spindle Rime | codex/geodecage | stance | 1 | 1 | 0 | 3 |
| storm | Switchyard Rain | codex/brine | counter | 1 | 3 | 0 | 2 |
| water | Sluice Return | codex/impulse | worldshape | 1 | 1 | 0.384 | 1 |
| earth | Rattle Moraine | codex/clangor | convergence | 1 | 1 | 0 | 3 |
| crystal | Lenticular Fault | codex/aureole | weave | 1 | 1 | 0 | 3 |
| wind | Vane Ladder | codex/kinethalo | stance | 1 | 1 | 0 | 2 |
| sound | Bellwether Seam | codex/geodecage | counter | 0 | 1 | 0 | 1 |
| nature | Marsh Binding | codex/baptism | worldshape | 1 | 3 | 0.15 | 3 |
| poison | Vapor Tithe | codex/brine | convergence | 1 | 2 | 0 | 2 |
| light | Prism Compass | codex/hardpoint | weave | 1 | 1 | 0.232 | 3 |
| holy | Pilgrim Loom | codex/impulse | stance | 1 | 0 | 0.17 | 2 |
| cosmic | Apsis Needle | codex/darkwell | counter | 1 | 0 | 0 | 3 |
| gravity | Counterweight Court | codex/keystone | worldshape | 1 | 1 | 0 | 2 |
| shadow | Canopy Slip | codex/briar | convergence | 1 | 1 | 0 | 2 |
| void | Hollow Inflection | codex/bindrune | weave | 1 | 0 | 0 | 2 |
| blood | Marrow Meter | codex/clangor | stance | 0 | 1 | 0.192 | 2 |
| arcane | Mnemonic Array | codex/hardpoint | counter | 1 | 0 | 0 | 3 |
| illusion | Feint Loom | codex/chronowell | worldshape | 1 | 1 | 0 | 3 |
| time | Sunken Clock | codex/keystone | convergence | 1 | 1 | 0 | 1 |
| motion | Spindle Rush | codex/downburst | weave | 1 | 1 | 0 | 2 |
| tech | Switchback Bus | linear/snare | stance | 0 | 1 | 0.4 | 3 |
| force | Pressure Door | codex/geodecage | counter | 1 | 1 | 0 | 3 |

## Reading a trace

- The encounter uses `createSimulation`, the UCSM mechanic managers and a local per-actor cast account. The action budget debits the authorized payload before UCSM commits it. Direct damage and healing totals come from attributed UCSM effects after shield absorption. They exclude a partner's damage and separately attributed reaction products.
- Hit count tracks admitted contacts. A miss means the activated cast had no admitted contacts. A status application counts an explicit status or elemental hit on one target. Reaction counts include other sources in the same encounter. Mutation counts are filtered by the draft's ability ID.
- Rates use simulated seconds. `measure(compiled, options)` records elapsed wall time separately to preserve replay equality. Peak operations tracks damage and healing port attempts within a tick, not the entire engine workload.
- Scripted arm delays release by five ticks. The interrupted and cancelled trials stop the cast before release and halfway through the active window respectively. Event activation requires a real earlier reaction. Select reaction-rich to prime the encounter with adjacent fire and earth impacts.
- Scheduled children are separately spawned mutation roots sharing a cast-wide contact ledger. Native mutation children retain their engine lineage. A maximum of 32 simultaneous instances, eight descendants per native root and four native generations apply in this isolated runner.
- The runner precomputes frames. Seeking consumes observations and never replays effects into combat. A new run reconstructs the whole encounter. The isolated account is scoped to this laboratory, and the renderer observes 30 Hz combat snapshots. Deploying into a persistent game still requires a host resource adapter, input integration, server authority where applicable, and approval of publication gates.
- The concurrent fixture adds eight shipped casts. The long fixture runs 300 extra ticks after recovery. These are focused checks. They do not establish long-session stability or a 192-instance frame budget.
