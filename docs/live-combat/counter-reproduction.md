# Resonant Counters

Build the production sandbox and install Playwright and its Chromium browser before running the checks from the repository root.

```sh
npm ci
npm run build
node tools/live-combat.mjs counter
node tools/live-combat.mjs counter pairs
```

The route runner sets a fixed 30 Hz simulation clock, restores isolated encounter vitals, and places three visible opponents. For area returns, it groups a second visible target beside the first. For Heartbeat Reversal, it asks the target to step after contact and measures the suppressed displacement. The manual route arms the selected counter, enables Incoming attacks with the sandbox toggle, reads the incoming telegraph's impact tick, then clicks the arena four or five ticks before impact. The move, charge, guard window, damage, status, and return all originate in the normal game systems. The one-click route uses the game's own Cast recipe.

Each route requires a live guard, a committed hit back to its attacker and a measured vitality decrease. The four-tile sheets pair these with the rendered trigger and payoff. Additional checks cover footprint creation, shield gain, splash damage, recovery extension, bound or illuminated status, and the final ten counters' specific rewards. A passing return cannot by itself establish every secondary condition in the October combat spec.

## Design differences to adjudicate

| Move | October spec signature under review | Current authored signature |
| --- | --- | --- |
| Backdraft Reprisal | Displaced flame burst behind the attacker | Returns fire damage and creates a burning footprint |
| Shatterpoint Reversal | Physically freeze the attacker | Returns frost damage |
| Feedback Execution | Interrupt a charged hostile cast | Returns storm damage and arcs to a second target |
| Undertow Reversal | Divert a rushing attacker's movement | Returns water damage and creates a wide water footprint |
| Faultline Retort | Raise a ridge after blocking a heavy blow | Returns damage to attacker and nearby enemies |
| Facet Reprisal | Redirect the incoming projectile through a defensive plane | Returns damage and grants shield |

The scorecard must distinguish the measured behavior from these additional requirements. For example, the water footprint supports a real Promethean Ignition chain, while lateral rush displacement requires separate evidence.

## Regression

The base incoming-attack drill always sent a fire projectile to legacy counters. Vacuum Riposte accepts close melee, and Antivenom Paradox accepts poison. The corrected shared threat selector supplies melee and poison through the actual practice controls. Run `node --test tests/counter-wave.test.mjs` for contact eligibility, effect, exclusion, and both-control coverage.
