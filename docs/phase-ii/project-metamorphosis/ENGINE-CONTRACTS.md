# External engine contracts

Five versioned contracts are defined in `contracts.js`. Each has a strict reader, `readMetamorphosisContract(kind, message)`, which **throws** in four cases:

- unknown kind;
- schema string other than the exact version;
- any extra field (*Ambiguous*);
- any missing or out-of-range field (*Invalid*).

It returns a frozen copy. The readers mirror the Genesis and Catalyst contract style.

**None of these engines exists in this repository.** The contracts are exercised only by `tests/metamorphosis-engine.test.mjs` ("external engine contracts are strict and versioned"), using hand-written messages. No integration with a real Biome Triad, Character Forge, Arsenal Forge, Combat Dynamics or Aetherion build has been run or is claimed.

| Engine | Schema | Fields | Adapter | What the adapter does | Tested |
|---|---|---|---|---|---|
| Biome Triad | `biome-triad/metamorphosis@1` | regionId, material, element (or null), temperature, moisture, conductivity, saturation, contamination, stability, volatility (all 0–1) | `biomeObservation` | Returns a world observation in exactly the shape the engine's world port uses, so a Biome Triad region can stand in for a Genesis cell | reader + adapter |
| Character Forge | `character-forge/metamorphosis@1` | entityId, mutationResistance (0–1), modifiers (≤ 12 shipped ids), immuneElements | `casterProfile` | Builds the caster's loadout and resistance | reader + adapter |
| Arsenal Forge | `arsenal-forge/metamorphosis@1` | entityId, itemId, grantsModifiers, resistanceBonus | `casterProfile` (equipment list) | Equipment adds modifiers and resistance (capped at 1) and never removes them; items belonging to another entity are rejected | reader + adapter |
| — | — | — | `applyCasterProfile(engine, profile)` | Arms the loadout; the caster's new instances get at least that resistance | applied to an engine and checked on a cast |
| Combat Dynamics | `combat-dynamics/metamorphosis@1` | eventId, instanceId, otherInstanceId, position, tick, allowed | `collisionContact` → `engine.injectContact` | An authoritative external contact between two live instances. It is refused when Combat Dynamics disallows it or an instance is unknown or ended, and is deduplicated by eventId | reader, adapter, injection dedupe |
| Aetherion | `aetherion/metamorphosis@1` | encounterId, tick, enabled, allowedFamilies, maxGeneration (≤ 4) | `encounterPolicy` | A narrower policy for an encounter: the modifiers of the allowed families and a lower generation limit. It can never widen the defaults | reader + adapter |

## Gaps

- `casterProfile` returns `immuneElements`, but nothing applies them yet. UCSM's own `immune:<element>` tags are what the engine honours today.
- `encounterPolicy` returns a policy; nothing in the sandbox consumes it yet.
- No contract has been checked against a producer outside this repository.
